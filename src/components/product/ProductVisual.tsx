import { Headphones, Laptop, Plug, Smartphone, Tablet, Watch, type LucideIcon } from "lucide-react";
import type { ProductCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export const CATEGORY_ICONS: Record<ProductCategory, LucideIcon> = {
  Smartphone: Smartphone,
  Tablet: Tablet,
  Laptop: Laptop,
  Smartwatch: Watch,
  Audio: Headphones,
  Aksesoris: Plug,
};

/** Placeholder visual until real product photos are uploaded by admin. */
export function ProductVisual({
  category,
  className,
  size = "md",
}: {
  category: ProductCategory;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const Icon = CATEGORY_ICONS[category];
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-xl bg-soft text-primary",
        size === "sm" && "size-12",
        size === "md" && "aspect-square w-full",
        size === "lg" && "aspect-[4/3] w-full",
        className,
      )}
    >
      <Icon
        className={cn(size === "sm" ? "size-6" : size === "md" ? "size-12" : "size-20")}
        strokeWidth={1.4}
      />
    </div>
  );
}
