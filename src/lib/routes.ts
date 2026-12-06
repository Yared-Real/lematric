export const routes = {
  home: "/",
  signIn: "/sign-in",
  dashboard: "/dashboard",
  studentProgram: (programId: string) => `/programs/${programId}`,
  studentRetake: (programId: string) => `/programs/${programId}/retake`,
  studentLesson: (lessonId: string) => `/lessons/${lessonId}`,
  admin: "/admin",
  adminUsers: "/admin/users",
  adminPrograms: "/admin/programs",
  adminProgramDetail: (programId: string) => `/admin/programs/${programId}`,
  adminContentReview: "/admin/content-review",
  adminQuestionEdit: (questionId: string) =>
    `/admin/content-review/${questionId}`,
  adminQuestionNew: (moduleId?: string, lessonId?: string) => {
    const params = new URLSearchParams();
    if (moduleId) params.set("moduleId", moduleId);
    if (lessonId) params.set("lessonId", lessonId);
    const query = params.toString();
    return query
      ? `/admin/content-review/new?${query}`
      : "/admin/content-review/new";
  },
  adminModulePreview: (moduleId: string) =>
    `/admin/content-review/preview/${moduleId}`,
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
