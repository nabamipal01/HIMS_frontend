
import api from "../../../services/api/axios";

// Get all contacts of a patient
export const getPatientContacts = (patientId, params = {}) =>
    api.get(`/patients/${patientId}/contacts/`, { params });

// Add a new contact
export const createPatientContact = (patientId, contactData) =>
    api.post(`/patients/${patientId}/contacts/`, contactData);

// Update an existing contact
export const updatePatientContact = (patientId, contactId, contactData) =>
    api.patch(
        `/patients/${patientId}/contacts/${contactId}/`,
        contactData
    );

// Deactivate a contact
export const deactivatePatientContact = (patientId, contactId) =>
    api.delete(`/patients/${patientId}/contacts/${contactId}/`);
