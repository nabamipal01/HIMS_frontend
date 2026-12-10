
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
    createPatientContact,
    updatePatientContact,
} from "../api/patientContactsApi";

const initialForm = {
    contact_type: "PRIMARY_MOBILE",
    contact_name: "",
    relationship: "",
    contact_value: "",
};

function PatientContactDialog({
    open,
    patientId,
    contact = null,
    onClose,
    onSuccess,
}) {
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isEdit = Boolean(contact);

    useEffect(() => {
        if (open) {
            setForm(
                contact
                    ? {
                          contact_type: contact.contact_type || "PRIMARY_MOBILE",
                          contact_name: contact.contact_name || "",
                          relationship: contact.relationship || "",
                          contact_value: contact.contact_value || "",
                      }
                    : initialForm
            );
            setError("");
        }
    }, [open, contact]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.contact_value.trim()) {
            setError("Please enter a contact number or value.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const payload = {
                contact_type: form.contact_type,
                contact_name: form.contact_name.trim(),
                relationship: form.relationship.trim(),
                contact_value: form.contact_value.trim(),
            };

            if (isEdit) {
                await updatePatientContact(patientId, contact.id, payload);
            } else {
                await createPatientContact(patientId, payload);
            }

            onSuccess?.();
            onClose();
        } catch (err) {
            const responseData = err.response?.data;

            const message =
                responseData?.message ||
                responseData?.detail ||
                (typeof responseData === "string" ? responseData : "") ||
                "Unable to save the contact. Please check the details and try again.";

            setError(message);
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
                    {isEdit ? "Edit Contact" : "Add Contact"}
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={2.5} sx={{ pt: 1 }}>
                        {error && <Alert severity="error">{error}</Alert>}

                        <FormControl fullWidth required>
                            <InputLabel id="contact-type-label">
                                Contact Type
                            </InputLabel>

                            <Select
                                labelId="contact-type-label"
                                name="contact_type"
                                value={form.contact_type}
                                label="Contact Type"
                                onChange={handleChange}
                            >
                                <MenuItem value="PRIMARY_MOBILE">
                                    Primary Mobile
                                </MenuItem>
                                <MenuItem value="ALTERNATE_MOBILE">
                                    Alternate Mobile
                                </MenuItem>
                                <MenuItem value="GUARDIAN">
                                    Guardian
                                </MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            label="Contact Number / Value"
                            name="contact_value"
                            value={form.contact_value}
                            onChange={handleChange}
                            required
                            fullWidth
                        />

                        <TextField
                            label="Contact Person Name"
                            name="contact_name"
                            value={form.contact_name}
                            onChange={handleChange}
                            fullWidth
                        />

                        <TextField
                            label="Relationship"
                            name="relationship"
                            value={form.relationship}
                            onChange={handleChange}
                            fullWidth
                            placeholder="e.g. Father, Mother, Spouse"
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
                              : "Add Contact"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

export default PatientContactDialog;
