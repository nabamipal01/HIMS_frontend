import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    IconButton,
    Paper,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";

import {
    getDoctorDepartments,
    updateDoctorDepartment,
    removeDoctorDepartment,
} from "../api/doctorDepartmentsApi";

import { getDepartments } from "../../department/api/departmentsApi";
import DoctorDepartmentDialog from "./DoctorDepartmentDialog";

function extractList(response) {
    // Doctor-departments currently returns a raw array.
    if (Array.isArray(response?.data)) {
        return response.data;
    }

    // Departments returns { success: true, data: [...] }.
    const data = response?.data?.data;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;

    return [];
}

export default function DoctorDepartmentSection({ doctorId }) {
    const [assignments, setAssignments] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");

    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState(null);

    const loadData = useCallback(async () => {
        if (!doctorId) return;

        setLoading(true);
        setError("");

        try {
            const [assignmentResponse, departmentResponse] =
                await Promise.all([
                    getDoctorDepartments(),
                    getDepartments(),
                ]);

            const allAssignments = extractList(assignmentResponse);
            const allDepartments = extractList(departmentResponse);

            setAssignments(
                allAssignments.filter(
                    (item) => Number(item.doctor) === Number(doctorId)
                )
            );

            setDepartments(
                allDepartments.filter((item) => item.is_active)
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to load doctor department assignments."
            );
        } finally {
            setLoading(false);
        }
    }, [doctorId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const hasPrimaryDepartment = useMemo(
        () =>
            assignments.some(
                (item) => item.is_active && item.is_primary
            ),
        [assignments]
    );

    const openAddDialog = () => {
        setSelectedAssignment(null);
        setActionError("");
        setDialogOpen(true);
    };

    const openEditDialog = (assignment) => {
        setSelectedAssignment(assignment);
        setActionError("");
        setDialogOpen(true);
    };

    const closeDialog = () => {
        setDialogOpen(false);
        setSelectedAssignment(null);
    };

    const handleToggleActive = async (assignment) => {
        const nextStatus = !assignment.is_active;

        try {
            setActionError("");

            await updateDoctorDepartment(assignment.id, {
                is_active: nextStatus,
            });

            await loadData();
        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to update assignment status."
            );
        }
    };

    const handleRemove = async (assignment) => {
        const confirmed = window.confirm(
            `Remove ${assignment.department_name} from ${assignment.doctor_name}?`
        );

        if (!confirmed) return;

        try {
            setActionError("");

            await removeDoctorDepartment(assignment.id);

            await loadData();
        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to remove this department assignment."
            );
        }
    };

    return (
        <Stack spacing={2.5}>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "stretch", sm: "center" }}
                justifyContent="space-between"
                spacing={1.5}
            >
                <Box>
                    <Typography fontSize={16} fontWeight={750}>
                        Department Assignments
                    </Typography>

                    <Typography
                        fontSize={12}
                        color="text.secondary"
                        mt={0.4}
                    >
                        Manage the departments associated with this doctor.
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1}>
                    <Tooltip title="Refresh assignments">
                        <IconButton
                            onClick={loadData}
                            disabled={loading}
                            size="small"
                        >
                            <RefreshRoundedIcon />
                        </IconButton>
                    </Tooltip>

                    <Button
                        variant="contained"
                        size="small"
                        startIcon={<AddRoundedIcon />}
                        onClick={openAddDialog}
                    >
                        Assign Department
                    </Button>
                </Stack>
            </Stack>

            {error && (
                <Alert severity="error">
                    {error}
                </Alert>
            )}

            {actionError && (
                <Alert severity="error">
                    {actionError}
                </Alert>
            )}

            {loading ? (
                <Box
                    py={5}
                    display="flex"
                    justifyContent="center"
                >
                    <CircularProgress size={28} />
                </Box>
            ) : assignments.length === 0 ? (
                <Paper
                    variant="outlined"
                    sx={{
                        p: 4,
                        textAlign: "center",
                        borderRadius: 2,
                    }}
                >
                    <Typography fontWeight={650}>
                        No departments assigned
                    </Typography>

                    <Typography
                        color="text.secondary"
                        fontSize={13}
                        mt={0.5}
                    >
                        Assign a department to this doctor to get started.
                    </Typography>

                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<AddRoundedIcon />}
                        onClick={openAddDialog}
                        sx={{ mt: 2 }}
                    >
                        Assign Department
                    </Button>
                </Paper>
            ) : (
                <Stack spacing={1.5}>
                    {assignments.map((assignment) => (
                        <Paper
                            key={assignment.id}
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 2,
                                opacity: assignment.is_active ? 1 : 0.65,
                            }}
                        >
                            <Stack
                                direction={{ xs: "column", sm: "row" }}
                                alignItems={{ xs: "stretch", sm: "center" }}
                                justifyContent="space-between"
                                spacing={1.5}
                            >
                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                    <Stack
                                        direction="row"
                                        alignItems="center"
                                        spacing={1}
                                        flexWrap="wrap"
                                    >
                                        <Typography
                                            fontWeight={700}
                                            fontSize={14}
                                        >
                                            {assignment.department_name}
                                        </Typography>

                                        {assignment.is_primary && (
                                            <Chip
                                                size="small"
                                                icon={<StarRoundedIcon />}
                                                label="Primary"
                                                color="primary"
                                                variant="outlined"
                                            />
                                        )}

                                        <Chip
                                            size="small"
                                            label={
                                                assignment.is_active
                                                    ? "Active"
                                                    : "Inactive"
                                            }
                                            color={
                                                assignment.is_active
                                                    ? "success"
                                                    : "default"
                                            }
                                        />
                                    </Stack>

                                    <Typography
                                        color="text.secondary"
                                        fontSize={12}
                                        mt={0.6}
                                    >
                                        Department Code:{" "}
                                        {assignment.department_code || "—"}
                                    </Typography>

                                    <Typography
                                        color="text.secondary"
                                        fontSize={11}
                                        mt={0.3}
                                    >
                                        Assigned on:{" "}
                                        {assignment.created_at
                                            ? new Date(
                                                assignment.created_at
                                            ).toLocaleDateString("en-IN")
                                            : "—"}
                                    </Typography>
                                </Box>

                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    justifyContent="flex-end"
                                    spacing={0.5}
                                >
                                    <Tooltip title="Edit assignment">
                                        <IconButton
                                            size="small"
                                            color="primary"
                                            onClick={() =>
                                                openEditDialog(assignment)
                                            }
                                        >
                                            <EditRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip
                                        title={
                                            assignment.is_active
                                                ? "Deactivate assignment"
                                                : "Activate assignment"
                                        }
                                    >
                                        <Button
                                            size="small"
                                            color={
                                                assignment.is_active
                                                    ? "warning"
                                                    : "success"
                                            }
                                            onClick={() =>
                                                handleToggleActive(assignment)
                                            }
                                        >
                                            {assignment.is_active
                                                ? "Deactivate"
                                                : "Activate"}
                                        </Button>
                                    </Tooltip>

                                    <Tooltip title="Remove assignment">
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() =>
                                                handleRemove(assignment)
                                            }
                                        >
                                            <DeleteOutlineRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Stack>
                            </Stack>
                        </Paper>
                    ))}
                </Stack>
            )}

            <DoctorDepartmentDialog
                open={dialogOpen}
                doctorId={doctorId}
                departments={departments}
                assignment={selectedAssignment}
                hasPrimaryDepartment={hasPrimaryDepartment}
                onClose={closeDialog}
                onSuccess={loadData}
            />
        </Stack>
    );
}