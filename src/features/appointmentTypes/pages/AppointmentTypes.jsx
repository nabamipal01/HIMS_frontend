
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  Paper,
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
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import PowerSettingsNewRoundedIcon from "@mui/icons-material/PowerSettingsNewRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";

import {
  getAppointmentTypes,
  createAppointmentType,
  updateAppointmentType,
  updateAppointmentTypeStatus,
} from "../api/appointmentTypesApi";

import AppointmentTypeFormDialog from "../components/AppointmentTypeFormDialog";
import AppointmentTypeViewDialog from "../components/AppointmentTypeViewDialog";
import AppointmentTypeDeactivateDialog from "../components/AppointmentTypeDeactivateDialog";
import AppointmentTypeTable from "../components/AppointmentTypeTable";

const extractList = (response) => {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.results)) return result.results;
  if (Array.isArray(result?.data)) return result.data;

  return [];
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.detail ||
  error?.message ||
  "Something went wrong. Please try again.";

const AppointmentTypes = () => {
  const [appointmentTypes, setAppointmentTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);

  const [selectedType, setSelectedType] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);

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

  const loadAppointmentTypes = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getAppointmentTypes();
      const data = extractList(response);

      setAppointmentTypes(data);
    } catch (error) {
      showNotification(getErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointmentTypes();
  }, [loadAppointmentTypes]);

  const filteredTypes = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return appointmentTypes;

    return appointmentTypes.filter(
      (item) =>
        item.type_name?.toLowerCase().includes(keyword) ||
        item.type_code?.toLowerCase().includes(keyword) ||
        item.description?.toLowerCase().includes(keyword)
    );
  }, [appointmentTypes, search]);

  const activeCount = appointmentTypes.filter(
    (item) => item.is_active
  ).length;

  const inactiveCount = appointmentTypes.length - activeCount;

  const handleOpenCreate = () => {
    setSelectedType(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setViewOpen(false);
    setSelectedType(item);
    setFormOpen(true);
  };

  const handleOpenView = (item) => {
    setSelectedType(item);
    setViewOpen(true);
  };

  const handleOpenStatusDialog = (item) => {
    setSelectedType(item);
    setStatusDialogOpen(true);
  };

  const handleSave = async (payload) => {
    try {
      setActionLoading(true);

      if (selectedType) {
        await updateAppointmentType(selectedType.id, payload);

        showNotification(
          "Appointment type updated successfully."
        );
      } else {
        await createAppointmentType(payload);

        showNotification(
          "Appointment type created successfully."
        );
      }

      setFormOpen(false);
      setSelectedType(null);

      await loadAppointmentTypes();
    } catch (error) {
      showNotification(getErrorMessage(error), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!selectedType) return;

    const newStatus = !selectedType.is_active;

    try {
      setActionLoading(true);

      await updateAppointmentTypeStatus(
        selectedType.id,
        newStatus
      );

      showNotification(
        newStatus
          ? "Appointment type activated successfully."
          : "Appointment type deactivated successfully."
      );

      setStatusDialogOpen(false);
      setSelectedType(null);

      await loadAppointmentTypes();
    } catch (error) {
      showNotification(getErrorMessage(error), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseForm = () => {
    if (actionLoading) return;

    setFormOpen(false);
    setSelectedType(null);
  };

  const handleCloseView = () => {
    setViewOpen(false);
    setSelectedType(null);
  };

  const handleCloseStatusDialog = () => {
    if (actionLoading) return;

    setStatusDialogOpen(false);
    setSelectedType(null);
  };

  const handleSubmitForm = async (formData) => {
    try {
      setSubmitting(true);

      if (selectedType) {
        await updateAppointmentType(selectedType.id, formData);
        showNotification("Appointment type updated successfully.", "success");
      } else {
        await createAppointmentType(formData);
        showNotification("Appointment type created successfully.", "success");
      }

      setFormOpen(false);
      setSelectedType(null);

      await loadAppointmentTypes();
    } catch (error) {
      showNotification(
        error?.response?.data?.message ||
        "Failed to save appointment type.",
        "error"
      );

      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const headerCellSx = {
    fontSize: 11,
    fontWeight: 700,
    color: "#64748b",
    backgroundColor: "#f8fafc",
    whiteSpace: "nowrap",
    py: 1.5,
    borderBottom: "1px solid #e2e8f0",
  };

  const bodyCellSx = {
    fontSize: 12,
    color: "#334155",
    py: 1.4,
    borderBottom: "1px solid #f1f5f9",
    verticalAlign: "middle",
  };

  const actionButtonSx = {
    width: 30,
    height: 30,
    borderRadius: 1.5,
    "&:hover": {
      bgcolor: "#f1f5f9",
    },
  };

  return (
    <Box
      sx={{
        minHeight: "100%",
        bgcolor: "#f8fafc",
        p: { xs: 1.5, sm: 2.5, md: 3 },
      }}
    >
      {/* Page Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >
        {/* Heading - Left */}
        <Box>
          <Typography
            sx={{
              fontSize: 21,
              fontWeight: 750,
              color: "#0f172a",
              letterSpacing: "-0.4px",
              lineHeight: 1.3,
            }}
          >
            Appointment Types
          </Typography>

          <Typography
            sx={{
              fontSize: 12,
              color: "#64748b",
              mt: 0.4,
            }}
          >
            Configure appointment categories and scheduling
            durations
          </Typography>
        </Box>

        {/* Add Button - Right */}
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={handleOpenCreate}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            fontSize: 13,
            px: 2.5,
            py: 1,
            borderRadius: 2,
            boxShadow: "none",
          }}
        >
          Add Appointment Type
        </Button>
      </Box>

      {/* Summary Cards */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        mb={2.5}
      >
        <Paper
          variant="outlined"
          sx={{
            flex: 1,
            p: 2,
            borderRadius: 2.5,
            borderColor: "#e2e8f0",
            bgcolor: "#fff",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Avatar
              variant="rounded"
              sx={{
                width: 38,
                height: 38,
                bgcolor: "#eff6ff",
                color: "#2563eb",
                borderRadius: 2,
              }}
            >
              <CategoryRoundedIcon fontSize="small" />
            </Avatar>

            <Box>
              <Typography
                sx={{ fontSize: 11, color: "#64748b" }}
              >
                Total Appointment Types
              </Typography>

              <Typography
                sx={{
                  fontSize: 21,
                  fontWeight: 750,
                  color: "#0f172a",
                  lineHeight: 1.3,
                }}
              >
                {appointmentTypes.length}
              </Typography>
            </Box>
          </Stack>
        </Paper>

        <Paper
          variant="outlined"
          sx={{
            flex: 1,
            p: 2,
            borderRadius: 2.5,
            borderColor: "#e2e8f0",
            bgcolor: "#fff",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Avatar
              variant="rounded"
              sx={{
                width: 38,
                height: 38,
                bgcolor: "#dcfce7",
                color: "#15803d",
                borderRadius: 2,
              }}
            >
              <EventAvailableRoundedIcon fontSize="small" />
            </Avatar>

            <Box>
              <Typography
                sx={{ fontSize: 11, color: "#64748b" }}
              >
                Active Types
              </Typography>

              <Typography
                sx={{
                  fontSize: 21,
                  fontWeight: 750,
                  color: "#15803d",
                  lineHeight: 1.3,
                }}
              >
                {activeCount}
              </Typography>
            </Box>
          </Stack>
        </Paper>

        <Paper
          variant="outlined"
          sx={{
            flex: 1,
            p: 2,
            borderRadius: 2.5,
            borderColor: "#e2e8f0",
            bgcolor: "#fff",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Avatar
              variant="rounded"
              sx={{
                width: 38,
                height: 38,
                bgcolor: "#f1f5f9",
                color: "#64748b",
                borderRadius: 2,
              }}
            >
              <PowerSettingsNewRoundedIcon fontSize="small" />
            </Avatar>

            <Box>
              <Typography
                sx={{ fontSize: 11, color: "#64748b" }}
              >
                Inactive Types
              </Typography>

              <Typography
                sx={{
                  fontSize: 21,
                  fontWeight: 750,
                  color: "#64748b",
                  lineHeight: 1.3,
                }}
              >
                {inactiveCount}
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Stack>

      {/* Appointment Type Table */}
      <AppointmentTypeTable
        appointmentTypes={filteredTypes}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        onRefresh={loadAppointmentTypes}
        onView={handleOpenView}
        onEdit={handleOpenEdit}
        onToggleStatus={handleOpenStatusDialog}
      />

      {/* Dialogs */}
      <AppointmentTypeFormDialog
        open={formOpen}
        onClose={handleCloseForm}
        appointmentType={selectedType}
        onSubmit={handleSubmitForm}
        loading={submitting}
      />

      <AppointmentTypeViewDialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        appointmentType={selectedType}
        onEdit={handleOpenEdit}
      />

      <AppointmentTypeDeactivateDialog
        open={statusDialogOpen}
        onClose={handleCloseStatusDialog}
        onConfirm={handleToggleStatus}
        appointmentType={selectedType}
        loading={actionLoading}
      />

      {/* Notifications */}
      <Snackbar
        open={notification.open}
        autoHideDuration={3500}
        onClose={() =>
          setNotification((prev) => ({
            ...prev,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          onClose={() =>
            setNotification((prev) => ({
              ...prev,
              open: false,
            }))
          }
          sx={{
            fontSize: 12,
            borderRadius: 2,
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AppointmentTypes;
