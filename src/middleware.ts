import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;

  const needsAuth =
    pathname.startsWith("/profile") ||
    pathname.startsWith("/book") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/orders") ||
    pathname.startsWith("/subscription");

  if (needsAuth && !req.auth) {
    const login = new URL("/login", req.url);
    login.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(login);
  }

  if (pathname.startsWith("/admin")) {
    if (!req.auth) {
      const login = new URL("/login", req.url);
      login.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(login);
    }
    const email = req.auth.user?.email?.toLowerCase();
    const admins =
      process.env.ADMIN_EMAILS?.split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean) ?? [];
    const allowed =
      Boolean(req.auth.user?.isAdmin) || (email !== undefined && admins.includes(email));
    if (!allowed) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/profile/:path*",
    "/book/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/subscription/:path*",
    "/admin/:path*",
  ],
};
