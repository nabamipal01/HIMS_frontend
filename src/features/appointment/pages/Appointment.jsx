
import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

import {
  getAppointmentTypes,
  createAppointmentType,
  updateAppointmentType,
  updateAppointmentTypeStatus,
} from "../api/appointmentApi";

const headerCellSx = {
  bgcolor: "#f8fafc",
  color: "#64748b",
  fontSize: 11,
  fontWeight: 750,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  whiteSpace: "nowrap",
  py: 1.8,
  borderBottom: "1px solid #e8edf3",
};

const bodyCellSx = {
  py: 1.8,
  borderBottom: "1px solid #f1f5f9",
  color: "#334155",
};

const actionButtonSx = {
  width: 32,
  height: 32,
  borderRadius: 1.5,
  color: "#64748b",
  "&:hover": {
    bgcolor: "#f1f5f9",
    color: "#0f766e",
  },
};

const initialForm = {
  type_code: "",
  type_name: "",
  description: "",
  default_duration_minutes: 15,
};

export default function Appointment() {
  const [appointmentTypes, setAppointmentTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [form, setForm] = useState({ ...initialForm });

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showNotification = (message, severity = "success") => {
    setNotification({
      open: true,
      message,
      severity,
    });
  };

  // GET: Fetch appointment types
  const fetchAppointmentTypes = async () => {
    try {
      setLoading(true);

      const response = await getAppointmentTypes();

      setAppointmentTypes(
        Array.isArray(response?.data) ? response.data : []
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to fetch appointment types.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointmentTypes();
  }, []);

  // Open create dialog
  const handleCreate = () => {
    setSelectedAppointment(null);
    setForm({ ...initialForm });
    setEditOpen(true);
  };

  // Open view dialog
  const handleView = (appointment) => {
    setSelectedAppointment(appointment);
    setViewOpen(true);
  };

  // Open edit dialog
  const handleEdit = (appointment) => {
    setSelectedAppointment(appointment);

    setForm({
      type_code: appointment.type_code || "",
      type_name: appointment.type_name || "",
      description: appointment.description || "",
      default_duration_minutes:
        appointment.default_duration_minutes ?? 15,
    });

    setEditOpen(true);
  };

  // Close and reset create/edit dialog
  const handleCloseForm = () => {
    if (saving) return;

    setEditOpen(false);
    setSelectedAppointment(null);
    setForm({ ...initialForm });
  };

  // POST: Create appointment type
  // PATCH: Update appointment type
  const handleSubmit = async (event) => {
    event.preventDefault();

    const duration = Number(form.default_duration_minutes);

    if (!form.type_code.trim() || !form.type_name.trim()) {
      showNotification(
        "Appointment code and name are required.",
        "error"
      );
      return;
    }

    if (!Number.isInteger(duration) || duration <= 0) {
      showNotification(
        "Duration must be a positive whole number.",
        "error"
      );
      return;
    }

    const payload = {
      type_code: form.type_code.trim(),
      type_name: form.type_name.trim(),
      description: form.description.trim(),
      default_duration_minutes: duration,
    };

    try {
      setSaving(true);

      if (selectedAppointment) {
        // Update existing appointment type
        const response = await updateAppointmentType(
          selectedAppointment.id,
          payload
        );

        const updatedAppointment = response?.data;

        if (updatedAppointment) {
          setAppointmentTypes((previous) =>
            previous.map((item) =>
              item.id === updatedAppointment.id
                ? updatedAppointment
                : item
            )
          );
        } else {
          await fetchAppointmentTypes();
        }

        showNotification(
          response?.message ||
            "Appointment type updated successfully."
        );
      } else {
        // Create a new appointment type
        const response = await createAppointmentType(payload);
        const newAppointment = response?.data;

        if (newAppointment) {
          setAppointmentTypes((previous) => [
            ...previous,
            newAppointment,
          ]);
        } else {
          await fetchAppointmentTypes();
        }

        showNotification(
          response?.message ||
            "Appointment type created successfully."
        );
      }

      setEditOpen(false);
      setSelectedAppointment(null);
      setForm({ ...initialForm });
    } catch (error) {
      const errorData = error.response?.data;
      const fieldErrors = errorData
        ? Object.entries(errorData)
            .filter(([key]) => key !== "success" && key !== "message")
            .map(([key, value]) => {
              const message = Array.isArray(value)
                ? value.join(", ")
                : typeof value === "string"
                  ? value
                  : "";

              return message ? `${key}: ${message}` : "";
            })
            .filter(Boolean)
            .join(" | ")
        : "";

      showNotification(
        errorData?.message ||
          fieldErrors ||
          (selectedAppointment
            ? "Failed to update appointment type."
            : "Failed to create appointment type."),
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // PATCH: Activate or deactivate appointment type
  const handleToggleStatus = async (appointment) => {
    const action = appointment.is_active ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${appointment.type_name}"?`
    );

    if (!confirmed) return;

    try {
      const response = await updateAppointmentTypeStatus(
        appointment.id
      );

      if (response?.data) {
        const updatedAppointment = response.data;

        setAppointmentTypes((previous) =>
          previous.map((item) =>
            item.id === updatedAppointment.id
              ? updatedAppointment
              : item
          )
        );
      } else {
        await fetchAppointmentTypes();
      }

      showNotification(
        response?.message ||
          `Appointment type ${action}d successfully.`
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          `Failed to ${action} appointment type.`,
        "error"
      );
    }
  };

  // Handle form changes
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: "#fff" }}>
      {/* Page heading */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography
            variant="h5"
            fontWeight={750}
            color="#172554"
          >
            Appointment Types
          </Typography>

          <Typography fontSize={13} color="#64748b" mt={0.5}>
            Manage appointment types, consultation duration and status.
          </Typography>
        </Box>

        <Stack
          direction="row"
          alignItems="center"
          spacing={1.5}
          flexWrap="wrap"
        >
          <Chip
            label={`${appointmentTypes.length} appointment types`}
            sx={{
              bgcolor: "#f0fdfa",
              color: "#0f766e",
              fontWeight: 700,
            }}
          />

          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={handleCreate}
            sx={{
              bgcolor: "#0f766e",
              color: "#fff",
              textTransform: "none",
              fontWeight: 700,
              borderRadius: 2,
              px: 2.5,
              py: 1.2,
              "&:hover": { bgcolor: "#115e59" },
            }}
          >
            Create Appointment
          </Button>
        </Stack>
      </Stack>

      {/* Appointment types table */}
      <TableContainer
        sx={{
          overflowX: "auto",
          border: "1px solid #e8edf3",
          borderRadius: 2,
        }}
      >
        <Table
          sx={{
            minWidth: 900,
            borderCollapse: "separate",
            borderSpacing: 0,
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell sx={{ ...headerCellSx, pl: 3 }}>
                Appointment Type
              </TableCell>

              <TableCell sx={headerCellSx}>Type Code</TableCell>
              <TableCell sx={headerCellSx}>Description</TableCell>
              <TableCell sx={headerCellSx}>Duration</TableCell>
              <TableCell sx={headerCellSx}>Status</TableCell>

              <TableCell
                align="center"
                sx={{ ...headerCellSx, pr: 3 }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                  <CircularProgress size={28} />
                  <Typography
                    fontSize={13}
                    color="#64748b"
                    mt={1}
                  >
                    Loading appointment types...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : appointmentTypes.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  align="center"
                  sx={{ py: 8, borderBottom: 0 }}
                >
                  <Stack alignItems="center" spacing={1}>
                    <Avatar
                      sx={{
                        bgcolor: "#f1f5f9",
                        color: "#64748b",
                        width: 48,
                        height: 48,
                      }}
                    >
                      <VisibilityRoundedIcon />
                    </Avatar>

                    <Typography
                      fontWeight={700}
                      fontSize={14}
                      color="#334155"
                    >
                      No appointment types found
                    </Typography>

                    <Typography fontSize={12} color="#94a3b8">
                      Create an appointment type to get started.
                    </Typography>

                    <Button
                      variant="outlined"
                      startIcon={<AddRoundedIcon />}
                      onClick={handleCreate}
                      sx={{
                        mt: 1,
                        textTransform: "none",
                        color: "#0f766e",
                        borderColor: "#0f766e",
                      }}
                    >
                      Create Appointment
                    </Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ) : (
              appointmentTypes.map((appointment) => (
                <TableRow
                  key={appointment.id}
                  hover
                  sx={{
                    transition: "background-color 0.15s ease",
                    "&:hover": { bgcolor: "#f8fafc" },
                    "&:last-child td": { borderBottom: 0 },
                  }}
                >
                  {/* Appointment name */}
                  <TableCell sx={{ ...bodyCellSx, pl: 3 }}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1.5}
                      minWidth={190}
                    >
                      <Avatar
                        sx={{
                          width: 40,
                          height: 40,
                          bgcolor: "#e0f2f1",
                          color: "#0f766e",
                          fontSize: 14,
                          fontWeight: 750,
                        }}
                      >
                        {appointment.type_name
                          ?.charAt(0)
                          ?.toUpperCase()}
                      </Avatar>

                      <Box>
                        <Typography
                          fontSize={13}
                          fontWeight={700}
                          color="#172554"
                        >
                          {appointment.type_name || "—"}
                        </Typography>

                        <Typography fontSize={11} color="#94a3b8">
                          ID: {appointment.id}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>

                  {/* Type code */}
                  <TableCell sx={bodyCellSx}>
                    <Chip
                      size="small"
                      label={appointment.type_code || "—"}
                      sx={{
                        borderRadius: 1.5,
                        bgcolor: "#f1f5f9",
                        color: "#475569",
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    />
                  </TableCell>

                  {/* Description */}
                  <TableCell sx={bodyCellSx}>
                    <Typography
                      fontSize={12}
                      color="#475569"
                      sx={{
                        maxWidth: 220,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {appointment.description || "—"}
                    </Typography>
                  </TableCell>

                  {/* Duration */}
                  <TableCell sx={bodyCellSx}>
                    <Typography
                      fontSize={12}
                      fontWeight={650}
                      color="#334155"
                      whiteSpace="nowrap"
                    >
                      {appointment.default_duration_minutes} minutes
                    </Typography>
                  </TableCell>

                  {/* Status */}
                  <TableCell sx={bodyCellSx}>
                    <Chip
                      size="small"
                      label={appointment.is_active ? "Active" : "Inactive"}
                      sx={{
                        fontWeight: 700,
                        fontSize: 11,
                        bgcolor: appointment.is_active
                          ? "#dcfce7"
                          : "#fee2e2",
                        color: appointment.is_active
                          ? "#15803d"
                          : "#b91c1c",
                      }}
                    />
                  </TableCell>

                  {/* Action buttons */}
                  <TableCell
                    align="center"
                    sx={{ ...bodyCellSx, pr: 3 }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="flex-end"
                      spacing={0.5}
                    >
                      <Tooltip title="View appointment type" arrow>
                        <IconButton
                          size="small"
                          onClick={() => handleView(appointment)}
                          sx={actionButtonSx}
                        >
                          <VisibilityRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Edit appointment type" arrow>
                        <IconButton
                          size="small"
                          onClick={() => handleEdit(appointment)}
                          sx={{
                            ...actionButtonSx,
                            "&:hover": {
                              bgcolor: "#eff6ff",
                              color: "#2563eb",
                            },
                          }}
                        >
                          <EditRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip
                        title={
                          appointment.is_active
                            ? "Deactivate appointment type"
                            : "Activate appointment type"
                        }
                        arrow
                      >
                        <IconButton
                          size="small"
                          onClick={() => handleToggleStatus(appointment)}
                          sx={{
                            ...actionButtonSx,
                            color: appointment.is_active
                              ? "#d97706"
                              : "#16a34a",
                            "&:hover": {
                              bgcolor: appointment.is_active
                                ? "#fffbeb"
                                : "#f0fdf4",
                              color: appointment.is_active
                                ? "#b45309"
                                : "#15803d",
                            },
                          }}
                        >
                          {appointment.is_active ? (
                            <BlockRoundedIcon fontSize="small" />
                          ) : (
                            <CheckCircleOutlineRoundedIcon fontSize="small" />
                          )}
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* View appointment type dialog */}
      <Dialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 750,
            color: "#172554",
          }}
        >
          Appointment Type Details

          <IconButton onClick={() => setViewOpen(false)} size="small">
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {selectedAppointment && (
            <Stack spacing={2} py={1}>
              <DetailRow
                label="Appointment Type"
                value={selectedAppointment.type_name}
              />
              <DetailRow
                label="Type Code"
                value={selectedAppointment.type_code}
              />
              <DetailRow
                label="Description"
                value={selectedAppointment.description}
              />
              <DetailRow
                label="Default Duration"
                value={`${selectedAppointment.default_duration_minutes} minutes`}
              />
              <DetailRow
                label="Status"
                value={
                  selectedAppointment.is_active ? "Active" : "Inactive"
                }
              />
              <DetailRow
                label="Created At"
                value={
                  selectedAppointment.created_at
                    ? new Date(
                        selectedAppointment.created_at
                      ).toLocaleString()
                    : "—"
                }
              />
              <DetailRow
                label="Last Updated"
                value={
                  selectedAppointment.updated_at
                    ? new Date(
                        selectedAppointment.updated_at
                      ).toLocaleString()
                    : "—"
                }
              />
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setViewOpen(false)}
            variant="contained"
            sx={{
              textTransform: "none",
              bgcolor: "#0f766e",
              "&:hover": { bgcolor: "#115e59" },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create / Edit appointment type dialog */}
      <Dialog
        open={editOpen}
        onClose={handleCloseForm}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleSubmit}>
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontWeight: 750,
              color: "#172554",
            }}
          >
            {selectedAppointment
              ? "Edit Appointment Type"
              : "Create Appointment Type"}

            <IconButton
              onClick={handleCloseForm}
              disabled={saving}
              size="small"
            >
              <CloseRoundedIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2.5} py={1}>
              <TextField
                label="Type Code"
                name="type_code"
                value={form.type_code}
                onChange={handleFormChange}
                fullWidth
                required
                inputProps={{ maxLength: 50 }}
                placeholder="e.g. GENERAL"
              />

              <TextField
                label="Appointment Type Name"
                name="type_name"
                value={form.type_name}
                onChange={handleFormChange}
                fullWidth
                required
                inputProps={{ maxLength: 150 }}
                placeholder="e.g. General Consultation"
              />

              <TextField
                label="Description"
                name="description"
                value={form.description}
                onChange={handleFormChange}
                fullWidth
                multiline
                minRows={3}
                placeholder="Enter appointment type description"
              />

              <TextField
                label="Default Duration (minutes)"
                name="default_duration_minutes"
                type="number"
                value={form.default_duration_minutes}
                onChange={handleFormChange}
                fullWidth
                required
                slotProps={{
                  htmlInput: { min: 1, step: 1 },
                }}
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button
              onClick={handleCloseForm}
              disabled={saving}
              sx={{
                textTransform: "none",
                color: "#64748b",
              }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              startIcon={
                !saving && !selectedAppointment ? (
                  <AddRoundedIcon />
                ) : undefined
              }
              sx={{
                bgcolor: "#0f766e",
                textTransform: "none",
                fontWeight: 700,
                "&:hover": { bgcolor: "#115e59" },
              }}
            >
              {saving ? (
                <CircularProgress size={20} color="inherit" />
              ) : selectedAppointment ? (
                "Save Changes"
              ) : (
                "Create Appointment"
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Success / error notification */}
      <Snackbar
        open={notification.open}
        autoHideDuration={3500}
        onClose={() =>
          setNotification((previous) => ({
            ...previous,
            open: false,
          }))
        }
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          onClose={() =>
            setNotification((previous) => ({
              ...previous,
              open: false,
            }))
          }
          sx={{ width: "100%" }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Reusable row for the view dialog
function DetailRow({ label, value }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "120px 1fr", sm: "150px 1fr" },
        gap: 2,
      }}
    >
      <Typography fontSize={12} fontWeight={700} color="#64748b">
        {label}
      </Typography>

      <Typography
        fontSize={13}
        color="#334155"
        sx={{ overflowWrap: "anywhere" }}
      >
        {value || "—"}
      </Typography>
    </Box>
  );
}
