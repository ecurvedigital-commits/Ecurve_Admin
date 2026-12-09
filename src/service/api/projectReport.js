import api from "../Interceptor/axios";

export const getMonthlyProjectReport = async (month) => {
  const response = await api.get("/reports/projects", { params: { month } });
  return response.data;
};
