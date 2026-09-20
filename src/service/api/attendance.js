import api from "../Interceptor/axios";

export const getAttendanceRecords = async (params = {}) => {
  const response = await api.get("/attendance/records", { params });
  return response.data;
};
