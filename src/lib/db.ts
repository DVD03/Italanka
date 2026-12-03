import fs from "fs";
import os from "os";
import path from "path";
import { Db } from "mongodb";
import { cache } from "react";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { DatabaseSchema, SiteSettings } from "@/types";
import { INITIAL_DB } from "./seed-data";
import { applyCatalogUpdate, applyContactUpdate, needsCatalogUpdate, needsContactUpdate } from "./catalog-migration";
import { getMongoClient, getMongoDbName, getMongoUri } from "./mongodb";

const SEED_DATA_DIR = path.join(process.cwd(), "data");
const SEED_DB_FILE = path.join(SEED_DATA_DIR, "db.json");
const TMP_DB_FILE = path.join(os.tmpdir(), "italanka-db.json");
const KV_KEY = "italanka:db:v1";
const DB_CACHE_TAG = "italanka-db";

type StringIdDoc<T> = T & { _id: string };

function normalizeDb(parsed: Partial<DatabaseSchema>): DatabaseSchema {
  return {
    settings: parsed.settings ?? INITIAL_DB.settings,
    categories: parsed.categories ?? INITIAL_DB.categories,
    products: parsed.products ?? INITIAL_DB.products,
    promotions: parsed.promotions ?? INITIAL_DB.promotions,
    orders: parsed.orders ?? INITIAL_DB.orders,
    inquiries: parsed.inquiries ?? INITIAL_DB.inquiries,
    careers: parsed.careers ?? INITIAL_DB.careers,
  };
}

function readLocalSeed(): DatabaseSchema {
  try {
    if (fs.existsSync(SEED_DB_FILE)) {
      const raw = fs.readFileSync(SEED_DB_FILE, "utf-8");
      return normalizeDb(JSON.parse(raw) as Partial<DatabaseSchema>);
    }
  } catch {
    // Fallback to INITIAL_DB
  }
  return structuredClone(INITIAL_DB);
}

function refreshCachedPages(): void {
  try {
    revalidateTag(DB_CACHE_TAG);
    revalidatePath("/", "layout");
  } catch {
    // Outside request context (e.g. build/seed script)
  }
}

function stripMongoId<T extends { _id?: unknown }>(doc: T): Omit<T, "_id"> {
  const copy = { ...doc };
  delete copy._id;
  return copy;
}

async function syncCollection<T extends { id: string }>(
  db: Db,
  collectionName: string,
  items: T[]
): Promise<void> {
  const col = db.collection<{ _id: string } & Record<string, unknown>>(collectionName);
  if (items.length === 0) {
    await col.deleteMany({});
    return;
  }
  const ids = items.map((item) => item.id);
  await col.deleteMany({ _id: { $nin: ids } });
  await col.bulkWrite(
    items.map((item) => ({
      replaceOne: {
        filter: { _id: item.id },
        replacement: { ...(item as unknown as Record<string, unknown>), _id: item.id },
        upsert: true,
      },
    })),
    { ordered: false }
  );
}

async function writeToMongo(db: Db, data: DatabaseSchema): Promise<void> {
  const settingsCol = db.collection<{ _id: string } & Record<string, unknown>>("settings");

  await Promise.all([
    settingsCol.replaceOne(
      { _id: "site_settings" },
      { ...(data.settings as unknown as Record<string, unknown>), _id: "site_settings" },
      { upsert: true }
    ),
    settingsCol.updateOne(
      { _id: "seed_meta" },
      { $set: { updatedAt: new Date().toISOString() }, $setOnInsert: { seededAt: new Date().toISOString() } },
      { upsert: true }
    ),
    syncCollection(db, "categories", data.categories),
    syncCollection(db, "products", data.products),
    syncCollection(db, "promotions", data.promotions),
    syncCollection(db, "orders", data.orders),
    syncCollection(db, "inquiries", data.inquiries),
    syncCollection(db, "careers", data.careers),
  ]);
}

async function readFromMongo(): Promise<DatabaseSchema> {
  const client = await getMongoClient();
  const db = client.db(getMongoDbName());
  const settingsCol = db.collection<{ _id: string } & Partial<SiteSettings>>("settings");

  const seedMeta = await settingsCol.findOne({ _id: "seed_meta" });
  if (!seedMeta) {
    const initial = readLocalSeed();
    await writeToMongo(db, initial);
    return initial;
  }

  const [
    settingsDoc,
    categoriesDocs,
    productsDocs,
    promotionsDocs,
    ordersDocs,
    inquiriesDocs,
    careersDocs,
  ] = await Promise.all([
    settingsCol.findOne({ _id: "site_settings" }),
    db.collection<StringIdDoc<DatabaseSchema["categories"][number]>>("categories").find({}).sort({ sortOrder: 1 }).toArray(),
    db.collection<StringIdDoc<DatabaseSchema["products"][number]>>("products").find({}).toArray(),
    db.collection<StringIdDoc<DatabaseSchema["promotions"][number]>>("promotions").find({}).toArray(),
    db.collection<StringIdDoc<DatabaseSchema["orders"][number]>>("orders").find({}).sort({ createdAt: -1 }).toArray(),
    db.collection<StringIdDoc<DatabaseSchema["inquiries"][number]>>("inquiries").find({}).sort({ createdAt: -1 }).toArray(),
    db.collection<StringIdDoc<DatabaseSchema["careers"][number]>>("careers").find({}).toArray(),
  ]);

  return normalizeDb({
    settings: settingsDoc
      ? (stripMongoId(settingsDoc) as SiteSettings)
      : INITIAL_DB.settings,
    categories: categoriesDocs.map((d) => stripMongoId(d)),
    products: productsDocs.map((d) => stripMongoId(d)),
    promotions: promotionsDocs.map((d) => stripMongoId(d)),
    orders: ordersDocs.map((d) => stripMongoId(d)),
    inquiries: inquiriesDocs.map((d) => stripMongoId(d)),
    careers: careersDocs.map((d) => stripMongoId(d)),
  });
}

// --- Optional KV & Local File Fallbacks (when MONGODB_URI is not set) ---

function getKvConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
  const token =
    process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
  if (url && token) {
    return { url: url.replace(/\/+$/, ""), token };
  }
  return null;
}

function isVercelRuntime(): boolean {
  return Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.NOW_REGION);
}

function getWritableFilePath(): string {
  return isVercelRuntime() ? TMP_DB_FILE : SEED_DB_FILE;
}

function ensureLocalFile(targetPath: string): void {
  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(targetPath)) {
    const seed = targetPath === TMP_DB_FILE ? readLocalSeed() : structuredClone(INITIAL_DB);
    fs.writeFileSync(targetPath, JSON.stringify(seed, null, 2), "utf-8");
  }
}

async function readDbRaw(): Promise<DatabaseSchema> {
  // 1. Primary: MongoDB Atlas
  if (getMongoUri()) {
    return readFromMongo();
  }

  // 2. Optional: Upstash / Vercel KV
  const kv = getKvConfig();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        next: { tags: [DB_CACHE_TAG], revalidate: 300 },
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string | DatabaseSchema | null };
        if (json.result) {
          const parsed =
            typeof json.result === "string"
              ? (JSON.parse(json.result) as Partial<DatabaseSchema>)
              : (json.result as Partial<DatabaseSchema>);
          return normalizeDb(parsed);
        }
      }
    } catch {
      // Fallback below
    }
  }

  // 3. Fallback: Local JSON / /tmp file
  try {
    const filePath = getWritableFilePath();
    ensureLocalFile(filePath);
    const raw = fs.readFileSync(filePath, "utf-8");
    return normalizeDb(JSON.parse(raw) as Partial<DatabaseSchema>);
  } catch {
    return readLocalSeed();
  }
}

/** Saves only the catalog part (divisions, products, promotions, settings): fast and light. */
async function writeCatalogOnly(data: DatabaseSchema): Promise<void> {
  if (!getMongoUri()) {
    await writeDb(data);
    return;
  }
  const client = await getMongoClient();
  const db = client.db(getMongoDbName());
  const settingsCol = db.collection<{ _id: string } & Record<string, unknown>>("settings");
  await Promise.all([
    syncCollection(db, "categories", data.categories),
    syncCollection(db, "products", data.products),
    syncCollection(db, "promotions", data.promotions),
  ]);
  // Mark the catalog as updated last, so an interrupted run simply retries.
  await settingsCol.replaceOne(
    { _id: "site_settings" },
    { ...(data.settings as unknown as Record<string, unknown>), _id: "site_settings" },
    { upsert: true }
  );
  refreshCachedPages();
}

/**
 * Reads the database fresh (used by API routes and admin).
 * The first time a database still holds the old demo catalog, it is switched
 * to the real catalog (once) and saved back.
 */
export async function readDb(): Promise<DatabaseSchema> {
  const data = await readDbRaw();
  const catalog = needsCatalogUpdate(data);
  const contact = needsContactUpdate(data);
  if (!catalog && !contact) return data;
  let updated = catalog ? applyCatalogUpdate(data) : data;
  if (contact) updated = applyContactUpdate(updated);
  try {
    await writeCatalogOnly(updated);
  } catch {
    // Read-only or unreachable storage: still serve the real catalog for this request.
  }
  return updated;
}

/** Cross-request cache of the whole database for storefront pages (cleared by every writeDb). */
const readDbFromCache = unstable_cache(async () => readDb(), ["italanka-db-v1"], {
  tags: [DB_CACHE_TAG],
  revalidate: 60,
});

/**
 * Storefront pages use this: one cached read shared by the layout and the page,
 * so opening a page does not wait on the database.
 */
export const readDbCached = cache(async (): Promise<DatabaseSchema> => {
  try {
    return await readDbFromCache();
  } catch {
    return readDb();
  }
});

export async function writeDb(data: DatabaseSchema): Promise<DatabaseSchema> {
  // 1. Primary: MongoDB Atlas
  if (getMongoUri()) {
    const client = await getMongoClient();
    const db = client.db(getMongoDbName());
    await writeToMongo(db, data);
    refreshCachedPages();
    return data;
  }

  // 2. Optional: Upstash / Vercel KV
  const kv = getKvConfig();
  if (kv) {
    await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }).catch(() => null);
    refreshCachedPages();
    return data;
  }

  // 3. Fallback: Local JSON / /tmp file
  try {
    const filePath = getWritableFilePath();
    ensureLocalFile(filePath);
    const tempFile = `${filePath}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tempFile, filePath);
    refreshCachedPages();
    return data;
  } catch {
    ensureLocalFile(TMP_DB_FILE);
    const tempFile = `${TMP_DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tempFile, TMP_DB_FILE);
    refreshCachedPages();
    return data;
  }
}

export async function resetDb(): Promise<DatabaseSchema> {
  return writeDb(structuredClone(INITIAL_DB));
}
