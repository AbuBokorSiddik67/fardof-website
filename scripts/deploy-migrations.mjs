import { spawnSync } from "node:child_process";

const isVercelProduction = process.env.VERCEL_ENV === "production";
const isForced = process.env.RUN_DB_MIGRATIONS === "true";

if (!isVercelProduction && !isForced) {
  console.log(
    "[deploy] Skipping database migrations (not a production deployment).",
  );
  process.exit(0);
}

if (!process.env.DATABASE_URL && !process.env.DIRECT_DATABASE_URL) {
  console.error(
    "[deploy] DATABASE_URL or DIRECT_DATABASE_URL is required to run production migrations.",
  );
  process.exit(1);
}

console.log("[deploy] Applying pending Prisma migrations.");

const result = spawnSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
  stdio: "inherit",
  env: process.env,
});

if (result.error) {
  console.error(`[deploy] Failed to start Prisma migrations: ${result.error.message}`);
  process.exit(1);
}

process.exit(result.status ?? 1);
