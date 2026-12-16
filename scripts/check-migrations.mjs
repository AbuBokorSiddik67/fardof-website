import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const migrationsDir = path.resolve("prisma", "migrations");
const override = process.env.ALLOW_DESTRUCTIVE_MIGRATION === "true";

const destructivePatterns = [
  /\bDROP\s+(?:TABLE|COLUMN|SCHEMA|TYPE|CONSTRAINT|INDEX|VIEW|SEQUENCE|FUNCTION|TRIGGER)\b/gi,
  /\bTRUNCATE\b/gi,
  /\bDELETE\s+FROM\b/gi,
  /\bRENAME\s+(?:COLUMN|CONSTRAINT|TO)\b/gi,
  /\bALTER\s+(?:COLUMN|TYPE)\b[^;]{0,300}\bTYPE\b/gi,
];

const findings = [];
let migrationCount = 0;

for (const entry of readdirSync(migrationsDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;

  const migrationFile = path.join(migrationsDir, entry.name, "migration.sql");
  let sql;

  try {
    sql = readFileSync(migrationFile, "utf8");
  } catch {
    continue;
  }

  migrationCount += 1;

  // Remove comments and normalize whitespace so statements split over
  // multiple lines cannot bypass the destructive-SQL guard.
  const normalized = sql
    .replace(/--[^\n]*/g, " ")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\s+/g, " ");

  for (const pattern of destructivePatterns) {
    pattern.lastIndex = 0;
    let match;

    while ((match = pattern.exec(normalized)) !== null) {
      findings.push({
        migration: entry.name,
        statement: match[0].replace(/\s+/g, " ").trim(),
      });
    }
  }
}

if (findings.length === 0) {
  console.log(
    `[migrations] No destructive SQL detected in ${migrationCount} migration(s).`,
  );
  process.exit(0);
}

console.error("[migrations] Destructive SQL detected:");
for (const finding of findings) {
  console.error(
    `  ${finding.migration}: ${finding.statement.slice(0, 200)}`,
  );
}

if (override) {
  console.warn(
    "[migrations] Continuing because ALLOW_DESTRUCTIVE_MIGRATION=true.",
  );
  process.exit(0);
}

console.error(
  "[migrations] Review the data migration plan, take a backup, then set ALLOW_DESTRUCTIVE_MIGRATION=true for this deployment if the loss is intentional.",
);
process.exit(1);
