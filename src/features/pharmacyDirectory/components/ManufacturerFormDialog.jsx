import { useEffect, useState } from "react";

import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Grid,
    TextField,
} from "@mui/material";

import {
    createManufacturer,
    getManufacturerById,
    updateManufacturer,
} from "../api/manufacturersApi";

const initialForm = {
    manufacturer_code: "",
    manufacturer_name: "",
    contact_person: "",
    phone: "",
    email: "",
    address: "",
};

const ManufacturerFormDialog = ({
    open,
    onClose,
    onSuccess,
    manufacturer = null,
}) => {
    const isEditMode = Boolean(manufacturer?.id);

    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [loadingDetails, setLoadingDetails] = useState(false);
    const [apiError, setApiError] = useState("");

    useEffect(() => {
        if (!open) return;

        let isMounted = true;

        const initializeForm = async () => {
            setForm(initialForm);
            setErrors({});
            setApiError("");

            if (!manufacturer?.id) return;

            setLoadingDetails(true);

            try {
                const response = await getManufacturerById(
                    manufacturer.id
                );

                const details = response?.data?.data;

                if (!details) {
                    throw new Error(
                        "Manufacturer details could not be loaded."
                    );
                }

                if (isMounted) {
                    setForm({
                        manufacturer_code:
                            details.manufacturer_code ?? "",
                        manufacturer_name:
                            details.manufacturer_name ?? "",
                        contact_person:
                            details.contact_person ?? "",
                        phone: details.phone ?? "",
                        email: details.email ?? "",
                        address: details.address ?? "",
                    });
                }
            } catch (err) {
                if (isMounted) {
                    setApiError(
                        err.response?.data?.message ||
                        err.response?.data?.detail ||
                        err.message ||
                        "Failed to load manufacturer details."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoadingDetails(false);
                }
            }
        };

        initializeForm();

        return () => {
            isMounted = false;
        };
    }, [open, manufacturer?.id]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));
    };

    const validate = () => {
        const newErrors = {};

        if (!form.manufacturer_code.trim()) {
            newErrors.manufacturer_code =
                "Manufacturer code is required.";
        }

        if (!form.manufacturer_name.trim()) {
            newErrors.manufacturer_name =
                "Manufacturer name is required.";
        }

        if (
            form.email.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                form.email.trim()
            )
        ) {
            newErrors.email = "Enter a valid email address.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validate()) return;

        setLoading(true);
        setApiError("");

        const payload = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [
                key,
                value.trim(),
            ])
        );

        try {
            if (isEditMode) {
                await updateManufacturer(
                    manufacturer.id,
                    payload
                );
            } else {
                await createManufacturer(payload);
            }

            onSuccess?.();
        } catch (err) {
            const responseData = err.response?.data;

            setApiError(
                responseData?.message ||
                responseData?.detail ||
                `Failed to ${isEditMode ? "update" : "create"
                } manufacturer.`
            );

            if (responseData && typeof responseData === "object") {
                const fieldErrors = {};

                Object.keys(initialForm).forEach((field) => {
                    if (responseData[field]) {
                        fieldErrors[field] = Array.isArray(
                            responseData[field]
                        )
                            ? responseData[field][0]
                            : responseData[field];
                    }
                });

                setErrors(fieldErrors);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (loading || loadingDetails) return;

        setForm(initialForm);
        setErrors({});
        setApiError("");

        onClose?.();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="md"
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ fontWeight: 700 }}>
                    {isEditMode
                        ? "Edit Manufacturer"
                        : "Add Manufacturer"}
                </DialogTitle>

                <Divider />

                <DialogContent sx={{ py: 3 }}>
                    {apiError && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {apiError}
                        </Alert>
                    )}

                    {loadingDetails ? (
                        <Alert severity="info">
                            Loading manufacturer details...
                        </Alert>
                    ) : (
                        <Grid container spacing={2.5}>
                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    required
                                    label="Manufacturer Code"
                                    name="manufacturer_code"
                                    value={form.manufacturer_code}
                                    onChange={handleChange}
                                    error={Boolean(
                                        errors.manufacturer_code
                                    )}
                                    helperText={
                                        errors.manufacturer_code
                                    }
                                />
                            </Grid>

                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    required
                                    label="Manufacturer Name"
                                    name="manufacturer_name"
                                    value={form.manufacturer_name}
                                    onChange={handleChange}
                                    error={Boolean(
                                        errors.manufacturer_name
                                    )}
                                    helperText={
                                        errors.manufacturer_name
                                    }
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Contact Person"
                                    name="contact_person"
                                    value={form.contact_person}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Phone"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    type="email"
                                    label="Email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    error={Boolean(errors.email)}
                                    helperText={errors.email}
                                />
                            </Grid>

                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    multiline
                                    minRows={3}
                                    label="Address"
                                    name="address"
                                    value={form.address}
                                    onChange={handleChange}
                                />
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>

                <Divider />

                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button
                        onClick={handleClose}
                        color="inherit"
                        disabled={loading || loadingDetails}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading || loadingDetails}
                    >
                        {loading
                            ? "Saving..."
                            : isEditMode
                                ? "Save Changes"
                                : "Create"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default ManufacturerFormDialog;