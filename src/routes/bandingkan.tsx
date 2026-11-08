import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { GitCompareArrows, Plus, Trophy, X } from "lucide-react";
import { useState } from "react";
import { SalesShell } from "@/components/layout/SalesShell";
import { EmptyState, PageHeader, SampleBadge } from "@/components/common";
import { ProductVisual } from "@/components/product/ProductVisual";
import { StockBadge } from "@/components/product/ProductCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { productsQuery } from "@/lib/data/queries";
import { formatRupiah } from "@/lib/format";
import { PRIORITY_LABELS, type Priority } from "@/lib/recommend";
import { SPEC_KEYS, SPEC_LABELS } from "@/lib/specs";
import type { ProductWithStock } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bandingkan")({
  validateSearch: (search: Record<string, unknown>): { ids?: string } => ({
    ids: typeof search.ids === "string" ? search.ids : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Bandingkan Produk — Erafone AI Sales Copilot" },
      { name: "description", content: "Bandingkan hingga 3 produk berdampingan: harga, spesifikasi, dan keunggulan." },
      { property: "og:title", content: "Bandingkan Produk — Erafone AI Sales Copilot" },
      { property: "og:description", content: "Bandingkan hingga 3 produk berdampingan." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: ComparePage,
});

const MAX = 3;
const SCORE_KEYS: Priority[] = ["kamera", "baterai", "performa", "layar", "nilai"];

function ComparePage() {
  const { ids } = Route.useSearch();
  const { data: products } = useSuspenseQuery(productsQuery());
  const [selected, setSelected] = useState<string[]>(() =>
    (ids ?? "").split(",").filter((id) => products.some((p) => p.id === id)).slice(0, MAX),
  );
  const items = selected.map((id) => products.find((p) => p.id === id)).filter((p): p is ProductWithStock => !!p);
  const minPrice = items.length ? Math.min(...items.map((p) => p.price)) : 0;

  const setSlot = (index: number, id: string) =>
    setSelected((s) => {
      const next = [...s];
      next[index] = id;
      return next;
    });
  const remove = (id: string) => setSelected((s) => s.filter((x) => x !== id));

  const slots = Math.min(MAX, items.length + 1);

  return (
    <SalesShell>
      <PageHeader eyebrow={<SampleBadge />} title="Bandingkan Produk" description="Pilih hingga 3 produk untuk dibandingkan." />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {Array.from({ length: slots }).map((_, i) => {
          const current = items[i];
          return (
            <div key={i} className="relative rounded-2xl border bg-card p-3 shadow-card">
              {current ? (
                <>
                  <button
                    type="button"
                    onClick={() => remove(current.id)}
                    className="absolute right-2 top-2 z-10 rounded-full bg-muted p-1 text-muted-foreground hover:text-primary"
                    aria-label={`Hapus ${current.name}`}
                  >
                    <X className="size-3.5" />
                  </button>
                  <ProductVisual category={current.category} className="aspect-[4/3]" />
                  <Link
                    to="/produk/$productId"
                    params={{ productId: current.id }}
                    className="mt-2 block truncate text-sm font-bold text-foreground hover:text-primary"
                  >
                    {current.name}
                  </Link>
                  <div className="text-sm font-extrabold text-primary">{formatRupiah(current.price)}</div>
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 py-4">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                    <Plus className="size-5" />
                  </span>
                  <Select onValueChange={(v) => setSlot(i, v)}>
                    <SelectTrigger className="h-9 w-full rounded-lg text-xs">
                      <SelectValue placeholder="Pilih produk" />
                    </SelectTrigger>
                    <SelectContent>
                      {products
                        .filter((p) => !selected.includes(p.id))
                        .map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {items.length < 2 ? (
        <div className="mt-6">
          <EmptyState icon={GitCompareArrows} title="Pilih minimal 2 produk" description="Tabel perbandingan akan muncul di sini." />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border bg-card shadow-card">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b bg-muted/60">
                <th className="w-36 px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Fitur</th>
                {items.map((p) => (
                  <th key={p.id} className="px-4 py-3 text-left font-bold text-foreground">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr>
                <td className="px-4 py-3 text-muted-foreground">Harga</td>
                {items.map((p) => (
                  <td key={p.id} className={cn("px-4 py-3 font-bold", p.price === minPrice ? "text-success" : "text-foreground")}>
                    {formatRupiah(p.price)}
                    {p.price === minPrice && <span className="ml-1 text-[10px] font-semibold uppercase">Termurah</span>}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-muted-foreground">Stok toko</td>
                {items.map((p) => (
                  <td key={p.id} className="px-4 py-3"><StockBadge stock={p.stock} /></td>
                ))}
              </tr>
              {SPEC_KEYS.filter((k) => items.some((p) => p.specs[k])).map((k) => {
                const values = items.map((p) => p.specs[k] ?? "—");
                const differs = new Set(values).size > 1;
                return (
                  <tr key={k} className={cn(differs && "bg-secondary/40")}>
                    <td className="px-4 py-3 text-muted-foreground">{SPEC_LABELS[k]}</td>
                    {values.map((v, i) => (
                      <td key={items[i].id} className="px-4 py-3 font-medium text-foreground">{v}</td>
                    ))}
                  </tr>
                );
              })}
              {SCORE_KEYS.map((key) => {
                const best = Math.max(...items.map((p) => p.scores[key]));
                return (
                  <tr key={key}>
                    <td className="px-4 py-3 text-muted-foreground">Skor {PRIORITY_LABELS[key]}</td>
                    {items.map((p) => (
                      <td key={p.id} className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${p.scores[key] * 20}%` }} />
                          </div>
                          {p.scores[key] === best && <Trophy className="size-3.5 text-warning" />}
                        </div>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="border-t px-4 py-2 text-[11px] text-muted-foreground">
            Baris berwarna menandakan spesifikasi yang berbeda. Skor adalah penilaian contoh (1–5).
          </p>
        </div>
      )}
    </SalesShell>
  );
}
