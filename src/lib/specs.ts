import type { ProductSpecs } from "@/lib/types";

export const SPEC_LABELS: Record<keyof ProductSpecs, string> = {
  layar: "Layar",
  chipset: "Chipset / Prosesor",
  ram: "RAM",
  penyimpanan: "Penyimpanan",
  kameraUtama: "Kamera utama",
  kameraDepan: "Kamera depan",
  baterai: "Baterai",
  pengisianDaya: "Pengisian daya",
  os: "Sistem operasi",
  konektivitas: "Konektivitas",
  bobot: "Bobot",
};

export const SPEC_KEYS = Object.keys(SPEC_LABELS) as (keyof ProductSpecs)[];
