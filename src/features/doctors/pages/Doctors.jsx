
import { useCallback, useEffect, useMemo, useState, useRef } from "react";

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
    deleteDoctor,
} from "../api/doctorsApi";

import { getUsers } from "../../users/api/usersApi";

import {
    PageContainer,
    PageHeader,
} from "../../../components/common";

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

// Extract readable API error messages.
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

// Export configuration.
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
            row.experience_years != null && row.experience_years !== ""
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
    const [doctorToDelete, setDoctorToDelete] = useState(null);

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    const addDoctorButtonRef = useRef(null);
    const searchInputRef = useRef(null);

    // Show success/error notification.
    const showMessage = (message, severity = "success") => {
        setSnackbar({
            open: true,
            message,
            severity,
        });
    };

    // Fetch doctors and users.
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
            doctors.map((doctor) => String(doctor.user_id))
        );

        return allUsers.filter(
            (user) =>
                hasDoctorRole(user) &&
                !existingUserIds.has(String(user.id)) &&
                user.is_active !== false
        );
    }, [allUsers, doctors]);

    // Only active doctors are displayed.
    const activeDoctors = useMemo(
        () => doctors.filter((doctor) => doctor.is_active !== false),
        [doctors]
    );

    // Search active doctors.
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
                String(value || "").toLowerCase().includes(term)
            );
        });
    }, [activeDoctors, search]);

    // Open create form.
    const openCreateForm = () => {
        setFormMode("create");
        setSelectedDoctor(null);
        setFormOpen(true);
    };

    // Open edit form.
    const openEditForm = (doctor) => {
        setFormMode("edit");
        setSelectedDoctor(doctor);
        setFormOpen(true);
    };

    // Close form dialog.
    const handleCloseForm = () => {
        if (submitting) return;
        setFormOpen(false);
    };

    // Create doctor.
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

    // Update doctor.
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

    // Handle create/update form submission.
    const handleFormSubmit = async (formData) => {
        if (formMode === "create") {
            await handleCreate(formData);
        } else {
            await handleUpdate(formData);
        }
    };

    // Delete doctor.
    const handleDelete = async () => {
        if (!doctorToDelete) return;

        setSubmitting(true);

        try {
            await deleteDoctor(doctorToDelete.id);

            setDoctorToDelete(null);

            showMessage("Doctor deleted successfully.");

            await fetchData();
        } catch (error) {
            showMessage(getErrorMessage(error), "error");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <PageContainer>

            {/* Page Header */}
            <PageHeader
                title="Doctors"
                subtitle="Manage doctor profiles and professional information."
                icon={<MedicalServicesRoundedIcon />}
                action={
                    <Button
                        ref={addDoctorButtonRef}
                        variant="contained"
                        startIcon={<AddRoundedIcon />}
                        onClick={openCreateForm}
                        disabled={availableUsers.length === 0}
                    >
                        Add Doctor
                    </Button>
                }
            />

            {/* Doctor Directory */}
            <Paper
                elevation={0}
                sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 3,
                    overflow: "hidden",
                    bgcolor: "background.paper",
                }}
            >
                {/* Directory Header */}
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
                        <Typography
                            color="text.primary"
                            sx={{
                              fontSize: 15,
                              fontWeight: 700,
                          }}
                        >
                            Doctor Directory
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.4 }}
                        >
                            View and manage all registered doctors
                        </Typography>
                    </Box>

                    {/* Search, Export and Refresh */}
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1.25}
                        sx={{ alignItems: { xs: "stretch", sm: "center" } }}
                    >
                        <TextField
                            ref={searchInputRef}
                            size="small"
                            placeholder="Search doctors..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            sx={{
                                width: { xs: "100%", sm: 280 },
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: 2,
                                    bgcolor: "background.default",
                                },
                            }}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchRoundedIcon
                                                color="action"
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
                                whiteSpace: "nowrap",
                            }}
                        >
                            Refresh
                        </Button>
                    </Stack>
                </Box>

                <Divider />

                {/* Results Count */}
                <Box
                    sx={{
                        px: { xs: 2, sm: 2.5 },
                        py: 1.5,
                        bgcolor: "background.default",
                        borderBottom: "1px solid",
                        borderColor: "divider",
                    }}
                >
                    <Stack direction="row" spacing={1}
                      sx={{ alignItems: "center" }}
                    >
                        <FilterListRoundedIcon
                            sx={{ fontSize: 17 }}
                            color="action"
                        />

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontWeight: 600, fontSize: 12 }}
                        >
                            {filteredDoctors.length} doctor(s) found
                        </Typography>
                    </Stack>
                </Box>

                {/* API Error */}
                {pageError && (
                    <Alert
                        severity="error"
                        sx={{ m: 2, borderRadius: 2 }}
                        action={
                            <Button
                                color="inherit"
                                size="small"
                                onClick={fetchData}
                            >
                                Retry
                            </Button>
                        }
                    >
                        {pageError}
                    </Alert>
                )}

                {/* Loading / Table */}
                {loading ? (
                    <Stack
                        spacing={1.5}
                        sx={{ py: 9, justifyContent: "center", alignItems: "center" }}
                    >
                        <CircularProgress size={34} thickness={4} />

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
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
                        onDelete={setDoctorToDelete}
                    />
                )}
            </Paper>

            {/* Create / Edit Doctor Dialog */}
            <Dialog
              open={formOpen}
              onClose={handleCloseForm}
              disableRestoreFocus
              fullWidth
              maxWidth="md"
              scroll="paper"
              slotProps={{
                  paper: {
                      sx: {
                          borderRadius: 3,
                          overflow: "hidden",
                      },
                  },
                  transition: {
                      onExited: () => {
                          requestAnimationFrame(() => {
                              const addButton = addDoctorButtonRef.current;

                              if (addButton && !addButton.disabled) {
                                  addButton.focus();
                              } else {
                                  searchInputRef.current?.focus();
                              }
                          });
                      },
                  },
              }}
            >
                <DialogTitle sx={{ px: 3, py: 2.5 }}>
                    <Stack
                        direction="row"
                        sx={{ justifyContent: "space-between", alignItems: "center" }}
                    >
                        <Stack
                            direction="row"
                            spacing={1.5}
                            sx={{ alignItems: "center" }}
                        >
                            <Avatar
                                variant="rounded"
                                sx={{
                                    bgcolor: "primary.light",
                                    color: "primary.dark",
                                    borderRadius: 2,
                                }}
                            >
                                <MedicalServicesRoundedIcon />
                            </Avatar>

                            <Box>
                                <Typography
                                    color="text.primary"
                                    sx={{ fontSize: 18, fontWeight: 700 }}
                                >
                                    {formMode === "create"
                                        ? "Add Doctor Profile"
                                        : "Edit Doctor Profile"}
                                </Typography>

                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    {formMode === "create"
                                        ? "Create a professional profile for an existing doctor user."
                                        : "Update the doctor's professional information."}
                                </Typography>
                            </Box>
                        </Stack>

                        <IconButton
                            onClick={handleCloseForm}
                            disabled={submitting}
                            size="small"
                            sx={{
                                bgcolor: "action.hover",
                                ml: "auto",
                            }}
                        >
                            <CloseRoundedIcon fontSize="small" />
                        </IconButton>
                    </Stack>
                </DialogTitle>

                <Divider />

                <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
                    {formMode === "create" && availableUsers.length === 0 ? (
                        <Alert severity="info" sx={{ borderRadius: 2 }}>
                            No eligible users are available. Assign the Doctor
                            role to a user in Role Management first.
                        </Alert>
                    ) : (
                        <DoctorForm
                            key={`${formMode}-${selectedDoctor?.id || "new"}`}
                            mode={formMode}
                            doctor={selectedDoctor}
                            users={availableUsers}
                            onSubmit={handleFormSubmit}
                            onCancel={handleCloseForm}
                            submitting={submitting}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* View Doctor Dialog */}
            <DoctorViewDialog
                open={viewOpen}
                doctor={selectedDoctor}
                onClose={() => {
                    setViewOpen(false);
                    setSelectedDoctor(null);
                }}
            />

            {/* Delete Doctor Confirmation */}
            <Dialog
                open={Boolean(doctorToDelete)}
                onClose={submitting ? undefined : () => setDoctorToDelete(null)}
                maxWidth="xs"
                fullWidth
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: 3,
                            p: 0.5,
                        },
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        fontWeight: 700,
                        color: "text.primary",
                    }}
                >
                    Delete Doctor?
                </DialogTitle>

                <DialogContent>
                    <Typography
                        color="text.secondary"
                        sx={{ fontSize: 13, lineHeight: 1.7 }}
                    >
                        Are you sure you want to delete{" "}
                        <strong>{doctorToDelete?.full_name}</strong>?
                        This doctor will no longer appear in the active doctors
                        list.
                    </Typography>

                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            justifyContent: "flex-end",
                            mt: 3,
                            mb: 1,
                        }}
                    >
                        <Button
                            color="inherit"
                            onClick={() => setDoctorToDelete(null)}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="contained"
                            color="warning"
                            onClick={handleDelete}
                            disabled={submitting}
                        >
                            Delete
                        </Button>
                    </Stack>
                </DialogContent>
            </Dialog>

            {/* Notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() =>
                    setSnackbar((prev) => ({ ...prev, open: false }))
                }
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
            >
                <Alert
                    severity={snackbar.severity}
                    onClose={() =>
                        setSnackbar((prev) => ({ ...prev, open: false }))
                    }
                    variant="filled"
                    sx={{
                        borderRadius: 2,
                        boxShadow: 3,
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>

        </PageContainer>
    );
}
