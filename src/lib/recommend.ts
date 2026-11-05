import type { ProductCategory, ProductScores, ProductWithStock } from "@/lib/types";

export type Priority = Exclude<keyof ProductScores, "nilai"> | "nilai";

export const PRIORITY_LABELS: Record<Priority, string> = {
  kamera: "Kamera",
  baterai: "Baterai",
  performa: "Performa / Gaming",
  layar: "Layar",
  nilai: "Harga hemat",
};

export interface RecommendInput {
  category: ProductCategory | "semua";
  budgetMax: number;
  priorities: Priority[];
  inStockOnly?: boolean;
}

export interface Recommendation {
  product: ProductWithStock;
  score: number;
  reasons: string[];
}

export function recommendProducts(products: ProductWithStock[], input: RecommendInput): Recommendation[] {
  const priorities = input.priorities.length ? input.priorities : (["nilai"] as Priority[]);
  return products
    .filter((p) => p.status === "aktif")
    .filter((p) => input.category === "semua" || p.category === input.category)
    .filter((p) => p.price <= input.budgetMax)
    .filter((p) => !input.inStockOnly || p.stock > 0)
    .map((product) => {
      const base = priorities.reduce((sum, key) => sum + product.scores[key] * 2, 0);
      const score = base + product.scores.nilai + (product.stock > 0 ? 1 : 0) + product.promoIds.length;
      const reasons = priorities
        .filter((key) => product.scores[key] >= 4)
        .map((key) => `Unggul di ${PRIORITY_LABELS[key].toLowerCase()}`);
      if (product.promoIds.length) reasons.push("Sedang ada promo");
      if (product.stock === 0) reasons.push("Stok kosong di toko — tawarkan inden/alternatif");
      return { product, score, reasons: reasons.length ? reasons : [product.highlights[0] ?? "Sesuai budget"] };
    })
    .sort((a, b) => b.score - a.score);
}
