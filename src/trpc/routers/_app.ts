import { baseProcedure, createTRPCRouter } from "@/trpc/init";
import { authRouter } from "@/modules/auth/router";
import { contentReviewRouter } from "@/modules/content-review/router";
import { programsRouter } from "@/modules/programs/router";
import { usersRouter } from "@/modules/users/router";
import { learningRouter } from "@/modules/learning/router";

export const appRouter = createTRPCRouter({
  auth: authRouter,
  users: usersRouter,
  programs: programsRouter,
  learning: learningRouter,
  contentReview: contentReviewRouter,
  system: createTRPCRouter({
    ping: baseProcedure.query(() => ({ ok: true })),
  }),
});
