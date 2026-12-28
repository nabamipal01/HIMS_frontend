import api from "../../../services/api/axios";

// Get all purchase requisitions
export const getPurchaseRequisitions = (params = {}) =>
    api.get("/purchase-requisitions/", { params });

// Get purchase requisition details by ID
export const getPurchaseRequisitionById = (id) =>
    api.get(`/purchase-requisitions/${id}/`);

// Create a new purchase requisition
export const createPurchaseRequisition = (data) =>
    api.post("/purchase-requisitions/", data);

// Approve or reject a purchase requisition
export const reviewPurchaseRequisition = (id, data) =>
    api.patch(`/purchase-requisitions/${id}/review/`, data);

// Deactivate a purchase requisition
export const deactivatePurchaseRequisition = (id) =>
    api.patch(`/purchase-requisitions/${id}/deactivate/`, {
        is_active: false,
    });