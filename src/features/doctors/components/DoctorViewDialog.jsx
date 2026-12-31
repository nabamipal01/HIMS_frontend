
import {
    Avatar,
    Box,
    Chip,
    Dialog,
    DialogContent,
    IconButton,
    Stack,
    Typography,
} from "@mui/material";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import MedicalServicesRoundedIcon from "@mui/icons-material/MedicalServicesRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";

import { FormDialog } from "../../../components/common";
import DoctorDepartmentSection from "./DoctorDepartmentSection";
import { formatDate } from "../../../services/utils/formatters";

// Reusable detail item.
function Detail({ label, value }) {
    return (
        <Box
            sx={{
                minWidth: 0,
                p: 1.5,
                borderRadius: 2,
                bgcolor: "background.default",
                border: "1px solid",
                borderColor: "divider",
            }}
        >
            <Typography
                sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: "text.secondary",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    mb: 0.7,
                }}
            >
                {label}
            </Typography>

            <Typography
                sx={{
                    fontSize: 13,
                    fontWeight: 650,
                    color: "text.primary",
                    overflowWrap: "anywhere",
                }}
            >
                {value || "—"}
            </Typography>
        </Box>
    );
}

// Reusable responsive detail grid.
function DetailGrid({ details }) {
    return (
        <Box
            sx={{
                display: "grid",
                gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                },
                gap: 1.5,
            }}
        >
            {details.map(([label, value]) => (
                <Detail
                    key={label}
                    label={label}
                    value={value}
                />
            ))}
        </Box>
    );
}

export default function DoctorViewDialog({ open, doctor, onClose }) {
    if (!open || !doctor) return null;

    // Personal Information
    const personalDetails = [
        ["Gender", doctor.gender],
        ["Date of Birth", formatDate(doctor.date_of_birth)],
        ["Mobile Number", doctor.mobile_number],
        ["Email Address", doctor.email],
        ["Address", doctor.address],
        ["Linked User ID", doctor.user_id],
    ];

    // Medical Registration
    const registrationDetails = [
        ["Registration Number", doctor.registration_number],
        ["Registration Council", doctor.registration_council],
        ["Registration Date", formatDate(doctor.registration_date)],
        ["Registration Expiry", formatDate(doctor.registration_expiry)],
    ];

    // Professional Information
    const professionalDetails = [
        ["Qualification", doctor.qualification],
        ["Specialization", doctor.specialization],
        ["Designation", doctor.designation],
        [
            "Experience",
            doctor.experience_years != null &&
            doctor.experience_years !== ""
                ? `${doctor.experience_years} years`
                : "—",
        ],
    ];

    // Record Information
    const recordDetails = [
        [
            "Created At",
            doctor.created_at
                ? new Date(doctor.created_at).toLocaleString("en-IN")
                : "—",
        ],
        [
            "Last Updated",
            doctor.updated_at
                ? new Date(doctor.updated_at).toLocaleString("en-IN")
                : "—",
        ],
    ];

    const isActive = doctor.is_active !== false;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="md"
            scroll="paper"
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: 3,
                        overflow: "hidden",
                        bgcolor: "background.paper",
                    },
                },
            }}
        >
            {/* Profile Header */}
            <Box
                sx={{
                    background: (theme) =>
                        `linear-gradient(120deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                    color: "#ffffff",
                    px: { xs: 2, sm: 3 },
                    py: 3,
                }}
            >
                {/* Header Title */}
                <Stack
                    direction="row"
                    sx={{
                        width: "100%",
                        alignItems: "flex-start",
                    }}
                >
                    <Box
                        sx={{
                            flex: 1,
                            minWidth: 0,
                        }}
                    >
                        <Typography
                            sx={{
                                fontSize: 20,
                                fontWeight: 750,
                                mt: 0.5,
                            }}
                        >
                            Doctor Profile
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: 12,
                                color: "rgba(255,255,255,0.75)",
                                mt: 0.5,
                            }}
                        >
                            Professional and personal information
                        </Typography>
                    </Box>

                    <IconButton
                        onClick={onClose}
                        size="small"
                        aria-label="Close doctor profile"
                        sx={{
                            ml: 2,
                            flexShrink: 0,
                            color: "#ffffff",
                            "&:hover": {
                                bgcolor: "rgba(255,255,255,0.12)",
                            },
                        }}
                    >
                        <CloseRoundedIcon fontSize="small" />
                    </IconButton>
                </Stack>

                {/* Doctor Summary */}
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    sx={{
                        alignItems: {
                            xs: "flex-start",
                            sm: "center",
                        },
                        mt: 3,
                    }}
                >
                    <Avatar
                        src={doctor.profile_photo || undefined}
                        alt={doctor.full_name}
                        sx={{
                            width: 84,
                            height: 84,
                            fontSize: 30,
                            fontWeight: 700,
                            bgcolor: "primary.light",
                            color: "primary.dark",
                            border: "3px solid rgba(255,255,255,0.85)",
                            boxShadow: 2,
                        }}
                    >
                        {doctor.full_name?.charAt(0)?.toUpperCase()}
                    </Avatar>

                    <Box
                        sx={{
                            flex: 1,
                            minWidth: 0,
                        }}
                    >
                        <Typography
                            sx={{
                                fontSize: 21,
                                fontWeight: 750,
                                overflowWrap: "anywhere",
                            }}
                        >
                            {doctor.full_name || "Unnamed Doctor"}
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: 13,
                                color: "rgba(255,255,255,0.85)",
                                mt: 0.4,
                            }}
                        >
                            {doctor.designation || "Doctor"}
                            {doctor.specialization
                                ? ` • ${doctor.specialization}`
                                : ""}
                        </Typography>

                        {/* Doctor ID and Status */}
                        <Stack
                            direction="row"
                            sx={{
                                gap: 1,
                                mt: 1.5,
                                flexWrap: "wrap",
                            }}
                        >
                            <Chip
                                size="small"
                                icon={<BadgeRoundedIcon />}
                                label={doctor.doctor_id || "Doctor ID unavailable"}
                                sx={{
                                    color: "#ffffff",
                                    bgcolor: "rgba(255,255,255,0.13)",
                                    border: "1px solid rgba(255,255,255,0.2)",
                                    fontWeight: 650,
                                    "& .MuiChip-icon": {
                                        color: "primary.light",
                                    },
                                }}
                            />

                            <Chip
                                size="small"
                                label={isActive ? "Active" : "Inactive"}
                                sx={{
                                    color: isActive ? "#bbf7d0" : "#e2e8f0",
                                    bgcolor: isActive
                                        ? "rgba(22,163,74,0.2)"
                                        : "rgba(148,163,184,0.2)",
                                    border: "1px solid rgba(255,255,255,0.15)",
                                    fontWeight: 700,
                                }}
                            />
                        </Stack>
                    </Box>
                </Stack>
            </Box>

            {/* Profile Details */}
            <DialogContent
                sx={{
                    p: { xs: 2, sm: 3 },
                    bgcolor: "background.default",
                }}
            >
                <Stack spacing={2.5}>

                    {/* Personal Information */}
                    <FormDialog
                        icon={<PersonRoundedIcon fontSize="small" />}
                        title="Personal Information"
                        description="Basic details and contact information"
                    >
                        <DetailGrid details={personalDetails} />
                    </FormDialog>

                    {/* Medical Registration */}
                    <FormDialog
                        icon={<WorkspacePremiumRoundedIcon fontSize="small" />}
                        title="Medical Registration"
                        description="Professional registration and licensing details"
                    >
                        <DetailGrid details={registrationDetails} />
                    </FormDialog>

                    {/* Professional Information */}
                    <FormDialog
                        icon={<MedicalServicesRoundedIcon fontSize="small" />}
                        title="Professional Information"
                        description="Qualifications, specialization and experience"
                    >
                        <DetailGrid details={professionalDetails} />
                    </FormDialog>

                    {/* Record Information */}
                    <FormDialog
                        icon={<CalendarMonthRoundedIcon fontSize="small" />}
                        title="Record Information"
                        description="Doctor profile creation and update details"
                    >
                        <DetailGrid details={recordDetails} />
                    </FormDialog>

                    {/* Department Assignments */}
                    <FormDialog
                        icon={<MedicalServicesRoundedIcon fontSize="small" />}
                        title="Department Assignments"
                        description="Departments associated with this doctor"
                    >
                        <DoctorDepartmentSection doctorId={doctor.id} />
                    </FormDialog>

                </Stack>
            </DialogContent>
        </Dialog>
    );
}
