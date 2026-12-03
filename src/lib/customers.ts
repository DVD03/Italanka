import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { getMongoClient, getMongoDbName, getMongoUri } from "./mongodb";

/**
 * Customer (trade) accounts. Kept apart from the main database document so that
 * password hashes never end up in the cached storefront data.
 */

export interface CustomerRecord {
  id: string;
  email: string; // lower-case
  name: string;
  company: string;
  phone: string;
  vatNumber: string;
  sector: string;
  country: string;
  passwordHash: string; // scrypt$salt$hash
  createdAt: string;
  lastLoginAt?: string;
}

export type PublicCustomer = Omit<CustomerRecord, "passwordHash">;

export const CUSTOMER_COOKIE = "italanka_customer";
export const CUSTOMER_SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function toPublic(c: CustomerRecord): PublicCustomer {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = c;
  return rest;
}

// ---------- password hashing ----------

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return expected.length === test.length && crypto.timingSafeEqual(expected, test);
}

// ---------- session cookie ----------

function sessionSecret(): string {
  return (
    process.env.CUSTOMER_SESSION_SECRET ||
    process.env.ADMIN_SESSION_SECRET ||
    `italanka-customers:${process.env.MONGODB_URI ?? "local-dev"}`
  );
}

function sign(value: string): string {
  return crypto.createHmac("sha256", sessionSecret()).update(value).digest("hex");
}

export function createCustomerToken(customerId: string): string {
  const expires = Date.now() + CUSTOMER_SESSION_MAX_AGE * 1000;
  const payload = `${customerId}.${expires}`;
  return `${payload}.${sign(payload)}`;
}

export function readCustomerToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [id, expStr, sig] = parts;
  if (!id || Number(expStr) < Date.now()) return null;
  const expected = sign(`${id}.${expStr}`);
  if (sig.length !== expected.length) return null;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? id : null;
}

// ---------- storage (MongoDB, or a local JSON file in development) ----------

const LOCAL_FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), "italanka-customers.json")
  : path.join(process.cwd(), "data", "customers.json");

function readLocal(): CustomerRecord[] {
  try {
    return JSON.parse(fs.readFileSync(LOCAL_FILE, "utf-8")) as CustomerRecord[];
  } catch {
    return [];
  }
}

function writeLocal(list: CustomerRecord[]): void {
  fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(list, null, 2), "utf-8");
}

async function collection() {
  const client = await getMongoClient();
  const col = client.db(getMongoDbName()).collection<CustomerRecord & { _id: string }>("customers");
  return col;
}

function strip<T extends { _id?: unknown }>(doc: T | null): CustomerRecord | null {
  if (!doc) return null;
  const copy = { ...doc } as Record<string, unknown>;
  delete copy._id;
  return copy as unknown as CustomerRecord;
}

export async function findCustomerByEmail(email: string): Promise<CustomerRecord | null> {
  const key = email.trim().toLowerCase();
  if (getMongoUri()) return strip(await (await collection()).findOne({ email: key }));
  return readLocal().find((c) => c.email === key) ?? null;
}

export async function findCustomerById(id: string): Promise<CustomerRecord | null> {
  if (getMongoUri()) return strip(await (await collection()).findOne({ _id: id }));
  return readLocal().find((c) => c.id === id) ?? null;
}

export async function insertCustomer(c: CustomerRecord): Promise<void> {
  if (getMongoUri()) {
    const col = await collection();
    await col.createIndex({ email: 1 }, { unique: true }).catch(() => null);
    await col.insertOne({ ...c, _id: c.id });
    return;
  }
  const list = readLocal();
  if (list.some((x) => x.email === c.email)) throw new Error("duplicate");
  list.unshift(c);
  writeLocal(list);
}

export async function updateCustomer(id: string, patch: Partial<CustomerRecord>): Promise<void> {
  if (getMongoUri()) {
    await (await collection()).updateOne({ _id: id }, { $set: patch });
    return;
  }
  const list = readLocal().map((c) => (c.id === id ? { ...c, ...patch } : c));
  writeLocal(list);
}

export async function listCustomers(): Promise<PublicCustomer[]> {
  const list = getMongoUri()
    ? (await (await collection()).find({}).sort({ createdAt: -1 }).toArray()).map((d) => strip(d)!)
    : readLocal();
  return list.map(toPublic);
}

export async function deleteCustomer(id: string): Promise<void> {
  if (getMongoUri()) {
    await (await collection()).deleteOne({ _id: id });
    return;
  }
  writeLocal(readLocal().filter((c) => c.id !== id));
}
