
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
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PersonOffRoundedIcon from "@mui/icons-material/PersonOffRounded";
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

import DoctorForm from "../components/DoctorForm";
import DoctorTable from "../components/DoctorTable";
import DoctorViewDialog from "../components/DoctorViewDialog";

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

// Reusable summary card.
function SummaryCard({ title, value, subtitle, icon, color, background }) {
    return (
        <Paper
            elevation={0}
            sx={{
                p: 2.5,
                border: "1px solid #e8edf3",
                borderRadius: 3,
                bgcolor: "#ffffff",
                height: "100%",
                transition: "all 0.2s ease",
                "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.07)",
                },
            }}
        >
            <Stack
                direction="row"
                alignItems="flex-start"
                justifyContent="space-between"
                spacing={2}
            >
                <Box>
                    <Typography
                        variant="body2"
                        color="#64748b"
                        fontWeight={600}
                    >
                        {title}
                    </Typography>

                    <Typography
                        variant="h4"
                        fontWeight={750}
                        color="#172554"
                        mt={1}
                        sx={{ letterSpacing: "-1px" }}
                    >
                        {value}
                    </Typography>

                    <Typography
                        variant="caption"
                        color="#94a3b8"
                        display="block"
                        mt={0.75}
                    >
                        {subtitle}
                    </Typography>
                </Box>

                <Avatar
                    variant="rounded"
                    sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 2.5,
                        color,
                        bgcolor: background,
                    }}
                >
                    {icon}
                </Avatar>
            </Stack>
        </Paper>
    );
}

export default function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [allUsers, setAllUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [pageError, setPageError] = useState("");

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [formOpen, setFormOpen] = useState(false);
    const [formMode, setFormMode] = useState("create");
    const [selectedDoctor, setSelectedDoctor] = useState(null);

    const [viewOpen, setViewOpen] = useState(false);
    const [doctorToDelete, setDoctorToDelete] = useState(null);
    const [doctorToToggle, setDoctorToToggle] = useState(null);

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
            doctors.map((doctor) => String(doctor.user_id))
        );

        return allUsers.filter(
            (user) =>
                hasDoctorRole(user) &&
                !existingUserIds.has(String(user.id)) &&
                user.is_active !== false
        );
    }, [allUsers, doctors]);

    // Search doctor records.
    const filteredDoctors = useMemo(() => {
        const term = search.toLowerCase().trim();

        if (!term) return doctors;

        return doctors.filter((doctor) => {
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
    }, [doctors, search]);

    const activeCount = doctors.filter((doctor) => doctor.is_active).length;
    const inactiveCount = doctors.length - activeCount;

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

    const handleToggleStatus = async () => {
        if (!doctorToToggle) return;

        const nextStatus = !doctorToToggle.is_active;

        setSubmitting(true);

        try {
            await patchDoctor(doctorToToggle.id, {
                is_active: nextStatus,
            });

            setDoctorToToggle(null);

            showMessage(
                nextStatus
                    ? "Doctor activated successfully."
                    : "Doctor deactivated successfully."
            );

            await fetchData();
        } catch (error) {
            showMessage(getErrorMessage(error), "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!doctorToDelete) return;

        setSubmitting(true);

        try {
            await deleteDoctor(doctorToDelete.id);
            setDoctorToDelete(null);
            showMessage("Doctor profile deleted successfully.");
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
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "stretch", sm: "center" }}
                spacing={2}
                mb={3}
            >
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar
                        variant="rounded"
                        sx={{
                            width: 50,
                            height: 50,
                            borderRadius: 2.5,
                            bgcolor: "#e0f2f1",
                            color: "#00897b",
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

                        <Typography
                            variant="body2"
                            color="#64748b"
                            mt={0.3}
                        >
                            Manage doctor profiles and professional information.
                        </Typography>
                    </Box>
                </Stack>

                <Button
                    variant="contained"
                    startIcon={<AddRoundedIcon />}
                    onClick={openCreateForm}
                    disabled={availableUsers.length === 0}
                    sx={{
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
            </Stack>

            {/* Summary cards */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, minmax(0, 1fr))",
                        lg: "repeat(3, minmax(0, 1fr))",
                    },
                    gap: 2,
                    mb: 3,
                }}
            >
                <SummaryCard
                    title="Total Doctors"
                    value={doctors.length}
                    subtitle="Registered doctor profiles"
                    icon={<GroupsRoundedIcon />}
                    color="#2563eb"
                    background="#eff6ff"
                />

                <SummaryCard
                    title="Active Doctors"
                    value={activeCount}
                    subtitle="Currently active profiles"
                    icon={<CheckCircleRoundedIcon />}
                    color="#059669"
                    background="#ecfdf5"
                />

                <SummaryCard
                    title="Inactive Doctors"
                    value={inactiveCount}
                    subtitle="Inactive or unavailable profiles"
                    icon={<PersonOffRoundedIcon />}
                    color="#d97706"
                    background="#fffbeb"
                />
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
                        <Typography
                            fontWeight={750}
                            fontSize={16}
                            color="#172554"
                        >
                            Doctor Directory
                        </Typography>

                        <Typography
                            variant="body2"
                            color="#94a3b8"
                            mt={0.4}
                        >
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
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setPage(0);
                            }}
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
                        <FilterListRoundedIcon
                            sx={{ fontSize: 17, color: "#64748b" }}
                        />

                        <Typography
                            variant="caption"
                            color="#64748b"
                            fontWeight={600}
                        >
                            {filteredDoctors.length} doctor(s) found
                        </Typography>
                    </Stack>
                </Box>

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

                        <Typography
                            variant="body2"
                            color="#94a3b8"
                        >
                            Loading doctors...
                        </Typography>
                    </Stack>
                ) : (
                    <DoctorTable
                        doctors={filteredDoctors}
                        page={page}
                        rowsPerPage={rowsPerPage}
                        onPageChange={(_, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(event) => {
                            setRowsPerPage(parseInt(event.target.value, 10));
                            setPage(0);
                        }}
                        onView={(doctor) => {
                            setSelectedDoctor(doctor);
                            setViewOpen(true);
                        }}
                        onEdit={openEditForm}
                        onDelete={setDoctorToDelete}
                        onToggleStatus={setDoctorToToggle}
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
                                <Typography
                                    fontWeight={750}
                                    fontSize={18}
                                    color="#172554"
                                >
                                    {formMode === "create"
                                        ? "Add Doctor Profile"
                                        : "Edit Doctor Profile"}
                                </Typography>

                                <Typography
                                    variant="caption"
                                    color="#64748b"
                                >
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

            {/* Activate / deactivate confirmation */}
            <Dialog
                open={Boolean(doctorToToggle)}
                onClose={submitting ? undefined : () => setDoctorToToggle(null)}
                maxWidth="xs"
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 3, p: 0.5 },
                }}
            >
                <DialogTitle sx={{ fontWeight: 750, color: "#172554" }}>
                    {doctorToToggle?.is_active
                        ? "Deactivate Doctor?"
                        : "Activate Doctor?"}
                </DialogTitle>

                <DialogContent>
                    <Typography fontSize={14} color="#64748b" lineHeight={1.7}>
                        Are you sure you want to{" "}
                        {doctorToToggle?.is_active ? "deactivate" : "activate"}{" "}
                        <strong>{doctorToToggle?.full_name}</strong>?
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
                            onClick={() => setDoctorToToggle(null)}
                            disabled={submitting}
                            sx={{ textTransform: "none", borderRadius: 2 }}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="contained"
                            color={doctorToToggle?.is_active ? "warning" : "success"}
                            onClick={handleToggleStatus}
                            disabled={submitting}
                            sx={{ textTransform: "none", borderRadius: 2 }}
                        >
                            Confirm
                        </Button>
                    </Stack>
                </DialogContent>
            </Dialog>

            {/* Delete confirmation */}
            <Dialog
                open={Boolean(doctorToDelete)}
                onClose={submitting ? undefined : () => setDoctorToDelete(null)}
                maxWidth="xs"
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 3, p: 0.5 },
                }}
            >
                <DialogTitle sx={{ fontWeight: 750, color: "#172554" }}>
                    Delete Doctor Profile?
                </DialogTitle>

                <DialogContent>
                    <Alert
                        severity="warning"
                        sx={{ borderRadius: 2, alignItems: "center" }}
                    >
                        This will permanently delete the doctor profile for{" "}
                        <strong>{doctorToDelete?.full_name}</strong>, if your backend
                        implements permanent deletion. It should not delete the
                        associated HIMS user account.
                    </Alert>

                    <Stack
                        direction="row"
                        justifyContent="flex-end"
                        spacing={1}
                        mt={3}
                        mb={1}
                    >
                        <Button
                            color="inherit"
                            onClick={() => setDoctorToDelete(null)}
                            disabled={submitting}
                            sx={{ textTransform: "none", borderRadius: 2 }}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="contained"
                            color="error"
                            onClick={handleDelete}
                            disabled={submitting}
                            sx={{ textTransform: "none", borderRadius: 2 }}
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
                        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.16)",
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
