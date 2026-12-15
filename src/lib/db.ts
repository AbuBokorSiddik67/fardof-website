import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@generated/prisma/client";
import { getServerEnv } from "@/lib/env";

// This module must only be imported from server code. Client components must
// call application/query modules through server boundaries instead.

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient(): PrismaClient {
  const { DATABASE_URL } = getServerEnv();
  const url = new URL(DATABASE_URL);
  const schema = url.searchParams.get("schema") ?? "public";
  url.searchParams.delete("schema");

  const adapter = new PrismaPg({ connectionString: url.toString() }, { schema });

  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
