import { baseProcedure, createTRPCRouter } from "@/trpc/init";

export const appRouter = createTRPCRouter({
  system: createTRPCRouter({
    ping: baseProcedure.query(() => ({ ok: true })),
  }),
});
