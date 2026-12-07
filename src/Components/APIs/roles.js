import api from "../../services/api/axios";

// GET  /roles/              — list all roles (supports ?is_active=&search=)
export const getRoles = (params) => api.get("/roles/", { params });

// POST /roles/              — create role { role_name, role_code }
export const createRole = (data) => api.post("/roles/", data);

// PATCH /roles/{id}/        — update role { role_name }
export const updateRole = (id, data) => api.patch(`/roles/${id}/`, data);

// PATCH /roles/{id}/status/ — toggle status { is_active }
export const updateRoleStatus = (id, is_active) =>
  api.patch(`/roles/${id}/status/`, { is_active });

// GET /roles/{id}/permissions/   — get permissions assigned to role
export const getRolePermissions = (id) => api.get(`/roles/${id}/permissions/`);

// PUT /roles/{id}/permissions/   — replace permissions { permission_ids: [] }
export const setRolePermissions = (id, permission_ids) =>
  api.put(`/roles/${id}/permissions/`, { permission_ids });

export const deleteRole = (id) => {
  return api.delete(`/roles/${id}/`);
};
