
import { useState } from "react";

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
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import ContactPhoneRoundedIcon from "@mui/icons-material/ContactPhoneRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";

import {
    createPatient,
    createEmergencyPatient,
} from "../api/patientsApi";


const initialForm = {
    first_name: "",
    middle_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "UNKNOWN",
    blood_group: "",
    marital_status: "",

    contact_type: "PRIMARY_MOBILE",
    contact_name: "",
    relationship: "",
    contact_value: "",

    address_type: "CURRENT",
    address_line1: "",
    address_line2: "",
    country: "India",
    state: "West Bengal",
    district: "",
    city: "",
    postal_code: "",
};


const genderOptions = [
    { label: "Male", value: "MALE" },
    { label: "Female", value: "FEMALE" },
    { label: "Unknown", value: "UNKNOWN" },
];

const bloodGroupOptions = [
    "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

const maritalStatusOptions = [
    { label: "Single", value: "SINGLE" },
    { label: "Married", value: "MARRIED" },
];

const contactTypeOptions = [
    { label: "Primary Mobile", value: "PRIMARY_MOBILE" },
    { label: "Alternate Mobile", value: "ALTERNATE_MOBILE" },
    { label: "Guardian", value: "GUARDIAN" },
];

const addressTypeOptions = [
    { label: "Current", value: "CURRENT" },
    { label: "Permanent", value: "PERMANENT" },
    { label: "Other", value: "OTHER" },
];


function SectionHeading({ icon: Icon, title, description }) {
    return (
        <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
                sx={{
                    width: 38,
                    height: 38,
                    borderRadius: 2,
                    bgcolor: "primary.50",
                    color: "primary.main",
                    display: "grid",
                    placeItems: "center",
                }}
            >
                <Icon fontSize="small" />
            </Box>

            <Box>
                <Typography fontWeight={750} fontSize={14}>
                    {title}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                    {description}
                </Typography>
            </Box>
        </Stack>
    );
}


function PatientForm({ open, registrationType, onClose, onSuccess }) {
    const isEmergency = registrationType === "EMERGENCY";

    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});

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

        if (!form.first_name.trim()) {
            errors.first_name = "First name is required.";
        }

        if (!form.last_name.trim()) {
            errors.last_name = "Last name is required.";
        }

        if (!isEmergency && !form.date_of_birth) {
            errors.date_of_birth = "Date of birth is required.";
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) return;

        setLoading(true);
        setError("");

        const contactProvided = Boolean(form.contact_value.trim());
        const addressProvided = Boolean(form.address_line1.trim());

        const payload = {
            first_name: form.first_name.trim(),
            middle_name: form.middle_name.trim(),
            last_name: form.last_name.trim(),
            date_of_birth: form.date_of_birth || null,
            gender: form.gender,
            blood_group: form.blood_group || null,
            marital_status: form.marital_status || null,

            contacts: contactProvided
                ? [
                    {
                        contact_type: form.contact_type,
                        contact_name: form.contact_name.trim(),
                        relationship: form.relationship.trim(),
                        contact_value: form.contact_value.trim(),
                    },
                ]
                : [],

            addresses: addressProvided
                ? [
                    {
                        address_type: form.address_type,
                        address_line1: form.address_line1.trim(),
                        address_line2: form.address_line2.trim(),
                        country: form.country.trim(),
                        state: form.state.trim(),
                        district: form.district.trim(),
                        city: form.city.trim(),
                        postal_code: form.postal_code.trim(),
                    },
                ]
                : [],
        };

        try {
            const response = isEmergency
                ? await createEmergencyPatient(payload)
                : await createPatient(payload);

            onSuccess?.(response.data);
            handleClose();
        } catch (err) {
            const responseData = err.response?.data;

            setError(
                responseData?.message ||
                responseData?.detail ||
                "Unable to register patient. Please check the information and try again."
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
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="md"
            scroll="paper"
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
                                {isEmergency
                                    ? "Emergency Patient Registration"
                                    : "New Patient Registration"}
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                                mt={0.5}
                            >
                                {isEmergency
                                    ? "Register a patient with the information currently available."
                                    : "Enter the patient's personal and contact information."}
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
                    <Stack spacing={3}>
                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        {/* Personal information */}
                        <SectionHeading
                            icon={PersonOutlineRoundedIcon}
                            title="Personal Information"
                            description="Basic details of the patient"
                        />

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    required
                                    label="First Name"
                                    name="first_name"
                                    value={form.first_name}
                                    onChange={handleChange}
                                    error={Boolean(fieldErrors.first_name)}
                                    helperText={fieldErrors.first_name}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    label="Middle Name"
                                    name="middle_name"
                                    value={form.middle_name}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    required
                                    label="Last Name"
                                    name="last_name"
                                    value={form.last_name}
                                    onChange={handleChange}
                                    error={Boolean(fieldErrors.last_name)}
                                    helperText={fieldErrors.last_name}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    type="date"
                                    label="Date of Birth"
                                    name="date_of_birth"
                                    value={form.date_of_birth}
                                    onChange={handleChange}
                                    required={!isEmergency}
                                    error={Boolean(fieldErrors.date_of_birth)}
                                    helperText={
                                        fieldErrors.date_of_birth ||
                                        (isEmergency
                                            ? "Optional for emergency registration"
                                            : "")
                                    }
                                    slotProps={{
                                        inputLabel: { shrink: true },
                                    }}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Gender"
                                    name="gender"
                                    value={form.gender}
                                    onChange={handleChange}
                                >
                                    {genderOptions.map((option) => (
                                        <MenuItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Blood Group"
                                    name="blood_group"
                                    value={form.blood_group}
                                    onChange={handleChange}
                                >
                                    <MenuItem value="">
                                        Not specified
                                    </MenuItem>

                                    {bloodGroupOptions.map((group) => (
                                        <MenuItem key={group} value={group}>
                                            {group}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Marital Status"
                                    name="marital_status"
                                    value={form.marital_status}
                                    onChange={handleChange}
                                >
                                    <MenuItem value="">
                                        Not specified
                                    </MenuItem>

                                    {maritalStatusOptions.map((option) => (
                                        <MenuItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                        </Grid>

                        <Divider />

                        {/* Contact information */}
                        <SectionHeading
                            icon={ContactPhoneRoundedIcon}
                            title="Contact Information"
                            description="Primary contact details (optional)"
                        />

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Contact Type"
                                    name="contact_type"
                                    value={form.contact_type}
                                    onChange={handleChange}
                                >
                                    {contactTypeOptions.map((option) => (
                                        <MenuItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    label="Contact Name"
                                    name="contact_name"
                                    value={form.contact_name}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    label="Relationship"
                                    name="relationship"
                                    value={form.relationship}
                                    onChange={handleChange}
                                    placeholder="e.g. Father"
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Mobile / Contact Number"
                                    name="contact_value"
                                    value={form.contact_value}
                                    onChange={handleChange}
                                    placeholder="Enter contact number"
                                />
                            </Grid>
                        </Grid>

                        <Divider />

                        {/* Address information */}
                        <SectionHeading
                            icon={HomeRoundedIcon}
                            title="Address Information"
                            description="Patient's address details (optional)"
                        />

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Address Type"
                                    name="address_type"
                                    value={form.address_type}
                                    onChange={handleChange}
                                >
                                    {addressTypeOptions.map((option) => (
                                        <MenuItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    label="Address Line 1"
                                    name="address_line1"
                                    value={form.address_line1}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    label="Address Line 2"
                                    name="address_line2"
                                    value={form.address_line2}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    label="Country"
                                    name="country"
                                    value={form.country}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    label="State"
                                    name="state"
                                    value={form.state}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    label="District"
                                    name="district"
                                    value={form.district}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="City"
                                    name="city"
                                    value={form.city}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Postal Code"
                                    name="postal_code"
                                    value={form.postal_code}
                                    onChange={handleChange}
                                />
                            </Grid>
                        </Grid>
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
                        disabled={loading}
                        sx={{
                            minWidth: 150,
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 700,
                        }}
                    >
                        {loading
                            ? "Registering..."
                            : "Register Patient"}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

export default PatientForm;
