import { Link } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Store } from "lucide-react";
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

/** Account menu: shows the signed-in user, role, store, and sign-out. */
export function RoleSwitcher() {
  const { user, role, store, can, signOut } = useSession();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-left transition-colors hover:border-primary/40"
        aria-label="Akun"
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
        <DropdownMenuLabel className="font-normal">
          <div className="text-sm font-semibold text-foreground">{user.name}</div>
          <div className="text-xs text-muted-foreground">{user.email} · {ROLE_LABELS[role]}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="flex items-center gap-2 font-normal">
          <Store className="size-4 text-primary" />
          <span className="text-xs">{store.name}</span>
        </DropdownMenuLabel>
        {can("admin.access") && (
          <DropdownMenuItem asChild>
            <Link to="/admin">
              <LayoutDashboard className="size-4" /> Admin Dashboard
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOut()}>
          <LogOut className="size-4" /> Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
