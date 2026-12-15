import { z } from "zod";

/**
 * Normalized admin email. Every auth query uses this schema so the database
 * lookup and the stored value use the same lowercase representation.
 */
export const adminEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address."))
  .pipe(z.string().max(254));

export const signInSchema = z.object({
  email: adminEmailSchema,
  password: z
    .string()
    .min(1, "Enter your password.")
    .max(128, "Password is too long."),
});

export type SignInInput = z.infer<typeof signInSchema>;

/**
 * Password policy for new privileged accounts. Sign-in accepts any existing
 * password so legacy credentials remain usable; newly created or reset
 * passwords must meet this policy.
 */
export const adminPasswordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters.")
  .max(128, "Password must be at most 128 characters.")
  .regex(/[a-z]/, "Password must include a lowercase letter.")
  .regex(/[A-Z]/, "Password must include an uppercase letter.")
  .regex(/[0-9]/, "Password must include a number.");

export const firstSuperAdminSchema = z.object({
  email: adminEmailSchema,
  name: z.string().trim().min(2).max(100),
  password: adminPasswordSchema,
});

export type FirstSuperAdminInput = z.infer<typeof firstSuperAdminSchema>;
