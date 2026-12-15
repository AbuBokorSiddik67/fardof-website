import { execFileSync } from "node:child_process";

import { E2E_DATABASE_URL } from "./env";

/**
 * Playwright global setup. Migrations and seed data are applied by a separate
 * tsx process so Playwright's module loader never needs to evaluate application
 * aliases or generated Prisma code.
 */
export default function globalSetup(): void {
  execFileSync("pnpm", ["exec", "tsx", "e2e/setup-database.ts"], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL },
    stdio: "inherit",
  });
}
