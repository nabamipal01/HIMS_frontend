import { useEffect, useState } from "react";
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Stack,
    TextField,
} from "@mui/material";

import {
    createPatientIdentifier,
    updatePatientIdentifier,
} from "../api/patientIdentifiersApi";

const IDENTIFIER_OPTIONS = [
    { value: "AADHAAR", label: "Aadhaar" },
    { value: "PAN", label: "PAN" },
    { value: "VOTER_ID", label: "Voter ID" },
    { value: "PASSPORT", label: "Passport" },
];

function getErrorMessage(error) {
    const data = error?.response?.data;

    if (!data) {
        return "Something went wrong. Please try again.";
    }

    if (typeof data.detail === "string") return data.detail;
    if (typeof data.message === "string") return data.message;

    if (typeof data === "object") {
        return Object.entries(data)
            .map(([field, messages]) => {
                const message = Array.isArray(messages)
                    ? messages.join(", ")
                    : String(messages);

                return `${field}: ${message}`;
            })
            .join(" | ");
    }

    return "Unable to save the identifier.";
}

export default function PatientIdentifierDialog({
    open,
    patientId,
    identifier = null,
    onClose,
    onSuccess,
}) {
    const isEditing = Boolean(identifier);

    const [identifierSubtype, setIdentifierSubtype] = useState("AADHAAR");
    const [identifierValue, setIdentifierValue] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;

        setIdentifierSubtype(identifier?.identifier_subtype || "AADHAAR");
        setIdentifierValue(identifier?.identifier_value || "");
        setError("");
    }, [open, identifier]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        const trimmedValue = identifierValue.trim();

        if (!trimmedValue) {
            setError("Please enter the identifier value.");
            return;
        }

        setSaving(true);
        setError("");

        try {
            if (isEditing) {
                // The supplied API example confirms updating identifier_value.
                await updatePatientIdentifier(
                    patientId,
                    identifier.id,
                    { identifier_value: trimmedValue }
                );
            } else {
                await createPatientIdentifier(patientId, {
                    identifier_type: "NATIONAL_ID",
                    identifier_subtype: identifierSubtype,
                    identifier_value: trimmedValue,
                });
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
                {isEditing ? "Edit Identifier" : "Add Patient Identifier"}
            </DialogTitle>

            <form onSubmit={handleSubmit}>
                <DialogContent>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        {error && <Alert severity="error">{error}</Alert>}

                        {isEditing ? (
                            <>
                                <TextField
                                    label="Identifier Type"
                                    value="National ID"
                                    fullWidth
                                    disabled
                                />

                                <TextField
                                    label="Identifier"
                                    value={
                                        IDENTIFIER_OPTIONS.find(
                                            (option) =>
                                                option.value ===
                                                identifierSubtype
                                        )?.label ||
                                        identifierSubtype ||
                                        "Not specified"
                                    }
                                    fullWidth
                                    disabled
                                    helperText="The identifier type cannot be changed here."
                                />
                            </>
                        ) : (
                            <>
                                <TextField
                                    select
                                    label="Identifier"
                                    value={identifierSubtype}
                                    onChange={(event) =>
                                        setIdentifierSubtype(event.target.value)
                                    }
                                    fullWidth
                                    required
                                >
                                    {IDENTIFIER_OPTIONS.map((option) => (
                                        <MenuItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>

                                <Alert severity="info">
                                    Aadhaar is confirmed by the API example.
                                    Please verify that PAN, VOTER_ID, and
                                    PASSPORT are accepted subtype values by
                                    your backend.
                                </Alert>
                            </>
                        )}

                        <TextField
                            label="Identifier Number"
                            value={identifierValue}
                            onChange={(event) =>
                                setIdentifierValue(event.target.value)
                            }
                            fullWidth
                            required
                            autoFocus
                            placeholder="Enter identifier number"
                        />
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
                        disabled={saving}
                    >
                        {saving
                            ? "Saving..."
                            : isEditing
                                ? "Save Changes"
                                : "Add Identifier"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}