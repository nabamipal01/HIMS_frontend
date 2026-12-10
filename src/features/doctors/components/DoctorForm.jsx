
import { useEffect, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    Divider,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import MedicalServicesRoundedIcon from "@mui/icons-material/MedicalServicesRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import CloudUploadRoundedIcon from "@mui/icons-material/CloudUploadRounded";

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

const fieldSx = {
    "& .MuiOutlinedInput-root": {
        borderRadius: 2,
        bgcolor: "#ffffff",
        "& fieldset": {
            borderColor: "#e2e8f0",
        },
        "&:hover fieldset": {
            borderColor: "#94a3b8",
        },
        "&.Mui-focused fieldset": {
            borderColor: "#0f766e",
            borderWidth: 1.5,
        },
    },
    "& .MuiInputLabel-root.Mui-focused": {
        color: "#0f766e",
    },
};

function FormSection({ icon, title, description, children }) {
    return (
        <Paper
            elevation={0}
            sx={{
                border: "1px solid #e8edf3",
                borderRadius: 2.5,
                overflow: "hidden",
                bgcolor: "#ffffff",
            }}
        >
            <Box sx={{ px: 2.5, py: 2 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box
                        sx={{
                            width: 38,
                            height: 38,
                            borderRadius: 2,
                            bgcolor: "#e0f2f1",
                            color: "#0f766e",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        {icon}
                    </Box>

                    <Box>
                        <Typography
                            fontWeight={750}
                            fontSize={14}
                            color="#172554"
                        >
                            {title}
                        </Typography>

                        <Typography
                            fontSize={11}
                            color="#94a3b8"
                            mt={0.3}
                        >
                            {description}
                        </Typography>
                    </Box>
                </Stack>
            </Box>

            <Divider sx={{ borderColor: "#eef2f6" }} />

            <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                {children}
            </Box>
        </Paper>
    );
}

function FormField({ children }) {
    return (
        <Box sx={{ minWidth: 0 }}>
            {children}
        </Box>
    );
}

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

    // Initialize only the fields that belong to the form.
    useEffect(() => {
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

    // Release temporary image URLs when replaced or when the form unmounts.
    useEffect(() => {
        return () => {
            if (photoPreview.startsWith("blob:")) {
                URL.revokeObjectURL(photoPreview);
            }
        };
    }, [photoPreview]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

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
            setFormError("Experience must be a valid non-negative whole number.");
            return;
        }

        // Build a clean payload instead of spreading the complete doctor object.
        const payload = {};

        editableFields.forEach((field) => {
            const value = formData[field];

            // Omit empty optional experience instead of sending an empty integer.
            if (field === "experience_years" && value === "") {
                return;
            }

            payload[field] =
                field === "experience_years" ? Number(value) : value;
        });

        // User association is required only when creating a doctor profile.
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
        <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2.5}>
                {formError && (
                    <Alert
                        severity="error"
                        onClose={() => setFormError("")}
                        sx={{ borderRadius: 2 }}
                    >
                        {formError}
                    </Alert>
                )}

                {/* Linked HIMS user */}
                <FormSection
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
                            sx={fieldSx}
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
                            sx={fieldSx}
                        />
                    )}
                </FormSection>

                {/* Personal information */}
                <FormSection
                    icon={<PersonRoundedIcon />}
                    title="Personal Information"
                    description="Enter the doctor's basic personal and contact details."
                >
                    <Stack spacing={2}>
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "repeat(2, minmax(0, 1fr))",
                                },
                                gap: 2,
                            }}
                        >
                            <FormField>
                                <TextField
                                    label="Full Name"
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    required
                                    fullWidth
                                    size="small"
                                    sx={fieldSx}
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
                                    sx={fieldSx}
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
                                    sx={fieldSx}
                                    slotProps={{
                                        inputLabel: { shrink: true },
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
                                    sx={fieldSx}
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
                            sx={fieldSx}
                        />
                    </Stack>
                </FormSection>

                {/* Profile photo */}
                <FormSection
                    icon={<PhotoCameraRoundedIcon />}
                    title="Profile Photo"
                    description="Upload a professional photograph for the doctor's profile."
                >
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        alignItems={{ xs: "flex-start", sm: "center" }}
                        spacing={2.5}
                    >
                        <Avatar
                            src={photoPreview || undefined}
                            sx={{
                                width: 88,
                                height: 88,
                                bgcolor: "#e0f2f1",
                                color: "#0f766e",
                                border: "3px solid #f1f5f9",
                                fontSize: 28,
                                fontWeight: 700,
                            }}
                        >
                            {formData.full_name?.charAt(0)?.toUpperCase()}
                        </Avatar>

                        <Box flex={1}>
                            <Typography
                                fontWeight={650}
                                fontSize={13}
                                color="#334155"
                                mb={0.5}
                            >
                                Upload doctor's photograph
                            </Typography>

                            <Typography
                                fontSize={11}
                                color="#94a3b8"
                                mb={1.5}
                            >
                                JPG, PNG or other supported image formats. Maximum 5 MB.
                            </Typography>

                            <Button
                                component="label"
                                variant="outlined"
                                size="small"
                                startIcon={<CloudUploadRoundedIcon />}
                                sx={{
                                    borderRadius: 2,
                                    textTransform: "none",
                                    fontWeight: 650,
                                    borderColor: "#cbd5e1",
                                    color: "#0f766e",
                                    "&:hover": {
                                        borderColor: "#0f766e",
                                        bgcolor: "#f0fdfa",
                                    },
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
                </FormSection>

                {/* Registration information */}
                <FormSection
                    icon={<WorkspacePremiumRoundedIcon />}
                    title="Medical Registration"
                    description="Provide the doctor's medical registration and council details."
                >
                    <Stack spacing={2}>
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "repeat(2, minmax(0, 1fr))",
                                },
                                gap: 2,
                            }}
                        >
                            <FormField>
                                <TextField
                                    label="Registration Number"
                                    name="registration_number"
                                    value={formData.registration_number}
                                    onChange={handleChange}
                                    required
                                    fullWidth
                                    size="small"
                                    sx={fieldSx}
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
                                    sx={fieldSx}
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
                                    sx={fieldSx}
                                    slotProps={{
                                        inputLabel: { shrink: true },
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
                                    sx={fieldSx}
                                    slotProps={{
                                        inputLabel: { shrink: true },
                                    }}
                                />
                            </FormField>
                        </Box>
                    </Stack>
                </FormSection>

                {/* Professional information */}
                <FormSection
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
                            sx={fieldSx}
                            placeholder="e.g. MBBS, MD"
                        />

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "repeat(2, minmax(0, 1fr))",
                                },
                                gap: 2,
                            }}
                        >
                            <FormField>
                                <TextField
                                    label="Specialization"
                                    name="specialization"
                                    value={formData.specialization}
                                    onChange={handleChange}
                                    required
                                    fullWidth
                                    size="small"
                                    sx={fieldSx}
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
                                    sx={fieldSx}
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
                                    sx={fieldSx}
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
                </FormSection>

                {/* Form actions */}
                <Stack
                    direction={{ xs: "column-reverse", sm: "row" }}
                    justifyContent="flex-end"
                    spacing={1.5}
                    sx={{
                        pt: 1,
                        pb: 0.5,
                    }}
                >
                    <Button
                        onClick={onCancel}
                        color="inherit"
                        disabled={submitting}
                        sx={{
                            textTransform: "none",
                            borderRadius: 2,
                            px: 3,
                            color: "#64748b",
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
                                <CircularProgress size={17} color="inherit" />
                            ) : null
                        }
                        sx={{
                            textTransform: "none",
                            borderRadius: 2,
                            px: 3,
                            py: 1,
                            fontWeight: 700,
                            bgcolor: "#0f766e",
                            boxShadow: "none",
                            "&:hover": {
                                bgcolor: "#115e59",
                                boxShadow: "none",
                            },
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
