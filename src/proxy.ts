import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  apiRoutes,
  authRoutes,
  defaultLoginRedirect,
  dynamicPublicRoutes,
  publicRoutes,
  redirects,
  routes,
} from "@/lib/routes";

function matchesRoute(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export const proxy = auth((request) => {
  const { nextUrl } = request;
  const { pathname } = nextUrl;

  const redirect = redirects.find(({ from }) => pathname === from);
  if (redirect) {
    return NextResponse.redirect(new URL(redirect.to, nextUrl));
  }

  const isApiRoute =
    matchesRoute(pathname, apiRoutes.auth) ||
    matchesRoute(pathname, apiRoutes.trpc);
  if (isApiRoute) return;

  const isLoggedIn = Boolean(request.auth?.user?.id);
  const isAuthRoute = authRoutes.some((route) => pathname === route);
  const isPublicRoute =
    publicRoutes.some((route) => pathname === route) ||
    dynamicPublicRoutes.some((route) => matchesRoute(pathname, route));

  if (isAuthRoute) {
    if (pathname === routes.authError) return;

    if (isLoggedIn) {
      return NextResponse.redirect(new URL(defaultLoginRedirect, nextUrl));
    }
    return;
  }

  if (
    matchesRoute(pathname, routes.admin) &&
    isLoggedIn &&
    request.auth?.user?.role !== "admin"
  ) {
    return NextResponse.redirect(new URL(routes.dashboard, nextUrl));
  }

  if (!isLoggedIn && !isPublicRoute) {
    const signInUrl = new URL(routes.signIn, nextUrl);
    signInUrl.searchParams.set("redirectto", `${pathname}${nextUrl.search}`);
    return NextResponse.redirect(signInUrl);
  }
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/api/:path*", "/trpc/:path*"],
};
