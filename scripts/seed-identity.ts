import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client";
import { seedIdentityAndAccess } from "../prisma/seed-identity";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  loadEnvFile(".env");
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required to seed identity and access.");
  process.exit(1);
}

const url = new URL(databaseUrl);
const schema = url.searchParams.get("schema") ?? "public";
url.searchParams.delete("schema");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: url.toString() }, { schema }),
});

seedIdentityAndAccess(prisma)
  .then(async () => {
    const [permissionCount, roleCount] = await Promise.all([
      prisma.permission.count(),
      prisma.role.count(),
    ]);
    console.log(
      `Identity seed complete: ${permissionCount} permissions, ${roleCount} roles. No content rows were changed.`,
    );
  })
  .catch((error: unknown) => {
    console.error("Identity seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
