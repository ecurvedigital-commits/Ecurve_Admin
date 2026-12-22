import api from "../Interceptor/axios";

export const getProjectRevenue = async (month, year) => {
  const response = await api.get("/project-revenue", { params: { month, year } });
  return response.data;
};

export const saveProjectRevenue = async ({ month, year, entries }) => {
  const response = await api.put("/project-revenue", { month, year, entries });
  return response.data;
};
