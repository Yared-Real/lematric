export const routes = {
  home: "/",
  signIn: "/sign-in",
  authError: "/error",
} as const;

export const apiRoutes = {
  auth: "/api/auth",
  trpc: "/api/trpc",
} as const;

export const defaultLoginRedirect = routes.home;

export const publicRoutes = [routes.home] as const;
export const dynamicPublicRoutes: readonly string[] = [];
export const authRoutes = [routes.signIn, routes.authError] as const;

export const redirects: readonly { from: string; to: string }[] = [];
