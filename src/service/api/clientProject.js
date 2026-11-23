import api from "../Interceptor/axios";

// Client Project Add karne ke liye (Jo aapke paas already hai)
export const addClientProject = async (data) => {
  const response = await api.post("/client-project/add", data);
  return response.data;
};

// Client Project ki List lene ke liye (New API)
export const getClientProjects = async () => {
  const response = await api.get("/client-project/list");
  return response.data;
};

export const deleteClientProject = async (id) => {
  const response = await api.delete(`/client-project/${id}`);
  return response.data;
};
