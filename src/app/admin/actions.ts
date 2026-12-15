"use server";

import { unstable_rethrow } from "next/navigation";
import { AuthError } from "next-auth";

import { logServerError } from "@/lib/api/http";
import { signIn, signOut } from "@/modules/auth/auth";
import { signInSchema } from "@/modules/auth/validation/credentials";

export interface SignInState {
  error?: string;
}

/**
 * Credentials sign-in transport adapter. Validation, rate limiting, password
 * verification, and session creation happen server-side in Auth.js; this
 * action only normalizes input and returns a generic failure message.
 */
export async function signInAction(
  _previousState: SignInState | undefined,
  formData: FormData,
): Promise<SignInState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Enter a valid email address and password." };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/admin",
    });
  } catch (error) {
    // Auth.js redirects on success by throwing a framework redirect. Let it
    // through before interpreting authentication failures.
    unstable_rethrow(error);

    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }

    logServerError("admin-sign-in", error);
    return { error: "Unable to sign in right now. Please try again." };
  }

  return {};
}

/**
 * Clears the encrypted session cookie and returns to the sign-in page. Sign-out
 * is safe to invoke without a valid session; Auth.js simply clears any cookie.
 */
export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/admin/sign-in" });
}
