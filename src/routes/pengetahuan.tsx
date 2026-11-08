import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BookOpenText, ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { SalesShell } from "@/components/layout/SalesShell";
import { EmptyState, PageHeader, SampleBadge } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { knowledgeQuery } from "@/lib/data/queries";
import { formatDate } from "@/lib/format";
import type { KnowledgeArticle, KnowledgeCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pengetahuan")({
  head: () => ({
    meta: [
      { title: "Knowledge Center — Erafone AI Sales Copilot" },
      { name: "description", content: "SOP toko, garansi, metode pembayaran, dan teknik penjualan." },
      { property: "og:title", content: "Knowledge Center — Erafone AI Sales Copilot" },
      { property: "og:description", content: "SOP toko, garansi, pembayaran, dan teknik penjualan." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(knowledgeQuery()),
  component: KnowledgePage,
});

const CATS: (KnowledgeCategory | "Semua")[] = ["Semua", "Teknik Penjualan", "Produk", "SOP Toko", "Garansi & Servis", "Pembayaran"];

function KnowledgePage() {
  const { data: articles } = useSuspenseQuery(knowledgeQuery());
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<(typeof CATS)[number]>("Semua");
  const [open, setOpen] = useState<KnowledgeArticle | null>(null);

  const list = useMemo(() => {
    const s = q.toLowerCase().trim();
    return articles
      .filter((a) => cat === "Semua" || a.category === cat)
      .filter((a) => !s || [a.title, a.summary, ...a.tags, ...a.body].join(" ").toLowerCase().includes(s));
  }, [articles, q, cat]);

  return (
    <SalesShell>
      <PageHeader eyebrow={<SampleBadge />} title="Knowledge Center" description="Panduan & SOP untuk menjawab pertanyaan pelanggan dengan tepat." />
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari panduan, SOP, atau topik…" className="h-11 rounded-xl bg-card pl-9" />
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-none">
          {CATS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                cat === c ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-primary",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {list.length === 0 ? (
          <EmptyState icon={BookOpenText} title="Artikel tidak ditemukan" />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {list.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setOpen(a)}
                className="group flex items-start gap-3 rounded-2xl border bg-card p-4 text-left shadow-card transition-colors hover:border-primary/40"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <BookOpenText className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <Badge variant="soft" className="mb-1">{a.category}</Badge>
                  <span className="block font-bold text-foreground group-hover:text-primary">{a.title}</span>
                  <span className="mt-0.5 line-clamp-2 block text-sm text-muted-foreground">{a.summary}</span>
                </span>
                <ChevronRight className="mt-3 size-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        )}
      </div>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          {open && (
            <>
              <SheetHeader className="text-left">
                <div className="flex gap-2">
                  <Badge variant="soft">{open.category}</Badge>
                  <SampleBadge />
                </div>
                <SheetTitle className="text-xl">{open.title}</SheetTitle>
                <SheetDescription>
                  Diperbarui {formatDate(open.updatedAt)} · {open.author}
                </SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-3">
                {open.body.map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed text-foreground">{p}</p>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {open.tags.map((t) => (
                  <Badge key={t} variant="muted">#{t}</Badge>
                ))}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </SalesShell>
  );
}
