import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { getClientIp } from "@/lib/api/http";
import { getServerEnv } from "@/lib/env";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  DUMMY_PASSWORD_HASH,
  verifyPassword,
} from "@/modules/auth/infrastructure/password";
import { findUserForSignIn } from "@/modules/auth/infrastructure/user-repository";
import { signInSchema } from "@/modules/auth/validation/credentials";

const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;
const SESSION_UPDATE_AGE_SECONDS = 15 * 60;
const SIGN_IN_WINDOW_MS = 15 * 60 * 1000;
const SIGN_IN_LIMIT_PER_IDENTITY = 5;
const SIGN_IN_LIMIT_PER_IP = 25;

// Production must be served over HTTPS, so session cookies are Secure there.
// Deriving this from APP_URL keeps local `pnpm start` over http://localhost
// usable while still failing closed on the documented https production URL.
const useSecureCookies = getServerEnv().APP_URL.startsWith("https://");

/**
 * Auth.js (NextAuth v5) with a Credentials provider and encrypted JWT session
 * cookies. Public registration does not exist: the only way to create the
 * first account is the controlled `pnpm admin:create` setup script, and
 * subsequent users are managed by a Super Admin in the CMS.
 *
 * Authorization is not stored in the token. Every protected request re-reads
 * the actor's roles and permissions from PostgreSQL, so deactivation and role
 * changes take effect immediately.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  useSecureCookies,
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
    updateAge: SESSION_UPDATE_AGE_SECONDS,
  },
  pages: {
    signIn: "/admin/sign-in",
    error: "/admin/sign-in",
  },
  callbacks: {
    session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub;
      }

      return session;
    },
  },
  providers: [
    Credentials({
      name: "Admin credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = signInSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;
        const clientIp = getClientIp(request.headers);

        const identityLimit = checkRateLimit(`signin:${clientIp}:${email}`, {
          limit: SIGN_IN_LIMIT_PER_IDENTITY,
          windowMs: SIGN_IN_WINDOW_MS,
        });
        const ipLimit = checkRateLimit(`signin-ip:${clientIp}`, {
          limit: SIGN_IN_LIMIT_PER_IP,
          windowMs: SIGN_IN_WINDOW_MS,
        });

        // Return the same generic failure for rate-limited and invalid
        // credential attempts so neither path reveals account state.
        if (!identityLimit.allowed || !ipLimit.allowed) {
          return null;
        }

        const user = await findUserForSignIn(email);

        if (!user) {
          await verifyPassword(DUMMY_PASSWORD_HASH, password);
          return null;
        }

        const passwordMatches = await verifyPassword(
          user.passwordHash,
          password,
        );

        if (!passwordMatches) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],
});
