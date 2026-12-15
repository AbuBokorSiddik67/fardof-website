import { existsSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { loadEnvFile } from "node:process";
import path from "node:path";

if (existsSync(".env")) {
  loadEnvFile(".env");
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required for the restore test.");
  process.exit(1);
}

function connectionUrlWithSchema(value: string): {
  url: URL;
  schema: string;
} {
  const url = new URL(value);
  const schema = url.searchParams.get("schema") ?? "public";
  url.searchParams.delete("schema");
  return { url, schema };
}

const { url: sourceUrl, schema } = connectionUrlWithSchema(databaseUrl);
const databaseName = sourceUrl.pathname.replace(/^\//, "");
const maintenanceUrl = sourceUrl.toString();
const temporaryDatabase =
  process.env.RESTORE_TEST_DATABASE ?? `${databaseName}_restore_test`;
const temporaryUrl = new URL(sourceUrl);
temporaryUrl.pathname = `/${temporaryDatabase}`;

function resolveBackupFile(): string {
  if (process.env.BACKUP_FILE) {
    return path.resolve(process.env.BACKUP_FILE);
  }

  const backupDir = path.resolve(process.env.BACKUP_DIR ?? "backups");
  if (!existsSync(backupDir)) {
    throw new Error(
      `No BACKUP_FILE supplied and ${backupDir} does not exist. Run \`pnpm db:backup\` first.`,
    );
  }

  const candidates = readdirSync(backupDir)
    .filter((file) => file.endsWith(".dump"))
    .map((file) => path.join(backupDir, file))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);

  if (candidates.length === 0) {
    throw new Error("No .dump files found. Run `pnpm db:backup` first.");
  }

  return candidates[0];
}

function run(command: string, args: string[]): void {
  execFileSync(command, args, { stdio: "inherit" });
}

function countRows(connection: URL): Record<string, number> {
  if (!/^[a-z_][a-z0-9_]*$/.test(schema)) {
    throw new Error("The database schema name contains unsafe characters.");
  }

  const query =
    'SELECT (SELECT count(*) FROM "Service"), (SELECT count(*) FROM "Project"), (SELECT count(*) FROM "User");';
  const output = execFileSync(
    "psql",
    [
      "--no-psqlrc",
      "--tuples-only",
      "--no-align",
      "--field-separator=,",
      "--dbname",
      connection.toString(),
      "--command",
      query,
    ],
    {
      encoding: "utf8",
      env: { ...process.env, PGOPTIONS: `-c search_path=${schema}` },
    },
  ).trim();

  const [services, projects, users] = output.split(",").map(Number);

  return { services, projects, users };
}

if (process.env.NODE_ENV === "production") {
  console.error("The restore rehearsal must not run in production.");
  process.exit(1);
}

const backupFile = resolveBackupFile();

console.log(`Backup file: ${backupFile}`);
console.log(`Creating isolated restore database "${temporaryDatabase}"...`);

run("dropdb", ["--if-exists", "--maintenance-db", maintenanceUrl, temporaryDatabase]);
run("createdb", ["--maintenance-db", maintenanceUrl, temporaryDatabase]);

try {
  run("pg_restore", [
    "--clean",
    "--if-exists",
    "--no-owner",
    "--no-privileges",
    "--dbname",
    temporaryUrl.toString(),
    backupFile,
  ]);

  const sourceCounts = countRows(sourceUrl);
  const restoredCounts = countRows(temporaryUrl);

  console.log("Source row counts:", sourceCounts);
  console.log("Restored row counts:", restoredCounts);

  if (JSON.stringify(sourceCounts) !== JSON.stringify(restoredCounts)) {
    throw new Error("Restored row counts do not match the source database.");
  }

  console.log("Restore verified: row counts match the source database.");
} finally {
  run("dropdb", ["--if-exists", "--maintenance-db", maintenanceUrl, temporaryDatabase]);
  console.log(`Removed temporary database "${temporaryDatabase}".`);
}
