import api from "../Interceptor/axios";

export const createMeetingCoordinator = async (data) => {
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("email", data.email);
  formData.append("password", data.password);
  formData.append("phone", data.phone);
  formData.append("designation", data.designation);
  formData.append("department", data.department);

  if (data.profilePhoto) {
    formData.append("profilePhoto", data.profilePhoto);
  }

  const response = await api.post(
    "/admin/create-meeting-coordinator",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return response.data;
};

export const getTrainerMeetingCoordinatorTasks = async (filters = {}) => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    ),
  );
  const response = await api.get("/trainer/meeting-coordinator/tasks", {
    params,
  });
  return response.data;
};

export const reviewMeetingCoordinatorTask = async (
  taskId,
  status,
  comment,
) => {
  const payload = { status };
  if (comment?.trim()) payload.comment = comment.trim();
  const response = await api.patch(
    `/trainer/meeting-coordinator/tasks/${taskId}/review`,
    payload,
  );
  return response.data;
};

export const deleteTrainerMeetingCoordinatorTask = async (taskId) => {
  const response = await api.delete(
    `/trainer/meeting-coordinator/tasks/${taskId}`,
  );
  return response.data;
};

export const getMeetingCoordinatorTasks = async (filters = {}) => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    ),
  );
  const response = await api.get("/meeting-coordinator/tasks", { params });
  return response.data;
};

export const getApprovedLeadTasks = async (filters = {}) => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    ),
  );
  const response = await api.get("/meeting-coordinator/approved-leads", {
    params,
  });
  return response.data;
};

export const updateApprovedLeadMeetingStatus = async (
  leadId,
  meetingStatus,
  screenshot,
) => {
  const formData = new FormData();
  formData.append("meetingStatus", meetingStatus);
  if (screenshot) formData.append("screenshot", screenshot);

  const response = await api.patch(
    `/meeting-coordinator/approved-leads/${encodeURIComponent(leadId)}/meeting-status`,
    formData,
  );
  return response.data;
};

// Day-by-day and monthly work of every meeting coordinator.
// Admin responses also include each coordinator's salary.
export const getMeetingCoordinatorActivity = async (
  { month, role = "trainer" } = {},
) => {
  const base = role === "admin" ? "/admin" : "/trainer";
  const response = await api.get(`${base}/meeting-coordinator/activity`, {
    params: month ? { month } : undefined,
  });
  return response.data;
};

// Daily targets (emails / one-to-one messages / follow-ups) that coordinators
// work towards. Admins and trainers can change them.
export const updateMeetingCoordinatorTargets = async (
  targets,
  { role = "trainer" } = {},
) => {
  const base = role === "admin" ? "/admin" : "/trainer";
  const response = await api.put(`${base}/meeting-coordinator/targets`, {
    targets,
  });
  return response.data;
};
