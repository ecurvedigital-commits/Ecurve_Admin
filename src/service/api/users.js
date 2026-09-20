import api from "../Interceptor/axios";

export const getAdminUsers = async (role = "") => {
  const url = role ? `/admin/users?role=${role}` : "/admin/users";
  const response = await api.get(url);
  return response.data;
};
