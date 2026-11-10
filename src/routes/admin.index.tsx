import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BookOpen, GraduationCap, MessageSquareText, Package, Tags, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader, SampleBadge, SampleNotice, SectionTitle, StatCard } from "@/components/common";
import { activityQuery, overviewQuery, productsQuery } from "@/lib/data/queries";
import { formatRelative } from "@/lib/format";
import { useSession } from "@/lib/auth/session";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Ringkasan Admin — Erafone AI Sales Copilot" },
      { name: "description", content: "Ringkasan performa toko dan penggunaan AI Copilot." },
      { property: "og:title", content: "Ringkasan Admin — Erafone AI Sales Copilot" },
      { property: "og:description", content: "Ringkasan performa toko dan penggunaan AI Copilot." },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(overviewQuery()),
      context.queryClient.ensureQueryData(activityQuery()),
      context.queryClient.ensureQueryData(productsQuery()),
    ]),
  component: OverviewPage,
});

function OverviewPage() {
  const { store } = useSession();
  const { data: stats } = useSuspenseQuery(overviewQuery());
  const { data: activity } = useSuspenseQuery(activityQuery());
  const { data: products } = useSuspenseQuery(productsQuery());
  const lowStock = products.filter((p) => p.status === "aktif" && p.stock <= 3);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={<SampleBadge />} title="Ringkasan" description={store.name} />
      <SampleNotice>Angka di dasbor ini adalah data contoh untuk keperluan desain.</SampleNotice>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={Package} label="Produk aktif" value={stats.activeProducts} />
        <StatCard icon={Tags} label="Promo aktif" value={stats.activePromos} />
        <StatCard icon={BookOpen} label="Artikel" value={stats.knowledgeArticles} />
        <StatCard icon={Users} label="Pengguna aktif" value={stats.activeUsers} />
        <StatCard icon={MessageSquareText} label="Pertanyaan Copilot" value={stats.copilotQueriesWeek} hint="7 hari terakhir" />
        <StatCard icon={GraduationCap} label="Penyelesaian training" value={`${stats.trainingCompletion}%`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card p-4 shadow-card lg:col-span-2">
          <SectionTitle title="Pertanyaan Copilot per hari" />
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.dailyQueries}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={28} stroke="var(--muted-foreground)" />
                <Tooltip cursor={{ fill: "var(--secondary)" }} contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }} />
                <Bar dataKey="total" name="Pertanyaan" fill="var(--primary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-4 shadow-card">
          <SectionTitle title="Topik terpopuler" />
          <ol className="space-y-3">
            {stats.topQuestions.map((q, i) => (
              <li key={q.question} className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-primary">{i + 1}</span>
                <span className="flex-1 text-sm text-foreground">{q.question}</span>
                <span className="text-xs font-bold text-muted-foreground">{q.count}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-4 shadow-card">
          <SectionTitle title="Stok menipis" />
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">Semua stok aman.</p>
          ) : (
            <ul className="divide-y">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                  <span className="font-medium text-foreground">{p.name}</span>
                  <span className={p.stock === 0 ? "font-bold text-destructive" : "font-bold text-warning-foreground"}>
                    {p.stock === 0 ? "Habis" : `Sisa ${p.stock}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border bg-card p-4 shadow-card">
          <SectionTitle
            title="Aktivitas terbaru"
            action={<Link to="/admin/aktivitas" className="text-sm font-semibold text-primary">Lihat semua</Link>}
          />
          <ul className="space-y-3">
            {activity.slice(0, 5).map((a) => (
              <li key={a.id} className="text-sm">
                <span className="font-semibold text-foreground">{a.userName}</span>{" "}
                <span className="text-muted-foreground">{a.description}</span>
                <div className="text-xs text-muted-foreground">{formatRelative(a.createdAt)}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
