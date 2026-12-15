import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

import { defineConfig } from "prisma/config";

// Next.js loads .env automatically, but the Prisma CLI does not. Node's
// built-in loader keeps the CLI and the application on the same variables
// without adding another dependency.
if (existsSync(".env")) {
  loadEnvFile(".env");
}

const databaseUrl = process.env.DATABASE_URL;

// Migrations need a direct (non-pooled) connection on serverless Postgres
// providers. The application runtime keeps using the pooled DATABASE_URL.
const migrationDatabaseUrl =
  process.env.DIRECT_DATABASE_URL ?? databaseUrl;

// `prisma generate` does not need a live database, so keep the datasource
// optional here. Migration, seed, and introspection commands still fail
// clearly when DATABASE_URL is missing.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  ...(migrationDatabaseUrl
    ? { datasource: { url: migrationDatabaseUrl } }
    : {}),
});
