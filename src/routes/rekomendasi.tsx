import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Medal, SearchX, WandSparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { SalesShell } from "@/components/layout/SalesShell";
import { EmptyState, PageHeader, SampleBadge } from "@/components/common";
import { ProductRow } from "@/components/product/ProductCard";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { productsQuery } from "@/lib/data/queries";
import { formatRupiah } from "@/lib/format";
import { PRIORITY_LABELS, recommendProducts, type Priority } from "@/lib/recommend";
import type { ProductCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/rekomendasi")({
  head: () => ({
    meta: [
      { title: "Rekomendasi Produk — Erafone AI Sales Copilot" },
      { name: "description", content: "Temukan produk yang paling cocok berdasarkan budget dan kebutuhan pelanggan." },
      { property: "og:title", content: "Rekomendasi Produk — Erafone AI Sales Copilot" },
      { property: "og:description", content: "Rekomendasi produk berdasarkan budget dan kebutuhan." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: RecommendPage,
});

const CATEGORIES: (ProductCategory | "semua")[] = ["semua", "Smartphone", "Tablet", "Laptop", "Smartwatch", "Audio", "Aksesoris"];
const PRIORITIES = Object.keys(PRIORITY_LABELS) as Priority[];

function RecommendPage() {
  const { data: products } = useSuspenseQuery(productsQuery());
  const [category, setCategory] = useState<ProductCategory | "semua">("Smartphone");
  const [budget, setBudget] = useState(6_000_000);
  const [priorities, setPriorities] = useState<Priority[]>(["kamera"]);
  const [inStockOnly, setInStockOnly] = useState(true);

  const results = useMemo(
    () => recommendProducts(products, { category, budgetMax: budget, priorities, inStockOnly }),
    [products, category, budget, priorities, inStockOnly],
  );

  const toggle = (p: Priority) =>
    setPriorities((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]));

  return (
    <SalesShell>
      <PageHeader eyebrow={<SampleBadge />} title="Rekomendasi Produk" description="Isi kebutuhan pelanggan, sistem akan mengurutkan produk yang paling cocok." />

      <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
        <div className="space-y-5 rounded-2xl border bg-card p-4 shadow-card lg:sticky lg:top-20 lg:self-start">
          <div className="space-y-2">
            <Label>Kategori</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as ProductCategory | "semua")}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c === "semua" ? "Semua kategori" : c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Budget maksimal</Label>
              <span className="text-sm font-extrabold text-primary">{formatRupiah(budget)}</span>
            </div>
            <Slider value={[budget]} min={500_000} max={15_000_000} step={250_000} onValueChange={([v]) => setBudget(v ?? budget)} />
          </div>
          <div className="space-y-2">
            <Label>Prioritas pelanggan</Label>
            <div className="flex flex-wrap gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => toggle(p)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                    priorities.includes(p) ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-primary",
                  )}
                >
                  {PRIORITY_LABELS[p]}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="ready" checked={inStockOnly} onCheckedChange={setInStockOnly} />
            <Label htmlFor="ready" className="text-sm">Hanya yang ready stok</Label>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-foreground">
            <WandSparkles className="size-4 text-primary" /> {results.length} produk cocok
          </div>
          {results.length === 0 ? (
            <EmptyState icon={SearchX} title="Belum ada yang cocok" description="Naikkan budget atau ubah kategori/prioritas." />
          ) : (
            <ol className="space-y-3">
              {results.map((r, i) => (
                <li key={r.product.id} className="rounded-2xl border bg-card p-3 shadow-card">
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className={cn(
                        "flex size-7 items-center justify-center rounded-full text-xs font-extrabold",
                        i === 0 ? "bg-hero text-primary-foreground" : "bg-secondary text-secondary-foreground",
                      )}
                    >
                      {i === 0 ? <Medal className="size-4" /> : i + 1}
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {i === 0 ? "Paling cocok" : `Alternatif ${i}`}
                    </span>
                  </div>
                  <ProductRow product={r.product} />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.reasons.map((reason) => (
                      <span key={reason} className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                        {reason}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </SalesShell>
  );
}
