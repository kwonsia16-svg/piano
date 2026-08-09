import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { GOOGLE_OAUTH_SCOPES } from "@/lib/constants";
import { saveGoogleRefreshToken } from "@/lib/kv";

/**
 * Single-user auth gate (see plan doc section 3): only the Google account
 * matching ALLOWED_GOOGLE_EMAIL may sign in. The refresh token obtained on
 * first consent is persisted to Redis (not just the session JWT) so
 * server-side Drive/Sheets calls work independent of an active browser
 * session — see lib/google/client.ts.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      authorization: {
        params: {
          access_type: "offline",
          prompt: "consent",
          scope: GOOGLE_OAUTH_SCOPES.join(" "),
        },
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    async signIn({ profile }) {
      const allowed = process.env.ALLOWED_GOOGLE_EMAIL;
      if (!allowed) return false;
      return profile?.email?.toLowerCase() === allowed.toLowerCase();
    },
    async jwt({ token, account }) {
      // Google only sends refresh_token on the very first consent grant.
      if (account?.refresh_token) {
        await saveGoogleRefreshToken(account.refresh_token);
      }
      return token;
    },
    async session({ session }) {
      return session;
    },
  },
});
