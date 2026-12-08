
import api from "../../../services/api/axios";

// Get all departments
export const getDepartments = async () => {
  const response = await api.get("/departments/");
  return response.data;
};

// Create a department
export const createDepartment = async (payload) => {
  const response = await api.post("/departments/", {
    department_code: payload.department_code.trim().toUpperCase(),
    department_name: payload.department_name.trim(),
  });

  return response.data;
};

// Get a department by ID
export const getDepartmentById = async (id) => {
  const response = await api.get(`/departments/${id}/`);
  return response.data;
};

// Update department details
export const updateDepartment = async (id, payload) => {
  const response = await api.patch(`/departments/${id}/`, {
    department_code: payload.department_code.trim().toUpperCase(),
    department_name: payload.department_name.trim(),
  });

  return response.data;
};

// Activate or deactivate a department
export const updateDepartmentStatus = async (id, isActive) => {
  const response = await api.patch(`/departments/${id}/status/`, {
    is_active: isActive,
  });

  return response.data;
};
