import { useEffect, useState } from "react";
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    MenuItem,
    Stack,
    Switch,
    TextField,
} from "@mui/material";

import {
    assignDoctorDepartment,
    updateDoctorDepartment,
} from "../api/doctorDepartmentsApi";

function getErrorMessage(error) {
    const data = error?.response?.data;

    if (!data) {
        return "Something went wrong. Please try again.";
    }

    const apiError = data.error ?? data;

    if (typeof apiError === "string") {
        return apiError;
    }

    if (typeof apiError.message === "string") {
        const message = apiError.message;
        const details = apiError.details;

        if (details && typeof details === "object") {
            const detailMessages = Object.entries(details)
                .map(([field, messages]) => {
                    const text = Array.isArray(messages)
                        ? messages.join(", ")
                        : String(messages);

                    return `${field}: ${text}`;
                });

            return [message, ...detailMessages].join(" | ");
        }

        return message;
    }

    if (typeof data.message === "string") {
        return data.message;
    }

    return Object.entries(apiError)
        .map(([field, messages]) => {
            const text = Array.isArray(messages)
                ? messages.join(", ")
                : typeof messages === "object"
                    ? JSON.stringify(messages)
                    : String(messages);

            return `${field}: ${text}`;
        })
        .join(" | ");
}

export default function DoctorDepartmentDialog({
    open,
    doctorId,
    departments = [],
    assignment = null,
    hasPrimaryDepartment = false,
    onClose,
    onSuccess,
}) {
    const isEditing = Boolean(assignment);

    const [departmentId, setDepartmentId] = useState("");
    const [isPrimary, setIsPrimary] = useState(false);
    const [isActive, setIsActive] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open) return;

        setDepartmentId(assignment?.department ?? "");
        setIsPrimary(
            assignment
                ? Boolean(assignment.is_primary)
                : !hasPrimaryDepartment
        );
        setIsActive(
            assignment ? Boolean(assignment.is_active) : true
        );
        setError("");
    }, [open, assignment, hasPrimaryDepartment]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!isEditing && !departmentId) {
            setError("Please select a department.");
            return;
        }

        setSaving(true);
        setError("");

        try {
            if (isEditing) {
                await updateDoctorDepartment(assignment.id, {
                    is_primary: isPrimary,
                    is_active: isActive,
                });
            } else {
                const payload = {
                    doctor: Number(doctorId),
                    department: Number(departmentId),
                    is_primary: isPrimary,
                    is_active: isActive,
                };

                console.log("Doctor ID received:", doctorId);
                console.log("Assignment payload:", payload);

                await assignDoctorDepartment(payload);
            }

            await onSuccess?.();
            onClose?.();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={saving ? undefined : onClose}
            fullWidth
            maxWidth="sm"
        >
            <DialogTitle>
                {isEditing ? "Edit Department Assignment" : "Assign Department"}
            </DialogTitle>

            <form onSubmit={handleSubmit}>
                <DialogContent>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        {isEditing ? (
                            <TextField
                                label="Department"
                                value={
                                    assignment?.department_name ||
                                    assignment?.department_code ||
                                    ""
                                }
                                fullWidth
                                disabled
                            />
                        ) : (
                            <TextField
                                select
                                label="Department"
                                value={departmentId}
                                onChange={(event) =>
                                    setDepartmentId(event.target.value)
                                }
                                fullWidth
                                required
                            >
                                {departments.map((department) => (
                                    <MenuItem
                                        key={department.id}
                                        value={department.id}
                                    >
                                        {department.department_name}
                                        {" ("}
                                        {department.department_code}
                                        {")"}
                                    </MenuItem>
                                ))}
                            </TextField>
                        )}

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={isPrimary}
                                    onChange={(event) =>
                                        setIsPrimary(event.target.checked)
                                    }
                                />
                            }
                            label="Primary Department"
                        />

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={isActive}
                                    onChange={(event) =>
                                        setIsActive(event.target.checked)
                                    }
                                />
                            }
                            label="Active Assignment"
                        />

                        {isPrimary && hasPrimaryDepartment && !isEditing && (
                            <Alert severity="info">
                                Another primary department is already assigned.
                                The backend must handle the primary-department
                                rule when this assignment is saved.
                            </Alert>
                        )}
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={onClose}
                        color="inherit"
                        disabled={saving}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={saving || (!isEditing && departments.length === 0)}
                    >
                        {saving
                            ? "Saving..."
                            : isEditing
                                ? "Save Changes"
                                : "Assign Department"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}