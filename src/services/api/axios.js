
import axios from "axios";

const api = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Separate client for CSRF and refresh requests.
// This client does not use the main response interceptor.
const refreshApi = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// CSRF token is kept in memory.
let csrfToken = null;

export const setCsrfToken = (token) => {
  csrfToken = token;
};

// Retrieve CSRF token when it is not available in memory.
const getCsrfToken = async () => {
  if (csrfToken) {
    return csrfToken;
  }

  const response = await refreshApi.get("/auth/csrf/");

  const token = response.data?.csrfToken;

  if (!token) {
    throw new Error("CSRF token not received from server.");
  }

  csrfToken = token;

  return csrfToken;
};

// Attach access token and CSRF token to normal API requests.
api.interceptors.request.use(async (config) => {
  const accessToken = localStorage.getItem("access_token");

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  const method = (config.method || "").toLowerCase();

  if (["post", "put", "patch", "delete"].includes(method)) {
    const token = await getCsrfToken();

    config.headers["X-CSRFToken"] = token;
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
        refreshPromise = (async () => {
          const token = await getCsrfToken();

          const response = await refreshApi.post(
            "/auth/refresh/",
            {},
            {
              headers: {
                "X-CSRFToken": token,
              },
            }
          );

          const newAccessToken = response.data?.data?.access;

          if (!newAccessToken) {
            throw new Error(
              "Refresh response did not contain data.access"
            );
          }

          localStorage.setItem("access_token", newAccessToken);

          return newAccessToken;
        })().finally(() => {
          refreshPromise = null;
        });
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers = originalRequest.headers || {};

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api(originalRequest);

    } catch (refreshError) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");

      window.location.assign("/login?reason=session_expired");

      return Promise.reject(refreshError);
    }
  }
);

export default api;
