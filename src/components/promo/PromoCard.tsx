import { CalendarDays, CreditCard, Gift, Percent, Repeat, Wallet, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import type { Promo, PromoType } from "@/lib/types";
import { cn } from "@/lib/utils";

export const PROMO_TYPE_LABELS: Record<PromoType, string> = {
  diskon: "Diskon",
  cicilan: "Cicilan",
  bundling: "Bundling",
  cashback: "Cashback",
  tukar_tambah: "Tukar Tambah",
};

const PROMO_ICONS: Record<PromoType, LucideIcon> = {
  diskon: Percent,
  cicilan: CreditCard,
  bundling: Gift,
  cashback: Wallet,
  tukar_tambah: Repeat,
};

export function PromoStatusBadge({ status }: { status: Promo["status"] }) {
  if (status === "aktif") return <Badge variant="success">Aktif</Badge>;
  if (status === "terjadwal") return <Badge variant="info">Terjadwal</Badge>;
  return <Badge variant="muted">Berakhir</Badge>;
}

export function PromoCard({
  promo,
  onClick,
  compact = false,
}: {
  promo: Promo;
  onClick?: () => void;
  compact?: boolean;
}) {
  const Icon = PROMO_ICONS[promo.type];
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-2xl border bg-card text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/30",
        promo.status === "berakhir" && "opacity-70",
      )}
    >
      <div className="relative flex items-center justify-between bg-hero hero-pattern px-4 py-3 text-primary-foreground">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
          <Icon className="size-4" /> {PROMO_TYPE_LABELS[promo.type]}
        </span>
        <span className="rounded-full bg-primary-foreground px-2.5 py-0.5 text-xs font-extrabold text-primary">
          {promo.benefitLabel}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold leading-snug text-foreground">{promo.title}</h3>
          <PromoStatusBadge status={promo.status} />
        </div>
        {!compact && <p className="line-clamp-2 text-sm text-muted-foreground">{promo.description}</p>}
        <span className="mt-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5" />
          {formatDate(promo.startDate)} – {formatDate(promo.endDate)}
        </span>
      </div>
    </button>
  );
}
