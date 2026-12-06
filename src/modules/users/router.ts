import { db } from "@/db";
import { users } from "@/db/schema";
import { adminProcedure, createTRPCRouter } from "@/trpc/init";
import { asc, desc } from "drizzle-orm";

export const usersRouter = createTRPCRouter({
  list: adminProcedure.query(async () => {
    return db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt), asc(users.name));
  }),
});
