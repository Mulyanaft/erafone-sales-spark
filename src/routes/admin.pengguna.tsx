import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminToolbar, FormField } from "@/components/admin/AdminToolbar";
import { DemoModeNotice, PageHeader, SampleBadge } from "@/components/common";
import { RequirePermission } from "@/components/common/RequirePermission";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { useSession } from "@/lib/auth/session";
import { usersQuery } from "@/lib/data/queries";
import { formatRelative, initials } from "@/lib/format";
import type { AppUser, Role } from "@/lib/types";

export const Route = createFileRoute("/admin/pengguna")({
  head: () => ({
    meta: [
      { title: "Pengguna — Admin Erafone AI Sales Copilot" },
      { name: "description", content: "Kelola akun, peran, dan status pengguna toko." },
      { property: "og:title", content: "Pengguna — Admin Erafone AI Sales Copilot" },
      { property: "og:description", content: "Kelola akun, peran, dan status pengguna toko." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(usersQuery()),
  component: () => (
    <RequirePermission permission="users.view">
      <UsersPage />
    </RequirePermission>
  ),
});

const ROLES: Role[] = ["sales_staff", "store_leader", "admin"];

function UsersPage() {
  const { can, store } = useSession();
  const canManage = can("users.manage");
  const { data } = useSuspenseQuery(usersQuery());
  const [items, setItems] = useState(data);
  const [query, setQuery] = useState("");
  const [inviting, setInviting] = useState(false);
  const list = items.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(query.toLowerCase()));

  const update = (id: string, patch: Partial<AppUser>) => {
    setItems((cur) => cur.map((u) => (u.id === id ? { ...u, ...patch } : u)));
    toast.success("Pengguna diperbarui (mode demo)");
  };

  const invite = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    if (!name || !email) {
      toast.error("Nama dan email wajib diisi");
      return;
    }
    setItems((cur) => [
      ...cur,
      {
        id: `u-${Date.now()}`,
        name,
        email,
        role: (fd.get("role") as Role) ?? "sales_staff",
        storeId: store.id,
        status: "aktif",
        lastActiveAt: new Date().toISOString(),
        isSample: true,
      },
    ]);
    setInviting(false);
    toast.success("Undangan dibuat (mode demo — email belum dikirim)");
  };

  return (
    <>
      <PageHeader
        eyebrow={<SampleBadge />}
        title="Pengguna"
        description={`${items.length} akun di ${store.name}`}
        actions={canManage && <Button onClick={() => setInviting(true)}><UserPlus /> Undang pengguna</Button>}
      />
      <div className="mb-4">
        <DemoModeNotice>
          {canManage
            ? "Perubahan peran & status belum disimpan permanen."
            : "Store Leader hanya dapat melihat daftar pengguna. Perubahan peran dilakukan oleh Admin."}
        </DemoModeNotice>
      </div>
      <AdminToolbar query={query} onQuery={setQuery} placeholder="Cari nama atau email…" />

      <div className="space-y-2">
        {list.map((u) => (
          <div key={u.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-card sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary">
                {initials(u.name)}
              </span>
              <div className="min-w-0">
                <div className="truncate font-bold text-foreground">{u.name}</div>
                <div className="truncate text-xs text-muted-foreground">{u.email} · aktif {formatRelative(u.lastActiveAt)}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {canManage ? (
                <Select value={u.role} onValueChange={(v) => update(u.id, { role: v as Role })}>
                  <SelectTrigger className="h-9 w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>)}</SelectContent>
                </Select>
              ) : (
                <Badge variant="soft">{ROLE_LABELS[u.role]}</Badge>
              )}
              <div className="flex items-center gap-2">
                <Switch
                  checked={u.status === "aktif"}
                  disabled={!canManage}
                  onCheckedChange={(c) => update(u.id, { status: c ? "aktif" : "nonaktif" })}
                  aria-label={`Status ${u.name}`}
                />
                <span className="w-16 text-xs text-muted-foreground">{u.status === "aktif" ? "Aktif" : "Nonaktif"}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={inviting} onOpenChange={setInviting}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={invite} className="space-y-4">
            <DialogHeader><DialogTitle>Undang pengguna</DialogTitle></DialogHeader>
            <FormField label="Nama lengkap"><Input name="name" /></FormField>
            <FormField label="Email"><Input name="email" type="email" /></FormField>
            <FormField label="Peran">
              <Select name="role" defaultValue="sales_staff">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>)}</SelectContent>
              </Select>
            </FormField>
            <FormField label="Toko"><Input value={store.name} disabled /></FormField>
            <DialogFooter><Button type="submit" className="w-full sm:w-auto">Kirim undangan</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
