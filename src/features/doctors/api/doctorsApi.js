import api from "../../../services/api/axios";

// Convert doctor data into FormData for file uploads
const createDoctorFormData = (doctorData) => {
    const formData = new FormData();

    Object.entries(doctorData).forEach(([key, value]) => {
        if (value === undefined) return;

        if (value === null) {
            formData.append(key, "");
            return;
        }

        // File objects are appended directly
        if (value instanceof File) {
            formData.append(key, value);
            return;
        }

        formData.append(key, String(value));
    });

    return formData;
};

// GET: Fetch all doctors
export const getDoctors = () => {
    return api.get("/doctors");
};

// GET: Fetch one doctor
export const getDoctorById = (id) => {
    return api.get(`/doctors/${id}`);
};

// POST: Register a new doctor
export const createDoctor = (doctorData) => {
    return api.post("/doctors", createDoctorFormData(doctorData));
};

// PUT: Fully update a doctor
export const updateDoctor = (id, doctorData) => {
    return api.put(`/doctors/${id}`, createDoctorFormData(doctorData));
};

// PATCH: Partially update a doctor
export const patchDoctor = (id, doctorData) => {
    return api.patch(`/doctors/${id}`, createDoctorFormData(doctorData));
};

// PATCH: Deactivate a doctor.
export const deactivateDoctor = (id) => {
    api.patch(`/doctors/${id}/status/`, {
        is_active: false,
    });
};