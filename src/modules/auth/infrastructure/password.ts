import { hash, verify } from "@node-rs/argon2";

/**
 * Argon2id parameters follow the OWASP minimum recommendation for password
 * storage (19 MiB memory, 2 iterations, parallelism 1). The library provides
 * the algorithm; we never implement password hashing ourselves.
 */
const PASSWORD_HASH_OPTIONS = {
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
} as const;

/**
 * A fixed hash used only when the supplied email does not match an account.
 * Verifying against it keeps the failed-sign-in code path close to the
 * successful path, reducing email-enumeration timing signals.
 */
export const DUMMY_PASSWORD_HASH =
  "$argon2id$v=19$m=19456,t=2,p=1$Yb6FP4y5gd+h+Lp+KztOHw$fh4mq/YJ6Twa5t8W4C80J11FslIRLJvDjn+JV8i2fsI";

export async function hashPassword(password: string): Promise<string> {
  return hash(password, PASSWORD_HASH_OPTIONS);
}

export async function verifyPassword(
  passwordHash: string,
  password: string,
): Promise<boolean> {
  if (!passwordHash) {
    return false;
  }

  try {
    return await verify(passwordHash, password);
  } catch {
    // Malformed or unsupported hashes must fail closed without leaking details.
    return false;
  }
}
