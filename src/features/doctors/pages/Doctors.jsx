import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import MedicalServicesRoundedIcon from "@mui/icons-material/MedicalServicesRounded";
import FilterListRoundedIcon from "@mui/icons-material/FilterListRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";

import {
  getDoctors,
  createDoctor,
  patchDoctor,
  deactivateDoctor,
} from "../api/doctorsApi";

import { getUsers } from "../../users/api/usersApi";

import DoctorForm from "../components/DoctorForm";
import DoctorTable from "../components/DoctorTable";
import DoctorViewDialog from "../components/DoctorViewDialog";
import ExportMenu from "../../../Components/common/ExportMenu";
import { formatDate } from "../../../services/utils/formatters";

// Handles common API list response formats.
const extractList = (response) => {
  const data = response?.data?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(response?.data?.results)) return response.data.results;

  return [];
};

// Check whether a user has the Doctor role.
const hasDoctorRole = (user) => {
  if (!Array.isArray(user.roles)) return false;

  return user.roles.some((role) => {
    const roleName = (role.role_name || "").toLowerCase().trim();
    const roleCode = (role.role_code || "").toLowerCase().trim();

    return roleName === "doctor" || roleCode === "doctor";
  });
};

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (data?.message) return data.message;
  if (data?.detail) return data.detail;

  if (data && typeof data === "object") {
    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(", ")
          : String(messages);

        return `${field}: ${message}`;
      })
      .join(" | ");
  }

  return error?.message || "Something went wrong. Please try again.";
};

const doctorExportColumns = [
  {
    header: "S.No.",
    value: (_, index) => index + 1,
  },
  {
    header: "Doctor Name",
    accessor: "full_name",
  },
  {
    header: "Gender",
    accessor: "gender",
  },
  {
    header: "D.O.B.",
    value: (row) => formatDate(row.date_of_birth),
  },
  {
    header: "Mobile Number",
    accessor: "mobile_number",
  },
  {
    header: "Email Address",
    accessor: "email",
  },
  {
    header: "Qualification",
    accessor: "qualification",
  },
  {
    header: "Specialization",
    accessor: "specialization",
  },
  {
    header: "Designation",
    accessor: "designation",
  },
  {
    header: "Experience",
    value: (row) =>
      row.experience_years != null &&
        row.experience_years !== ""
        ? `${row.experience_years} years`
        : "—",
  },
];

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [allUsers, setAllUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");

  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [viewOpen, setViewOpen] = useState(false);
  const [doctorToDeactivate, setDoctorToDeactivate] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showMessage = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const [doctorResponse, userResponse] = await Promise.all([
        getDoctors(),
        getUsers(),
      ]);

      setDoctors(extractList(doctorResponse));
      setAllUsers(extractList(userResponse));
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Only users with the Doctor role and no existing doctor profile.
  const availableUsers = useMemo(() => {
    const existingUserIds = new Set(
      doctors.map((doctor) => String(doctor.user_id)),
    );

    return allUsers.filter(
      (user) =>
        hasDoctorRole(user) &&
        !existingUserIds.has(String(user.id)) &&
        user.is_active !== false,
    );
  }, [allUsers, doctors]);

  // Only active doctors are displayed in the directory.
  const activeDoctors = useMemo(
    () => doctors.filter((doctor) => doctor.is_active !== false),
    [doctors],
  );

  // Search only active doctors.
  const filteredDoctors = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return activeDoctors;

    return activeDoctors.filter((doctor) => {
      const searchableValues = [
        doctor.doctor_id,
        doctor.full_name,
        doctor.email,
        doctor.mobile_number,
        doctor.registration_number,
        doctor.specialization,
        doctor.qualification,
      ];

      return searchableValues.some((value) =>
        String(value || "").toLowerCase().includes(term),
      );
    });
  }, [activeDoctors, search]);

  const openCreateForm = () => {
    setFormMode("create");
    setSelectedDoctor(null);
    setFormOpen(true);
  };

  const openEditForm = (doctor) => {
    setFormMode("edit");
    setSelectedDoctor(doctor);
    setFormOpen(true);
  };

  const handleCreate = async (formData) => {
    setSubmitting(true);

    try {
      await createDoctor(formData);
      setFormOpen(false);
      showMessage("Doctor profile created successfully.");
      await fetchData();
    } catch (error) {
      showMessage(getErrorMessage(error), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (formData) => {
    if (!selectedDoctor) return;

    setSubmitting(true);

    try {
      await patchDoctor(selectedDoctor.id, formData);
      setFormOpen(false);
      setSelectedDoctor(null);
      showMessage("Doctor profile updated successfully.");
      await fetchData();
    } catch (error) {
      showMessage(getErrorMessage(error), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = async (formData) => {
    if (formMode === "create") {
      await handleCreate(formData);
    } else {
      await handleUpdate(formData);
    }
  };

  const handleDeactivate = async () => {
    if (!doctorToDeactivate) return;

    setSubmitting(true);

    try {
      await deactivateDoctor(doctorToDeactivate.id);

      setDoctorToDeactivate(null);

      showMessage("Doctor deactivated successfully.");

      await fetchData();
    } catch (error) {
      showMessage(getErrorMessage(error), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100%",
        bgcolor: "#f5f7fb",
        p: { xs: 2, sm: 2.5, md: 3 },
        borderRadius: 3,
      }}
    >
      {/* Page header */}
      {/* Page header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "stretch", sm: "center" },
          justifyContent: "space-between",
          width: "100%",
          mb: 3,
          gap: 2,
        }}
      >
        {/* Left side: Heading */}
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ minWidth: 0 }}
        >
          <Avatar
            variant="rounded"
            sx={{
              width: 50,
              height: 50,
              borderRadius: 2.5,
              bgcolor: "#e0f2f1",
              color: "#00897b",
              flexShrink: 0,
            }}
          >
            <MedicalServicesRoundedIcon fontSize="medium" />
          </Avatar>

          <Box>
            <Typography
              variant="h5"
              fontWeight={750}
              color="#172554"
              letterSpacing="-0.5px"
            >
              Doctors
            </Typography>

            <Typography variant="body2" color="#64748b" mt={0.3}>
              Manage doctor profiles and professional information.
            </Typography>
          </Box>
        </Stack>

        {/* Right side: Add Doctor */}
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={openCreateForm}
          disabled={availableUsers.length === 0}
          sx={{
            alignSelf: { xs: "flex-start", sm: "auto" },
            ml: { xs: 0, sm: "auto" },
            flexShrink: 0,
            whiteSpace: "nowrap",
            textTransform: "none",
            fontWeight: 650,
            borderRadius: 2,
            px: 2.5,
            py: 1.1,
            bgcolor: "#0f766e",
            boxShadow: "0 4px 12px rgba(15, 118, 110, 0.18)",
            "&:hover": {
              bgcolor: "#115e59",
              boxShadow: "0 6px 16px rgba(15, 118, 110, 0.25)",
            },
          }}
        >
          Add Doctor
        </Button>
      </Box>

      {/* Doctor directory */}
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #e8edf3",
          borderRadius: 3,
          overflow: "hidden",
          bgcolor: "#ffffff",
        }}
      >
        {/* Directory header */}
        <Box
          sx={{
            px: { xs: 2, sm: 2.5 },
            py: 2.25,
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "stretch", md: "center" },
            gap: 2,
          }}
        >
          <Box>
            <Typography fontWeight={750} fontSize={16} color="#172554">
              Doctor Directory
            </Typography>

            <Typography variant="body2" color="#94a3b8" mt={0.4}>
              View and manage all registered doctors
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.25}
            alignItems={{ xs: "stretch", sm: "center" }}
          >
            <TextField
              size="small"
              placeholder="Search doctors..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              sx={{
                width: { xs: "100%", sm: 280 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  bgcolor: "#f8fafc",
                  "& fieldset": {
                    borderColor: "#e2e8f0",
                  },
                  "&:hover fieldset": {
                    borderColor: "#94a3b8",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#0f766e",
                  },
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon
                        sx={{ color: "#94a3b8" }}
                        fontSize="small"
                      />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <ExportMenu
              rows={filteredDoctors}
              columns={doctorExportColumns}
              filename="doctors"
              title="Doctors List"
            />

            <Button
              variant="outlined"
              startIcon={<RefreshRoundedIcon />}
              onClick={fetchData}
              disabled={loading}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                color: "#475569",
                borderColor: "#e2e8f0",
                px: 2,
                "&:hover": {
                  borderColor: "#0f766e",
                  bgcolor: "#f0fdfa",
                },
              }}
            >
              Refresh
            </Button>
          </Stack>
        </Box>

        <Divider sx={{ borderColor: "#eef2f6" }} />

        {/* Results count */}
        <Box
          sx={{
            px: { xs: 2, sm: 2.5 },
            py: 1.5,
            bgcolor: "#fbfcfe",
            borderBottom: "1px solid #eef2f6",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <FilterListRoundedIcon sx={{ fontSize: 17, color: "#64748b" }} />

            <Typography variant="caption" color="#64748b" fontWeight={600}>
              {filteredDoctors.length} doctor(s) found
            </Typography>
          </Stack>
        </Box>

        {pageError && (
          <Alert
            severity="error"
            sx={{ m: 2, borderRadius: 2 }}
            action={
              <Button color="inherit" size="small" onClick={fetchData}>
                Retry
              </Button>
            }
          >
            {pageError}
          </Alert>
        )}

        {loading ? (
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={1.5}
            py={9}
          >
            <CircularProgress
              size={34}
              thickness={4}
              sx={{ color: "#0f766e" }}
            />

            <Typography variant="body2" color="#94a3b8">
              Loading doctors...
            </Typography>
          </Stack>
        ) : (
          <DoctorTable
            doctors={filteredDoctors}
            onView={(doctor) => {
              setSelectedDoctor(doctor);
              setViewOpen(true);
            }}
            onEdit={openEditForm}
            onDeactivate={setDoctorToDeactivate}
          />
        )}
      </Paper>

      {/* Create / Edit dialog */}
      <Dialog
        open={formOpen}
        onClose={submitting ? undefined : () => setFormOpen(false)}
        fullWidth
        maxWidth="md"
        scroll="paper"
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle sx={{ px: 3, py: 2.5 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Avatar
                variant="rounded"
                sx={{
                  bgcolor: "#e0f2f1",
                  color: "#00897b",
                  borderRadius: 2,
                }}
              >
                <MedicalServicesRoundedIcon />
              </Avatar>

              <Box>
                <Typography fontWeight={750} fontSize={18} color="#172554">
                  {formMode === "create"
                    ? "Add Doctor Profile"
                    : "Edit Doctor Profile"}
                </Typography>

                <Typography variant="caption" color="#64748b">
                  {formMode === "create"
                    ? "Create a professional profile for an existing doctor user."
                    : "Update the doctor's professional information."}
                </Typography>
              </Box>
            </Stack>

            <IconButton
              onClick={() => setFormOpen(false)}
              disabled={submitting}
              size="small"
              sx={{
                bgcolor: "#f1f5f9",
                "&:hover": { bgcolor: "#e2e8f0" },
              }}
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Stack>
        </DialogTitle>

        <Divider sx={{ borderColor: "#eef2f6" }} />

        <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
          {formMode === "create" && availableUsers.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              No eligible users are available. Assign the Doctor role to a user
              in Role Management first.
            </Alert>
          ) : (
            <DoctorForm
              key={`${formMode}-${selectedDoctor?.id || "new"}`}
              mode={formMode}
              doctor={selectedDoctor}
              users={availableUsers}
              onSubmit={handleFormSubmit}
              onCancel={() => setFormOpen(false)}
              submitting={submitting}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* View doctor */}
      <DoctorViewDialog
        open={viewOpen}
        doctor={selectedDoctor}
        onClose={() => {
          setViewOpen(false);
          setSelectedDoctor(null);
        }}
      />

      {/* Deactivate doctor confirmation */}
      <Dialog
        open={Boolean(doctorToDeactivate)}
        onClose={submitting ? undefined : () => setDoctorToDeactivate(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3, p: 0.5 },
        }}
      >
        <DialogTitle sx={{ fontWeight: 750, color: "#172554" }}>
          Deactivate Doctor?
        </DialogTitle>

        <DialogContent>
          <Typography fontSize={14} color="#64748b" lineHeight={1.7}>
            Are you sure you want to deactivate{" "}
            <strong>{doctorToDeactivate?.full_name}</strong>?
            This doctor will no longer appear in the active doctors list.
          </Typography>

          <Stack
            direction="row"
            justifyContent="flex-end"
            spacing={1}
            mt={3}
            mb={1}
          >
            <Button
              color="inherit"
              onClick={() => setDoctorToDeactivate(null)}
              disabled={submitting}
              sx={{ textTransform: "none", borderRadius: 2 }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              color="warning"
              onClick={handleDeactivate}
              disabled={submitting}
              sx={{ textTransform: "none", borderRadius: 2 }}
            >
              Deactivate
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          variant="filled"
          sx={{
            borderRadius: 2,
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.16)",
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
