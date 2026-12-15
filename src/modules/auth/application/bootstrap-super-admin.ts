import type { Prisma } from "@generated/prisma/client";
import { recordAuditEvent } from "@/modules/audit/application/record-audit-event";
import { hashPassword } from "@/modules/auth/infrastructure/password";
import { ROLE_NAMES } from "@/modules/auth/domain/permissions";
import { firstSuperAdminSchema } from "@/modules/auth/validation/credentials";

export class BootstrapError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BootstrapError";
  }
}

export interface CreatedSuperAdmin {
  userId: string;
  email: string;
  role: string;
}

export interface BootstrapSuperAdminOptions {
  /** Injected in tests; production uses the Argon2id implementation. */
  hashPassword?: (password: string) => Promise<string>;
}

/**
 * Creates the first Super Admin inside a caller-supplied transaction.
 *
 * This is deliberately not connected to any HTTP route or public sign-up
 * flow. It refuses to run when a Super Admin already exists or when the
 * identity seed has not been applied, which keeps the bootstrap path a
 * one-time controlled operation.
 */
export async function createFirstSuperAdmin(
  input: unknown,
  client: Prisma.TransactionClient,
  options: BootstrapSuperAdminOptions = {},
): Promise<CreatedSuperAdmin> {
  const parsed = firstSuperAdminSchema.parse(input);
  const hash = options.hashPassword ?? hashPassword;

  const role = await client.role.findUnique({
    where: { name: ROLE_NAMES.SUPER_ADMIN },
    select: {
      id: true,
      _count: { select: { permissions: true } },
    },
  });

  if (!role) {
    throw new BootstrapError(
      "The SUPER_ADMIN role does not exist. Run the identity seed before creating the first admin.",
    );
  }

  if (role._count.permissions === 0) {
    throw new BootstrapError(
      "The SUPER_ADMIN role has no permissions. Run the identity seed before creating the first admin.",
    );
  }

  const existingSuperAdmins = await client.userRole.count({
    where: { roleId: role.id },
  });

  if (existingSuperAdmins > 0) {
    throw new BootstrapError(
      "A Super Admin already exists. Use the admin user-management workflow instead of the bootstrap command.",
    );
  }

  const existingUser = await client.user.findUnique({
    where: { email: parsed.email },
    select: { id: true },
  });

  if (existingUser) {
    throw new BootstrapError(
      "An account with this email already exists. The bootstrap command will not modify or escalate it.",
    );
  }

  const passwordHash = await hash(parsed.password);

  const user = await client.user.create({
    data: {
      email: parsed.email,
      name: parsed.name,
      passwordHash,
      isActive: true,
    },
    select: { id: true, email: true },
  });

  await client.userRole.create({
    data: {
      userId: user.id,
      roleId: role.id,
    },
  });

  await recordAuditEvent(
    {
      action: "USER_CREATED",
      entityType: "User",
      entityId: user.id,
      metadata: { role: ROLE_NAMES.SUPER_ADMIN, setup: "first_super_admin" },
    },
    client,
  );

  return {
    userId: user.id,
    email: user.email,
    role: ROLE_NAMES.SUPER_ADMIN,
  };
}
