
import api from "../../../services/api/axios";

// Get all patients
export const getPatients = (params = {}) =>
    api.get("/patients/", { params });

// Get a single patient
export const getPatientById = (patientId) =>
    api.get(`/patients/${patientId}/`);

// Register a standard patient
export const createPatient = (patientData) =>
    api.post("/patients/", patientData);

// Register an emergency patient
export const createEmergencyPatient = (patientData) =>
    api.post("/patients/emergency/", patientData);

// Replace patient profile information
export const updatePatient = (patientId, patientData) =>
    api.put(`/patients/${patientId}/`, patientData);

// Partially update patient profile information
export const patchPatient = (patientId, patientData) =>
    api.patch(`/patients/${patientId}/`, patientData);

// Activate or deactivate a patient
export const updatePatientStatus = (patientId, data) =>
    api.patch(`/patients/${patientId}/status/`, data);

// Get audit history of a patient
export const getPatientAuditHistory = (patientId, params = {}) =>
    api.get(`/patients/${patientId}/audit-history/`, { params });