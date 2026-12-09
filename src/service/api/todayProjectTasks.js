import api from "../Interceptor/axios";

export const getAdminTodayProjectTasks = async () => {
  const response = await api.get("/admin/today-project-tasks");
  return response.data;
};
