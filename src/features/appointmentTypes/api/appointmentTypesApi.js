
import api from "../../../services/api/axios";

export const getAppointmentTypes = () =>
  api.get("/appointment-types/");

export const createAppointmentType = (data) =>
  api.post("/appointment-types/", data);

export const updateAppointmentType = (id, data) =>
  api.patch(`/appointment-types/${id}/`, data);

export const updateAppointmentTypeStatus = (id, is_active) =>
  api.patch(`/appointment-types/${id}/status/`, { is_active });
