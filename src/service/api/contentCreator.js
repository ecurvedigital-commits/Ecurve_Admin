import api from "../Interceptor/axios";

export const createContentCreator = async (payload) => {
  const response = await api.post("/admin/create-content-creator", payload);
  return response.data;
};

export const loginContentCreator = async (credentials) => {
  const response = await api.post("/content-creators/login", credentials);
  return response.data;
};

export const getTrainerContentCreators = async () => {
  const response = await api.get("/trainer/content-creators");
  return response.data;
};

export const updateContentCreatorContract = async (
  creatorId,
  monthlyVideoTarget,
  monthlySalary,
) => {
  const response = await api.put(
    `/trainer/content-creators/${creatorId}/contract`,
    { monthlyVideoTarget, monthlySalary },
  );
  return response.data;
};

export const getContentCreatorTasks = async (creatorId, month) => {
  const response = await api.get("/trainer/content-creator-tasks", {
    params: { creatorId, month },
  });
  return response.data;
};

export const createContentCreatorTask = async (payload) => {
  const response = await api.post(
    "/trainer/content-creator-tasks",
    payload,
  );
  return response.data;
};

export const updateContentCreatorTask = async (taskId, payload) => {
  const response = await api.patch(
    `/trainer/content-creator-tasks/${taskId}`,
    payload,
  );
  return response.data;
};

export const deleteContentCreatorTask = async (taskId) => {
  const response = await api.delete(
    `/trainer/content-creator-tasks/${taskId}`,
  );
  return response.data;
};

export const getPendingContentCreatorVideos = async () => {
  const response = await api.get("/trainer/content-creator-videos", {
    params: { status: "pending" },
  });
  return response.data;
};

export const reviewContentCreatorVideo = async (
  submissionId,
  status,
  comment,
) => {
  const payload = { status };
  if (comment?.trim()) payload.comment = comment.trim();

  const response = await api.patch(
    `/trainer/content-creator-videos/${submissionId}/review`,
    payload,
  );
  return response.data;
};
