import { apiRequest } from "./api";

export const getArticles = () => apiRequest("/knowledge/");

export const createArticle = (data) =>
  apiRequest("/knowledge/", { method: "POST", body: data });

export const updateArticle = (id, data) =>
  apiRequest(`/knowledge/${id}/`, { method: "PATCH", body: data });

export const deleteArticle = (id) =>
  apiRequest(`/knowledge/${id}/`, { method: "DELETE" });