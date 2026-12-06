import { baseProcedure, createTRPCRouter } from "@/trpc/init";
import { authRouter } from "@/modules/auth/router";

export const appRouter = createTRPCRouter({
  auth: authRouter,
  system: createTRPCRouter({
    ping: baseProcedure.query(() => ({ ok: true })),
  }),
});
