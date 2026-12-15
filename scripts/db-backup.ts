import { existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { loadEnvFile } from "node:process";
import path from "node:path";

if (existsSync(".env")) {
  loadEnvFile(".env");
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required to create a backup.");
  process.exit(1);
}

const url = new URL(databaseUrl);
const schema = url.searchParams.get("schema") ?? "public";
url.searchParams.delete("schema");

const databaseName = url.pathname.replace(/^\//, "");
const backupDir = path.resolve(process.env.BACKUP_DIR ?? "backups");
const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const fileName = `${databaseName}-${schema}-${timestamp}.dump`;
const filePath = path.join(backupDir, fileName);

mkdirSync(backupDir, { recursive: true });

console.log(`Backing up ${databaseName} schema "${schema}" to ${filePath}...`);

execFileSync(
  "pg_dump",
  [
    "--format=custom",
    "--compress=9",
    "--no-owner",
    "--no-privileges",
    `--schema=${schema}`,
    `--file=${filePath}`,
    url.toString(),
  ],
  { stdio: "inherit" },
);

console.log(`Backup complete: ${filePath}`);
