import { Link } from "@tanstack/react-router";
import { BadgePercent } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/format";
import type { ProductWithStock } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductVisual } from "./ProductVisual";

export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <Badge variant="muted">Stok habis</Badge>;
  if (stock <= 5) return <Badge variant="warning">Sisa {stock}</Badge>;
  return <Badge variant="success">Stok {stock}</Badge>;
}

export function ProductCard({ product, className }: { product: ProductWithStock; className?: string }) {
  return (
    <Link
      to="/produk/$productId"
      params={{ productId: product.id }}
      className={cn(
        "group flex flex-col rounded-2xl border bg-card p-3 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/30",
        className,
      )}
    >
      <div className="relative">
        <ProductVisual category={product.category} />
        {product.promoIds.length > 0 && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
            <BadgePercent className="size-3" /> Promo
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        <span className="text-[11px] font-medium text-muted-foreground">{product.brand}</span>
        <span className="line-clamp-2 text-sm font-bold text-foreground group-hover:text-primary">
          {product.name}
        </span>
        <span className="mt-1 text-sm font-extrabold text-primary">{formatRupiah(product.price)}</span>
        <div className="mt-2 flex flex-wrap gap-1">
          <StockBadge stock={product.stock} />
        </div>
      </div>
    </Link>
  );
}

export function ProductRow({ product }: { product: ProductWithStock }) {
  return (
    <Link
      to="/produk/$productId"
      params={{ productId: product.id }}
      className="flex items-center gap-3 rounded-xl border bg-card p-2.5 transition-colors hover:border-primary/30"
    >
      <ProductVisual category={product.category} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold text-foreground">{product.name}</div>
        <div className="text-xs text-muted-foreground">{product.brand}</div>
      </div>
      <div className="text-right">
        <div className="text-sm font-extrabold text-primary">{formatRupiah(product.price)}</div>
        <StockBadge stock={product.stock} />
      </div>
    </Link>
  );
}
