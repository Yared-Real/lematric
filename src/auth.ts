import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { routes } from "@/lib/routes";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const {
  auth,
  signIn,
  signOut,
  handlers: { GET, POST },
} = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: routes.signIn,
    error: routes.authError,
  },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google" || !profile?.email) return false;

      await db
        .insert(users)
        .values({
          email: profile.email,
          name: profile.name,
          avatarUrl: profile.picture,
          role: "student",
        })
        .onConflictDoUpdate({
          target: users.email,
          set: { avatarUrl: profile.picture },
        });

      return true;
    },
    async jwt({ token }) {
      if (!token.email) return token;

      const [user] = await db
        .select({
          id: users.id,
          role: users.role,
          name: users.name,
          avatarUrl: users.avatarUrl,
        })
        .from(users)
        .where(eq(users.email, token.email))
        .limit(1);

      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.name = user.name;
        token.picture = user.avatarUrl;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.role = String(token.role) === "admin" ? "admin" : "student";
      }

      return session;
    },
  },
});
