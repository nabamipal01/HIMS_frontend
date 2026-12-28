
import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Stack,
    TextField,
    Typography,
    InputAdornment,
} from "@mui/material";

import {
    CalendarClock,
    Clock3,
    FileText,
    Tag,
} from "lucide-react";

const initialFormData = {
    type_code: "",
    type_name: "",
    description: "",
    default_duration_minutes: 15,
};

const AppointmentTypeFormDialog = ({
    open,
    onClose,
    appointmentType = null,
    onSubmit,
    loading = false,
}) => {
    const isEdit = Boolean(appointmentType);

    const [formData, setFormData] = useState(initialFormData);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");

    useEffect(() => {
        if (open) {
            setFormData({
                type_code: appointmentType?.type_code ?? "",
                type_name: appointmentType?.type_name ?? "",
                description: appointmentType?.description ?? "",
                default_duration_minutes:
                    appointmentType?.default_duration_minutes ?? 15,
            });

            setErrors({});
            setFormError("");
        }
    }, [open, appointmentType]);

    const handleChange = (field) => (event) => {
        const value = event.target.value;

        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [field]: "",
        }));

        setFormError("");
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.type_code.trim()) {
            newErrors.type_code = "Type code is required.";
        }

        if (!formData.type_name.trim()) {
            newErrors.type_name = "Type name is required.";
        }

        if (!formData.description.trim()) {
            newErrors.description = "Description is required.";
        }

        const duration = Number(formData.default_duration_minutes);

        if (
            formData.default_duration_minutes === "" ||
            !Number.isInteger(duration) ||
            duration < 5 ||
            duration > 240 ||
            duration % 5 !== 0
        ) {
            newErrors.default_duration_minutes =
                "Enter a whole number from 5 to 240 in increments of 5.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setFormError("");

        if (!validateForm()) {
            return;
        }

        const payload = {
            type_name: formData.type_name.trim(),
            description: formData.description.trim(),
            default_duration_minutes: Number(
                formData.default_duration_minutes
            ),
        };

        if (!isEdit) {
            payload.type_code = formData.type_code.trim().toUpperCase();
        }

        try {
            await onSubmit(payload);
        } catch {
            setFormError(
                "Unable to save appointment type. Please try again."
            );
        }
    };

    const fieldSx = {
        "& .MuiInputBase-root": {
            borderRadius: 2,
            fontSize: 13,
            bgcolor: "#ffffff",
        },
        "& .MuiInputLabel-root": {
            fontSize: 13,
        },
        "& .MuiFormHelperText-root": {
            fontSize: 11,
            mx: 0,
        },
    };

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="sm"
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: "hidden",
                },
            }}
        >
            {/* Header */}
            <DialogTitle
                sx={{
                    px: 3,
                    py: 2.25,
                    bgcolor: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                }}
            >
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 2,
                            bgcolor: "#e0e7ff",
                            color: "#4338ca",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <CalendarClock size={21} />
                    </Box>

                    <Box>
                        <Typography
                            sx={{
                                fontSize: "18px",
                                fontWeight: 700,
                                color: "#0f172a"
                            }}
                        >
                            {isEdit
                                ? "Edit Appointment Type"
                                : "Add Appointment Type"}
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: "13px",
                                color: "#64748b"
                            }}
                        >
                            {isEdit
                                ? "Update appointment type information."
                                : "Create a new appointment category."}
                        </Typography>
                    </Box>
                </Stack>
            </DialogTitle>

            {/* Form */}
            <Box component="form" onSubmit={handleSubmit}>
                <DialogContent sx={{ px: 3, py: 2.5 }}>
                    <Stack spacing={2.25}>
                        <Alert
                            severity="info"
                            icon={false}
                            sx={{
                                borderRadius: 2,
                                py: 0.5,
                                "& .MuiAlert-message": {
                                    fontSize: 12,
                                },
                            }}
                        >
                            All fields are required. Default duration must be
                            between 5 and 240 minutes, in multiples of 5.
                        </Alert>

                        {formError && (
                            <Alert
                                severity="error"
                                sx={{
                                    borderRadius: 2,
                                    fontSize: 12,
                                }}
                            >
                                {formError}
                            </Alert>
                        )}

                        {/* Type Code */}
                        <TextField
                            label="Type Code"
                            value={formData.type_code}
                            onChange={handleChange("type_code")}
                            fullWidth
                            size="small"
                            required
                            disabled={isEdit || loading}
                            error={Boolean(errors.type_code)}
                            helperText={
                                errors.type_code ||
                                (isEdit
                                    ? "Type code cannot be changed."
                                    : "A unique code for this appointment type.")
                            }
                            placeholder="e.g. OPD, FOLLOWUP"
                            sx={fieldSx}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Tag size={16} color="#64748b" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        {/* Type Name */}
                        <TextField
                            label="Type Name"
                            value={formData.type_name}
                            onChange={handleChange("type_name")}
                            fullWidth
                            size="small"
                            required
                            disabled={loading}
                            error={Boolean(errors.type_name)}
                            helperText={errors.type_name}
                            placeholder="Enter appointment type name"
                            sx={fieldSx}
                        />

                        {/* Description */}
                        <TextField
                            label="Description"
                            value={formData.description}
                            onChange={handleChange("description")}
                            fullWidth
                            size="small"
                            required
                            disabled={loading}
                            multiline
                            minRows={3}
                            maxRows={5}
                            error={Boolean(errors.description)}
                            helperText={errors.description}
                            placeholder="Describe the appointment type"
                            sx={fieldSx}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment
                                            position="start"
                                            sx={{ alignSelf: "flex-start", mt: 1.5 }}
                                        >
                                            <FileText
                                                size={16}
                                                color="#64748b"
                                            />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        {/* Default Duration */}
                        <TextField
                            label="Default Duration"
                            value={formData.default_duration_minutes}
                            onChange={handleChange(
                                "default_duration_minutes"
                            )}
                            fullWidth
                            size="small"
                            required
                            disabled={loading}
                            type="number"
                            error={Boolean(errors.default_duration_minutes)}
                            helperText={
                                errors.default_duration_minutes ||
                                "Allowed: 5–240 minutes, in increments of 5."
                            }
                            sx={fieldSx}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Clock3
                                                size={16}
                                                color="#64748b"
                                            />
                                        </InputAdornment>
                                    ),
                                    inputProps: {
                                        min: 5,
                                        max: 240,
                                        step: 5,
                                    },
                                },
                            }}
                        />
                    </Stack>
                </DialogContent>

                <Divider />

                {/* Actions */}
                <DialogActions
                    sx={{
                        px: 3,
                        py: 2,
                        bgcolor: "#f8fafc",
                        gap: 1,
                    }}
                >
                    <Button
                        onClick={onClose}
                        disabled={loading}
                        variant="outlined"
                        sx={{
                            textTransform: "none",
                            fontSize: 13,
                            fontWeight: 600,
                            borderRadius: 2,
                            px: 2.5,
                            color: "#475569",
                            borderColor: "#cbd5e1",
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        sx={{
                            textTransform: "none",
                            fontSize: 13,
                            fontWeight: 600,
                            borderRadius: 2,
                            px: 2.5,
                            boxShadow: "none",
                        }}
                    >
                        {loading
                            ? "Saving..."
                            : isEdit
                                ? "Update Appointment Type"
                                : "Create Appointment Type"}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
};

export default AppointmentTypeFormDialog;
