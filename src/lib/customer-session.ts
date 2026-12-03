import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE,
  CUSTOMER_SESSION_MAX_AGE,
  createCustomerToken,
  findCustomerById,
  readCustomerToken,
  type CustomerRecord,
} from "./customers";

export async function getCurrentCustomer(): Promise<CustomerRecord | null> {
  const store = await cookies();
  const id = readCustomerToken(store.get(CUSTOMER_COOKIE)?.value);
  if (!id) return null;
  return findCustomerById(id);
}

export function setCustomerCookie(res: NextResponse, customerId: string): NextResponse {
  res.cookies.set(CUSTOMER_COOKIE, createCustomerToken(customerId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: CUSTOMER_SESSION_MAX_AGE,
  });
  return res;
}

export function clearCustomerCookie(res: NextResponse): NextResponse {
  res.cookies.set(CUSTOMER_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
