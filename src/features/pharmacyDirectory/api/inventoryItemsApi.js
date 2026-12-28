import api from "../../../services/api/axios";

// Get all inventory items
export const getInventoryItems = (params = {}) =>
    api.get("/inventory-items/", { params });

// Get inventory item by ID
export const getInventoryItemById = (id) =>
    api.get(`/inventory-items/${id}/`);

// Create inventory item
export const createInventoryItem = (data) =>
    api.post("/inventory-items/", data);

// Update inventory item
export const updateInventoryItem = (id, data) =>
    api.patch(`/inventory-items/${id}/`, data);

// Deactivate inventory item
export const deactivateInventoryItem = (id) =>
    api.patch(`/inventory-items/${id}/status/`, {
        is_active: false,
    });