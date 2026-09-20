import api from "../Interceptor/axios";

export const getTrainerDashboard = async () => {
  const response = await api.get("/trainer/dashboard");
  return response.data;
};

export const getTrainerProfile = async () => {
  const response = await api.get("/trainer/profile");
  return response.data;
};

export const getAssignedProjects = async () => {
  const response = await api.get("/trainer/projects");
  return response.data;
};

export const getAssignedTasks = async () => {
  const response = await api.get("/trainer/tasks");
  return response.data;
};

export const updateTaskStatus = async (taskId, status) => {
  const response = await api.patch(`/trainer/tasks/${taskId}/status`, {
    status,
  });
  return response.data;
};

export const getTrainerEmployees = async () => {
  const response = await api.get("/trainer/employees");
  return response.data;
};

export const assignProjectToEmployees = async (projectId, employeeIds) => {
  const response = await api.post(
    `/trainer/projects/${projectId}/assign-employees`,
    { employeeIds },
  );
  return response.data;
};
