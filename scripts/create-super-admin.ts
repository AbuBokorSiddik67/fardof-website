import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client";
import {
  BootstrapError,
  createFirstSuperAdmin,
} from "../src/modules/auth/application/bootstrap-super-admin";
import { firstSuperAdminSchema } from "../src/modules/auth/validation/credentials";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  loadEnvFile(".env");
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required to create the first Super Admin.");
  process.exit(1);
}

const url = new URL(databaseUrl);
const schema = url.searchParams.get("schema") ?? "public";
url.searchParams.delete("schema");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: url.toString() }, { schema }),
});

async function main(): Promise<void> {
  const input = {
    email: process.env.SUPER_ADMIN_EMAIL,
    name: process.env.SUPER_ADMIN_NAME,
    password: process.env.SUPER_ADMIN_PASSWORD,
  };

  if (!input.email || !input.name || !input.password) {
    throw new BootstrapError(
      "SUPER_ADMIN_EMAIL, SUPER_ADMIN_NAME, and SUPER_ADMIN_PASSWORD must be set for this command.",
    );
  }

  const parsed = firstSuperAdminSchema.safeParse(input);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`)
      .join("\n");
    throw new BootstrapError(`Invalid Super Admin input:\n${details}`);
  }

  const result = await prisma.$transaction((transaction) =>
    createFirstSuperAdmin(parsed.data, transaction),
  );

  console.log(`Super Admin created for ${result.email} (${result.role}).`);
}

main()
  .catch((error: unknown) => {
    if (error instanceof BootstrapError) {
      console.error(error.message);
    } else {
      console.error("Failed to create the first Super Admin.");
      if (process.env.NODE_ENV !== "production") {
        console.error(error);
      }
    }
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
