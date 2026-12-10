import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const authRoutes = ["/login", "/register", "/auth"];
const passwordRoutes = ["/reset-password", "/forgot-password"];
// "/" must match exactly. A prefix match on "/" would make every page public.
const exactPublicRoutes = ["/"];
const prefixPublicRoutes = ["/research-graph", "/why", "/features", "/workflow", "/terms"];

function isPublic(pathName: string) {
  return (
    exactPublicRoutes.includes(pathName) ||
    [...authRoutes, ...passwordRoutes, ...prefixPublicRoutes].some((route) => pathName.startsWith(route))
  );
}

export default function authMiddleware(request: NextRequest) {
  const pathName = request.nextUrl.pathname;
  if (pathName.startsWith("/_next") || pathName.startsWith("/favicon.ico")) {
    return NextResponse.next();
  }

  // Cheap cookie check. The real check happens in Convex, which rejects calls without a valid token.
  const hasSession = Boolean(getSessionCookie(request));

  if (!hasSession) {
    return isPublic(pathName) ? NextResponse.next() : NextResponse.redirect(new URL("/login", request.url));
  }

  // Signed-in people go to the dashboard from the sign-in pages and the landing page
  if (authRoutes.some((r) => pathName.startsWith(r)) || pathName === "/") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$|.*\\.svg$|.*\\.mp4$|.*\\.jpg$).*)'],
};
