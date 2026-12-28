import axios from "axios";

export const api = axios.create({ baseURL: "/api/v1", timeout: 12000 });
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("opsdesk-token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config?.url?.includes("/auth/login")
    ) {
      sessionStorage.removeItem("opsdesk-token");
      window.dispatchEvent(new Event("opsdesk-expired"));
    }
    return Promise.reject(error);
  },
);
export function errorMessage(error) {
  const detail = error.response?.data?.detail;
  return typeof detail === "string"
    ? detail
    : Array.isArray(detail)
      ? detail.map((item) => item.msg).join("; ")
      : error.message || "Unable to complete request";
}
