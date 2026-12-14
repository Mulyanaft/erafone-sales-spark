import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  FolderOpen,
  Layers3,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/common";
import { RequirePermission } from "@/components/common/RequirePermission";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/pengetahuan")({
  head: () => ({
    meta: [
      { title: "Knowledge Management — Erafone Sales Spark" },
      {
        name: "description",
        content: "Kelola materi dan Knowledge untuk AI Sales Copilot.",
      },
    ],
  }),
  component: () => (
    <RequirePermission permission="knowledge.manage">
      <KnowledgeManagementPage />
    </RequirePermission>
  ),
});

type KnowledgeStatus = "Aktif" | "Menunggu Proses" | "Draft";

type KnowledgeFaq = {
  question: string;
  answer: string;
};

type KnowledgeItem = {
  id: string;
  title: string;
  category: string;
  brand: string;
  summary: string;
  source: string[];
  topics: string[];
  procedures: string[];
  faqs: KnowledgeFaq[];
  updatedAt: string;
  status: KnowledgeStatus;
};

function mapArticleStatus(status: string): KnowledgeStatus {
  const normalized = status.toLowerCase();
  if (["terbit", "published", "active", "approved"].includes(normalized)) return "Aktif";
  if (["processing", "menunggu_proses", "pending", "review"].includes(normalized)) return "Menunggu Proses";
  return "Draft";
}

function formatUpdatedAt(value: string | null | undefined) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function KnowledgeManagementPage() {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("Ringkasan");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadKnowledge() {
      setLoading(true);
      setLoadError(null);
      try {
        // Cast keeps this page compatible while Supabase generated types are refreshed.
        const db = supabase as any;
        const { data: articles, error: articlesError } = await db
          .from("knowledge_articles")
          .select("id, title, category, summary, body, tags, status, updated_at, published_at")
          .order("updated_at", { ascending: false });

        if (articlesError) throw articlesError;
        const articleRows = articles ?? [];
        const articleIds = articleRows.map((article: any) => article.id);

        let sources: any[] = [];
        let topics: any[] = [];
        if (articleIds.length > 0) {
          const [sourceResult, topicResult] = await Promise.all([
            db.from("knowledge_sources")
              .select("id, article_id, file_name, source_type, created_at")
              .in("article_id", articleIds)
              .order("created_at", { ascending: false }),
            db.from("knowledge_topics")
              .select("id, article_id, title, content, processing_status, sort_order")
              .in("article_id", articleIds)
              .order("sort_order", { ascending: true }),
          ]);
          if (sourceResult.error) throw sourceResult.error;
          if (topicResult.error) throw topicResult.error;
          sources = sourceResult.data ?? [];
          topics = topicResult.data ?? [];
        }

        const mapped: KnowledgeItem[] = articleRows.map((article: any) => {
          const articleSources = sources
            .filter((source) => source.article_id === article.id)
            .map((source) => source.file_name);
          const articleTopics = topics
            .filter((topic) => topic.article_id === article.id)
            .map((topic) => topic.title);
          const tags = Array.isArray(article.tags) ? article.tags : [];
          return {
            id: article.id,
            title: article.title,
            category: article.category || "Umum",
            brand: "Umum",
            summary: article.summary || article.body || "Belum ada ringkasan materi.",
            source: articleSources,
            topics: articleTopics,
            procedures: [],
            faqs: [],
            updatedAt: formatUpdatedAt(article.updated_at || article.published_at),
            status: mapArticleStatus(article.status || "draft"),
          };
        });

        if (!cancelled) {
          setItems(mapped);
          setSelectedId((current) =>
            current && mapped.some((item) => item.id === current)
              ? current
              : mapped[0]?.id ?? null,
          );
        }
      } catch (error) {
        console.error("Gagal memuat Knowledge Library:", error);
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : "Terjadi kesalahan saat memuat Knowledge Library.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadKnowledge();
    return () => { cancelled = true; };
  }, []);

  const filteredItems = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return items;

    return items.filter((item) =>
      [
        item.title,
        item.category,
        item.brand,
        item.summary,
        ...item.topics,
        ...item.source,
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [items, query]);

  // Keep the preview aligned with the visible list when the search changes.
  const selected =
    filteredItems.find((item) => item.id === selectedId) ??
    filteredItems[0];

  const totalTopics = items.reduce(
    (total, item) => total + item.topics.length,
    0,
  );
  const activeCount = items.filter((item) => item.status === "Aktif").length;
  const processingCount = items.filter(
    (item) => item.status === "Menunggu Proses",
  ).length;

  const tabs = ["Ringkasan", "Poin Penting", "Prosedur", "FAQ", "File & Sumber"];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="KNOWLEDGE MANAGEMENT"
        title="Knowledge Management"
        description="Kelola materi sumber dan Knowledge yang akan digunakan AI Sales Copilot."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BookOpen className="size-4 text-primary" />
          <span>Library Materi & Knowledge</span>
        </div>

        <Button asChild className="w-full sm:w-auto">
          <Link to="/admin/pengetahuan/upload">
            <Upload className="mr-2 size-4" />
            Upload Materi
          </Link>
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard
          icon={FolderOpen}
          label="Total Materi"
          value={items.length.toString()}
          note="Materi dalam Library"
        />
        <SummaryCard
          icon={CheckCircle2}
          label="Knowledge Aktif"
          value={activeCount.toString()}
          note="Siap digunakan Copilot"
        />
        <SummaryCard
          icon={Clock3}
          label="Menunggu Proses"
          value={processingCount.toString()}
          note="Menunggu pemrosesan AI"
        />
        <SummaryCard
          icon={Layers3}
          label="Knowledge Topics"
          value={totalTopics.toString()}
          note="Topik yang teridentifikasi"
        />
      </div>

      {loadError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Gagal memuat data Knowledge dari Supabase: {loadError}
        </div>
      )}
      {loading && (
        <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          Memuat materi dari Knowledge Library...
        </div>
      )}

      {/* Main workspace */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.5fr)]">
        {/* Library */}
        <section className="min-w-0 overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="border-b p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-foreground">Library Materi</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Daftar materi dan hasil identifikasi Knowledge
                </p>
              </div>
              <Badge variant="soft">{filteredItems.length} Materi</Badge>
            </div>

            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari materi atau topik..."
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-2 p-3">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setActiveTab("Ringkasan");
                }}
                className={cn(
                  "w-full rounded-xl border p-3 text-left transition-colors",
                  selected?.id === item.id
                    ? "border-primary bg-primary/5"
                    : "border-transparent bg-muted/40 hover:border-border hover:bg-muted/70",
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl",
                      selected?.id === item.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground",
                    )}
                  >
                    <FileText className="size-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground">
                        {item.title}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>

                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {item.summary}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Badge variant="muted">{item.category}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {item.brand}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{item.source.length} File sumber</span>
                      <span>{item.topics.length} Topik</span>
                    </div>
                  </div>

                  <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                </div>
              </button>
            ))}

            {filteredItems.length === 0 && (
              <div className="py-12 text-center text-sm text-muted-foreground">
                Materi tidak ditemukan.
              </div>
            )}
          </div>

          <div className="border-t p-3">
            <Button asChild variant="outline" className="w-full">
              <Link to="/admin/pengetahuan/upload">
                <Upload className="mr-2 size-4" />
                Tambah Materi
              </Link>
            </Button>
          </div>
        </section>

        {/* Knowledge Preview */}
        <section className="min-w-0 overflow-hidden rounded-2xl border bg-card shadow-sm">
          {selected ? (
            <>
              <div className="border-b p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" />
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Knowledge Preview
                    </span>
                  </div>
                  <StatusBadge status={selected.status} />
                </div>

                <h2 className="mt-4 text-xl font-bold text-foreground">
                  {selected.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {selected.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge variant="soft">{selected.category}</Badge>
                  <Badge variant="muted">{selected.brand}</Badge>
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto border-b px-3 pt-3">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "shrink-0 border-b-2 px-3 py-2 text-xs font-semibold transition-colors",
                      activeTab === tab
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="min-h-[320px] p-5">
                {activeTab === "Ringkasan" && (
                  <PreviewSection title="Ringkasan Knowledge">
                    <p className="text-sm leading-7 text-muted-foreground">
                      {selected.summary}
                    </p>
                    <div className="mt-5 rounded-xl bg-muted/50 p-4">
                      <div className="text-xs font-semibold text-muted-foreground">
                        IDENTIFIKASI MATERI
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-4">
                        <InfoItem label="Kategori" value={selected.category} />
                        <InfoItem label="Brand" value={selected.brand} />
                        <InfoItem
                          label="Jumlah sumber"
                          value={`${selected.source.length} file`}
                        />
                        <InfoItem
                          label="Topik teridentifikasi"
                          value={`${selected.topics.length} topik`}
                        />
                      </div>
                    </div>
                  </PreviewSection>
                )}

                {activeTab === "Poin Penting" && (
                  <PreviewSection title="Poin Penting">
                    {selected.topics.length > 0 ? (
                      <NumberedList items={selected.topics} />
                    ) : (
                      <EmptyPreview text="Poin penting akan disusun otomatis setelah materi selesai diproses AI." />
                    )}
                  </PreviewSection>
                )}

                {activeTab === "Prosedur" && (
                  <PreviewSection title="Prosedur">
                    {selected.procedures.length > 0 ? (
                      <NumberedList items={selected.procedures} />
                    ) : (
                      <EmptyPreview text="Prosedur akan diekstrak dan disusun otomatis dari file sumber setelah pemrosesan AI selesai." />
                    )}
                  </PreviewSection>
                )}

                {activeTab === "FAQ" && (
                  <PreviewSection title="Frequently Asked Questions">
                    {selected.faqs.length > 0 ? (
                      <div className="space-y-3">
                        {selected.faqs.map((faq, index) => (
                          <div
                            key={`${selected.id}-faq-${index}`}
                            className="rounded-xl border p-4"
                          >
                            <p className="font-semibold text-foreground">
                              {faq.question}
                            </p>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                              {faq.answer}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyPreview text="FAQ akan dibuat otomatis berdasarkan informasi dalam materi sumber setelah pemrosesan AI selesai." />
                    )}
                  </PreviewSection>
                )}

                {activeTab === "File & Sumber" && (
                  <PreviewSection title="File Sumber">
                    <div className="space-y-2">
                      {selected.source.map((source) => (
                        <div
                          key={source}
                          className="flex items-center gap-3 rounded-xl border p-3"
                        >
                          <FileText className="size-5 shrink-0 text-primary" />
                          <span className="min-w-0 break-all text-sm font-medium">
                            {source}
                          </span>
                        </div>
                      ))}
                    </div>
                  </PreviewSection>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/20 px-5 py-4">
                <div className="text-xs text-muted-foreground">
                  Diperbarui {selected.updatedAt}
                </div>
                <div className="text-xs text-muted-foreground">
                  {selected.status === "Menunggu Proses"
                    ? "Menunggu pemrosesan AI"
                    : selected.status === "Aktif"
                      ? "Knowledge siap digunakan"
                      : "Materi belum diproses"}
                </div>
              </div>
            </>
          ) : (
            <div className="flex min-h-[400px] items-center justify-center p-8 text-center text-sm text-muted-foreground">
              {query.trim()
                ? "Tidak ada materi yang cocok dengan pencarian."
                : "Pilih materi untuk melihat Knowledge Preview."}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function EmptyPreview({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed bg-muted/20 p-5 text-sm leading-relaxed text-muted-foreground">
      {text}
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: typeof BookOpen;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <div className="mt-3 text-2xl font-bold text-foreground">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{note}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: KnowledgeStatus }) {
  const styles: Record<KnowledgeStatus, string> = {
    Aktif: "border-emerald-200 bg-emerald-50 text-emerald-700",
    "Menunggu Proses": "border-amber-200 bg-amber-50 text-amber-700",
    Draft: "border-slate-200 bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold",
        styles[status],
      )}
    >
      {status}
    </span>
  );
}

function PreviewSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-4 font-bold text-foreground">{title}</h3>
      {children}
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-semibold text-foreground">{value}</div>
    </div>
  );
}

function NumberedList({ items }: { items: string[] }) {
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={item} className="flex items-start gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {index + 1}
          </span>
          <p className="pt-1 text-sm leading-relaxed text-foreground">{item}</p>
        </div>
      ))}
    </div>
  );
}
