import api, { setCsrfToken } from "../../../services/api/axios";

// GET /auth/csrf/
export const getCsrf = async () => {
    const response = await api.get("/auth/csrf/");

    const csrfToken = response.data?.csrfToken;

    if (!csrfToken) {
        throw new Error("CSRF token not received from server.");
    }

    setCsrfToken(csrfToken);

    return csrfToken;
};

// POST /auth/login/
export const login = (email, password, csrfToken) =>
    api.post(
        "/auth/login/",
        { email, password },
        {
            headers: { "X-CSRFToken": csrfToken },
        }
    );

// Other authentication endpoints
export const refresh = () => api.post("/auth/refresh/");
export const getMe = () => api.get("/auth/me/");
export const logout = () => api.post("/auth/logout/");