import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { FileSpreadsheet, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminToolbar, FormField } from "@/components/admin/AdminToolbar";
import { DemoModeNotice, PageHeader, SampleBadge } from "@/components/common";
import { RequirePermission } from "@/components/common/RequirePermission";
import { ProductVisual } from "@/components/product/ProductVisual";
import { StockBadge } from "@/components/product/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { productsQuery } from "@/lib/data/queries";
import { formatRupiah } from "@/lib/format";
import type { Product, ProductCategory, ProductWithStock } from "@/lib/types";

export const Route = createFileRoute("/admin/produk")({
  head: () => ({
    meta: [
      { title: "Kelola Produk — Admin Erafone AI Sales Copilot" },
      { name: "description", content: "Tambah, ubah, dan nonaktifkan produk di database." },
      { property: "og:title", content: "Kelola Produk — Admin Erafone AI Sales Copilot" },
      { property: "og:description", content: "Tambah, ubah, dan nonaktifkan produk." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: () => (
    <RequirePermission permission="products.manage">
      <ProductAdminPage />
    </RequirePermission>
  ),
});

const CATEGORIES: ProductCategory[] = ["Smartphone", "Tablet", "Laptop", "Smartwatch", "Audio", "Aksesoris"];

function StatusBadge({ status }: { status: Product["status"] }) {
  if (status === "aktif") return <Badge variant="success">Aktif</Badge>;
  if (status === "draft") return <Badge variant="warning">Draft</Badge>;
  return <Badge variant="muted">Diskontinu</Badge>;
}

function emptyProduct(): ProductWithStock {
  return {
    id: `p-new-${Date.now()}`,
    sku: "",
    name: "",
    brand: "",
    category: "Smartphone",
    price: 0,
    colors: [],
    specs: {},
    highlights: [],
    sellingPoints: [],
    targetCustomers: [],
    scores: { kamera: 3, baterai: 3, performa: 3, layar: 3, nilai: 3 },
    status: "draft",
    updatedAt: new Date().toISOString(),
    isSample: true,
    stock: 0,
    promoIds: [],
  };
}

function ProductAdminPage() {
  const { data } = useSuspenseQuery(productsQuery());
  const [items, setItems] = useState(data);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<ProductWithStock | null>(null);

  const list = useMemo(() => {
    const q = query.toLowerCase();
    return items.filter((p) => !q || `${p.name} ${p.sku} ${p.brand}`.toLowerCase().includes(q));
  }, [items, query]);

  const save = (p: ProductWithStock) => {
    setItems((cur) => (cur.some((x) => x.id === p.id) ? cur.map((x) => (x.id === p.id ? p : x)) : [p, ...cur]));
    setEditing(null);
    toast.success("Produk disimpan (mode demo — belum tersimpan permanen)");
  };
  const remove = (p: ProductWithStock) => {
    setItems((cur) => cur.filter((x) => x.id !== p.id));
    toast("Produk dihapus (mode demo)");
  };

  return (
    <>
      <PageHeader
        eyebrow={<SampleBadge />}
        title="Kelola Produk"
        description={`${items.length} produk`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/admin/impor"><FileSpreadsheet /> Impor</Link>
            </Button>
            <Button onClick={() => setEditing(emptyProduct())}><Plus /> Tambah produk</Button>
          </>
        }
      />
      <div className="mb-4">
        <DemoModeNotice>Perubahan hanya tersimpan sementara di layar dan hilang saat halaman dimuat ulang.</DemoModeNotice>
      </div>
      <AdminToolbar query={query} onQuery={setQuery} placeholder="Cari nama, SKU, atau merek…" />

      {/* Mobile cards */}
      <div className="space-y-2 md:hidden">
        {list.map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-card">
            <ProductVisual category={p.category} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-foreground">{p.name || "(tanpa nama)"}</div>
              <div className="font-mono text-[11px] text-muted-foreground">{p.sku}</div>
              <div className="mt-1 flex flex-wrap gap-1"><StatusBadge status={p.status} /><StockBadge stock={p.stock} /></div>
            </div>
            <div className="flex flex-col gap-1">
              <Button size="icon" variant="ghost" onClick={() => setEditing(p)} aria-label="Ubah"><Pencil /></Button>
              <Button size="icon" variant="ghost" onClick={() => remove(p)} aria-label="Hapus"><Trash2 /></Button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl border bg-card shadow-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produk</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead className="text-right">Harga</TableHead>
              <TableHead>Stok</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="font-semibold text-foreground">{p.name || "(tanpa nama)"}</div>
                  <div className="font-mono text-[11px] text-muted-foreground">{p.sku} · {p.brand}</div>
                </TableCell>
                <TableCell>{p.category}</TableCell>
                <TableCell className="text-right font-semibold">{formatRupiah(p.price)}</TableCell>
                <TableCell><StockBadge stock={p.stock} /></TableCell>
                <TableCell><StatusBadge status={p.status} /></TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button size="icon" variant="ghost" onClick={() => setEditing(p)} aria-label="Ubah"><Pencil /></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(p)} aria-label="Hapus"><Trash2 /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ProductFormDialog product={editing} onClose={() => setEditing(null)} onSave={save} />
    </>
  );
}

function ProductFormDialog({
  product,
  onClose,
  onSave,
}: {
  product: ProductWithStock | null;
  onClose: () => void;
  onSave: (p: ProductWithStock) => void;
}) {
  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        {product && <ProductForm key={product.id} product={product} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  );
}

function ProductForm({ product, onSave }: { product: ProductWithStock; onSave: (p: ProductWithStock) => void }) {
  const [form, setForm] = useState(product);
  const set = <K extends keyof ProductWithStock>(k: K, v: ProductWithStock[K]) => setForm((f) => ({ ...f, [k]: v }));
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim()) {
      toast.error("Nama dan SKU wajib diisi");
      return;
    }
    onSave({ ...form, updatedAt: new Date().toISOString() });
  };
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>{product.name ? "Ubah produk" : "Tambah produk"}</DialogTitle>
      </DialogHeader>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Nama produk"><Input value={form.name} onChange={(e) => set("name", e.target.value)} /></FormField>
        <FormField label="SKU"><Input value={form.sku} onChange={(e) => set("sku", e.target.value)} /></FormField>
        <FormField label="Merek"><Input value={form.brand} onChange={(e) => set("brand", e.target.value)} /></FormField>
        <FormField label="Kategori">
          <Select value={form.category} onValueChange={(v) => set("category", v as ProductCategory)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </FormField>
        <FormField label="Harga (Rp)"><Input type="number" min={0} value={form.price || ""} onChange={(e) => set("price", Number(e.target.value))} /></FormField>
        <FormField label="Stok toko"><Input type="number" min={0} value={form.stock} onChange={(e) => set("stock", Number(e.target.value))} /></FormField>
        <FormField label="Status">
          <Select value={form.status} onValueChange={(v) => set("status", v as Product["status"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="aktif">Aktif</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="diskontinu">Diskontinu</SelectItem>
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="Warna" hint="Pisahkan dengan koma">
          <Input value={form.colors.join(", ")} onChange={(e) => set("colors", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
        </FormField>
      </div>
      <FormField label="Highlight" hint="Satu per baris">
        <textarea
          className="min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
          value={form.highlights.join("\n")}
          onChange={(e) => set("highlights", e.target.value.split("\n").filter(Boolean))}
        />
      </FormField>
      <DialogFooter>
        <Button type="submit" className="w-full sm:w-auto">Simpan</Button>
      </DialogFooter>
    </form>
  );
}
