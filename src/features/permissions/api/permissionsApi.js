import api from "../../../services/api/axios";

export const getPermissions = (params) =>
    api.get("/permissions/", { params });
