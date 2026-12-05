import api from "./axios";

export const getRolePermissions = (roleId) =>
    api.get(`/roles/${roleId}/permissions/`);

export const setRolePermissions = (roleId, permission_ids) =>
  api.put(`/roles/${roleId}/permissions/`, { permission_ids });