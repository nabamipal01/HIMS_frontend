
import api from "../../../services/api/axios";

// Get all addresses of a patient
export const getPatientAddresses = (patientId, params = {}) =>
    api.get(`/patients/${patientId}/addresses/`, { params });

// Add a new address
export const createPatientAddress = (patientId, addressData) =>
    api.post(`/patients/${patientId}/addresses/`, addressData);

// Update an existing address
export const updatePatientAddress = (patientId, addressId, addressData) =>
    api.patch(
        `/patients/${patientId}/addresses/${addressId}/`,
        addressData
    );

// Deactivate an address
export const deactivatePatientAddress = (patientId, addressId) =>
    api.delete(`/patients/${patientId}/addresses/${addressId}/`);
