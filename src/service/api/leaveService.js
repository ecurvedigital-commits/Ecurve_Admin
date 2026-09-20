import api from "../Interceptor/axios";

export const getAllLeaves = async (status = "") => {
  const url =
    status && status !== "all" ? `/leaves/all?status=${status}` : "/leaves/all";
  const response = await api.get(url);
  return response.data;
};

export const updateLeaveStatus = async (leaveId, status, remarks = "") => {
  const response = await api.patch(`/leaves/status/${leaveId}`, {
    status,
    remarks,
  });
  return response.data;
};
