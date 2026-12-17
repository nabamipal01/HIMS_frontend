
import api from "../../../services/api/axios";

// GET: Fetch all appointment types
export const getAppointmentTypes = async (params = {}) => {
  const response = await api.get("/api/v1/appointment-types/", {
    params,
  });

  return response.data;
};

// GET: Fetch active appointment types
export const getActiveAppointmentTypes = async () => {
  return getAppointmentTypes({ is_active: true });
};

// GET: Fetch appointment type by ID
export const getAppointmentTypeById = async (id) => {
  const response = await api.get(
    `/api/v1/appointment-types/${id}/`
  );

  return response.data;
};

// POST: Create appointment type
export const createAppointmentType = async (data) => {
  const response = await api.post(
    "/api/v1/appointment-types/",
    data
  );

  return response.data;
};

// PATCH: Update appointment type details
export const updateAppointmentType = async (id, data) => {
  const response = await api.patch(
    `/api/v1/appointment-types/${id}/`,
    data
  );

  return response.data;
};

// PATCH: Activate / Deactivate appointment type
export const updateAppointmentTypeStatus = async (id) => {
  const response = await api.patch(
    `/api/v1/appointment-types/${id}/status/`
  );

  return response.data;
};
