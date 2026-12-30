import axios from "axios";
import { retryAfterWorkForm } from "../workGate";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "https://ecurve-erp-backend.onrender.com/api",
  timeout: 10000,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("admin_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.clear();
      window.location.href = `${import.meta.env.BASE_URL}login`;
    }
    return retryAfterWorkForm(api, error);
  },
);

export default api;
