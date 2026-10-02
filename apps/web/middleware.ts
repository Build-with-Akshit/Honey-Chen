import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Intercept root index requests to /trace, /verify, /api/verify, /api/trace and redirect them to home
  if (
    pathname === "/trace" ||
    pathname === "/trace/" ||
    pathname === "/verify" ||
    pathname === "/verify/" ||
    pathname === "/api/verify" ||
    pathname === "/api/verify/" ||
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
    "/trace",
    "/trace/",
    "/verify",
    "/verify/",
    "/api/verify",
    "/api/verify/",
    "/api/trace",
    "/api/trace/",
  ],
};
