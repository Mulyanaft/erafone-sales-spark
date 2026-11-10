import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  LogIn,
  MessageSquareText,
  Package,
  Tags,
  UserCog,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { PageHeader, SampleBadge } from "@/components/common";
import { RequirePermission } from "@/components/common/RequirePermission";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { activityQuery } from "@/lib/data/queries";
import { formatDate } from "@/lib/format";
import type { ActivityAction } from "@/lib/types";

export const Route = createFileRoute("/admin/aktivitas")({
  head: () => ({
    meta: [
      { title: "Log Aktivitas — Admin Erafone AI Sales Copilot" },
      { name: "description", content: "Riwayat aktivitas pengguna di aplikasi." },
      { property: "og:title", content: "Log Aktivitas — Admin Erafone AI Sales Copilot" },
      { property: "og:description", content: "Riwayat aktivitas pengguna di aplikasi." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(activityQuery()),
  component: () => (
    <RequirePermission permission="activity.view">
      <ActivityPage />
    </RequirePermission>
  ),
});

const ACTIONS: Record<ActivityAction, { label: string; icon: LucideIcon }> = {
  login: { label: "Masuk", icon: LogIn },
  copilot_query: { label: "Pertanyaan Copilot", icon: MessageSquareText },
  product_view: { label: "Lihat produk", icon: Eye },
  product_update: { label: "Ubah produk", icon: Package },
  product_import: { label: "Impor produk", icon: FileSpreadsheet },
  promo_update: { label: "Ubah promo", icon: Tags },
  knowledge_update: { label: "Ubah pengetahuan", icon: BookOpen },
  training_complete: { label: "Selesai training", icon: GraduationCap },
  user_update: { label: "Ubah pengguna", icon: UserCog },
};

function ActivityPage() {
  const { data } = useSuspenseQuery(activityQuery());
  const [filter, setFilter] = useState<ActivityAction | "semua">("semua");
  const list = data.filter((a) => filter === "semua" || a.action === filter);

  return (
    <>
      <PageHeader
        eyebrow={<SampleBadge />}
        title="Log Aktivitas"
        description="Jejak aktivitas pengguna untuk audit dan evaluasi pilot."
        actions={
          <Select value={filter} onValueChange={(v) => setFilter(v as ActivityAction | "semua")}>
            <SelectTrigger className="w-52 bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="semua">Semua aktivitas</SelectItem>
              {(Object.keys(ACTIONS) as ActivityAction[]).map((a) => (
                <SelectItem key={a} value={a}>{ACTIONS[a].label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
      <ol className="relative space-y-3 border-l-2 border-secondary pl-5">
        {list.map((a) => {
          const meta = ACTIONS[a.action];
          return (
            <li key={a.id} className="relative">
              <span className="absolute -left-[2.05rem] top-3 flex size-7 items-center justify-center rounded-full border-2 border-background bg-secondary text-primary">
                <meta.icon className="size-3.5" />
              </span>
              <div className="rounded-2xl border bg-card p-3 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-foreground">{a.userName}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(a.createdAt, "d MMM yyyy, HH:mm")}</span>
                </div>
                <p className="text-sm text-muted-foreground">{a.description}</p>
                <span className="mt-1 inline-block text-[11px] font-semibold uppercase tracking-wide text-primary">{meta.label}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
