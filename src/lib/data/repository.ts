/**
 * Data access layer.
 * The UI only talks to `repository`. Today it is backed by in-memory sample
 * data; later a backend-backed implementation with the same interface replaces it.
 */
import {
  PILOT_STORE_ID,
  sampleActivity,
  sampleInventory,
  sampleKnowledge,
  sampleProducts,
  samplePromos,
  sampleStores,
  sampleTraining,
  sampleTrainingProgress,
  sampleUsers,
} from "@/lib/sample-data";
import type {
  ActivityLog,
  AppUser,
  KnowledgeArticle,
  OverviewStats,
  ProductWithStock,
  Promo,
  Store,
  TrainingModule,
  TrainingProgress,
} from "@/lib/types";

export interface DataRepository {
  listStores(): Promise<Store[]>;
  listProducts(storeId: string): Promise<ProductWithStock[]>;
  getProduct(storeId: string, productId: string): Promise<ProductWithStock | null>;
  listPromos(storeId: string): Promise<Promo[]>;
  listKnowledge(): Promise<KnowledgeArticle[]>;
  listTraining(): Promise<TrainingModule[]>;
  listTrainingProgress(userId: string): Promise<TrainingProgress[]>;
  listUsers(storeId: string): Promise<AppUser[]>;
  listActivity(storeId: string): Promise<ActivityLog[]>;
  getOverview(storeId: string): Promise<OverviewStats>;
}

function withStock(storeId: string): ProductWithStock[] {
  return sampleProducts.map((p) => ({
    ...p,
    stock: sampleInventory.find((i) => i.storeId === storeId && i.productId === p.id)?.stock ?? 0,
    promoIds: samplePromos
      .filter((pr) => pr.status === "aktif" && pr.storeIds.includes(storeId) && pr.productIds.includes(p.id))
      .map((pr) => pr.id),
  }));
}

const sampleRepository: DataRepository = {
  async listStores() {
    return sampleStores;
  },
  async listProducts(storeId) {
    return withStock(storeId);
  },
  async getProduct(storeId, productId) {
    return withStock(storeId).find((p) => p.id === productId) ?? null;
  },
  async listPromos(storeId) {
    return samplePromos.filter((p) => p.storeIds.includes(storeId));
  },
  async listKnowledge() {
    return sampleKnowledge;
  },
  async listTraining() {
    return sampleTraining;
  },
  async listTrainingProgress(userId) {
    return sampleTrainingProgress.filter((p) => p.userId === userId);
  },
  async listUsers(storeId) {
    return sampleUsers.filter((u) => u.storeId === storeId);
  },
  async listActivity(storeId) {
    return sampleActivity.filter((a) => a.storeId === storeId);
  },
  async getOverview(storeId) {
    const users = sampleUsers.filter((u) => u.storeId === storeId);
    const done = sampleTrainingProgress.filter((p) => p.progress === 100).length;
    return {
      activeProducts: sampleProducts.filter((p) => p.status === "aktif").length,
      activePromos: samplePromos.filter((p) => p.status === "aktif").length,
      knowledgeArticles: sampleKnowledge.length,
      activeUsers: users.filter((u) => u.status === "aktif").length,
      copilotQueriesWeek: 184,
      trainingCompletion: Math.round((done / sampleTrainingProgress.length) * 100),
      dailyQueries: [
        { day: "Kam", total: 21 },
        { day: "Jum", total: 26 },
        { day: "Sab", total: 38 },
        { day: "Min", total: 41 },
        { day: "Sen", total: 17 },
        { day: "Sel", total: 19 },
        { day: "Rab", total: 22 },
      ],
      topQuestions: [
        { question: "HP kamera bagus budget menengah", count: 32 },
        { question: "Promo cicilan bulan ini", count: 27 },
        { question: "Perbandingan HP gaming", count: 19 },
        { question: "Prosedur klaim garansi", count: 11 },
      ],
    };
  },
};

export const repository: DataRepository = sampleRepository;

/** Pilot runs in a single store; multi-store selection plugs in here later. */
export function getActiveStoreId(): string {
  return PILOT_STORE_ID;
}
