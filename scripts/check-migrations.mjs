import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const migrationsDir = path.resolve("prisma", "migrations");
const override = process.env.ALLOW_DESTRUCTIVE_MIGRATION === "true";

const destructivePatterns = [
  /\bDROP\s+TABLE\b/gi,
  /\bDROP\s+COLUMN\b/gi,
  /\bDROP\s+SCHEMA\b/gi,
  /\bTRUNCATE\b/gi,
  /\bDELETE\s+FROM\b/gi,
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
  const lines = sql.split("\n");

  lines.forEach((line, index) => {
    for (const pattern of destructivePatterns) {
      pattern.lastIndex = 0;
      if (pattern.test(line)) {
        findings.push({
          migration: entry.name,
          line: index + 1,
          sql: line.trim(),
        });
      }
    }
  });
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
    `  ${finding.migration}:${finding.line}: ${finding.sql.slice(0, 200)}`,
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
