import React from "react";
import { connection } from "next/server";

import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminActor } from "@/modules/auth/application/current-actor";

// The admin area is request-dependent and must never be prerendered into a
// shared static shell.
export const instant = false;

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Force request-time rendering before Auth.js reads request state. Without
  // this, Next.js may try to prerender the admin shell and flag the session
  // cookie/crypto access as unstable under Cache Components.
  await connection();

  const actor = await requireAdminActor();

  return <AdminShell actor={actor}>{children}</AdminShell>;
}
