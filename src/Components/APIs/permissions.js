import api from "../../services/api/axios";

// GET /permissions/                     — list all permissions
// GET /permissions/?module_code=users   — filter by module
export const getPermissions = (params) => api.get("/permissions/", { params });
