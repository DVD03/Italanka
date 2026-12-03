import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";

// Public catalogue reads stay open; anything that reads private data
// (orders, inquiries, dashboard) or changes data needs an admin session.
function apiNeedsAuth(pathname: string, method: string): boolean {
  if (pathname.startsWith("/api/auth/")) return false;
  if (pathname.startsWith("/api/admin") || pathname.startsWith("/api/upload")) return true;

  const isRead = method === "GET" || method === "HEAD";

  // Customers place orders and send inquiries; only admin can read or edit them.
  if (pathname === "/api/orders" || pathname === "/api/inquiries") return method !== "POST";
  if (pathname.startsWith("/api/orders/") || pathname.startsWith("/api/inquiries/")) return true;

  // Catalogue: anyone can read, only admin can change.
  if (/^\/api\/(categories|products|promotions|settings)(\/|$)/.test(pathname)) return !isRead;

  return false;
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const authed = await verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value);

  if (pathname.startsWith("/api/")) {
    if (apiNeedsAuth(pathname, req.method) && !authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.next();
  }

  // Admin pages
  if (pathname === "/admin/login") {
    if (authed) return NextResponse.redirect(new URL("/admin", req.url));
    return NextResponse.next();
  }
  if (!authed) {
    const url = new URL("/admin/login", req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/:path*"],
};
