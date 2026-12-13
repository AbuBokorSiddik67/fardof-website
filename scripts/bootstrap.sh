#!/usr/bin/env bash
set -euo pipefail

PROJECT_NAME="${1:-my-company-site}"

if [ -e "$PROJECT_NAME" ]; then
  echo "Error: '$PROJECT_NAME' already exists. Choose another directory."
  exit 1
fi

pnpm create next-app@latest "$PROJECT_NAME" -- \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --use-pnpm

cd "$PROJECT_NAME"

pnpm add zod @prisma/client
pnpm add -D prisma
pnpm exec prisma init

mkdir -p \
  src/components/ui src/components/layout src/components/public \
  src/components/portfolio src/components/admin src/components/forms \
  src/modules/auth src/modules/users src/modules/services \
  src/modules/portfolio/domain src/modules/portfolio/application \
  src/modules/portfolio/infrastructure src/modules/portfolio/validation \
  src/modules/inquiries src/modules/media src/modules/audit \
  src/lib/validation src/lib/security src/config docs

cat > .env.example <<'EOF'
NODE_ENV=development
APP_URL=http://localhost:3000
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret"
EOF

[ -f .env ] || cp .env.example .env

cat > docs/BOOTSTRAP_NOTES.md <<'EOF'
# Bootstrap Notes

The Next.js application shell and core dependencies are installed.

Next:
1. Configure DATABASE_URL and AUTH_SECRET in .env.
2. Finalize prisma/schema.prisma using the project docs.
3. Select and configure the authentication solution and its required adapter models.
4. Review the generated migration SQL before applying it.
5. Follow docs/DEVELOPMENT_PLAN.md.

This script does not implement authentication, portfolio CMS, or a production-ready database schema.
EOF

echo "Bootstrap complete. Read docs/DEVELOPMENT_PLAN.md and configure .env."
echo "Start the app with: pnpm dev"
