// Admin session helpers. Works in both Edge (middleware) and Node (route handlers)
// because it only uses the Web Crypto API.

export const ADMIN_COOKIE = "italanka_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);
}

function sessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `italanka:${process.env.ADMIN_USERNAME ?? ""}:${process.env.ADMIN_PASSWORD ?? ""}`
  );
}

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmac(message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(sessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return toHex(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(): Promise<string> {
  const expires = Date.now() + SESSION_MAX_AGE * 1000;
  return `${expires}.${await hmac(`admin.${expires}`)}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token || !adminConfigured()) return false;
  const [expStr, sig] = token.split(".");
  const expires = Number(expStr);
  if (!expires || !sig || expires < Date.now()) return false;
  return safeEqual(sig, await hmac(`admin.${expires}`));
}

export async function checkCredentials(username: string, password: string): Promise<boolean> {
  if (!adminConfigured()) return false;
  // Compare HMACs so the check takes the same time whatever the input.
  const [u1, u2, p1, p2] = await Promise.all([
    hmac(`u.${username}`),
    hmac(`u.${process.env.ADMIN_USERNAME}`),
    hmac(`p.${password}`),
    hmac(`p.${process.env.ADMIN_PASSWORD}`),
  ]);
  return safeEqual(u1, u2) && safeEqual(p1, p2);
}
