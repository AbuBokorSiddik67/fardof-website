import { execFileSync } from "node:child_process";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client";
import { hashPassword } from "../src/modules/auth/infrastructure/password";
import {
  E2E_DATABASE_SCHEMA,
  E2E_DATABASE_URL,
  E2E_EDITOR,
  E2E_SUPER_ADMIN,
} from "./env";

/**
 * Rebuilds the isolated E2E schema and creates deterministic accounts.
 *
 * The public/development schema is never touched: `E2E_DATABASE_URL` is
 * validated in `e2e/env.ts` and this script additionally refuses to drop the
 * `public` schema.
 */
async function resetSchema(): Promise<void> {
  if (E2E_DATABASE_SCHEMA === "public") {
    throw new Error("Refusing to reset the public schema for E2E tests.");
  }

  const url = new URL(E2E_DATABASE_URL);
  url.searchParams.delete("schema");

  const prisma = new PrismaClient({
    adapter: new PrismaPg(
      { connectionString: url.toString() },
      { schema: "public" },
    ),
  });

  try {
    await prisma.$executeRawUnsafe(
      `DROP SCHEMA IF EXISTS "${E2E_DATABASE_SCHEMA}" CASCADE`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

function runPrisma(args: string[]): void {
  execFileSync("pnpm", ["exec", "prisma", ...args], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL },
    stdio: "inherit",
  });
}

async function createAccount(input: {
  email: string;
  name: string;
  password: string;
  roleName: "SUPER_ADMIN" | "EDITOR";
}): Promise<void> {
  const url = new URL(E2E_DATABASE_URL);
  url.searchParams.delete("schema");

  const prisma = new PrismaClient({
    adapter: new PrismaPg(
      { connectionString: url.toString() },
      { schema: E2E_DATABASE_SCHEMA },
    ),
  });

  try {
    const role = await prisma.role.findUnique({
      where: { name: input.roleName },
      select: { id: true },
    });

    if (!role) {
      throw new Error(
        `Role ${input.roleName} was not seeded before creating the E2E account.`,
      );
    }

    const passwordHash = await hashPassword(input.password);

    await prisma.user.upsert({
      where: { email: input.email },
      update: {
        name: input.name,
        passwordHash,
        isActive: true,
        roles: {
          deleteMany: {},
          create: { roleId: role.id },
        },
      },
      create: {
        email: input.email,
        name: input.name,
        passwordHash,
        isActive: true,
        roles: { create: { roleId: role.id } },
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function main(): Promise<void> {
  console.log(`Preparing E2E database schema "${E2E_DATABASE_SCHEMA}"...`);

  await resetSchema();
  runPrisma(["migrate", "deploy"]);
  runPrisma(["db", "seed"]);

  await createAccount({
    ...E2E_SUPER_ADMIN,
    roleName: "SUPER_ADMIN",
  });
  await createAccount({
    ...E2E_EDITOR,
    roleName: "EDITOR",
  });

  console.log("E2E database is ready with Super Admin and Editor accounts.");
}

main().catch((error: unknown) => {
  console.error("E2E database setup failed:", error);
  process.exitCode = 1;
});
