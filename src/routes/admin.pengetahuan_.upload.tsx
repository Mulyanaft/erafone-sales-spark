import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CloudUpload,
  FileImage,
  FileText,
  FileType2,
  Info,
  Layers3,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { DragEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { useRef, useState } from "react";
import { RequirePermission } from "@/components/common/RequirePermission";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/pengetahuan_/upload")({
  head: () => ({
    meta: [
      { title: "Upload Materi — Erafone Sales Spark" },
      {
        name: "description",
        content: "Upload materi sumber untuk Knowledge Management.",
      },
    ],
  }),
  component: () => (
    <RequirePermission permission="knowledge.manage">
      <UploadMaterialPage />
    </RequirePermission>
  ),
});

const ACCEPTED_EXTENSIONS = [
  "pdf",
  "ppt",
  "pptx",
  "doc",
  "docx",
  "jpg",
  "jpeg",
  "png",
];

const STORAGE_BUCKET = "knowledge-sources";

type SelectedFile = { id: string; file: File };

function UploadMaterialPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  const addFiles = (incoming: FileList | File[]) => {
    const validFiles = Array.from(incoming).filter((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
      return ACCEPTED_EXTENSIONS.includes(extension);
    });

    setFiles((current) => {
      const existing = new Set(
        current.map((item) => `${item.file.name.toLowerCase()}-${item.file.size}`),
      );
      const unique = validFiles.filter(
        (file) => !existing.has(`${file.name.toLowerCase()}-${file.size}`),
      );
      return [
        ...current,
        ...unique.map((file) => ({
          id: `${file.name}-${file.lastModified}-${Math.random()}`,
          file,
        })),
      ];
    });
    setUploadMessage("");
  };

  const removeFile = (id: string) =>
    setFiles((current) => current.filter((item) => item.id !== id));

  const formatSize = (bytes: number) =>
    bytes < 1024 * 1024
      ? `${Math.max(1, Math.round(bytes / 1024))} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  const getFileIcon = (name: string): LucideIcon => {
    const extension = name.split(".").pop()?.toLowerCase();
    if (["jpg", "jpeg", "png"].includes(extension ?? "")) return FileImage;
    if (["ppt", "pptx"].includes(extension ?? "")) return FileType2;
    return FileText;
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const uploadAndProcess = async () => {
    if (files.length === 0 || uploading) return;

    setUploading(true);
    setUploadMessage("Menghubungkan ke Supabase dan mengunggah materi...");

    const uploadedArticleIds: string[] = [];
    const failedFiles: string[] = [];

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) {
        throw new Error("Sesi login tidak ditemukan. Silakan login ulang sebagai Admin.");
      }

      for (const { file } of files) {
        let articleId: string | null = null;
        let storagePath: string | null = null;

        try {
          const safeFileName = file.name
            .normalize("NFKD")
            .replace(/[^\w.-]+/g, "-")
            .replace(/-+/g, "-")
            .replace(/^-|-$/g, "");

          const { data: article, error: articleError } = await supabase
            .from("knowledge_articles")
            .insert({
              title: file.name.replace(/\.[^.]+$/, ""),
              category: "Belum Dikategorikan",
              summary: "",
              body: "",
              tags: [],
              status: "processing",
              author_id: user.id,
              is_sample: false,
            })
            .select("id")
            .single();

          if (articleError) throw articleError;
          articleId = article.id;

          storagePath = `${user.id}/${article.id}/${Date.now()}-${safeFileName}`;

          const { error: storageError } = await supabase.storage
            .from(STORAGE_BUCKET)
            .upload(storagePath, file, {
              cacheControl: "3600",
              contentType: file.type || "application/octet-stream",
              upsert: false,
            });

          if (storageError) throw storageError;

          const { error: sourceError } = await supabase
            .from("knowledge_sources")
            .insert({
              article_id: article.id,
              file_name: file.name,
              storage_path: storagePath,
              mime_type: file.type || "application/octet-stream",
              file_size: file.size,
              source_type: "document",
              version_number: 1,
              uploaded_by: user.id,
            });

          if (sourceError) throw sourceError;

          uploadedArticleIds.push(article.id);
        } catch (error) {
          if (storagePath) {
            await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
          }
          if (articleId) {
            await supabase.from("knowledge_articles").delete().eq("id", articleId);
          }
          failedFiles.push(
            `${file.name}: ${error instanceof Error ? error.message : "Gagal diproses."}`,
          );
        }
      }

      if (uploadedArticleIds.length > 0) {
        setFiles((current) =>
          current.filter(({ file }) =>
            failedFiles.some((failure) => failure.startsWith(`${file.name}:`)),
          ),
        );
      }

      if (failedFiles.length === 0) {
        setUploadMessage(
          `${uploadedArticleIds.length} materi berhasil diunggah dan tercatat di Knowledge Library. Status awal: Menunggu Proses AI.`,
        );
        setFiles([]);
      } else {
        setUploadMessage(
          `${uploadedArticleIds.length} berhasil diunggah, ${failedFiles.length} gagal. ${failedFiles.join(" | ")}`,
        );
      }
    } catch (error) {
      setUploadMessage(
        error instanceof Error
          ? `Upload gagal: ${error.message}`
          : "Upload gagal karena terjadi kesalahan yang tidak diketahui.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          to="/admin/pengetahuan"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Kembali ke Knowledge Management
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Upload className="size-4" /> KNOWLEDGE MANAGEMENT
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Upload Materi
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Unggah satu atau beberapa file sumber. File akan disimpan ke
              Knowledge Library dan disiapkan untuk proses analisis AI.
            </p>
          </div>
          <Badge variant="soft" className="w-fit">
            Admin Workspace
          </Badge>
        </div>
      </div>

      <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex min-h-[260px] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-10 text-center transition-colors",
            dragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 bg-muted/20",
          )}
        >
          <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CloudUpload className="size-8" />
          </div>
          <h2 className="text-lg font-bold text-foreground">
            Tarik dan letakkan file di sini
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            atau pilih file dari perangkat Anda
          </p>
          <Button
            type="button"
            className="mt-5"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            <Plus className="mr-2 size-4" /> Pilih File
          </Button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png"
            className="hidden"
            onChange={(event) => {
              if (event.target.files) addFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <p className="mt-5 text-xs text-muted-foreground">
            Mendukung PDF, PPT, PPTX, DOC, DOCX, JPG, dan PNG
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-foreground">File yang dipilih</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {files.length} file siap dimasukkan ke daftar upload
            </p>
          </div>
          {files.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => setFiles([])}
            >
              <Trash2 className="mr-2 size-4" /> Hapus Semua
            </Button>
          )}
        </div>

        {files.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <FileText className="size-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-foreground">
              Belum ada file dipilih
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              File yang Anda pilih akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {files.map(({ id, file }) => {
              const Icon = getFileIcon(file.name);
              return (
                <div key={id} className="flex items-center gap-3 px-4 py-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="break-all text-sm font-semibold text-foreground">
                      {file.name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatSize(file.size)}
                    </p>
                  </div>
                  <Badge variant="muted">Dipilih</Badge>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Hapus ${file.name}`}
                    disabled={uploading}
                    onClick={() => removeFile(id)}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" />
            <span>
              File akan disimpan di Supabase Storage, lalu metadata sumber dan
              materi dibuat di database.
            </span>
          </div>
          <Button
            type="button"
            disabled={files.length === 0 || uploading}
            onClick={uploadAndProcess}
            className="w-full shrink-0 sm:w-auto"
          >
            <Upload className="mr-2 size-4" />
            {uploading ? "Mengunggah..." : "Upload & Proses Materi"}
          </Button>
        </div>
        {uploadMessage && (
          <div
            role="status"
            className="border-t px-4 py-3 text-sm text-foreground"
          >
            {uploadMessage}
          </div>
        )}
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="size-5 text-primary" />
          <h2 className="font-bold text-foreground">
            Pemrosesan Knowledge Otomatis
          </h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Setelah materi diunggah, AI akan menganalisis dan menyusun informasi
          secara otomatis tanpa pemeriksaan manual.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ProcessStep
            number="01"
            title="Membaca Materi"
            description="Mengekstrak teks, tabel, dan informasi dari dokumen."
            icon={FileText}
          />
          <ProcessStep
            number="02"
            title="Mengenali Informasi"
            description="Mengidentifikasi brand, produk, fitur, dan informasi penting."
            icon={Search}
          />
          <ProcessStep
            number="03"
            title="Mengelompokkan Knowledge"
            description="Menghubungkan informasi berdasarkan topik dan konteks."
            icon={Layers3}
          />
          <ProcessStep
            number="04"
            title="Menyusun Knowledge"
            description="Membuat ringkasan, prosedur, FAQ, dan materi siap digunakan."
            icon={Sparkles}
          />
        </div>
        <p className="mt-4 rounded-xl bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
          Tahap ini menyimpan materi dan sumber ke database. Ekstraksi isi
          dokumen serta pemrosesan AI otomatis akan dihubungkan pada tahap
          berikutnya.
        </p>
      </section>

      <div className="flex justify-start">
        <Button asChild variant="outline">
          <Link to="/admin/pengetahuan">
            <ArrowLeft className="mr-2 size-4" /> Kembali ke Library
          </Link>
        </Button>
      </div>
    </div>
  );
}

function ProcessStep({
  number,
  title,
  description,
  icon: Icon,
}: {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-xl bg-muted/40 p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-primary">{number}</span>
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <h3 className="mt-3 text-sm font-bold text-foreground">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
