import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

if (existsSync(".env")) {
  loadEnvFile(".env");
}

const baseDatabaseUrl = process.env.DATABASE_URL;

if (!baseDatabaseUrl) {
  throw new Error("DATABASE_URL is required to run the Playwright suite.");
}

const sourceDatabaseUrl = process.env.E2E_DATABASE_URL ?? baseDatabaseUrl;
const hasExplicitE2eUrl = Boolean(process.env.E2E_DATABASE_URL);
const e2eDatabaseUrl = new URL(sourceDatabaseUrl);
const configuredSchema = e2eDatabaseUrl.searchParams.get("schema");
const e2eSchema = hasExplicitE2eUrl
  ? (configuredSchema ?? process.env.E2E_DATABASE_SCHEMA ?? "e2e")
  : (process.env.E2E_DATABASE_SCHEMA ?? "e2e");

if (!/^[a-z_][a-z0-9_]*$/.test(e2eSchema)) {
  throw new Error("E2E database schema contains unsafe characters.");
}

if (e2eSchema === "public") {
  throw new Error(
    "Refusing to run E2E tests against the public schema. Use a dedicated schema such as `e2e`.",
  );
}

e2eDatabaseUrl.searchParams.set("schema", e2eSchema);

export const E2E_DATABASE_URL = e2eDatabaseUrl.toString();
export const E2E_DATABASE_SCHEMA = e2eSchema;

export const E2E_PORT = Number(process.env.E2E_PORT ?? 3100);
export const E2E_BASE_URL =
  process.env.E2E_BASE_URL ?? `http://127.0.0.1:${E2E_PORT}`;

export const E2E_AUTH_SECRET =
  process.env.AUTH_SECRET ?? "e2e-only-secret-value-not-for-production";

export const E2E_SUPER_ADMIN = {
  email: "e2e-super-admin@example.com",
  name: "E2E Super Admin",
  password: "E2eSuperAdmin123!",
} as const;

export const E2E_EDITOR = {
  email: "e2e-editor@example.com",
  name: "E2E Editor",
  password: "E2eEditorPass123!",
} as const;

export const E2E_AUTH_DIR = "e2e/.auth";
export const E2E_SUPER_ADMIN_STATE = `${E2E_AUTH_DIR}/super-admin.json`;
export const E2E_EDITOR_STATE = `${E2E_AUTH_DIR}/editor.json`;
