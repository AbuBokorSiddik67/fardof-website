"use client";

import { useActionState } from "react";

import { signInAction, type SignInState } from "@/app/admin/actions";
import { Button } from "@/components/ui";

const inputStyles =
  "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-soft disabled:bg-slate-50";

export function SignInForm() {
  const [state, action, pending] = useActionState<SignInState | undefined, FormData>(
    signInAction,
    undefined,
  );

  return (
    <form action={action} className="space-y-5" noValidate>
      {state?.error && (
        <div
          id="sign-in-error"
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className={inputStyles}
          aria-describedby={state?.error ? "sign-in-error" : undefined}
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={128}
          className={inputStyles}
          aria-describedby={state?.error ? "sign-in-error" : undefined}
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={pending}
      >
        {pending ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-xs leading-relaxed text-slate-500">
        Access is limited to authorized staff. Repeated failed attempts are
        rate-limited.
      </p>
    </form>
  );
}
