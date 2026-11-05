import { queryOptions } from "@tanstack/react-query";
import { getActiveStoreId, repository } from "./repository";

const storeId = () => getActiveStoreId();

export const storesQuery = () =>
  queryOptions({ queryKey: ["stores"], queryFn: () => repository.listStores() });

export const productsQuery = () =>
  queryOptions({
    queryKey: ["products", storeId()],
    queryFn: () => repository.listProducts(storeId()),
  });

export const productQuery = (productId: string) =>
  queryOptions({
    queryKey: ["product", storeId(), productId],
    queryFn: () => repository.getProduct(storeId(), productId),
  });

export const promosQuery = () =>
  queryOptions({
    queryKey: ["promos", storeId()],
    queryFn: () => repository.listPromos(storeId()),
  });

export const knowledgeQuery = () =>
  queryOptions({ queryKey: ["knowledge"], queryFn: () => repository.listKnowledge() });

export const trainingQuery = () =>
  queryOptions({ queryKey: ["training"], queryFn: () => repository.listTraining() });

export const trainingProgressQuery = (userId: string) =>
  queryOptions({
    queryKey: ["training-progress", userId],
    queryFn: () => repository.listTrainingProgress(userId),
  });

export const usersQuery = () =>
  queryOptions({
    queryKey: ["users", storeId()],
    queryFn: () => repository.listUsers(storeId()),
  });

export const activityQuery = () =>
  queryOptions({
    queryKey: ["activity", storeId()],
    queryFn: () => repository.listActivity(storeId()),
  });

export const overviewQuery = () =>
  queryOptions({
    queryKey: ["overview", storeId()],
    queryFn: () => repository.getOverview(storeId()),
  });
