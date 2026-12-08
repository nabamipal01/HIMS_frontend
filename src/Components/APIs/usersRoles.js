import api from "../../services/api/axios";

// export const getUserRoles = (userId) => api.get(`/users/${userId}/roles/`);
export const getUserRoles = (userId) => api.get(`/users/${userId}/roles/`);
export const setUserRoles = (userId, role_ids) =>
  api.put(`/users/${userId}/roles/`, { role_ids });