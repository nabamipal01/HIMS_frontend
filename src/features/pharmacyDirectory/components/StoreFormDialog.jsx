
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
    createStore,
    updateStore,
} from "../api/storesApi";

const initialForm = {
    store_name: "",
    store_code: "",
    store_type: "",
    store_location: "",
};

const StoreFormDialog = ({
    open,
    store = null,
    onClose,
    onSuccess,
}) => {
    const isEdit = Boolean(store?.id);

    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState("");

    useEffect(() => {
        if (!open) return;

        setForm(
            store
                ? {
                    store_name: store.store_name || "",
                    store_code: store.store_code || "",
                    store_type: store.store_type || "",
                    store_location: store.store_location || "",
                }
                : initialForm
        );

        setErrors({});
        setApiError("");
    }, [open, store]);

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

        if (!form.store_name.trim()) {
            newErrors.store_name = "Store name is required.";
        }

        if (!form.store_code.trim()) {
            newErrors.store_code = "Store code is required.";
        }

        if (!form.store_type.trim()) {
            newErrors.store_type = "Store type is required.";
        }

        if (!form.store_location.trim()) {
            newErrors.store_location = "Store location is required.";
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
            if (isEdit) {
                await updateStore(store.id, payload);
            } else {
                await createStore(payload);
            }

            onSuccess?.();
        } catch (err) {
            const responseData = err.response?.data;

            setApiError(
                responseData?.message ||
                responseData?.detail ||
                `Failed to ${isEdit ? "update" : "create"} storage location.`
            );

            if (responseData && typeof responseData === "object") {
                const fieldErrors = {};

                Object.keys(initialForm).forEach((field) => {
                    if (responseData[field]) {
                        fieldErrors[field] = Array.isArray(responseData[field])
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
        if (loading) return;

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
                    {isEdit ? "Edit Storage Location" : "Add Storage Location"}
                </DialogTitle>

                <Divider />

                <DialogContent sx={{ py: 3 }}>
                    {apiError && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {apiError}
                        </Alert>
                    )}

                    <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                required
                                label="Store Name"
                                name="store_name"
                                value={form.store_name}
                                onChange={handleChange}
                                error={Boolean(errors.store_name)}
                                helperText={errors.store_name}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                required
                                label="Store Code"
                                name="store_code"
                                value={form.store_code}
                                onChange={handleChange}
                                error={Boolean(errors.store_code)}
                                helperText={errors.store_code}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                required
                                label="Store Type"
                                name="store_type"
                                value={form.store_type}
                                onChange={handleChange}
                                placeholder="e.g. pharmacy"
                                error={Boolean(errors.store_type)}
                                helperText={errors.store_type}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                required
                                label="Store Location"
                                name="store_location"
                                value={form.store_location}
                                onChange={handleChange}
                                placeholder="e.g. Ground Floor, Building A"
                                error={Boolean(errors.store_location)}
                                helperText={errors.store_location}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>

                <Divider />

                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button
                        onClick={handleClose}
                        color="inherit"
                        disabled={loading}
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
                                : "Create Storage Location"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default StoreFormDialog;
