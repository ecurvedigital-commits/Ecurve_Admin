import api from "../Interceptor/axios";

export const getBscEntries = async (month, year) =>
  (await api.get("/bsc/admin/entries", { params: { month, year } })).data;

export const saveBscScore = async (payload) =>
  (await api.put("/bsc/admin/scores", payload)).data;

export const declareEmployeeOfTheMonth = async (payload) =>
  (await api.post("/bsc/admin/award", payload)).data;

export const clearEmployeeOfTheMonth = async (month, year) =>
  (await api.delete("/bsc/admin/award", { params: { month, year } })).data;
