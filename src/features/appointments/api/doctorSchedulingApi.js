
import api from "../../../services/api/axios";

// Normalize API response formats
export const unwrapData = (response) => {
    const body = response?.data;
    return body?.data ?? body;
};

// --------------------------------------------------
// Doctor schedules
// --------------------------------------------------

export const getDoctorSchedules = (params = {}) =>
    api.get("/doctor-schedules/", { params });

export const getDoctorScheduleById = (id) =>
    api.get(`/doctor-schedules/${id}/`);

export const createDoctorSchedule = (data) =>
    api.post("/doctor-schedules/", data);

export const updateDoctorSchedule = (id, data) =>
    api.patch(`/doctor-schedules/${id}/`, data);

export const updateDoctorScheduleStatus = (id, is_active) =>
    api.patch(`/doctor-schedules/${id}/status/`, { is_active });

// --------------------------------------------------
// Schedule sessions
// --------------------------------------------------

export const getDoctorScheduleSessions = (scheduleId, params = {}) =>
    api.get(`/doctor-schedules/${scheduleId}/sessions/`, { params });

export const createDoctorScheduleSession = (scheduleId, data) =>
    api.post(`/doctor-schedules/${scheduleId}/sessions/`, data);

export const getDoctorScheduleSessionById = (id) =>
    api.get(`/doctor-schedule-sessions/${id}/`);

export const updateDoctorScheduleSession = (id, data) =>
    api.patch(`/doctor-schedule-sessions/${id}/`, data);

export const updateDoctorScheduleSessionStatus = (id, is_active) =>
    api.patch(`/doctor-schedule-sessions/${id}/status/`, { is_active });

// --------------------------------------------------
// Slot templates
// --------------------------------------------------

export const getDoctorScheduleSlotTemplates = (sessionId, params = {}) =>
    api.get(`/doctor-schedule-sessions/${sessionId}/slot-templates/`, {
        params,
    });

export const createDoctorScheduleSlotTemplate = (sessionId, data) =>
    api.post(`/doctor-schedule-sessions/${sessionId}/slot-templates/`, data);

export const getDoctorScheduleSlotTemplateById = (id) =>
    api.get(`/doctor-schedule-slot-templates/${id}/`);

export const updateDoctorScheduleSlotTemplate = (id, data) =>
    api.patch(`/doctor-schedule-slot-templates/${id}/`, data);

export const updateDoctorScheduleSlotTemplateStatus = (id, is_active) =>
    api.patch(`/doctor-schedule-slot-templates/${id}/status/`, {
        is_active,
    });

// --------------------------------------------------
// Schedule exceptions
// --------------------------------------------------

export const getDoctorScheduleExceptions = (params = {}) =>
    api.get("/doctor-schedule-exceptions/", { params });

export const getDoctorScheduleExceptionById = (id) =>
    api.get(`/doctor-schedule-exceptions/${id}/`);

export const createDoctorScheduleException = (data) =>
    api.post("/doctor-schedule-exceptions/", data);

export const updateDoctorScheduleException = (id, data) =>
    api.patch(`/doctor-schedule-exceptions/${id}/`, data);

export const updateDoctorScheduleExceptionStatus = (id, is_active) =>
    api.patch(`/doctor-schedule-exceptions/${id}/status/`, {
        is_active,
    });
