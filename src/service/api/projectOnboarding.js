import api from "../Interceptor/axios";

export const getProjectOnboardingSummary = async (role, month, date) => {
  const params = {};
  if (month) params.month = month;
  if (date) params.date = date;
  const endpoint =
    role === "admin"
      ? "/admin/project-onboarding-targets/summary"
      : "/trainer/project-onboarding-targets/summary";
  const response = await api.get(endpoint, { params });
  return response.data;
};

export const saveProjectOnboardingTarget = async (month, categoryTargets) => {
  const response = await api.put(
    `/admin/project-onboarding-targets/${encodeURIComponent(month)}`,
    { categoryTargets },
  );
  return response.data;
};
