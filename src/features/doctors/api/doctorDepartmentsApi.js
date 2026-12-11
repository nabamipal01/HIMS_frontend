import api from "../../../services/api/axios";

// Get doctor-department assignments
export const getDoctorDepartments = (params = {}) =>
    api.get("/doctor-departments/", { params });

// Assign a department to a doctor
export const assignDoctorDepartment = (data) =>
    api.post("/doctor-departments/", data);

// Update an existing assignment
export const updateDoctorDepartment = (assignmentId, data) =>
    api.patch(`/doctor-departments/${assignmentId}/`, data);

// Remove a doctor from a department
export const removeDoctorDepartment = (assignmentId) =>
    api.delete(`/doctor-departments/${assignmentId}/`);