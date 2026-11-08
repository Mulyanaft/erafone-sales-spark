import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Lightbulb, Send, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { SalesShell } from "@/components/layout/SalesShell";
import { SampleBadge, SampleNotice, SectionTitle } from "@/components/common";
import { ProductCard } from "@/components/product/ProductCard";
import { PromoCard } from "@/components/promo/PromoCard";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useSession } from "@/lib/auth/session";
import { knowledgeQuery, productsQuery, promosQuery, trainingProgressQuery, trainingQuery } from "@/lib/data/queries";
import { salesNav } from "@/lib/navigation";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Beranda — Erafone AI Sales Copilot" },
      { name: "description", content: "Ringkasan harian tim sales: promo aktif, produk unggulan, dan akses cepat ke AI Copilot." },
      { property: "og:title", content: "Beranda — Erafone AI Sales Copilot" },
      { property: "og:description", content: "Ringkasan harian tim sales: promo aktif, produk unggulan, dan AI Copilot." },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(productsQuery()),
      context.queryClient.ensureQueryData(promosQuery()),
      context.queryClient.ensureQueryData(knowledgeQuery()),
      context.queryClient.ensureQueryData(trainingQuery()),
    ]),
  component: HomePage,
});

const QUICK_PROMPTS = [
  "HP kamera bagus di bawah 6 juta",
  "Promo cicilan apa yang aktif?",
  "Cara menangani pelanggan yang bilang mahal",
];

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

function HomePage() {
  return (
    <SalesShell>
      <HomeContent />
    </SalesShell>
  );
}

function HomeContent() {
  const { user, store, hydrated } = useSession();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data: products } = useSuspenseQuery(productsQuery());
  const { data: promos } = useSuspenseQuery(promosQuery());
  const { data: knowledge } = useSuspenseQuery(knowledgeQuery());
  const { data: training } = useSuspenseQuery(trainingQuery());
  const { data: progress = [] } = useQuery(trainingProgressQuery(user.id));

  const activePromos = promos.filter((p) => p.status === "aktif");
  const featured = products.filter((p) => p.status === "aktif").slice(0, 4);
  const tip = knowledge.find((k) => k.category === "Teknik Penjualan");
  const done = progress.filter((p) => p.progress === 100).length;
  const pct = training.length ? Math.round((done / training.length) * 100) : 0;

  const ask = (text: string) => navigate({ to: "/copilot", search: { q: text } });
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim()) ask(q.trim());
  };

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl bg-hero hero-pattern p-5 text-primary-foreground shadow-elevated sm:p-8">
        <p className="text-sm font-medium opacity-90">
          {hydrated ? greeting() : "Halo"}, {user.name.split(" ")[0]} 👋
        </p>
        <h1 className="mt-1 max-w-xl text-2xl font-extrabold leading-tight sm:text-4xl">
          Apa yang dibutuhkan pelanggan hari ini?
        </h1>
        <p className="mt-2 text-sm opacity-85">{store.name}</p>

        <form onSubmit={onSubmit} className="mt-5 flex gap-2 rounded-2xl bg-primary-foreground p-1.5 shadow-card">
          <Sparkles className="ml-2 mt-2.5 size-5 shrink-0 text-primary" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tanya AI Copilot…"
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            aria-label="Pertanyaan untuk AI Copilot"
          />
          <Button type="submit" size="icon" aria-label="Kirim">
            <Send />
          </Button>
        </form>
        <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-none">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => ask(p)}
              className="shrink-0 rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-primary-foreground/20"
            >
              {p}
            </button>
          ))}
        </div>
      </section>

      <SampleNotice />

      <section>
        <SectionTitle title="Akses cepat" />
        <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-7">
          {salesNav
            .filter((n) => n.to !== "/")
            .map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex flex-col items-center gap-2 rounded-2xl border bg-card p-3 text-center shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/30"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                  <item.icon className="size-5" />
                </span>
                <span className="text-[11px] font-semibold leading-tight text-foreground sm:text-xs">
                  {item.label}
                </span>
              </Link>
            ))}
        </div>
      </section>

      <section>
        <SectionTitle
          title="Promo aktif"
          action={
            <Link to="/promo" className="flex items-center gap-1 text-sm font-semibold text-primary">
              Semua <ArrowRight className="size-4" />
            </Link>
          }
        />
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
          {activePromos.map((p) => (
            <div key={p.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <PromoCard promo={p} compact onClick={() => navigate({ to: "/promo" })} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle
          title="Produk unggulan"
          action={
            <Link to="/produk" className="flex items-center gap-1 text-sm font-semibold text-primary">
              Lihat semua <ArrowRight className="size-4" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        {tip && (
          <div className="rounded-2xl border bg-card p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Lightbulb className="size-4 text-warning" /> Tips penjualan
              </span>
              <SampleBadge />
            </div>
            <h3 className="mt-2 font-bold text-foreground">{tip.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{tip.summary}</p>
            <Button asChild variant="link" className="mt-1 h-auto px-0">
              <Link to="/pengetahuan">Baca selengkapnya</Link>
            </Button>
          </div>
        )}
        <div className="rounded-2xl border bg-card p-4 shadow-card">
          <span className="text-sm font-bold text-foreground">Progres pelatihan Anda</span>
          <div className="mt-3 flex items-end justify-between">
            <span className="text-3xl font-extrabold text-primary">{pct}%</span>
            <span className="text-xs text-muted-foreground">
              {done} dari {training.length} modul selesai
            </span>
          </div>
          <Progress value={pct} className="mt-2 h-2" />
          <Button asChild variant="soft" className="mt-4 w-full">
            <Link to="/pelatihan">Lanjutkan belajar</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
