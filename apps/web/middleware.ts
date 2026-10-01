import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Intercept root index requests to /verify, /api/verify, /trace, /api/trace and redirect them to home
  if (
    pathname === "/verify" ||
    pathname === "/verify/" ||
    pathname === "/api/verify" ||
    pathname === "/api/verify/" ||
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
    "/verify/",
    "/api/verify",
    "/api/verify/",
    "/trace",
    "/trace/",
    "/api/trace",
    "/api/trace/",
  ],
};
