import type { ProductCategory } from "@/lib/types";

/** Columns expected in the product import template (CSV, also used for Excel later). */
export const PRODUCT_IMPORT_COLUMNS = ["sku", "nama", "merek", "kategori", "harga", "stok", "warna", "highlight"] as const;

const CATEGORIES: ProductCategory[] = ["Smartphone", "Tablet", "Laptop", "Smartwatch", "Audio", "Aksesoris"];

export interface ImportRow {
  line: number;
  sku: string;
  nama: string;
  merek: string;
  kategori: string;
  harga: number;
  stok: number;
  warna: string;
  highlight: string;
  errors: string[];
}

function splitCsvLine(line: string, sep: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else quoted = !quoted;
    } else if (ch === sep && !quoted) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

export function parseProductCsv(text: string): { rows: ImportRow[]; headerError?: string } {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim() !== "");
  if (!lines.length) return { rows: [], headerError: "File kosong." };
  const first = lines[0] ?? "";
  const sep = first.includes(";") && !first.includes(",") ? ";" : ",";
  const header = splitCsvLine(first, sep).map((h) => h.toLowerCase());
  const missing = PRODUCT_IMPORT_COLUMNS.filter((c) => !header.includes(c));
  if (missing.length) return { rows: [], headerError: `Kolom wajib tidak ditemukan: ${missing.join(", ")}` };
  const idx = (c: string) => header.indexOf(c);
  const seen = new Set<string>();

  const rows = lines.slice(1).map((line, i) => {
    const cells = splitCsvLine(line, sep);
    const get = (c: string) => cells[idx(c)] ?? "";
    const hargaRaw = get("harga").replace(/[^\d]/g, "");
    const stokRaw = get("stok").replace(/[^\d]/g, "");
    const row: ImportRow = {
      line: i + 2,
      sku: get("sku"),
      nama: get("nama"),
      merek: get("merek"),
      kategori: get("kategori"),
      harga: hargaRaw ? Number(hargaRaw) : NaN,
      stok: stokRaw ? Number(stokRaw) : NaN,
      warna: get("warna"),
      highlight: get("highlight"),
      errors: [],
    };
    if (!row.sku) row.errors.push("SKU kosong");
    else if (seen.has(row.sku)) row.errors.push("SKU duplikat");
    seen.add(row.sku);
    if (!row.nama) row.errors.push("Nama kosong");
    if (!CATEGORIES.includes(row.kategori as ProductCategory)) row.errors.push("Kategori tidak valid");
    if (!Number.isFinite(row.harga) || row.harga <= 0) row.errors.push("Harga tidak valid");
    if (!Number.isFinite(row.stok)) row.errors.push("Stok tidak valid");
    return row;
  });
  return { rows };
}

export function productTemplateCsv(): string {
  return [
    PRODUCT_IMPORT_COLUMNS.join(","),
    'CONTOH-SP-101,Produk Contoh 1,Merek Contoh,Smartphone,2500000,10,"Hitam;Putih",Baterai besar',
    "CONTOH-AK-102,Produk Contoh 2,Merek Contoh,Aksesoris,150000,25,Hitam,Pengisian cepat",
  ].join("\n");
}
