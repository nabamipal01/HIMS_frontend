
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
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import ContactPhoneRoundedIcon from "@mui/icons-material/ContactPhoneRounded";
import AssignmentRoundedIcon from "@mui/icons-material/AssignmentRounded";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";

import {
    createSupplier,
    updateSupplier,
} from "../api/suppliersApi";

const initialForm = {
    supplier_code: "",
    supplier_name: "",
    vendor_type: "",
    contact_person: "",
    phone: "",
    email: "",
    address: "",
    gst_number: "",
    pan_number: "",
    registration_number: "",
    country: "",
    state: "",
    city: "",
    postal_code: "",
    payment_terms: "",
    bank_name: "",
    bank_account_number: "",
    ifsc_code: "",
};

const fieldGroups = [
    {
        title: "Basic Information",
        subtitle: "Basic supplier identification details",
        icon: BusinessRoundedIcon,
        fields: [
            {
                name: "supplier_code",
                label: "Supplier Code",
                createOnly: true,
            },
            {
                name: "supplier_name",
                label: "Supplier Name",
            },
        ],
    },
    {
        title: "Contact Information",
        subtitle: "Supplier contact and address details",
        icon: ContactPhoneRoundedIcon,
        fields: [
            { name: "contact_person", label: "Contact Person" },
            { name: "phone", label: "Phone" },
            { name: "email", label: "Email", type: "email" },
            {
                name: "address",
                label: "Address",
                multiline: true,
                fullWidth: true,
            },
            { name: "country", label: "Country" },
            { name: "state", label: "State" },
            { name: "city", label: "City" },
            { name: "postal_code", label: "Postal Code" },
        ],
    },
    {
        title: "Registration & Tax Information",
        subtitle: "Supplier registration and tax identification",
        icon: AssignmentRoundedIcon,
        fields: [
            { name: "gst_number", label: "GST Number" },
            { name: "pan_number", label: "PAN Number" },
            {
                name: "registration_number",
                label: "Registration Number",
            },
        ],
    },
    {
        title: "Banking & Payment Information",
        subtitle: "Supplier banking and payment details",
        icon: AccountBalanceRoundedIcon,
        fields: [
            { name: "payment_terms", label: "Payment Terms" },
            { name: "bank_name", label: "Bank Name" },
            {
                name: "bank_account_number",
                label: "Bank Account Number",
            },
            { name: "ifsc_code", label: "IFSC Code" },
        ],
    },
];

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

    // Populate form when opening or changing supplier
    useEffect(() => {
        if (!open) return;

        setError("");
        setFieldErrors({});

        if (isEdit && supplier) {
            setForm({
                ...initialForm,
                ...Object.fromEntries(
                    Object.keys(initialForm).map((key) => [
                        key,
                        supplier[key] ?? "",
                    ])
                ),
            });
        } else {
            setForm(initialForm);
        }
    }, [open, supplier, isEdit]);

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

    // Validate form
    const validateForm = () => {
        const errors = {};

        Object.entries(form).forEach(([name, value]) => {
            // Supplier code is required only during creation.
            if (isEdit && name === "supplier_code") return;

            if (!String(value).trim()) {
                const field = [
                    ...fieldGroups.flatMap((group) => group.fields),
                    { name: "vendor_type", label: "Vendor Type" },
                ].find((item) => item.name === name);

                errors[name] = `${field?.label || name} is required.`;
            }
        });

        if (
            form.email.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
        ) {
            errors.email = "Enter a valid email address.";
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    // Submit form
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) return;

        setLoading(true);
        setError("");

        const payload = Object.fromEntries(
            Object.entries(form)
                .filter(([key]) => !(isEdit && key === "supplier_code"))
                .map(([key, value]) => [
                    key,
                    String(value).trim(),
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

            // Handle field-level validation errors from API
            if (responseData && typeof responseData === "object") {
                const apiErrors = {};

                Object.entries(responseData).forEach(([key, value]) => {
                    if (key in initialForm) {
                        apiErrors[key] = Array.isArray(value)
                            ? value.join(" ")
                            : typeof value === "string"
                                ? value
                                : "";
                    }
                });

                setFieldErrors((previous) => ({
                    ...previous,
                    ...apiErrors,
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

    // Reusable text field
    const renderField = (field) => (
        <Grid
            key={field.name}
            size={{
                xs: 12,
                sm: field.fullWidth ? 12 : 6,
            }}
        >
            <TextField
                fullWidth
                required
                size="small"
                label={field.label}
                name={field.name}
                type={field.type || "text"}
                value={form[field.name]}
                onChange={handleChange}
                error={Boolean(fieldErrors[field.name])}
                helperText={fieldErrors[field.name] || " "}
                multiline={Boolean(field.multiline)}
                minRows={field.multiline ? 2 : undefined}
                disabled={loading}
                slotProps={{
                    input: {
                        readOnly: field.createOnly && isEdit,
                    },
                }}
            />
        </Grid>
    );

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="md"
            scroll="paper"
        >
            <Box component="form" onSubmit={handleSubmit}>
                {/* Dialog Header */}
                <DialogTitle sx={{ pb: 2 }}>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                    >
                        <Box>
                            <Typography fontWeight={800} fontSize={18}>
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

                {/* Dialog Content */}
                <DialogContent sx={{ py: 3 }}>
                    <Stack spacing={3}>
                        {error && (
                            <Alert
                                severity="error"
                                onClose={() => setError("")}
                            >
                                {error}
                            </Alert>
                        )}

                        {/* Basic Information */}
                        <Box>
                            <Stack
                                direction="row"
                                spacing={1.25}
                                alignItems="center"
                                mb={2}
                            >
                                <BusinessRoundedIcon
                                    color="primary"
                                    fontSize="small"
                                />

                                <Box>
                                    <Typography fontWeight={700} fontSize={14}>
                                        Basic Information
                                    </Typography>

                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                    >
                                        Basic supplier identification details
                                    </Typography>
                                </Box>
                            </Stack>

                            <Grid container spacing={2} sx={{ mt: "10px" }}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        fullWidth
                                        required
                                        size="small"
                                        label="Supplier Code"
                                        name="supplier_code"
                                        value={form.supplier_code}
                                        onChange={handleChange}
                                        error={Boolean(fieldErrors.supplier_code)}
                                        helperText={
                                            fieldErrors.supplier_code ||
                                            (isEdit
                                                ? "Supplier code cannot be changed."
                                                : " ")
                                        }
                                        disabled={loading}
                                        slotProps={{
                                            input: {
                                                readOnly: isEdit,
                                            },
                                        }}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        fullWidth
                                        required
                                        size="small"
                                        label="Supplier Name"
                                        name="supplier_name"
                                        value={form.supplier_name}
                                        onChange={handleChange}
                                        error={Boolean(fieldErrors.supplier_name)}
                                        helperText={fieldErrors.supplier_name || " "}
                                        disabled={loading}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        select
                                        fullWidth
                                        required
                                        size="small"
                                        label="Vendor Type"
                                        name="vendor_type"
                                        value={form.vendor_type}
                                        onChange={handleChange}
                                        error={Boolean(fieldErrors.vendor_type)}
                                        helperText={fieldErrors.vendor_type || " "}
                                        disabled={loading}
                                    >
                                        <MenuItem value="LISTED">
                                            Listed
                                        </MenuItem>

                                        <MenuItem value="UNLISTED">
                                            Unlisted
                                        </MenuItem>
                                    </TextField>
                                </Grid>
                            </Grid>
                        </Box>

                        <Divider />

                        {/* Contact Information */}
                        {fieldGroups.slice(1).map((group) => {
                            const SectionIcon = group.icon;

                            return (
                                <Box key={group.title}>
                                    <Stack
                                        direction="row"
                                        spacing={1.25}
                                        alignItems="center"
                                        mb={2}
                                    >
                                        <SectionIcon
                                            color="primary"
                                            fontSize="small"
                                        />

                                        <Box>
                                            <Typography
                                                fontWeight={700}
                                                fontSize={14}
                                            >
                                                {group.title}
                                            </Typography>

                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                {group.subtitle}
                                            </Typography>
                                        </Box>
                                    </Stack>

                                    <Grid container spacing={2}>
                                        {group.fields.map(renderField)}
                                    </Grid>
                                </Box>
                            );
                        })}
                    </Stack>
                </DialogContent>

                <Divider />

                {/* Dialog Actions */}
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button
                        onClick={handleClose}
                        color="inherit"
                        disabled={loading}
                        sx={{
                            textTransform: "none",
                            fontWeight: 600,
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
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
                                : "Create Supplier"}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

export default SupplierFormDialog;
