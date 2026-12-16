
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

import { createMedicineCategory } from "../api/medicineCategoriesApi";

const initialForm = {
    category_code: "",
    category_name: "",
};

const MedicineCategoryFormDialog = ({
    open,
    onClose,
    onSuccess,
}) => {
    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState("");

    useEffect(() => {
        if (open) {
            setForm(initialForm);
            setErrors({});
            setApiError("");
        }
    }, [open]);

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

        if (!form.category_code.trim()) {
            newErrors.category_code = "Category code is required.";
        }

        if (!form.category_name.trim()) {
            newErrors.category_name = "Category name is required.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validate()) return;

        setLoading(true);
        setApiError("");

        const payload = {
            category_code: form.category_code.trim(),
            category_name: form.category_name.trim(),
        };

        try {
            await createMedicineCategory(payload);
            onSuccess?.();
        } catch (err) {
            const responseData = err.response?.data;

            setApiError(
                responseData?.message ||
                responseData?.detail ||
                "Failed to create medicine category."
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
            maxWidth="sm"
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ fontWeight: 700 }}>
                    Add Medicine Category
                </DialogTitle>

                <Divider />

                <DialogContent sx={{ py: 3 }}>
                    {apiError && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {apiError}
                        </Alert>
                    )}

                    <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12 }}>
                            <TextField
                                fullWidth
                                required
                                label="Category Code"
                                name="category_code"
                                value={form.category_code}
                                onChange={handleChange}
                                error={Boolean(errors.category_code)}
                                helperText={errors.category_code}
                            />
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            <TextField
                                fullWidth
                                required
                                label="Category Name"
                                name="category_name"
                                value={form.category_name}
                                onChange={handleChange}
                                error={Boolean(errors.category_name)}
                                helperText={errors.category_name}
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
                        {loading ? "Saving..." : "Create Category"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default MedicineCategoryFormDialog;
