import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Permission } from "@/lib/auth/roles";
import { useSession } from "@/lib/auth/session";
import { AccessDenied } from "./index";

/**
 * UI-level gate only. Real enforcement must happen on the server/database
 * once a backend is connected — never rely on this for security.
 */
export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { can, hydrated } = useSession();
  if (!hydrated) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  if (!can(permission)) return <AccessDenied />;
  return <>{children}</>;
}
