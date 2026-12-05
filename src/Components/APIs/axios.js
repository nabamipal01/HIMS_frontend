
import axios from "axios";

const api = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Separate client for refresh requests
const refreshApi = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

function getCookie(name) {
  const match = document.cookie.match(
    new RegExp("(^|;)\\s*" + name + "\\s*=\\s*([^;]+)")
  );
  return match ? decodeURIComponent(match[2]) : null;
}

// Attach access token and CSRF token
api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("access_token");

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  const method = (config.method || "").toLowerCase();

  if (["post", "put", "patch", "delete"].includes(method)) {
    const csrf = getCookie("csrftoken");

    if (csrf) {
      config.headers["X-CSRFToken"] = csrf;
    }
  }

  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/refresh/")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = refreshApi
          .post("/auth/refresh/")
          .then((response) => {
            const newAccessToken = response.data?.data?.access;

            if (!newAccessToken) {
              throw new Error(
                "Refresh response did not contain data.access"
              );
            }

            localStorage.setItem("access_token", newAccessToken);

            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      localStorage.removeItem("access_token");

      // Redirect to your existing login page.
      window.location.assign("/login");

      return Promise.reject(refreshError);
    } 
  }
);

export default api;
