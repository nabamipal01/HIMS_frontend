import api from "../../../services/api/axios";

// Role CRUD
export const getRoles = (params) =>
    api.get("/roles/", { params });

export const createRole = (data) =>
    api.post("/roles/", data);

export const updateRole = (id, data) =>
    api.patch(`/roles/${id}/`, data);

export const updateRoleStatus = (id, is_active) =>
    api.patch(`/roles/${id}/status/`, { is_active });

export const deleteRole = (id) =>
    api.delete(`/roles/${id}/`);

// Role-permission assignments
export const getRolePermissions = (roleId) =>
    api.get(`/roles/${roleId}/permissions/`);

export const setRolePermissions = (roleId, permission_ids) =>
    api.put(`/roles/${roleId}/permissions/`, { permission_ids });