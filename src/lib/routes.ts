export const routes = {
  home: "/",
  signIn: "/sign-in",
  dashboard: "/dashboard",
  admin: "/admin",
  adminUsers: "/admin/users",
  adminPrograms: "/admin/programs",
  adminContentReview: "/admin/content-review",
  profile: "/profile",
  authError: "/error",
} as const;

export const apiRoutes = {
  auth: "/api/auth",
  trpc: "/api/trpc",
} as const;

export const defaultLoginRedirect = routes.dashboard;

export const publicRoutes = [routes.home] as const;
export const dynamicPublicRoutes: readonly string[] = [];
export const authRoutes = [routes.signIn, routes.authError] as const;

export const redirects: readonly { from: string; to: string }[] = [];
