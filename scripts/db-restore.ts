import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { loadEnvFile } from "node:process";

if (existsSync(".env")) {
  loadEnvFile(".env");
}

function withoutSchema(value: string): URL {
  const url = new URL(value);
  url.searchParams.delete("schema");
  return url;
}

const sourceUrl = process.env.DATABASE_URL;
const restoreUrl = process.env.RESTORE_DATABASE_URL;
const backupFile = process.env.BACKUP_FILE;

if (process.env.NODE_ENV === "production" && process.env.ALLOW_PRODUCTION_RESTORE !== "true") {
  console.error(
    "Refusing to restore while NODE_ENV=production. Set ALLOW_PRODUCTION_RESTORE=true only after a verified backup and an approved maintenance window.",
  );
  process.exit(1);
}

if (!restoreUrl) {
  console.error(
    "RESTORE_DATABASE_URL is required. Point it at an isolated restore database, never at the application database.",
  );
  process.exit(1);
}

if (!backupFile || !existsSync(backupFile)) {
  console.error("BACKUP_FILE must point to an existing pg_dump custom-format file.");
  process.exit(1);
}

if (sourceUrl && withoutSchema(sourceUrl).toString() === withoutSchema(restoreUrl).toString()) {
  console.error(
    "RESTORE_DATABASE_URL must not be the same database as DATABASE_URL. Create an isolated restore target first.",
  );
  process.exit(1);
}

console.log(`Restoring ${backupFile} into ${withoutSchema(restoreUrl).pathname}...`);

execFileSync(
  "pg_restore",
  [
    "--clean",
    "--if-exists",
    "--no-owner",
    "--no-privileges",
    "--dbname",
    withoutSchema(restoreUrl).toString(),
    backupFile,
  ],
  { stdio: "inherit" },
);

console.log("Restore complete.");
