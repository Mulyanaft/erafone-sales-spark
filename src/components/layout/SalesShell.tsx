import { Link } from "@tanstack/react-router";
import { LayoutDashboard, MapPin, Menu } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useSession } from "@/lib/auth/session";
import { MOBILE_PRIMARY, salesNav } from "@/lib/navigation";
import { RoleSwitcher } from "./RoleSwitcher";
import { AuthGate } from "@/components/auth/AuthGate";

const navLinkClass =
  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground data-[status=active]:bg-secondary data-[status=active]:font-bold data-[status=active]:text-primary";

export function SalesShell({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <SalesFrame>{children}</SalesFrame>
    </AuthGate>
  );
}

function SalesFrame({ children }: { children: ReactNode }) {
  const { store, can } = useSession();
  const [moreOpen, setMoreOpen] = useState(false);
  const primary = salesNav.filter((n) => (MOBILE_PRIMARY as readonly string[]).includes(n.to));
  const more = salesNav.filter((n) => !(MOBILE_PRIMARY as readonly string[]).includes(n.to));

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-sidebar lg:flex">
        <div className="px-5 py-5">
          <Link to="/">
            <Logo />
          </Link>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {salesNav.map((item) => (
            <Link key={item.to} to={item.to} activeOptions={{ exact: item.exact }} className={navLinkClass}>
              <item.icon className="size-[18px]" />
              {item.label}
            </Link>
          ))}
          {can("admin.access") && (
            <div className="mt-4 border-t pt-4">
              <Link to="/admin" className={navLinkClass}>
                <LayoutDashboard className="size-[18px]" /> Admin Dashboard
              </Link>
            </div>
          )}
        </nav>
        <div className="m-3 rounded-2xl bg-soft p-3">
          <div className="flex items-center gap-2 text-xs font-bold text-secondary-foreground">
            <MapPin className="size-3.5" /> Toko Pilot
          </div>
          <div className="mt-1 text-sm font-semibold text-foreground">{store.name}</div>
          <div className="text-xs text-muted-foreground">{store.area}</div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <Link to="/" className="lg:hidden">
              <Logo />
            </Link>
            <div className="hidden min-w-0 items-center gap-2 text-sm text-muted-foreground lg:flex">
              <MapPin className="size-4 text-primary" />
              <span className="truncate font-medium text-foreground">{store.name}</span>
            </div>
            <RoleSwitcher />
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:pb-12">{children}</main>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 shadow-nav backdrop-blur-md pb-safe lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {primary.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              className="group flex flex-col items-center gap-1 pt-2 text-[11px] font-medium text-muted-foreground data-[status=active]:font-bold data-[status=active]:text-primary"
            >
              <span className="flex h-7 w-12 items-center justify-center rounded-full transition-colors group-data-[status=active]:bg-secondary">
                <item.icon className="size-5" />
              </span>
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="flex flex-col items-center gap-1 pt-2 text-[11px] font-medium text-muted-foreground"
          >
            <span className="flex h-7 w-12 items-center justify-center rounded-full">
              <Menu className="size-5" />
            </span>
            Lainnya
          </button>
        </div>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl pb-safe">
          <SheetHeader>
            <SheetTitle className="text-left">Menu lainnya</SheetTitle>
          </SheetHeader>
          <div className="grid grid-cols-2 gap-2 pt-2">
            {more.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 rounded-2xl border bg-card p-3 text-sm font-semibold text-foreground data-[status=active]:border-primary data-[status=active]:text-primary"
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-primary">
                  <item.icon className="size-[18px]" />
                </span>
                {item.label}
              </Link>
            ))}
            {can("admin.access") && (
              <Link
                to="/admin"
                onClick={() => setMoreOpen(false)}
                className="col-span-2 flex items-center gap-3 rounded-2xl bg-hero p-3 text-sm font-bold text-primary-foreground"
              >
                <LayoutDashboard className="size-5" /> Buka Admin Dashboard
              </Link>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
