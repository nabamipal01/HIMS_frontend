import api from "../../../services/api/axios";

// User CRUD
export const getUsers = () => api.get("/users/");
export const createUser = (data) => api.post("/users/", data);
export const getUser = (id) => api.get(`/users/${id}/`);
export const updateUser = (id, data) => api.patch(`/users/${id}/`, data);
export const replaceUser = (id, data) => api.put(`/users/${id}/`, data);

// User status
export const updateUserStatus = (id, is_active) =>
    api.patch(`/users/${id}/status/`, { is_active });

// User-role assignments
export const getUserRoles = (userId) =>
    api.get(`/users/${userId}/roles/`);

export const setUserRoles = (userId, role_ids) =>
    api.put(`/users/${userId}/roles/`, { role_ids });