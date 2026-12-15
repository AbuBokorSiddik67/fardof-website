import { PublicShell } from "@/components/layout/PublicShell";
import { NotFoundContent } from "@/components/public/NotFoundContent";

/**
 * Global not-found boundary for URLs that do not match a route. Public routes
 * use the group-level boundary, which already renders inside PublicShell.
 */
export default function NotFound() {
  return (
    <PublicShell>
      <NotFoundContent />
    </PublicShell>
  );
}
