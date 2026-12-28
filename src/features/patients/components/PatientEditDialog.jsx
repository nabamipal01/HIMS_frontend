
import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Stack,
    TextField,
} from "@mui/material";

import { patchPatient } from "../api/patientsApi";

const initialForm = {
    first_name: "",
    middle_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "UNKNOWN",
    blood_group: "",
    marital_status: "",
};

function PatientEditDialog({ open, patient, onClose, onSuccess }) {
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isEmergency = patient?.registration_type === "EMERGENCY";

    useEffect(() => {
        if (!open || !patient) return;

        setForm({
            first_name: patient.first_name || "",
            middle_name: patient.middle_name || "",
            last_name: patient.last_name || "",
            date_of_birth: patient.date_of_birth
                ? patient.date_of_birth.slice(0, 10)
                : "",
            gender: patient.gender || "UNKNOWN",
            blood_group: patient.blood_group || "",
            marital_status: patient.marital_status || "",
        });

        setError("");
    }, [open, patient]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!form.first_name.trim() || !form.last_name.trim()) {
            setError("First name and last name are required.");
            return;
        }

        if (!isEmergency && !form.date_of_birth) {
            setError("Date of birth is required for standard patients.");
            return;
        }

        try {
            setLoading(true);

            const payload = {
                first_name: form.first_name.trim(),
                middle_name: form.middle_name.trim(),
                last_name: form.last_name.trim(),
                date_of_birth: form.date_of_birth || null,
                gender: form.gender,
                blood_group: form.blood_group || null,
                marital_status: form.marital_status.trim() || null,
            };

            await patchPatient(patient.id, payload);

            await onSuccess?.();
            onClose();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update patient details. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="sm"
        >
            <Box component="form" onSubmit={handleSubmit}>
                <DialogTitle>
                    Edit Patient Details
                </DialogTitle>

                <DialogContent dividers>
                    <Stack spacing={2.5} sx={{ pt: 1 }}>
                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        <Alert severity="info">
                            Registration Type:{" "}
                            <strong>
                                {isEmergency ? "Emergency" : "Standard"}
                            </strong>
                            {" "}— registration type cannot be changed.
                        </Alert>

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField
                                fullWidth
                                required
                                label="First Name"
                                name="first_name"
                                value={form.first_name}
                                onChange={handleChange}
                            />

                            <TextField
                                fullWidth
                                label="Middle Name"
                                name="middle_name"
                                value={form.middle_name}
                                onChange={handleChange}
                            />
                        </Stack>

                        <TextField
                            fullWidth
                            required
                            label="Last Name"
                            name="last_name"
                            value={form.last_name}
                            onChange={handleChange}
                        />

                        <TextField
                            fullWidth
                            type="date"
                            label="Date of Birth"
                            name="date_of_birth"
                            value={form.date_of_birth}
                            onChange={handleChange}
                            required={!isEmergency}
                            InputLabelProps={{ shrink: true }}
                            helperText={
                                isEmergency
                                    ? "Optional for emergency patients."
                                    : "Required for standard patients."
                            }
                            slotProps={{
                                inputLabel: { shrink: true },
                            }}
                        />

                        <TextField
                            fullWidth
                            select
                            label="Gender"
                            name="gender"
                            value={form.gender}
                            onChange={handleChange}
                        >
                            <MenuItem value="UNKNOWN">Unknown</MenuItem>
                            <MenuItem value="MALE">Male</MenuItem>
                            <MenuItem value="FEMALE">Female</MenuItem>
                            <MenuItem value="OTHER">Other</MenuItem>
                        </TextField>

                        <TextField
                            fullWidth
                            label="Blood Group"
                            name="blood_group"
                            value={form.blood_group}
                            onChange={handleChange}
                            placeholder="e.g. B+"
                        />

                        <TextField
                            fullWidth
                            label="Marital Status"
                            name="marital_status"
                            value={form.marital_status}
                            onChange={handleChange}
                            placeholder="Enter marital status"
                        />
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button
                        onClick={onClose}
                        disabled={loading}
                        color="inherit"
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        startIcon={
                            loading ? (
                                <CircularProgress size={16} color="inherit" />
                            ) : null
                        }
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

export default PatientEditDialog;
