import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CheckCircle2, TicketPercent } from "lucide-react";
import { useState } from "react";
import { SalesShell } from "@/components/layout/SalesShell";
import { EmptyState, PageHeader, SampleBadge, SampleNotice } from "@/components/common";
import { PROMO_TYPE_LABELS, PromoCard, PromoStatusBadge } from "@/components/promo/PromoCard";
import { ProductRow } from "@/components/product/ProductCard";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { productsQuery, promosQuery } from "@/lib/data/queries";
import { formatDate } from "@/lib/format";
import type { Promo, PromoType } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/promo")({
  head: () => ({
    meta: [
      { title: "Promo Center — Erafone AI Sales Copilot" },
      { name: "description", content: "Daftar promo aktif dan terjadwal beserta syarat & ketentuan." },
      { property: "og:title", content: "Promo Center — Erafone AI Sales Copilot" },
      { property: "og:description", content: "Promo aktif dan terjadwal untuk toko." },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(promosQuery()),
      context.queryClient.ensureQueryData(productsQuery()),
    ]),
  component: PromoPage,
});

function PromoPage() {
  const { data: promos } = useSuspenseQuery(promosQuery());
  const { data: products } = useSuspenseQuery(productsQuery());
  const [status, setStatus] = useState<Promo["status"]>("aktif");
  const [type, setType] = useState<PromoType | "semua">("semua");
  const [open, setOpen] = useState<Promo | null>(null);

  const list = promos.filter((p) => p.status === status && (type === "semua" || p.type === type));
  const types: (PromoType | "semua")[] = ["semua", "diskon", "cicilan", "bundling", "cashback", "tukar_tambah"];

  return (
    <SalesShell>
      <PageHeader eyebrow={<SampleBadge />} title="Promo Center" description="Promo resmi akan diisi oleh Admin melalui Admin Dashboard." />
      <div className="space-y-3">
        <Tabs value={status} onValueChange={(v) => setStatus(v as Promo["status"])}>
          <TabsList className="grid w-full grid-cols-3 sm:w-auto">
            <TabsTrigger value="aktif">Aktif</TabsTrigger>
            <TabsTrigger value="terjadwal">Terjadwal</TabsTrigger>
            <TabsTrigger value="berakhir">Berakhir</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex gap-2 overflow-x-auto scrollbar-none">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                type === t ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-primary",
              )}
            >
              {t === "semua" ? "Semua jenis" : PROMO_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {list.length === 0 ? (
          <EmptyState icon={TicketPercent} title="Tidak ada promo" description="Belum ada promo pada filter ini." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <PromoCard key={p.id} promo={p} onClick={() => setOpen(p)} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        <SampleNotice>Promo di halaman ini adalah contoh fiktif. Jangan sampaikan ke pelanggan sebagai promo resmi.</SampleNotice>
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          {open && (
            <>
              <DialogHeader className="text-left">
                <div className="flex items-center gap-2">
                  <PromoStatusBadge status={open.status} />
                  <span className="text-xs text-muted-foreground">
                    {formatDate(open.startDate)} – {formatDate(open.endDate)}
                  </span>
                </div>
                <DialogTitle className="text-xl">{open.title}</DialogTitle>
                <DialogDescription>{open.description}</DialogDescription>
              </DialogHeader>
              <div className="rounded-xl bg-hero px-4 py-3 text-center text-lg font-extrabold text-primary-foreground">
                {open.benefitLabel}
              </div>
              <div>
                <h3 className="mb-2 text-sm font-bold text-foreground">Syarat & ketentuan</h3>
                <ul className="space-y-1.5">
                  {open.terms.map((t) => (
                    <li key={t} className="flex gap-2 text-sm text-foreground">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-bold text-foreground">Produk yang berlaku</h3>
                <div className="space-y-2" onClick={() => setOpen(null)}>
                  {open.productIds
                    .map((id) => products.find((p) => p.id === id))
                    .filter((p) => p !== undefined)
                    .map((p) => (
                      <ProductRow key={p.id} product={p} />
                    ))}
                </div>
              </div>
              <Link to="/copilot" search={{ q: `Promo ${PROMO_TYPE_LABELS[open.type].toLowerCase()}` }} className="text-center text-sm font-semibold text-primary">
                Tanyakan promo ini ke Copilot
              </Link>
            </>
          )}
        </DialogContent>
      </Dialog>
    </SalesShell>
  );
}
