import api from "../Interceptor/axios";

export const getAbsentToday = async () => {
  const response = await api.get("/attendance/absent-today");
  return response.data;
};

export const getAttendanceRecords = async (params = {}) => {
  const response = await api.get("/attendance/records", { params });
  return response.data;
};

export const getTrainerAttendanceEmployees = async () => {
  const response = await api.get("/attendance/trainer/employees");
  return response.data;
};

export const correctTrainerAttendance = async (attendanceId, data) => {
  const response = await api.patch(
    `/attendance/trainer/records/${encodeURIComponent(attendanceId)}/correction`,
    data,
  );
  return response.data;
};
