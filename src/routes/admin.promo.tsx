import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminToolbar, FormField } from "@/components/admin/AdminToolbar";
import { DemoModeNotice, PageHeader, SampleBadge } from "@/components/common";
import { RequirePermission } from "@/components/common/RequirePermission";
import { PROMO_TYPE_LABELS, PromoStatusBadge } from "@/components/promo/PromoCard";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { productsQuery, promosQuery } from "@/lib/data/queries";
import { getActiveStoreId } from "@/lib/data/repository";
import { formatDate } from "@/lib/format";
import type { Promo, PromoType } from "@/lib/types";

export const Route = createFileRoute("/admin/promo")({
  head: () => ({
    meta: [
      { title: "Kelola Promo — Admin Erafone AI Sales Copilot" },
      { name: "description", content: "Buat dan atur periode promo untuk toko." },
      { property: "og:title", content: "Kelola Promo — Admin Erafone AI Sales Copilot" },
      { property: "og:description", content: "Buat dan atur periode promo untuk toko." },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(promosQuery()),
      context.queryClient.ensureQueryData(productsQuery()),
    ]),
  component: () => (
    <RequirePermission permission="promos.manage">
      <PromoAdminPage />
    </RequirePermission>
  ),
});

const TYPES = Object.keys(PROMO_TYPE_LABELS) as PromoType[];

function blankPromo(): Promo {
  return {
    id: `promo-new-${Date.now()}`,
    title: "",
    type: "diskon",
    description: "",
    benefitLabel: "",
    productIds: [],
    storeIds: [getActiveStoreId()],
    startDate: "2026-11-05",
    endDate: "2026-11-30",
    terms: [],
    status: "terjadwal",
    isSample: true,
  };
}

function PromoAdminPage() {
  const { data } = useSuspenseQuery(promosQuery());
  const [items, setItems] = useState(data);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Promo | null>(null);
  const list = items.filter((p) => p.title.toLowerCase().includes(query.toLowerCase()));

  const save = (p: Promo) => {
    setItems((cur) => (cur.some((x) => x.id === p.id) ? cur.map((x) => (x.id === p.id ? p : x)) : [p, ...cur]));
    setEditing(null);
    toast.success("Promo disimpan (mode demo)");
  };

  return (
    <>
      <PageHeader
        eyebrow={<SampleBadge />}
        title="Kelola Promo"
        description={`${items.length} promo`}
        actions={<Button onClick={() => setEditing(blankPromo())}><Plus /> Buat promo</Button>}
      />
      <div className="mb-4"><DemoModeNotice>Perubahan belum disimpan permanen.</DemoModeNotice></div>
      <AdminToolbar query={query} onQuery={setQuery} placeholder="Cari judul promo…" />
      <div className="space-y-2">
        {list.map((p) => (
          <div key={p.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-card sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <PromoStatusBadge status={p.status} />
                <span className="text-xs font-semibold text-primary">{PROMO_TYPE_LABELS[p.type]}</span>
                <span className="text-xs text-muted-foreground">{formatDate(p.startDate)} – {formatDate(p.endDate)}</span>
              </div>
              <div className="mt-1 font-bold text-foreground">{p.title || "(tanpa judul)"}</div>
              <div className="text-xs text-muted-foreground">{p.benefitLabel} · {p.productIds.length} produk</div>
            </div>
            <div className="flex gap-1 self-end sm:self-auto">
              <Button size="sm" variant="outline" onClick={() => setEditing(p)}><Pencil /> Ubah</Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Hapus"
                onClick={() => {
                  setItems((cur) => cur.filter((x) => x.id !== p.id));
                  toast("Promo dihapus (mode demo)");
                }}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          {editing && <PromoForm key={editing.id} promo={editing} onSave={save} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function PromoForm({ promo, onSave }: { promo: Promo; onSave: (p: Promo) => void }) {
  const { data: products } = useSuspenseQuery(productsQuery());
  const [form, setForm] = useState(promo);
  const set = <K extends keyof Promo>(k: K, v: Promo[K]) => setForm((f) => ({ ...f, [k]: v }));
  const toggleProduct = (id: string) =>
    set("productIds", form.productIds.includes(id) ? form.productIds.filter((x) => x !== id) : [...form.productIds, id]);
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Judul promo wajib diisi");
      return;
    }
    if (form.endDate < form.startDate) {
      toast.error("Tanggal berakhir harus setelah tanggal mulai");
      return;
    }
    onSave(form);
  };
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <DialogHeader><DialogTitle>{promo.title ? "Ubah promo" : "Buat promo"}</DialogTitle></DialogHeader>
      <FormField label="Judul"><Input value={form.title} onChange={(e) => set("title", e.target.value)} /></FormField>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Jenis">
          <Select value={form.type} onValueChange={(v) => set("type", v as PromoType)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{PROMO_TYPE_LABELS[t]}</SelectItem>)}</SelectContent>
          </Select>
        </FormField>
        <FormField label="Label benefit" hint="Contoh: Diskon 10%">
          <Input value={form.benefitLabel} onChange={(e) => set("benefitLabel", e.target.value)} />
        </FormField>
        <FormField label="Mulai"><Input type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} /></FormField>
        <FormField label="Berakhir"><Input type="date" value={form.endDate} onChange={(e) => set("endDate", e.target.value)} /></FormField>
      </div>
      <FormField label="Deskripsi"><Textarea value={form.description} onChange={(e) => set("description", e.target.value)} /></FormField>
      <FormField label="Syarat & ketentuan" hint="Satu per baris">
        <Textarea value={form.terms.join("\n")} onChange={(e) => set("terms", e.target.value.split("\n").filter(Boolean))} />
      </FormField>
      <div>
        <span className="text-sm font-medium text-foreground">Produk yang berlaku</span>
        <div className="mt-2 grid max-h-44 gap-1 overflow-y-auto rounded-xl border p-2">
          {products.map((p) => (
            <label key={p.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
              <Checkbox checked={form.productIds.includes(p.id)} onCheckedChange={() => toggleProduct(p.id)} />
              {p.name}
            </label>
          ))}
        </div>
      </div>
      <DialogFooter><Button type="submit" className="w-full sm:w-auto">Simpan</Button></DialogFooter>
    </form>
  );
}
