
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
    Grid,
    IconButton,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";

import {
    createSupplier,
    getSupplierById,
    updateSupplier,
} from "../api/suppliersApi";

const initialForm = {
    supplier_code: "",
    supplier_name: "",
    contact_person: "",
    phone: "",
    email: "",
    address: "",
    gst_number: "",
    payment_terms: "",
};

function SupplierFormDialog({
    open,
    supplier = null,
    onClose,
    onSuccess,
}) {
    const isEdit = Boolean(supplier?.id);

    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});

    useEffect(() => {
        if (!open) return;

        let cancelled = false;

        const loadSupplier = async () => {
            setError("");
            setFieldErrors({});
            setForm(initialForm);

            if (!isEdit) return;

            try {
                setLoading(true);

                const response = await getSupplierById(supplier.id);
                const data = response?.data?.data;

                if (!data) {
                    throw new Error("Unable to load supplier details.");
                }

                if (!cancelled) {
                    setForm({
                        supplier_code: data.supplier_code || "",
                        supplier_name: data.supplier_name || "",
                        contact_person: data.contact_person || "",
                        phone: data.phone || "",
                        email: data.email || "",
                        address: data.address || "",
                        gst_number: data.gst_number || "",
                        payment_terms: data.payment_terms || "",
                    });
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        err.response?.data?.detail ||
                        err.message ||
                        "Unable to load supplier details."
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        loadSupplier();

        return () => {
            cancelled = true;
        };
    }, [open, supplier?.id, isEdit]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setFieldErrors((previous) => ({
            ...previous,
            [name]: "",
        }));
    };

    const validateForm = () => {
        const errors = {};

        if (!form.supplier_code.trim()) {
            errors.supplier_code = "Supplier code is required.";
        }

        if (!form.supplier_name.trim()) {
            errors.supplier_name = "Supplier name is required.";
        }

        if (!form.contact_person.trim()) {
            errors.contact_person = "Contact person is required.";
        }

        if (!form.phone.trim()) {
            errors.phone = "Phone is required.";
        }

        if (!form.email.trim()) {
            errors.email = "Email is required.";
        }

        if (!form.gst_number.trim()) {
            errors.gst_number = "GST number is required.";
        }

        if (!form.address.trim()) {
            errors.address = "Address is required.";
        }

        if (!form.payment_terms.trim()) {
            errors.payment_terms = "Payment terms is required.";
        }

        if (
            form.email.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
        ) {
            errors.email = "Enter a valid email address.";
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) return;

        setLoading(true);
        setError("");

        const payload = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [
                key,
                value.trim(),
            ])
        );

        try {
            if (isEdit) {
                await updateSupplier(supplier.id, payload);
            } else {
                await createSupplier(payload);
            }

            onSuccess?.();
        } catch (err) {
            const responseData = err.response?.data;

            setError(
                responseData?.message ||
                responseData?.detail ||
                "Unable to save supplier. Please try again."
            );

            if (responseData && typeof responseData === "object") {
                setFieldErrors((previous) => ({
                    ...previous,
                    ...Object.fromEntries(
                        Object.entries(responseData).filter(
                            ([key, value]) =>
                                key in initialForm && typeof value === "string"
                        )
                    ),
                }));
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (loading) return;

        setForm(initialForm);
        setError("");
        setFieldErrors({});
        onClose?.();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="md"
        >
            <Box component="form" onSubmit={handleSubmit}>
                <DialogTitle sx={{ pb: 2 }}>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                    >
                        <Box>
                            <Typography fontWeight={800} fontSize={19}>
                                {isEdit ? "Edit Supplier" : "Add New Supplier"}
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                                mt={0.5}
                            >
                                {isEdit
                                    ? "Update supplier information."
                                    : "Enter the supplier's business and contact information."}
                            </Typography>
                        </Box>

                        <IconButton
                            onClick={handleClose}
                            disabled={loading}
                            sx={{ ml: "auto" }}
                        >
                            <CloseRoundedIcon />
                        </IconButton>
                    </Stack>
                </DialogTitle>

                <Divider />

                <DialogContent sx={{ py: 3 }}>
                    <Stack spacing={2.5}>
                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        {isEdit && loading && !form.supplier_name ? (
                            <Typography color="text.secondary">
                                Loading supplier details...
                            </Typography>
                        ) : (
                            <>
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                    <BusinessRoundedIcon color="primary" />

                                    <Box>
                                        <Typography fontWeight={700} fontSize={14}>
                                            Supplier Information
                                        </Typography>

                                        <Typography variant="caption" color="text.secondary">
                                            Basic supplier details
                                        </Typography>
                                    </Box>
                                </Stack>

                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            fullWidth
                                            required
                                            label="Supplier Code"
                                            name="supplier_code"
                                            value={form.supplier_code}
                                            onChange={handleChange}
                                            error={Boolean(fieldErrors.supplier_code)}
                                            helperText={fieldErrors.supplier_code}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            fullWidth
                                            required
                                            label="Supplier Name"
                                            name="supplier_name"
                                            value={form.supplier_name}
                                            onChange={handleChange}
                                            error={Boolean(fieldErrors.supplier_name)}
                                            helperText={fieldErrors.supplier_name}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            fullWidth
                                            required
                                            label="Contact Person"
                                            name="contact_person"
                                            value={form.contact_person}
                                            onChange={handleChange}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            fullWidth
                                            required
                                            label="Phone"
                                            name="phone"
                                            value={form.phone}
                                            onChange={handleChange}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            fullWidth
                                            required
                                            label="Email"
                                            name="email"
                                            type="email"
                                            value={form.email}
                                            onChange={handleChange}
                                            error={Boolean(fieldErrors.email)}
                                            helperText={fieldErrors.email}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            fullWidth
                                            required
                                            label="GST Number"
                                            name="gst_number"
                                            value={form.gst_number}
                                            onChange={handleChange}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12 }}>
                                        <TextField
                                            fullWidth
                                            required
                                            label="Address"
                                            name="address"
                                            value={form.address}
                                            onChange={handleChange}
                                            multiline
                                            minRows={2}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12 }}>
                                        <TextField
                                            fullWidth
                                            required
                                            label="Payment Terms"
                                            name="payment_terms"
                                            value={form.payment_terms}
                                            onChange={handleChange}
                                            placeholder="e.g. 30 Days"
                                        />
                                    </Grid>
                                </Grid>
                            </>
                        )}
                    </Stack>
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
                        disabled={loading || (isEdit && !form.supplier_name)}
                        sx={{
                            minWidth: 140,
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 700,
                        }}
                    >
                        {loading
                            ? "Saving..."
                            : isEdit
                                ? "Save Changes"
                                : "Create"}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

export default SupplierFormDialog;
