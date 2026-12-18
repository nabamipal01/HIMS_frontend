
import api from "../../../services/api/axios";

// Get all medicines
export const getMedicines = (params = {}) =>
    api.get("/medicines/", { params });

// Create a new medicine
export const createMedicine = (data) =>
    api.post("/medicines/", data);

// Get medicine by ID
export const getMedicineById = (id) =>
    api.get(`/medicines/${id}/`);

// Partially update a medicine by ID
export const patchMedicine = (id, data) =>
    api.patch(`/medicines/${id}/`, data);

// Activate or deactivate a medicine
export const updateMedicineStatus = (id, isActive) =>
    api.patch(`/medicines/${id}/status/`, {
        is_active: isActive,
    });
