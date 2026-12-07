import api from "../../services/api/axios";

// GET  /users/              — list all users
export const getUsers = () => api.get("/users/");

// POST /users/              — create user { email, full_name, password, confirm_password }
export const createUser = (data) => api.post("/users/", data);

// GET  /users/{id}/         — get single user
export const getUser = (id) => api.get(`/users/${id}/`);

// PATCH /users/{id}/        — partial update { full_name, ... }
export const updateUser = (id, data) => api.patch(`/users/${id}/`, data);

// PUT  /users/{id}/         — full update { email, full_name }
export const replaceUser = (id, data) => api.put(`/users/${id}/`, data);

// PATCH /users/{id}/status/ — toggle active { is_active }
export const updateUserStatus = (id, is_active) =>
  api.patch(`/users/${id}/status/`, { is_active });

// GET /users/{id}/roles/    — get roles assigned to user
export const getUserRoles = (id) => api.get(`/users/${id}/roles/`);

// PUT /users/{id}/roles/    — replace assigned roles { role_ids: [] }
// export const setUserRoles = (id, role_ids) =>
//   api.put(`/users/${id}/roles/`, { role_ids });


export const getRoles = () => {
  return api.get("/roles/", {
    params: { is_active: true },
  });
};

export const assignUserRoles = (userId, roleIds) => {
  return api.put(`/users/${userId}/roles/`, {
    role_ids: roleIds,
  });
};
