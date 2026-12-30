import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const ROLE_BASE_PATHS = new Set([
  "/dashboard/student",
  "/dashboard/moderator",
  "/dashboard/admin",
]);

function buildSignInRedirect(request) {
  const { pathname, search } = request.nextUrl;
  const signInUrl = new URL("/sign-in", request.url);
  const callbackTarget = `${pathname}${search}`;
  if (callbackTarget && callbackTarget !== "/") {
    signInUrl.searchParams.set("callbackUrl", callbackTarget);
  }
  return NextResponse.redirect(signInUrl);
}

export function proxy(request) {
  const { pathname, searchParams } = request.nextUrl;
  const sessionCookie = getSessionCookie(request);

  if (pathname.startsWith("/api/")) {
    if (
      pathname === "/api/course-applications" &&
      request.method === "GET"
    ) {
      return NextResponse.next();
    }

    if (!sessionCookie) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      );
    }

    return NextResponse.next();
  }

  if (pathname.startsWith("/dashboard")) {
    if (!sessionCookie) {
      return buildSignInRedirect(request);
    }

    const normalizedPath =
      pathname.length > 1 && pathname.endsWith("/")
        ? pathname.slice(0, -1)
        : pathname;

    if (ROLE_BASE_PATHS.has(normalizedPath)) {
      return NextResponse.redirect(
        new URL(`${normalizedPath}/overview`, request.url)
      );
    }

    return NextResponse.next();
  }

  if (pathname === "/course" && searchParams.has("apply")) {
    if (!sessionCookie) {
      return buildSignInRedirect(request);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/course",
    "/api/profile",
    "/api/members/:path*",
    "/api/moderator-applications",
    "/api/course-applications",
  ],
};
