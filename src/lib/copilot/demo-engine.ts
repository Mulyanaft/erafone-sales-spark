/**
 * DEMO Copilot engine — runs entirely in the browser on sample data.
 * No AI model and no API key is used. A real AI integration will run on the
 * server (never with keys in frontend code) and replace `generateDemoReply`.
 */
import { formatRupiah } from "@/lib/format";
import { recommendProducts, type Priority } from "@/lib/recommend";
import type { KnowledgeArticle, ProductCategory, ProductWithStock, Promo } from "@/lib/types";

export interface CopilotContext {
  products: ProductWithStock[];
  promos: Promo[];
  knowledge: KnowledgeArticle[];
}

export interface CopilotReply {
  content: string;
  productIds?: string[];
}

const CATEGORY_KEYWORDS: [RegExp, ProductCategory][] = [
  [/\b(hp|smartphone|ponsel|handphone)\b/i, "Smartphone"],
  [/\btablet|tab\b/i, "Tablet"],
  [/\blaptop|notebook\b/i, "Laptop"],
  [/\bjam|watch|smartwatch\b/i, "Smartwatch"],
  [/\bearbud|tws|audio|headset\b/i, "Audio"],
  [/\bcharger|adaptor|aksesoris\b/i, "Aksesoris"],
];

const PRIORITY_KEYWORDS: [RegExp, Priority][] = [
  [/kamera|foto|selfie|video/i, "kamera"],
  [/baterai|awet|tahan lama/i, "baterai"],
  [/game|gaming|kencang|performa/i, "performa"],
  [/layar|nonton|streaming/i, "layar"],
  [/murah|hemat|terjangkau/i, "nilai"],
];

function parseBudget(text: string): number | null {
  const m = text.match(/(\d+(?:[.,]\d+)?)\s*(juta|jt)/i);
  if (m) return parseFloat(m[1].replace(",", ".")) * 1_000_000;
  const r = text.match(/(\d+)\s*(rb|ribu)/i);
  if (r) return parseInt(r[1], 10) * 1_000;
  return null;
}

export function generateDemoReply(question: string, ctx: CopilotContext): CopilotReply {
  const q = question.toLowerCase();

  if (/promo|diskon|cicilan|cashback|bundling/.test(q)) {
    const active = ctx.promos.filter((p) => p.status === "aktif");
    if (!active.length) return { content: "Belum ada promo aktif di data contoh." };
    return {
      content:
        "Berikut promo aktif di toko (DATA CONTOH):\n\n" +
        active.map((p) => `• ${p.title} — ${p.benefitLabel}, berlaku s/d ${p.endDate}`).join("\n") +
        "\n\nSelalu cek syarat & ketentuan di Promo Center sebelum menawarkan ke pelanggan.",
      productIds: [...new Set(active.flatMap((p) => p.productIds))].slice(0, 3),
    };
  }

  if (/garansi|klaim|servis|rusak/.test(q)) {
    const art = ctx.knowledge.find((k) => k.category === "Garansi & Servis");
    if (art) return { content: `${art.title}:\n\n${art.body.map((b) => `• ${b}`).join("\n")}` };
  }

  if (/mahal|keberatan|ragu|pikir-pikir/.test(q)) {
    const art = ctx.knowledge.find((k) => k.id === "kb-keberatan-harga");
    if (art) return { content: `Tips ${art.title.toLowerCase()}:\n\n${art.body.map((b) => `• ${b}`).join("\n")}` };
  }

  if (/banding|vs|beda|lebih bagus/.test(q)) {
    const mentioned = ctx.products.filter((p) => q.includes(p.name.toLowerCase()));
    if (mentioned.length >= 2) {
      const [a, b] = mentioned;
      return {
        content:
          `Perbandingan singkat ${a.name} vs ${b.name} (DATA CONTOH):\n\n` +
          `• Harga: ${formatRupiah(a.price)} vs ${formatRupiah(b.price)}\n` +
          `• RAM/Memori: ${a.specs.ram ?? "-"} / ${a.specs.penyimpanan ?? "-"} vs ${b.specs.ram ?? "-"} / ${b.specs.penyimpanan ?? "-"}\n` +
          `• Kamera: ${a.specs.kameraUtama ?? "-"} vs ${b.specs.kameraUtama ?? "-"}\n` +
          `• Baterai: ${a.specs.baterai ?? "-"} vs ${b.specs.baterai ?? "-"}\n\n` +
          "Buka menu Bandingkan untuk tabel lengkap.",
        productIds: [a.id, b.id],
      };
    }
    return { content: "Sebutkan dua nama produk, misalnya: \"bandingkan Nova 12 vs Zen G8 Gaming\"." };
  }

  const category = CATEGORY_KEYWORDS.find(([re]) => re.test(q))?.[1];
  const priorities = PRIORITY_KEYWORDS.filter(([re]) => re.test(q)).map(([, p]) => p);
  const budget = parseBudget(q);

  if (category || priorities.length || budget) {
    const recs = recommendProducts(ctx.products, {
      category: category ?? "semua",
      budgetMax: budget ?? Number.MAX_SAFE_INTEGER,
      priorities,
    }).slice(0, 3);
    if (!recs.length) {
      return { content: "Tidak ada produk contoh yang cocok dengan kriteria tersebut. Coba naikkan budget atau ubah kategori." };
    }
    return {
      content:
        `Rekomendasi${budget ? ` dengan budget hingga ${formatRupiah(budget)}` : ""} (DATA CONTOH):\n\n` +
        recs
          .map((r, i) => `${i + 1}. ${r.product.name} — ${formatRupiah(r.product.price)}\n   ${r.reasons.join(" · ")}`)
          .join("\n") +
        "\n\nTips: tanyakan dulu kebutuhan utama pelanggan, lalu tunjukkan unit display.",
      productIds: recs.map((r) => r.product.id),
    };
  }

  return {
    content:
      "Saya Copilot mode demo. Coba tanyakan misalnya:\n\n" +
      "• \"HP kamera bagus di bawah 6 juta\"\n" +
      "• \"Promo cicilan apa yang aktif?\"\n" +
      "• \"Bandingkan Nova 12 vs Zen G8 Gaming\"\n" +
      "• \"Cara menangani pelanggan yang bilang mahal\"",
  };
}
