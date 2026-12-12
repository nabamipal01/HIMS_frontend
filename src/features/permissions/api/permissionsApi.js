import api from "../../../services/api/axios";

export const getPermissions = (params) =>
    api.get("/permissions/", { params });

export const hasPermission = (user, moduleCode, action) => {
    if (!user) return false;

    // Super Admin has access to all frontend actions.
    if (user.is_superuser) return true;

    return user.permissions?.some(
        (permission) =>
            permission.module_code === moduleCode &&
            permission.action === action
    ) ?? false;
};
