import { Link } from "@tanstack/react-router";
import { Check, LayoutDashboard, Store } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { useSession } from "@/lib/auth/session";
import { initials } from "@/lib/format";
import type { Role } from "@/lib/types";

const ROLES: Role[] = ["sales_staff", "store_leader", "admin"];

export function RoleSwitcher() {
  const { user, role, store, setDemoRole, can } = useSession();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-left transition-colors hover:border-primary/40"
        aria-label="Akun dan peran"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-hero text-xs font-bold text-primary-foreground">
          {initials(user.name)}
        </span>
        <span className="hidden flex-col leading-tight sm:flex">
          <span className="text-xs font-bold text-foreground">{user.name}</span>
          <span className="text-[11px] text-primary">{ROLE_LABELS[role]}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center gap-2 font-normal">
          <Store className="size-4 text-primary" />
          <span className="text-xs">{store.name}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">
          Lihat sebagai (mode demo)
        </DropdownMenuLabel>
        {ROLES.map((r) => (
          <DropdownMenuItem key={r} onSelect={() => setDemoRole(r)} className="justify-between">
            {ROLE_LABELS[r]}
            {r === role && <Check className="size-4 text-primary" />}
          </DropdownMenuItem>
        ))}
        {can("admin.access") && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/admin">
                <LayoutDashboard className="size-4" /> Admin Dashboard
              </Link>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
