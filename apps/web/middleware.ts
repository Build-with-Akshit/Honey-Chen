import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Intercept all requests to /verify or /api/verify and redirect them to the home page
  if (
    pathname === "/verify" ||
    pathname.startsWith("/verify/") ||
    pathname === "/api/verify" ||
    pathname.startsWith("/api/verify/")
  ) {
    const homeUrl = new URL("/", request.url);
    return NextResponse.redirect(homeUrl, 307);
  }

  // Intercept root /trace and /api/trace index requests and redirect them to the home page
  if (
    pathname === "/trace" ||
    pathname === "/trace/" ||
    pathname === "/api/trace" ||
    pathname === "/api/trace/"
  ) {
    const homeUrl = new URL("/", request.url);
    return NextResponse.redirect(homeUrl, 307);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/verify",
    "/verify/:path*",
    "/api/verify",
    "/api/verify/:path*",
    "/trace",
    "/trace/",
    "/api/trace",
    "/api/trace/",
  ],
};
