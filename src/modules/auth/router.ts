import { db } from "@/db";
import { users } from "@/db/schema";
import { protectedProcedure, createTRPCRouter } from "@/trpc/init";
import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { updateProfileSchema } from "./schema";

export const authRouter = createTRPCRouter({
  profile: protectedProcedure.query(async ({ ctx }) => {
    const [profile] = await db
      .select({
        email: users.email,
        name: users.name,
        avatarUrl: users.avatarUrl,
      })
      .from(users)
      .where(eq(users.id, ctx.session.user.id))
      .limit(1);

    if (!profile) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Profile not found." });
    }

    return profile;
  }),

  updateProfile: protectedProcedure
    .input(updateProfileSchema)
    .mutation(async ({ ctx, input }) => {
      const [profile] = await db
        .update(users)
        .set({ name: input.name })
        .where(eq(users.id, ctx.session.user.id))
        .returning({
          email: users.email,
          name: users.name,
          avatarUrl: users.avatarUrl,
        });

      if (!profile) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Profile not found." });
      }

      return profile;
    }),
});
