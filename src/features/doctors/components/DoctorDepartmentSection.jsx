
import { useCallback, useEffect, useState, useRef } from "react";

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
    removeDoctorDepartment,
} from "../api/doctorDepartmentsApi";

import { getDepartments } from "../../department/api/departmentsApi";
import DoctorDepartmentDialog from "./DoctorDepartmentDialog";

function extractList(response) {
    if (Array.isArray(response?.data)) {
        return response.data;
    }

    if (Array.isArray(response?.data?.results)) {
        return response.data.results;
    }

    if (Array.isArray(response?.data?.data)) {
        return response.data.data;
    }

    if (Array.isArray(response?.data?.data?.results)) {
        return response.data.data.results;
    }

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
    const assignmentTriggerRef = useRef(null);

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
            // console.log(departmentResponse);
            // console.log(allAssignments);
            // console.log(allDepartments);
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

    const availableDepartments = departments.filter(
        (department) =>
            !assignments.some(
                (assignment) =>
                    Number(assignment.department) === Number(department.id)
            )
    );

    const hasPrimaryDepartment = assignments.some(
        (item) => item.is_primary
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
        <Stack sx={{ gap: 2 }}>
            {/* Actions */}
            <Stack
                direction="row"
                sx={{
                    justifyContent: "flex-end",
                    alignItems: "center",
                    gap: 1,
                }}
            >
                <Tooltip title="Refresh assignments">
                    <span>
                        <IconButton
                            onClick={loadData}
                            disabled={loading}
                            size="small"
                            aria-label="Refresh department assignments"
                        >
                            <RefreshRoundedIcon fontSize="small" />
                        </IconButton>
                    </span>
                </Tooltip>

                <Button
                    ref={assignmentTriggerRef}
                    variant="contained"
                    size="small"
                    startIcon={<AddRoundedIcon />}
                    onClick={openAddDialog}
                >
                    Assign Department
                </Button>
            </Stack>

            {error && (
                <Alert severity="error">
                    {error}
                </Alert>
            )}

            {actionError && (
                <Alert
                    severity="error"
                    onClose={() => setActionError("")}
                >
                    {actionError}
                </Alert>
            )}

            {loading ? (
                <Box
                    sx={{
                        py: 4,
                        display: "flex",
                        justifyContent: "center",
                    }}
                >
                    <CircularProgress size={28} />
                </Box>
            ) : assignments.length === 0 ? (
                <Paper
                    variant="outlined"
                    sx={{
                        p: 3,
                        textAlign: "center",
                        borderRadius: 2,
                    }}
                >
                    <Typography
                        fontWeight={650}
                        fontSize={13}
                    >
                        No departments assigned
                    </Typography>

                    <Typography
                        color="text.secondary"
                        fontSize={12}
                        sx={{ mt: 0.5 }}
                    >
                        Assign a department to this doctor to get started.
                    </Typography>

                    <Button
                        ref={assignmentTriggerRef}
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
                <Stack sx={{ gap: 1.5 }}>
                    {assignments.map((assignment) => (
                        <Paper
                            key={assignment.id}
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 2,
                            }}
                        >
                            <Stack
                                direction={{ xs: "column", sm: "row" }}
                                sx={{
                                    alignItems: {
                                        xs: "stretch",
                                        sm: "center",
                                    },
                                    justifyContent: "space-between",
                                    gap: 1.5,
                                }}
                            >
                                <Box
                                    sx={{
                                        minWidth: 0,
                                        flex: 1,
                                    }}
                                >
                                    <Stack
                                        direction="row"
                                        sx={{
                                            alignItems: "center",
                                            gap: 1,
                                            flexWrap: "wrap",
                                        }}
                                    >
                                        <Typography
                                            fontWeight={700}
                                            fontSize={13}
                                            color="text.primary"
                                        >
                                            {assignment.department_name}
                                        </Typography>

                                        <Chip
                                            size="small"
                                            icon={
                                                assignment.is_primary
                                                    ? <StarRoundedIcon />
                                                    : undefined
                                            }
                                            label={
                                                assignment.is_primary
                                                    ? "Primary"
                                                    : "Not Primary"
                                            }
                                            color={
                                                assignment.is_primary
                                                    ? "primary"
                                                    : "default"
                                            }
                                            variant="outlined"
                                        />
                                    </Stack>

                                    <Typography
                                        color="text.secondary"
                                        fontSize={12}
                                        sx={{ mt: 0.6 }}
                                    >
                                        Department Code:{" "}
                                        {assignment.department_code || "—"}
                                    </Typography>

                                    <Typography
                                        color="text.secondary"
                                        fontSize={11}
                                        sx={{ mt: 0.3 }}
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
                                    sx={{
                                        alignItems: "center",
                                        justifyContent: "flex-end",
                                        gap: 0.5,
                                    }}
                                >
                                    <Tooltip title="Edit assignment">
                                        <IconButton
                                            size="small"
                                            color="primary"
                                            aria-label="Edit assignment"
                                            onClick={() =>
                                                openEditDialog(assignment)
                                            }
                                        >
                                            <EditRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Remove assignment">
                                        <IconButton
                                            size="small"
                                            color="error"
                                            aria-label="Remove assignment"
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
                departments={availableDepartments}
                assignment={selectedAssignment}
                hasPrimaryDepartment={hasPrimaryDepartment}
                onClose={closeDialog}
                onSuccess={loadData}
            />
        </Stack>
    );
}
