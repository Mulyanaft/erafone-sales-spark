import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminToolbar, FormField } from "@/components/admin/AdminToolbar";
import { DemoModeNotice, PageHeader, SampleBadge } from "@/components/common";
import { RequirePermission } from "@/components/common/RequirePermission";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/lib/auth/session";
import { knowledgeQuery } from "@/lib/data/queries";
import { formatDate } from "@/lib/format";
import type { KnowledgeArticle, KnowledgeCategory } from "@/lib/types";

export const Route = createFileRoute("/admin/pengetahuan")({
  head: () => ({
    meta: [
      { title: "Kelola Pengetahuan — Admin Erafone AI Sales Copilot" },
      { name: "description", content: "Kelola artikel SOP, panduan produk, dan teknik penjualan." },
      { property: "og:title", content: "Kelola Pengetahuan — Admin Erafone AI Sales Copilot" },
      { property: "og:description", content: "Kelola artikel SOP dan panduan penjualan." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(knowledgeQuery()),
  component: () => (
    <RequirePermission permission="knowledge.manage">
      <KnowledgeAdminPage />
    </RequirePermission>
  ),
});

const CATS: KnowledgeCategory[] = ["Teknik Penjualan", "Produk", "SOP Toko", "Garansi & Servis", "Pembayaran"];

function KnowledgeAdminPage() {
  const { user } = useSession();
  const { data } = useSuspenseQuery(knowledgeQuery());
  const [items, setItems] = useState(data);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<KnowledgeArticle | null>(null);
  const list = items.filter((a) => a.title.toLowerCase().includes(query.toLowerCase()));

  const blank = (): KnowledgeArticle => ({
    id: `kb-new-${Date.now()}`,
    title: "",
    category: "Teknik Penjualan",
    summary: "",
    body: [],
    tags: [],
    author: user.name,
    updatedAt: new Date().toISOString(),
    isSample: true,
  });

  const save = (a: KnowledgeArticle) => {
    setItems((cur) => (cur.some((x) => x.id === a.id) ? cur.map((x) => (x.id === a.id ? a : x)) : [a, ...cur]));
    setEditing(null);
    toast.success("Artikel disimpan (mode demo)");
  };

  return (
    <>
      <PageHeader
        eyebrow={<SampleBadge />}
        title="Kelola Pengetahuan"
        description="Artikel di sini juga akan menjadi sumber jawaban AI Copilot."
        actions={<Button onClick={() => setEditing(blank())}><Plus /> Artikel baru</Button>}
      />
      <div className="mb-4"><DemoModeNotice>Perubahan belum disimpan permanen.</DemoModeNotice></div>
      <AdminToolbar query={query} onQuery={setQuery} placeholder="Cari judul artikel…" />
      <div className="grid gap-2 md:grid-cols-2">
        {list.map((a) => (
          <div key={a.id} className="flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-card">
            <div className="min-w-0 flex-1">
              <Badge variant="soft">{a.category}</Badge>
              <div className="mt-1 font-bold text-foreground">{a.title || "(tanpa judul)"}</div>
              <div className="line-clamp-2 text-sm text-muted-foreground">{a.summary}</div>
              <div className="mt-1 text-xs text-muted-foreground">Diperbarui {formatDate(a.updatedAt)} · {a.author}</div>
            </div>
            <div className="flex flex-col gap-1">
              <Button size="icon" variant="ghost" aria-label="Ubah" onClick={() => setEditing(a)}><Pencil /></Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Hapus"
                onClick={() => {
                  setItems((cur) => cur.filter((x) => x.id !== a.id));
                  toast("Artikel dihapus (mode demo)");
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
          {editing && <ArticleForm key={editing.id} article={editing} onSave={save} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function ArticleForm({ article, onSave }: { article: KnowledgeArticle; onSave: (a: KnowledgeArticle) => void }) {
  const [form, setForm] = useState(article);
  const set = <K extends keyof KnowledgeArticle>(k: K, v: KnowledgeArticle[K]) => setForm((f) => ({ ...f, [k]: v }));
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Judul wajib diisi");
      return;
    }
    onSave({ ...form, updatedAt: new Date().toISOString() });
  };
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <DialogHeader><DialogTitle>{article.title ? "Ubah artikel" : "Artikel baru"}</DialogTitle></DialogHeader>
      <FormField label="Judul"><Input value={form.title} onChange={(e) => set("title", e.target.value)} /></FormField>
      <FormField label="Kategori">
        <Select value={form.category} onValueChange={(v) => set("category", v as KnowledgeCategory)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{CATS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
      </FormField>
      <FormField label="Ringkasan"><Input value={form.summary} onChange={(e) => set("summary", e.target.value)} /></FormField>
      <FormField label="Isi artikel" hint="Pisahkan paragraf dengan baris baru">
        <Textarea className="min-h-36" value={form.body.join("\n")} onChange={(e) => set("body", e.target.value.split("\n").filter(Boolean))} />
      </FormField>
      <FormField label="Tag" hint="Pisahkan dengan koma">
        <Input value={form.tags.join(", ")} onChange={(e) => set("tags", e.target.value.split(",").map((t) => t.trim()).filter(Boolean))} />
      </FormField>
      <DialogFooter><Button type="submit" className="w-full sm:w-auto">Simpan</Button></DialogFooter>
    </form>
  );
}
