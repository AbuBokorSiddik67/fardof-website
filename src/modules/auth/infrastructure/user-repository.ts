import { prisma } from "@/lib/db";

export interface SignInUser {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string;
}

/**
 * Loads the minimum credentials record for sign-in. Inactive users and users
 * without an assigned role are treated as unknown so they cannot obtain an
 * admin session.
 */
export async function findUserForSignIn(
  email: string,
): Promise<SignInUser | null> {
  const user = await prisma.user.findFirst({
    where: {
      email,
      isActive: true,
      passwordHash: { not: null },
      roles: { some: {} },
    },
    select: {
      id: true,
      email: true,
      name: true,
      passwordHash: true,
    },
  });

  if (!user || !user.passwordHash) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    passwordHash: user.passwordHash,
  };
}
