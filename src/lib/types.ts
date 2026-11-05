/**
 * Domain types for Erafone AI Sales Copilot.
 * These mirror the proposed database tables so the sample repository can be
 * swapped for a real backend without touching UI code.
 */

export type Role = "admin" | "store_leader" | "sales_staff";

export interface Store {
  id: string;
  code: string;
  name: string;
  area: string;
  isPilot: boolean;
  status: "aktif" | "nonaktif";
}

export type ProductCategory =
  | "Smartphone"
  | "Tablet"
  | "Laptop"
  | "Smartwatch"
  | "Audio"
  | "Aksesoris";

export interface ProductSpecs {
  layar?: string;
  chipset?: string;
  ram?: string;
  penyimpanan?: string;
  kameraUtama?: string;
  kameraDepan?: string;
  baterai?: string;
  pengisianDaya?: string;
  os?: string;
  konektivitas?: string;
  bobot?: string;
}

/** 1–5 scale used by the recommendation engine. */
export interface ProductScores {
  kamera: number;
  baterai: number;
  performa: number;
  layar: number;
  nilai: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  colors: string[];
  specs: ProductSpecs;
  highlights: string[];
  sellingPoints: string[];
  targetCustomers: string[];
  scores: ProductScores;
  status: "aktif" | "draft" | "diskontinu";
  updatedAt: string;
  isSample: boolean;
}

export interface StoreInventory {
  storeId: string;
  productId: string;
  stock: number;
}

export interface ProductWithStock extends Product {
  stock: number;
  promoIds: string[];
}

export type PromoType = "diskon" | "cicilan" | "bundling" | "cashback" | "tukar_tambah";

export interface Promo {
  id: string;
  title: string;
  type: PromoType;
  description: string;
  benefitLabel: string;
  productIds: string[];
  storeIds: string[];
  startDate: string;
  endDate: string;
  terms: string[];
  status: "aktif" | "terjadwal" | "berakhir";
  isSample: boolean;
}

export type KnowledgeCategory = "SOP Toko" | "Produk" | "Garansi & Servis" | "Pembayaran" | "Teknik Penjualan";

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: KnowledgeCategory;
  summary: string;
  body: string[];
  tags: string[];
  author: string;
  updatedAt: string;
  isSample: boolean;
}

export interface TrainingModule {
  id: string;
  title: string;
  description: string;
  category: string;
  level: "Dasar" | "Menengah" | "Lanjutan";
  durationMinutes: number;
  lessons: string[];
  quizQuestions: number;
  isSample: boolean;
}

export interface TrainingProgress {
  userId: string;
  moduleId: string;
  progress: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  storeId: string;
  status: "aktif" | "nonaktif";
  lastActiveAt: string;
  isSample: boolean;
}

export type ActivityAction =
  | "login"
  | "copilot_query"
  | "product_view"
  | "product_update"
  | "product_import"
  | "promo_update"
  | "knowledge_update"
  | "training_complete"
  | "user_update";

export interface ActivityLog {
  id: string;
  storeId: string;
  userId: string;
  userName: string;
  action: ActivityAction;
  description: string;
  createdAt: string;
}

export interface CopilotMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  productIds?: string[];
  createdAt: string;
}

export interface OverviewStats {
  activeProducts: number;
  activePromos: number;
  knowledgeArticles: number;
  activeUsers: number;
  copilotQueriesWeek: number;
  trainingCompletion: number;
  dailyQueries: { day: string; total: number }[];
  topQuestions: { question: string; count: number }[];
}
