import api from "../../../services/api/axios";

// Get all manufacturers
export const getManufacturers = (params = {}) =>
    api.get("/manufacturers/", { params });

// Get a single manufacturer
export const getManufacturerById = (manufacturerId) =>
    api.get(`/manufacturers/${manufacturerId}`);

// Create manufacturer
export const createManufacturer = (manufacturerData) =>
    api.post("/manufacturers/", manufacturerData);

// Update manufacturer
export const updateManufacturer = (manufacturerId, manufacturerData) =>
    api.patch(`/manufacturers/${manufacturerId}`, manufacturerData);

// Deactivate manufacturer
export const deactivateManufacturer = (manufacturerId) =>
    api.patch(`/manufacturers/${manufacturerId}/status/`, {
        is_active: false,
    });