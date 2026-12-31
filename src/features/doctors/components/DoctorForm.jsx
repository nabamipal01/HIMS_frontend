
import { useEffect, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import MedicalServicesRoundedIcon from "@mui/icons-material/MedicalServicesRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import CloudUploadRoundedIcon from "@mui/icons-material/CloudUploadRounded";

import { FormDialog } from "../../../components/common";

const emptyForm = {
    user_id: "",
    full_name: "",
    gender: "",
    date_of_birth: "",
    mobile_number: "",
    profile_photo: null,
    address: "",
    registration_number: "",
    registration_date: "",
    registration_expiry: "",
    registration_council: "",
    qualification: "",
    specialization: "",
    experience_years: "",
    designation: "",
};

// Only these fields can be edited through this form.
const editableFields = [
    "full_name",
    "gender",
    "date_of_birth",
    "mobile_number",
    "address",
    "registration_number",
    "registration_date",
    "registration_expiry",
    "registration_council",
    "qualification",
    "specialization",
    "experience_years",
    "designation",
];

function FormField({ children }) {
    return (
        <Box sx={{ minWidth: 0 }}>
            {children}
        </Box>
    );
}

const gridSx = {
    display: "grid",
    gridTemplateColumns: {
        xs: "1fr",
        sm: "repeat(2, minmax(0, 1fr))",
    },
    gap: 2,
};

export default function DoctorForm({
    mode = "create",
    doctor = null,
    users = [],
    selectedUser = null,
    onSubmit,
    onCancel,
    submitting = false,
}) {
    const [formData, setFormData] = useState(emptyForm);
    const [photoPreview, setPhotoPreview] = useState("");
    const [formError, setFormError] = useState("");

    // Initialize form fields.
    useEffect(() => {
        setFormError("");

        if (mode === "edit" && doctor) {
            const initialData = { ...emptyForm };

            editableFields.forEach((field) => {
                initialData[field] = doctor[field] ?? "";
            });

            initialData.profile_photo = null;

            setFormData(initialData);
            setPhotoPreview(doctor.profile_photo || "");

            return;
        }

        setFormData({
            ...emptyForm,
            user_id: selectedUser?.id ?? "",
            full_name: selectedUser?.full_name ?? "",
            mobile_number: selectedUser?.mobile_number ?? "",
        });

        setPhotoPreview("");
    }, [mode, doctor, selectedUser]);

    // Release temporary image URLs.
    useEffect(() => {
        return () => {
            if (photoPreview.startsWith("blob:")) {
                URL.revokeObjectURL(photoPreview);
            }
        };
    }, [photoPreview]);

    // Handle normal field changes.
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle doctor user selection.
    const handleUserChange = (event) => {
        const selectedId = event.target.value;

        const user = users.find(
            (item) => String(item.id) === String(selectedId)
        );

        setFormData((prev) => ({
            ...prev,
            user_id: selectedId,
            full_name: user?.full_name || "",
            mobile_number: user?.mobile_number || "",
        }));
    };

    // Handle profile photo selection.
    const handlePhotoChange = (event) => {
        const file = event.target.files?.[0] || null;

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setFormError("Please select a valid image file.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setFormError("Profile photo must not exceed 5 MB.");
            event.target.value = "";
            return;
        }

        setFormError("");

        setFormData((prev) => ({
            ...prev,
            profile_photo: file,
        }));

        setPhotoPreview(URL.createObjectURL(file));
    };

    // Validate and submit form.
    const handleSubmit = (event) => {
        event.preventDefault();
        setFormError("");

        if (mode === "create" && !formData.user_id) {
            setFormError("Please select a doctor user.");
            return;
        }

        const requiredFields = [
            "full_name",
            "gender",
            "mobile_number",
            "registration_number",
            "registration_date",
            "registration_council",
            "qualification",
            "specialization",
            "designation",
        ];

        const missingField = requiredFields.find(
            (field) => !String(formData[field] ?? "").trim()
        );

        if (missingField) {
            setFormError("Please fill in all required fields.");
            return;
        }

        if (
            formData.experience_years !== "" &&
            (
                !Number.isInteger(Number(formData.experience_years)) ||
                Number(formData.experience_years) < 0
            )
        ) {
            setFormError(
                "Experience must be a valid non-negative whole number."
            );
            return;
        }

        // Build a clean payload.
        const payload = {};

        editableFields.forEach((field) => {
            const value = formData[field];

            if (field === "experience_years" && value === "") {
                return;
            }

            payload[field] =
                field === "experience_years"
                    ? Number(value)
                    : value;
        });

        // User association is required only during creation.
        if (mode === "create") {
            payload.user_id = formData.user_id;
        }

        // Include only a newly selected file.
        if (formData.profile_photo instanceof File) {
            payload.profile_photo = formData.profile_photo;
        }

        onSubmit(payload);
    };

    return (
        <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ width: "100%", minWidth: 0 }}
        >
            <Stack spacing={2.5}>

                {/* Form Error */}
                {formError && (
                    <Alert
                        severity="error"
                        onClose={() => setFormError("")}
                        sx={{ borderRadius: 2 }}
                    >
                        {formError}
                    </Alert>
                )}

                {/* Account Information */}
                <FormDialog
                    icon={<PersonRoundedIcon />}
                    title="Account Information"
                    description="Connect the professional profile with an existing HIMS user."
                >
                    {mode === "create" ? (
                        <TextField
                            select
                            label="Select Doctor User"
                            name="user_id"
                            value={formData.user_id}
                            onChange={handleUserChange}
                            required
                            fullWidth
                            size="small"
                            helperText="Only active users with the Doctor role and no existing doctor profile are listed."
                        >
                            {users.map((user) => (
                                <MenuItem key={user.id} value={user.id}>
                                    {user.full_name || "Unnamed user"} ({user.email})
                                </MenuItem>
                            ))}
                        </TextField>
                    ) : (
                        <TextField
                            label="Associated User"
                            value={`${doctor?.full_name || ""} (${doctor?.email || ""})`}
                            fullWidth
                            size="small"
                            disabled
                        />
                    )}
                </FormDialog>

                {/* Personal Information */}
                <FormDialog
                    icon={<PersonRoundedIcon />}
                    title="Personal Information"
                    description="Enter the doctor's basic personal and contact details."
                >
                    <Stack spacing={2}>
                        <Box sx={gridSx}>

                            <FormField>
                                <TextField
                                    label="Full Name"
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    required
                                    fullWidth
                                    size="small"
                                />
                            </FormField>

                            <FormField>
                                <TextField
                                    select
                                    label="Gender"
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    required
                                    fullWidth
                                    size="small"
                                >
                                    <MenuItem value="male">Male</MenuItem>
                                    <MenuItem value="female">Female</MenuItem>
                                    <MenuItem value="other">Other</MenuItem>
                                </TextField>
                            </FormField>

                            <FormField>
                                <TextField
                                    label="Date of Birth"
                                    name="date_of_birth"
                                    type="date"
                                    value={formData.date_of_birth || ""}
                                    onChange={handleChange}
                                    fullWidth
                                    size="small"
                                    slotProps={{
                                        inputLabel: {
                                            shrink: true,
                                        },
                                    }}
                                />
                            </FormField>

                            <FormField>
                                <TextField
                                    label="Mobile Number"
                                    name="mobile_number"
                                    value={formData.mobile_number}
                                    onChange={handleChange}
                                    required
                                    fullWidth
                                    size="small"
                                />
                            </FormField>

                        </Box>

                        <TextField
                            label="Address"
                            name="address"
                            value={formData.address || ""}
                            onChange={handleChange}
                            fullWidth
                            multiline
                            minRows={2}
                            size="small"
                        />
                    </Stack>
                </FormDialog>

                {/* Profile Photo */}
                <FormDialog
                    icon={<PhotoCameraRoundedIcon />}
                    title="Profile Photo"
                    description="Upload a professional photograph for the doctor's profile."
                >
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={2.5}
                        sx={{
                            alignItems: {
                                xs: "flex-start",
                                sm: "center",
                            },
                        }}
                    >
                        <Avatar
                            src={photoPreview || undefined}
                            sx={{
                                width: 88,
                                height: 88,
                                bgcolor: "primary.light",
                                color: "primary.dark",
                                border: "3px solid",
                                borderColor: "divider",
                                fontSize: 28,
                                fontWeight: 700,
                                flexShrink: 0,
                            }}
                        >
                            {formData.full_name?.charAt(0)?.toUpperCase()}
                        </Avatar>

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                                sx={{
                                    fontWeight: 650,
                                    fontSize: 13,
                                    color: "text.primary",
                                    mb: 0.5,
                                }}
                            >
                                Upload doctor's photograph
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: 11,
                                    color: "text.secondary",
                                    mb: 1.5,
                                }}
                            >
                                JPG, PNG or other supported image formats.
                                Maximum 5 MB.
                            </Typography>

                            <Button
                                component="label"
                                variant="outlined"
                                size="small"
                                startIcon={<CloudUploadRoundedIcon />}
                                sx={{
                                    borderRadius: 2,
                                    fontWeight: 650,
                                }}
                            >
                                Choose Photo

                                <input
                                    type="file"
                                    hidden
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                />
                            </Button>
                        </Box>
                    </Stack>
                </FormDialog>

                {/* Medical Registration */}
                <FormDialog
                    icon={<WorkspacePremiumRoundedIcon />}
                    title="Medical Registration"
                    description="Provide the doctor's medical registration and council details."
                >
                    <Box sx={gridSx}>

                        <FormField>
                            <TextField
                                label="Registration Number"
                                name="registration_number"
                                value={formData.registration_number}
                                onChange={handleChange}
                                required
                                fullWidth
                                size="small"
                            />
                        </FormField>

                        <FormField>
                            <TextField
                                label="Registration Council"
                                name="registration_council"
                                value={formData.registration_council}
                                onChange={handleChange}
                                required
                                fullWidth
                                size="small"
                            />
                        </FormField>

                        <FormField>
                            <TextField
                                label="Registration Date"
                                name="registration_date"
                                type="date"
                                value={formData.registration_date || ""}
                                onChange={handleChange}
                                required
                                fullWidth
                                size="small"
                                slotProps={{
                                    inputLabel: {
                                        shrink: true,
                                    },
                                }}
                            />
                        </FormField>

                        <FormField>
                            <TextField
                                label="Registration Expiry"
                                name="registration_expiry"
                                type="date"
                                value={formData.registration_expiry || ""}
                                onChange={handleChange}
                                fullWidth
                                size="small"
                                slotProps={{
                                    inputLabel: {
                                        shrink: true,
                                    },
                                }}
                            />
                        </FormField>

                    </Box>
                </FormDialog>

                {/* Professional Information */}
                <FormDialog
                    icon={<MedicalServicesRoundedIcon />}
                    title="Professional Information"
                    description="Add qualifications, specialization and work experience."
                >
                    <Stack spacing={2}>

                        <TextField
                            label="Qualification"
                            name="qualification"
                            value={formData.qualification}
                            onChange={handleChange}
                            required
                            fullWidth
                            size="small"
                            placeholder="e.g. MBBS, MD"
                        />

                        <Box sx={gridSx}>

                            <FormField>
                                <TextField
                                    label="Specialization"
                                    name="specialization"
                                    value={formData.specialization}
                                    onChange={handleChange}
                                    required
                                    fullWidth
                                    size="small"
                                    placeholder="e.g. General Medicine"
                                />
                            </FormField>

                            <FormField>
                                <TextField
                                    label="Designation"
                                    name="designation"
                                    value={formData.designation}
                                    onChange={handleChange}
                                    required
                                    fullWidth
                                    size="small"
                                    placeholder="e.g. Senior Consultant"
                                />
                            </FormField>

                            <FormField>
                                <TextField
                                    label="Experience (Years)"
                                    name="experience_years"
                                    type="number"
                                    value={formData.experience_years}
                                    onChange={handleChange}
                                    fullWidth
                                    size="small"
                                    slotProps={{
                                        htmlInput: {
                                            min: 0,
                                            max: 32767,
                                            step: 1,
                                        },
                                    }}
                                />
                            </FormField>

                        </Box>
                    </Stack>
                </FormDialog>

                {/* Form Actions */}
                <Stack
                    direction={{ xs: "column-reverse", sm: "row" }}
                    spacing={1.5}
                    sx={{
                        justifyContent: "flex-end",
                        pt: 1,
                        pb: 0.5,
                    }}
                >
                    <Button
                        onClick={onCancel}
                        color="inherit"
                        disabled={submitting}
                        sx={{
                            px: 3,
                            color: "text.secondary",
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={submitting}
                        startIcon={
                            submitting ? (
                                <CircularProgress
                                    size={17}
                                    color="inherit"
                                />
                            ) : null
                        }
                        sx={{
                            px: 3,
                            py: 1,
                            fontWeight: 700,
                        }}
                    >
                        {submitting
                            ? "Saving..."
                            : mode === "edit"
                                ? "Save Changes"
                                : "Create Doctor Profile"}
                    </Button>
                </Stack>

            </Stack>
        </Box>
    );
}
