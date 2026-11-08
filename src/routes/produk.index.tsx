import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PackageSearch, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { SalesShell } from "@/components/layout/SalesShell";
import { EmptyState, PageHeader, SampleBadge } from "@/components/common";
import { ProductCard } from "@/components/product/ProductCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { productsQuery } from "@/lib/data/queries";
import type { ProductCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/produk/")({
  head: () => ({
    meta: [
      { title: "Database Produk — Erafone AI Sales Copilot" },
      { name: "description", content: "Cari produk, spesifikasi, harga, dan stok toko." },
      { property: "og:title", content: "Database Produk — Erafone AI Sales Copilot" },
      { property: "og:description", content: "Cari produk, spesifikasi, harga, dan stok toko." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: ProductsPage,
});

const CATEGORIES: (ProductCategory | "Semua")[] = ["Semua", "Smartphone", "Tablet", "Laptop", "Smartwatch", "Audio", "Aksesoris"];
type Sort = "relevan" | "harga-naik" | "harga-turun" | "nama";

function ProductsPage() {
  const { data: products } = useSuspenseQuery(productsQuery());
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Semua");
  const [sort, setSort] = useState<Sort>("relevan");
  const [inStock, setInStock] = useState(false);

  const list = useMemo(() => {
    const q = query.toLowerCase().trim();
    const filtered = products
      .filter((p) => p.status !== "diskontinu")
      .filter((p) => category === "Semua" || p.category === category)
      .filter((p) => !inStock || p.stock > 0)
      .filter(
        (p) =>
          !q ||
          [p.name, p.brand, p.sku, ...p.highlights, ...Object.values(p.specs)].join(" ").toLowerCase().includes(q),
      );
    const sorted = [...filtered];
    if (sort === "harga-naik") sorted.sort((a, b) => a.price - b.price);
    if (sort === "harga-turun") sorted.sort((a, b) => b.price - a.price);
    if (sort === "nama") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [products, query, category, sort, inStock]);

  return (
    <SalesShell>
      <PageHeader
        eyebrow={<SampleBadge />}
        title="Database Produk"
        description={`${products.length} produk contoh · harga & stok untuk toko ini`}
      />

      <div className="sticky top-16 z-10 -mx-4 space-y-3 bg-background/90 px-4 pb-3 pt-1 backdrop-blur-md sm:mx-0 sm:px-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, merek, SKU, atau spesifikasi…"
            className="h-11 rounded-xl bg-card pl-9"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-none">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                category === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Switch id="stok" checked={inStock} onCheckedChange={setInStock} />
            <Label htmlFor="stok" className="text-xs">Hanya yang ada stok</Label>
          </div>
          <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
            <SelectTrigger className="h-9 w-44 rounded-lg bg-card text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevan">Urutkan: Relevan</SelectItem>
              <SelectItem value="harga-naik">Harga terendah</SelectItem>
              <SelectItem value="harga-turun">Harga tertinggi</SelectItem>
              <SelectItem value="nama">Nama A–Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={PackageSearch} title="Produk tidak ditemukan" description="Coba kata kunci atau kategori lain." />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </SalesShell>
  );
}
