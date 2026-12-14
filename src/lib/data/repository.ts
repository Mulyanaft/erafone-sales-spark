
/**
 * Data access layer.
 * Knowledge is connected to Supabase.
 * Other modules remain on the existing sample repository.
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
import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";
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

type KnowledgeInsert = Omit<KnowledgeArticle, "id" | "updatedAt" | "isSample">;
type KnowledgeUpdate = Omit<KnowledgeArticle, "updatedAt" | "isSample">;

type KnowledgeRow =
  Database["public"]["Tables"]["knowledge_articles"]["Row"];

export interface DataRepository {
  listStores(): Promise<Store[]>;
  listProducts(storeId: string): Promise<ProductWithStock[]>;
  getProduct(storeId: string, productId: string): Promise<ProductWithStock | null>;
  listPromos(storeId: string): Promise<Promo[]>;
  listKnowledge(): Promise<KnowledgeArticle[]>;
  createKnowledge(article: KnowledgeInsert): Promise<KnowledgeArticle>;
  updateKnowledge(article: KnowledgeUpdate): Promise<KnowledgeArticle>;
  deleteKnowledge(id: string): Promise<void>;
  listTraining(): Promise<TrainingModule[]>;
  listTrainingProgress(userId: string): Promise<TrainingProgress[]>;
  listUsers(storeId: string): Promise<AppUser[]>;
  listActivity(storeId: string): Promise<ActivityLog[]>;
  getOverview(storeId: string): Promise<OverviewStats>;
}

function withStock(storeId: string): ProductWithStock[] {
  return sampleProducts.map((p) => ({
    ...p,
    stock:
      sampleInventory.find(
        (i) => i.storeId === storeId && i.productId === p.id,
      )?.stock ?? 0,
    promoIds: samplePromos
      .filter(
        (pr) =>
          pr.status === "aktif" &&
          pr.storeIds.includes(storeId) &&
          pr.productIds.includes(p.id),
      )
      .map((pr) => pr.id),
  }));
}

const sampleRepository = {
  async listStores() {
    return sampleStores;
  },
  async listProducts(storeId: string) {
    return withStock(storeId);
  },
  async getProduct(storeId: string, productId: string) {
    return withStock(storeId).find((p) => p.id === productId) ?? null;
  },
  async listPromos(storeId: string) {
    return samplePromos.filter((p) => p.storeIds.includes(storeId));
  },
  async listTraining() {
    return sampleTraining;
  },
  async listTrainingProgress(userId: string) {
    return sampleTrainingProgress.filter((p) => p.userId === userId);
  },
  async listUsers(storeId: string) {
    return sampleUsers.filter((u) => u.storeId === storeId);
  },
  async listActivity(storeId: string) {
    return sampleActivity.filter((a) => a.storeId === storeId);
  },
  async getOverview(storeId: string) {
    const users = sampleUsers.filter((u) => u.storeId === storeId);
    const done = sampleTrainingProgress.filter((p) => p.progress === 100).length;

    return {
      activeProducts: sampleProducts.filter((p) => p.status === "aktif").length,
      activePromos: samplePromos.filter((p) => p.status === "aktif").length,
      knowledgeArticles: sampleKnowledge.length,
      activeUsers: users.filter((u) => u.status === "aktif").length,
      copilotQueriesWeek: 184,
      trainingCompletion: Math.round(
        (done / sampleTrainingProgress.length) * 100,
      ),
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

function mapKnowledge(row: KnowledgeRow): KnowledgeArticle {
  return {
    id: row.id,
    title: row.title,
    category: row.category as KnowledgeArticle["category"],
    summary: row.summary,
    body: row.body
      .split(/\r?\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
    tags: row.tags ?? [],
    author: row.author_id ?? "Admin",
    updatedAt: row.updated_at,
    isSample: row.is_sample,
  };
}

async function recordKnowledgeVersion(
  articleId: string,
  versionNumber: number,
  snapshot: NonNullable<Json>,
  changeNote: string,
  userId: string,
) {
  const { error } = await supabase
    .from("knowledge_article_versions")
    .insert({
      article_id: articleId,
      version_number: versionNumber,
      snapshot,
      change_note: changeNote,
      created_by: userId,
    });

  if (error) throw error;
}

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;
  if (!data.user) {
    throw new Error("Sesi Admin tidak ditemukan. Silakan login kembali.");
  }

  return data.user.id;
}

export const repository: DataRepository = {
  ...sampleRepository,

  async listKnowledge() {
    const { data, error } = await supabase
      .from("knowledge_articles")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) throw error;

    return (data ?? []).map(mapKnowledge);
  },

  async createKnowledge(article) {
    const userId = await getCurrentUserId();

    const { data, error } = await supabase
      .from("knowledge_articles")
      .insert({
        title: article.title,
        category: article.category,
        summary: article.summary,
        body: article.body.join("\n\n"),
        tags: article.tags,
        author_id: userId,
        status: "draft",
        is_sample: false,
        store_id: null,
        published_at: null,
        published_by: null,
      })
      .select("*")
      .single();

    if (error) throw error;

    await recordKnowledgeVersion(
      data.id,
      1,
      data as unknown as NonNullable<Json>,
      "Artikel dibuat",
      userId,
    );

    return mapKnowledge(data);
  },

  async updateKnowledge(article) {
    const userId = await getCurrentUserId();

    const { data: existing, error: readError } = await supabase
      .from("knowledge_articles")
      .select("*")
      .eq("id", article.id)
      .single();

    if (readError) throw readError;

    const { data, error } = await supabase
      .from("knowledge_articles")
      .update({
        title: article.title,
        category: article.category,
        summary: article.summary,
        body: article.body.join("\n\n"),
        tags: article.tags,
        updated_at: new Date().toISOString(),
      })
      .eq("id", article.id)
      .select("*")
      .single();

    if (error) throw error;

    const { data: versions, error: versionReadError } = await supabase
      .from("knowledge_article_versions")
      .select("version_number")
      .eq("article_id", article.id)
      .order("version_number", { ascending: false })
      .limit(1);

    if (versionReadError) throw versionReadError;

    const nextVersion = (versions?.[0]?.version_number ?? 0) + 1;

    await recordKnowledgeVersion(
      article.id,
      nextVersion,
      existing as unknown as NonNullable<Json>,
      "Artikel diperbarui",
      userId,
    );

    return mapKnowledge(data);
  },

  async deleteKnowledge(id) {
    const { data: sources, error: sourceError } = await supabase
      .from("knowledge_sources")
      .select("storage_path")
      .eq("article_id", id);

    if (sourceError) throw sourceError;

    const storagePaths = (sources ?? [])
      .map((source) => source.storage_path)
      .filter(Boolean);

    if (storagePaths.length > 0) {
      const { error: storageError } = await supabase.storage
        .from("knowledge-sources")
        .remove(storagePaths);

      if (storageError) throw storageError;
    }

    const { error } = await supabase
      .from("knowledge_articles")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },
};

/** Pilot runs in a single store; multi-store selection plugs in here later. */
export function getActiveStoreId(): string {
  return PILOT_STORE_ID;
}
