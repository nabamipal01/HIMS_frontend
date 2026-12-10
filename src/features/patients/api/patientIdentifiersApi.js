
import api from "../../../services/api/axios";

// Get all identifiers of a patient
export const getPatientIdentifiers = (patientId, params = {}) =>
    api.get(`/patients/${patientId}/identifiers/`, { params });

// Add a new identifier
export const createPatientIdentifier = (patientId, identifierData) =>
    api.post(`/patients/${patientId}/identifiers/`, identifierData);

// Update an existing identifier
export const updatePatientIdentifier = (
    patientId,
    identifierId,
    identifierData
) =>
    api.patch(
        `/patients/${patientId}/identifiers/${identifierId}/`,
        identifierData
    );
