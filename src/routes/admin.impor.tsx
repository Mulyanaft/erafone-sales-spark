import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { toast } from "sonner";
import { DemoModeNotice, PageHeader } from "@/components/common";
import { RequirePermission } from "@/components/common/RequirePermission";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatRupiah } from "@/lib/format";
import { PRODUCT_IMPORT_COLUMNS, parseProductCsv, productTemplateCsv, type ImportRow } from "@/lib/import/product-csv";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/impor")({
  head: () => ({
    meta: [
      { title: "Impor Produk — Admin Erafone AI Sales Copilot" },
      { name: "description", content: "Unggah file Excel/CSV untuk memperbarui database produk." },
      { property: "og:title", content: "Impor Produk — Admin Erafone AI Sales Copilot" },
      { property: "og:description", content: "Unggah file Excel/CSV untuk memperbarui produk." },
    ],
  }),
  component: () => (
    <RequirePermission permission="products.import">
      <ImportPage />
    </RequirePermission>
  ),
});

function ImportPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File) => {
    setFileName(file.name);
    setRows([]);
    setError(null);
    if (/\.xlsx?$/i.test(file.name)) {
      setError("Pratinjau file Excel akan diproses di server setelah backend aktif. Untuk saat ini, simpan sebagai CSV.");
      return;
    }
    const res = parseProductCsv(await file.text());
    if (res.headerError) setError(res.headerError);
    setRows(res.rows);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) void handleFile(f);
    e.target.value = "";
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) void handleFile(f);
  };

  const downloadTemplate = () => {
    const blob = new Blob([productTemplateCsv()], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template-impor-produk.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const valid = rows.filter((r) => r.errors.length === 0).length;
  const invalid = rows.length - valid;

  return (
    <>
      <PageHeader
        title="Impor Produk"
        description="Perbarui produk, harga, dan stok sekaligus dari file Excel atau CSV."
        actions={<Button variant="outline" onClick={downloadTemplate}><Download /> Unduh template</Button>}
      />
      <div className="mb-4">
        <DemoModeNotice>Mode demo: file divalidasi di perangkat, tetapi belum disimpan ke database.</DemoModeNotice>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex flex-col items-center justify-center rounded-3xl border-2 border-dashed bg-card px-6 py-10 text-center transition-colors",
          dragging ? "border-primary bg-secondary" : "border-border",
        )}
      >
        <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
          <FileSpreadsheet className="size-7" />
        </span>
        <h2 className="mt-3 font-bold text-foreground">Tarik & lepas file di sini</h2>
        <p className="mt-1 text-sm text-muted-foreground">Format .csv, .xlsx — maks. 5 MB</p>
        <Button className="mt-4" onClick={() => inputRef.current?.click()}><Upload /> Pilih file</Button>
        <input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={onChange} />
        {fileName && <p className="mt-3 text-xs font-medium text-foreground">{fileName}</p>}
      </div>

      <div className="mt-4 rounded-2xl border bg-card p-4 text-sm shadow-card">
        <span className="font-semibold text-foreground">Kolom wajib: </span>
        <span className="font-mono text-xs text-muted-foreground">{PRODUCT_IMPORT_COLUMNS.join(", ")}</span>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-secondary px-4 py-3 text-sm text-secondary-foreground">
          <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
        </div>
      )}

      {rows.length > 0 && (
        <div className="mt-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant="success"><CheckCircle2 className="mr-1 size-3" /> {valid} valid</Badge>
            {invalid > 0 && <Badge variant="soft"><AlertCircle className="mr-1 size-3" /> {invalid} perlu diperbaiki</Badge>}
            <Button
              className="ml-auto"
              disabled={valid === 0}
              onClick={() => toast.success(`${valid} baris siap diimpor (mode demo — belum disimpan)`)}
            >
              Impor {valid} produk
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Baris</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Harga</TableHead>
                  <TableHead className="text-right">Stok</TableHead>
                  <TableHead>Validasi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.line} className={cn(r.errors.length && "bg-secondary/50")}>
                    <TableCell className="text-muted-foreground">{r.line}</TableCell>
                    <TableCell className="font-mono text-xs">{r.sku}</TableCell>
                    <TableCell>{r.nama}</TableCell>
                    <TableCell>{r.kategori}</TableCell>
                    <TableCell className="text-right">{Number.isFinite(r.harga) ? formatRupiah(r.harga) : "—"}</TableCell>
                    <TableCell className="text-right">{Number.isFinite(r.stok) ? r.stok : "—"}</TableCell>
                    <TableCell>
                      {r.errors.length ? (
                        <span className="text-xs font-medium text-destructive">{r.errors.join(", ")}</span>
                      ) : (
                        <CheckCircle2 className="size-4 text-success" />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </>
  );
}
