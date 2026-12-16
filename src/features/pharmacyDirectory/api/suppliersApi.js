import api from "../../../services/api/axios";

// Get all suppliers
export const getSuppliers = (params = {}) =>
    api.get("/suppliers/", { params });

// Get a single supplier
export const getSupplierById = (supplierId) =>
    api.get(`/suppliers/${supplierId}/`);

// Create supplier
export const createSupplier = (supplierData) =>
    api.post("/suppliers/", supplierData);

// Partially update supplier
export const updateSupplier = (supplierId, supplierData) =>
    api.patch(`/suppliers/${supplierId}/`, supplierData);

// Deactivate supplier
export const deactivateSupplier = (supplierId) =>
    api.patch(`/suppliers/${supplierId}/status/`, {
        is_active: false,
    });