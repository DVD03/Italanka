import fs from "fs";
import os from "os";
import path from "path";
import { DatabaseSchema } from "@/types";
import { INITIAL_DB } from "./seed-data";

const SEED_DATA_DIR = path.join(process.cwd(), "data");
const SEED_DB_FILE = path.join(SEED_DATA_DIR, "db.json");
const TMP_DB_FILE = path.join(os.tmpdir(), "italanka-db.json");
const KV_KEY = "italanka:db:v1";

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

async function readFromKv(kv: { url: string; token: string }): Promise<DatabaseSchema | null> {
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string | DatabaseSchema | null };
    if (!json.result) return null;
    const parsed =
      typeof json.result === "string"
        ? (JSON.parse(json.result) as Partial<DatabaseSchema>)
        : (json.result as Partial<DatabaseSchema>);
    return normalizeDb(parsed);
  } catch {
    return null;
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
    if (remote) return remote;
    const seeded = readLocalSeed();
    await writeToKv(kv, seeded);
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
    return data;
  }

  try {
    const filePath = getWritableFilePath();
    ensureLocalFile(filePath);
    const tempFile = `${filePath}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tempFile, filePath);
    return data;
  } catch {
    // Fallback to /tmp if process.cwd() happens to be read-only in a serverless host
    ensureLocalFile(TMP_DB_FILE);
    const tempFile = `${TMP_DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tempFile, TMP_DB_FILE);
    return data;
  }
}

export async function resetDb(): Promise<DatabaseSchema> {
  return writeDb(structuredClone(INITIAL_DB));
}
