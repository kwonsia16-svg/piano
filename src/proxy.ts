import { NextResponse } from "next/server";
import { auth } from "@/auth";

/**
 * Single-user auth gate. Next.js 16 renamed `middleware.ts` to `proxy.ts`
 * (same hook/semantics, see node_modules/next/dist/docs/.../16-proxy.md).
 */
export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isLoginPage = req.nextUrl.pathname === "/login";

  if (!isLoggedIn && !isLoginPage) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }
  if (isLoggedIn && isLoginPage) {
    return NextResponse.redirect(new URL("/library", req.nextUrl));
  }
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
