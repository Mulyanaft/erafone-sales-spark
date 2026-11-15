import { Link } from "@tanstack/react-router";
import { ArrowLeft, Menu, ShieldCheck } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { useSession } from "@/lib/auth/session";
import { adminNav } from "@/lib/navigation";
import { RoleSwitcher } from "./RoleSwitcher";
import { AuthGate } from "@/components/auth/AuthGate";

const navLinkClass =
  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground data-[status=active]:bg-secondary data-[status=active]:font-bold data-[status=active]:text-primary";

function AdminNavList({ onNavigate }: { onNavigate?: () => void }) {
  const { can } = useSession();
  return (
    <nav className="space-y-1">
      {adminNav
        .filter((item) => can(item.permission))
        .map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact }}
            onClick={onNavigate}
            className={navLinkClass}
          >
            <item.icon className="size-[18px]" />
            {item.label}
          </Link>
        ))}
      <div className="mt-4 border-t pt-4">
        <Link to="/" onClick={onNavigate} className={navLinkClass}>
          <ArrowLeft className="size-[18px]" /> Aplikasi Sales
        </Link>
      </div>
    </nav>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <AdminFrame>{children}</AdminFrame>
    </AuthGate>
  );
}

function AdminFrame({ children }: { children: ReactNode }) {
  const { role, store } = useSession();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-muted/40">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-sidebar lg:flex">
        <div className="px-5 py-5">
          <Link to="/admin">
            <Logo />
          </Link>
          <Badge variant="soft" className="mt-3 gap-1">
            <ShieldCheck className="size-3" /> Admin Dashboard
          </Badge>
        </div>
        <div className="flex-1 overflow-y-auto px-3">
          <AdminNavList />
        </div>
        <div className="m-3 rounded-2xl border bg-card p-3 text-xs">
          <div className="font-semibold text-foreground">{store.name}</div>
          <div className="text-muted-foreground">Masuk sebagai {ROLE_LABELS[role]}</div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-2 lg:hidden">
              <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Buka menu admin">
                <Menu className="size-5" />
              </Button>
              <Logo compact />
              <span className="text-sm font-bold text-foreground">Admin</span>
            </div>
            <div className="hidden text-sm font-semibold text-foreground lg:block">Admin Dashboard</div>
            <RoleSwitcher />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6">{children}</main>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72">
          <SheetHeader>
            <SheetTitle className="text-left">
              <Logo />
            </SheetTitle>
          </SheetHeader>
          <div className="-mx-3 mt-4">
            <AdminNavList onNavigate={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
