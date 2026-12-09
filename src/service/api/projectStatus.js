import api from "../Interceptor/axios";

export const getAdminProjectStatus = async () => {
  const response = await api.get("/admin/project-status");
  return response.data;
};
