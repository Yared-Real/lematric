import { baseProcedure, createTRPCRouter } from "@/trpc/init";
import { authRouter } from "@/modules/auth/router";
import { usersRouter } from "@/modules/users/router";

export const appRouter = createTRPCRouter({
  auth: authRouter,
  users: usersRouter,
  system: createTRPCRouter({
    ping: baseProcedure.query(() => ({ ok: true })),
  }),
});
