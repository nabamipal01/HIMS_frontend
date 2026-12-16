import api from "../../../services/api/axios";

// Get all storage locations
export const getStores = (params = {}) =>
    api.get("/stores/", { params });

// Create storage location
export const createStore = (storeData) =>
    api.post("/stores/", storeData);

// Update storage location
export const updateStore = (storeId, storeData) =>
    api.patch(`/stores/${storeId}/`, storeData);

// Deactivate storage location
export const deactivateStore = (storeId) =>
    api.patch(`/stores/${storeId}/status/`, {
        is_active: false,
    });