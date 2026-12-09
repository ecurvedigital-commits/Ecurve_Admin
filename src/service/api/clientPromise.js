import api from "../Interceptor/axios";

export const getClientPromises = async () => {
  const response = await api.get("/client-promises");
  return response.data;
};

export const getPromiseAssignees = async () => {
  const response = await api.get("/client-promises/assignees");
  return response.data;
};

export const assignClientPromise = async (clientId, promiseId, assigneeId) => {
  const response = await api.patch(
    `/client-promises/${encodeURIComponent(clientId)}/${encodeURIComponent(promiseId)}/assign`,
    { assigneeId },
  );
  return response.data;
};

export const completeClientPromise = async (clientId, promiseId, payload = {}) => {
  const response = await api.patch(
    `/client-promises/${encodeURIComponent(clientId)}/${encodeURIComponent(promiseId)}/complete`,
    payload,
  );
  return response.data;
};
