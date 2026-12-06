import { baseProcedure, createTRPCRouter } from "@/trpc/init";
import { authRouter } from "@/modules/auth/router";
import { contentReviewRouter } from "@/modules/content-review/router";
import { programsRouter } from "@/modules/programs/router";
import { usersRouter } from "@/modules/users/router";

export const appRouter = createTRPCRouter({
  auth: authRouter,
  users: usersRouter,
  programs: programsRouter,
  contentReview: contentReviewRouter,
  system: createTRPCRouter({
    ping: baseProcedure.query(() => ({ ok: true })),
  }),
});
