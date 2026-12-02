import fs from "fs";
import os from "os";
import path from "path";
import { DatabaseSchema } from "@/types";
import { revalidatePath, revalidateTag } from "next/cache";
import { INITIAL_DB } from "./seed-data";

const SEED_DATA_DIR = path.join(process.cwd(), "data");
const SEED_DB_FILE = path.join(SEED_DATA_DIR, "db.json");
const TMP_DB_FILE = path.join(os.tmpdir(), "italanka-db.json");
const KV_KEY = "italanka:db:v1";
/** Cache tag for the KV read; cleared on every write so pages and APIs see changes at once. */
const DB_CACHE_TAG = "italanka-db";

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

function isVercelRuntime(): boolean {
  return Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.NOW_REGION);
}

function getWritableFilePath(): string {
  if (isVercelRuntime()) {
    return TMP_DB_FILE;
  }
  return SEED_DB_FILE;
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

type KvRead =
  | { status: "ok"; data: DatabaseSchema }
  | { status: "missing" }
  | { status: "error" };

async function readFromKv(kv: { url: string; token: string }): Promise<KvRead> {
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
      // Cached (so pages can stay static and fast) and invalidated by writeDb().
      next: { tags: [DB_CACHE_TAG], revalidate: 300 },
    });
    if (!res.ok) return { status: "error" };
    const json = (await res.json()) as { result?: string | DatabaseSchema | null };
    if (!json.result) return { status: "missing" };
    const parsed =
      typeof json.result === "string"
        ? (JSON.parse(json.result) as Partial<DatabaseSchema>)
        : (json.result as Partial<DatabaseSchema>);
    return { status: "ok", data: normalizeDb(parsed) };
  } catch {
    return { status: "error" };
  }
}

function refreshCachedPages(): void {
  try {
    revalidateTag(DB_CACHE_TAG);
    revalidatePath("/", "layout");
  } catch {
    // Not inside a request (e.g. a build script): nothing to refresh.
  }
}

async function writeToKv(
  kv: { url: string; token: string },
  data: DatabaseSchema
): Promise<boolean> {
  try {
    const res = await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function readDb(): Promise<DatabaseSchema> {
  const kv = getKvConfig();
  if (kv) {
    const remote = await readFromKv(kv);
    if (remote.status === "ok") return remote.data;
    const seeded = readLocalSeed();
    // Only seed an empty store. On a network/KV error never overwrite real data.
    if (remote.status === "missing") await writeToKv(kv, seeded);
    return seeded;
  }

  try {
    const filePath = getWritableFilePath();
    ensureLocalFile(filePath);
    const raw = fs.readFileSync(filePath, "utf-8");
    return normalizeDb(JSON.parse(raw) as Partial<DatabaseSchema>);
  } catch {
    return readLocalSeed();
  }
}

export async function writeDb(data: DatabaseSchema): Promise<DatabaseSchema> {
  const kv = getKvConfig();
  if (kv) {
    await writeToKv(kv, data);
    refreshCachedPages();
    return data;
  }

  try {
    const filePath = getWritableFilePath();
    ensureLocalFile(filePath);
    const tempFile = `${filePath}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tempFile, filePath);
    refreshCachedPages();
    return data;
  } catch {
    // Fallback to /tmp if process.cwd() happens to be read-only in a serverless host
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
