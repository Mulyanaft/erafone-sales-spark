import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminShell } from "@/components/layout/AdminShell";
import { RequirePermission } from "@/components/common/RequirePermission";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Erafone AI Sales Copilot" },
      { name: "description", content: "Kelola produk, promo, pengetahuan, dan pengguna toko." },
      { property: "og:title", content: "Admin Dashboard — Erafone AI Sales Copilot" },
      { property: "og:description", content: "Kelola produk, promo, pengetahuan, dan pengguna toko." },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <AdminShell>
      <RequirePermission permission="admin.access">
        <Outlet />
      </RequirePermission>
    </AdminShell>
  );
}
