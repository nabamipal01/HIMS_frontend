import api from "../../../services/api/axios";

// Get all medicine categories
export const getMedicineCategories = (params = {}) =>
    api.get("/medicine-categories/", { params });

// Create medicine category
export const createMedicineCategory = (categoryData) =>
    api.post("/medicine-categories/", categoryData);

// Deactivate medicine category
export const deactivateMedicineCategory = (categoryId) =>
    api.patch(`/medicine-categories/${categoryId}/status/`, {
        is_active: false,
    });