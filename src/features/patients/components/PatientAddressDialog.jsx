
import { useEffect, useState } from "react";

import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
} from "@mui/material";

import {
    createPatientAddress,
    updatePatientAddress,
} from "../api/patientAddressesApi";

const initialForm = {
    address_type: "CURRENT",
    address_line1: "",
    address_line2: "",
    country: "",
    state: "",
    district: "",
    city: "",
    postal_code: "",
};

function getErrorMessage(error) {
    const data = error.response?.data;

    if (typeof data?.message === "string") return data.message;
    if (typeof data?.detail === "string") return data.detail;

    if (data && typeof data === "object") {
        return Object.entries(data)
            .map(([field, messages]) => {
                const message = Array.isArray(messages)
                    ? messages.join(", ")
                    : typeof messages === "string"
                        ? messages
                        : "";

                return message ? `${field}: ${message}` : "";
            })
            .filter(Boolean)
            .join(" | ");
    }

    return "Unable to save the address. Please check the details and try again.";
}

function PatientAddressDialog({
    open,
    patientId,
    address = null,
    onClose,
    onSuccess,
}) {
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isEdit = Boolean(address);

    useEffect(() => {
        if (!open) return;

        setForm(
            address
                ? {
                    address_type: address.address_type || "CURRENT",
                    address_line1: address.address_line1 || "",
                    address_line2: address.address_line2 || "",
                    country: address.country || "",
                    state: address.state || "",
                    district: address.district || "",
                    city: address.city || "",
                    postal_code: address.postal_code || "",
                }
                : { ...initialForm }
        );

        setError("");
    }, [open, address]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.address_line1.trim()) {
            setError("Please enter Address Line 1.");
            return;
        }

        if (!form.country.trim() || !form.state.trim()) {
            setError("Please enter the country and state.");
            return;
        }

        setLoading(true);
        setError("");

        const payload = {
            address_type: form.address_type,
            address_line1: form.address_line1.trim(),
            address_line2: form.address_line2.trim(),
            country: form.country.trim(),
            state: form.state.trim(),
            district: form.district.trim(),
            city: form.city.trim(),
            postal_code: form.postal_code.trim(),
        };

        try {
            if (isEdit) {
                await updatePatientAddress(
                    patientId,
                    address.id,
                    payload
                );
            } else {
                await createPatientAddress(patientId, payload);
            }

            onSuccess?.();
            onClose();
        } catch (err) {
            setError(getErrorMessage(err));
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
            <form onSubmit={handleSubmit}>
                <DialogTitle>
                    {isEdit ? "Edit Address" : "Add Address"}
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={2.5} sx={{ pt: 1 }}>
                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        <FormControl fullWidth required>
                            <InputLabel id="address-type-label">
                                Address Type
                            </InputLabel>

                            <Select
                                labelId="address-type-label"
                                name="address_type"
                                value={form.address_type}
                                label="Address Type"
                                onChange={handleChange}
                            >
                                <MenuItem value="CURRENT">
                                    Current
                                </MenuItem>
                                <MenuItem value="PERMANENT">
                                    Permanent
                                </MenuItem>
                                <MenuItem value="OTHER">
                                    Other
                                </MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            label="Address Line 1"
                            name="address_line1"
                            value={form.address_line1}
                            onChange={handleChange}
                            required
                            fullWidth
                        />

                        <TextField
                            label="Address Line 2"
                            name="address_line2"
                            value={form.address_line2}
                            onChange={handleChange}
                            fullWidth
                        />

                        <TextField
                            label="Country"
                            name="country"
                            value={form.country}
                            onChange={handleChange}
                            required
                            fullWidth
                        />

                        <TextField
                            label="State"
                            name="state"
                            value={form.state}
                            onChange={handleChange}
                            required
                            fullWidth
                        />

                        <TextField
                            label="District"
                            name="district"
                            value={form.district}
                            onChange={handleChange}
                            fullWidth
                        />

                        <TextField
                            label="City"
                            name="city"
                            value={form.city}
                            onChange={handleChange}
                            fullWidth
                        />

                        <TextField
                            label="Postal Code"
                            name="postal_code"
                            value={form.postal_code}
                            onChange={handleChange}
                            fullWidth
                        />
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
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
                    >
                        {loading
                            ? "Saving..."
                            : isEdit
                                ? "Save Changes"
                                : "Add Address"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

export default PatientAddressDialog;
