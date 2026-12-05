
import axios from "axios";

// Use your existing backend base URL.
const api = axios.create({
  baseURL: "http://192.168.0.8:8000",
  withCredentials: true,
});

// Separate client so refreshing does not trigger this interceptor.
const refreshApi = axios.create({
  baseURL: "http://192.168.0.8:8000",
  withCredentials: true,
});

let refreshPromise = null;

// Attach the access token to each API request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Refresh the token after a 401 response.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/api/v1/auth/refresh/")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = refreshApi
          .post("/api/v1/auth/refresh/")
          .then((response) => {
            const newAccess = response.data?.data?.access;

            if (!newAccess) {
              throw new Error("No access token in refresh response");
            }

            localStorage.setItem("access", newAccess);
            return newAccess;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccess = await refreshPromise;

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newAccess}`;

      // Retry the original request exactly once.
      return api(originalRequest);
    } catch (refreshError) {
      localStorage.removeItem("access");

      // Replace with your existing login route if different.
      window.location.assign("/login");

      return Promise.reject(refreshError);
    }
  }
);

export default api;

