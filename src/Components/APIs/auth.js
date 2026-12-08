import api from "../../services/api/axios";

// 1. Get CSRF token
export const getCsrf = async () => {
  const response = await api.get("/auth/csrf/");
  return response.data;
};

// 2. Login with email, password, and CSRF token
export const login = (email, password, csrfToken) =>
  api.post(
    "/auth/login/",
    { email, password },
    {
      headers: {
        "X-CSRFToken": csrfToken,
      },
    }
  );

// 3. Refresh access token, if your backend supports it
export const refresh = () => api.post("/auth/refresh/");

// 4. Get the current logged-in user
export const getMe = () => api.get("/auth/me/");

// 5. Logout
export const logout = () => api.post("/auth/logout/");

