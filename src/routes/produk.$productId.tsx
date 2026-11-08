import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, GitCompareArrows, Sparkles, Users } from "lucide-react";
import { SalesShell } from "@/components/layout/SalesShell";
import { SampleBadge } from "@/components/common";
import { ProductVisual } from "@/components/product/ProductVisual";
import { StockBadge } from "@/components/product/ProductCard";
import { PromoCard } from "@/components/promo/PromoCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { productQuery, promosQuery } from "@/lib/data/queries";
import { formatRupiah } from "@/lib/format";
import { SPEC_KEYS, SPEC_LABELS } from "@/lib/specs";

export const Route = createFileRoute("/produk/$productId")({
  loader: async ({ context, params }) => {
    const [product] = await Promise.all([
      context.queryClient.ensureQueryData(productQuery(params.productId)),
      context.queryClient.ensureQueryData(promosQuery()),
    ]);
    if (!product) throw notFound();
    return { name: product.name, brand: product.brand };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — Database Produk Erafone` },
          { name: "description", content: `Spesifikasi, harga contoh, dan poin penjualan ${loaderData.name}.` },
          { property: "og:title", content: `${loaderData.name} — Database Produk Erafone` },
          { property: "og:description", content: `Spesifikasi dan poin penjualan ${loaderData.name}.` },
        ]
      : [{ title: "Produk tidak tersedia" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <SalesShell>
      <div className="py-16 text-center">
        <h1 className="text-xl font-bold text-foreground">Produk tidak ditemukan</h1>
        <Button asChild variant="soft" className="mt-4">
          <Link to="/produk">Kembali ke Database Produk</Link>
        </Button>
      </div>
    </SalesShell>
  ),
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { productId } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQuery(productId));
  const { data: promos } = useSuspenseQuery(promosQuery());
  if (!product) return null;
  const productPromos = promos.filter((p) => p.productIds.includes(product.id) && p.status !== "berakhir");

  return (
    <SalesShell>
      <Link to="/produk" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary">
        <ArrowLeft className="size-4" /> Database Produk
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-4">
          <div className="rounded-3xl border bg-card p-4 shadow-card">
            <ProductVisual category={product.category} size="lg" />
          </div>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <Badge key={c} variant="outline" className="rounded-full">{c}</Badge>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <SampleBadge />
              <Badge variant="soft">{product.category}</Badge>
              {product.status === "draft" && <Badge variant="warning">Draft</Badge>}
            </div>
            <p className="mt-3 text-sm font-medium text-muted-foreground">{product.brand}</p>
            <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">{product.name}</h1>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">{product.sku}</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-2xl font-extrabold text-primary">{formatRupiah(product.price)}</span>
              <StockBadge stock={product.stock} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button asChild variant="soft" size="lg">
              <Link to="/bandingkan" search={{ ids: product.id }}>
                <GitCompareArrows /> Bandingkan
              </Link>
            </Button>
            <Button asChild size="lg">
              <Link to="/copilot" search={{ q: `Bagaimana cara menjual ${product.name}?` }}>
                <Sparkles /> Tanya Copilot
              </Link>
            </Button>
          </div>

          <section className="rounded-2xl border bg-card p-4 shadow-card">
            <h2 className="font-bold text-foreground">Poin penjualan</h2>
            <ul className="mt-3 space-y-2">
              {[...product.highlights, ...product.sellingPoints].map((h) => (
                <li key={h} className="flex gap-2 text-sm text-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" /> {h}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Users className="size-4 text-muted-foreground" />
              {product.targetCustomers.map((t) => (
                <Badge key={t} variant="muted">{t}</Badge>
              ))}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border bg-card shadow-card">
            <h2 className="border-b px-4 py-3 font-bold text-foreground">Spesifikasi</h2>
            <dl className="divide-y">
              {SPEC_KEYS.filter((k) => product.specs[k]).map((k) => (
                <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 px-4 py-2.5 text-sm">
                  <dt className="text-muted-foreground">{SPEC_LABELS[k]}</dt>
                  <dd className="font-medium text-foreground">{product.specs[k]}</dd>
                </div>
              ))}
            </dl>
          </section>

          {productPromos.length > 0 && (
            <section>
              <h2 className="mb-3 font-bold text-foreground">Promo terkait</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {productPromos.map((p) => (
                  <PromoCard key={p.id} promo={p} compact />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </SalesShell>
  );
}
