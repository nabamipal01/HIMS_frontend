import api from "../../../services/api/axios";

// Get all manufacturers
export const getManufacturers = (params = {}) =>
    api.get("/manufacturers/", { params });

// Create manufacturer
export const createManufacturer = (manufacturerData) =>
    api.post("/manufacturers/", manufacturerData);

// Deactivate manufacturer
export const deactivateManufacturer = (manufacturerId) =>
    api.patch(`/manufacturers/${manufacturerId}/status/`, {
        is_active: false,
    });