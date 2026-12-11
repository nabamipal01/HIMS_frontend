
import {
    Avatar,
    Box,
    Chip,
    Dialog,
    DialogContent,
    Divider,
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

import DoctorDepartmentSection from "./DoctorDepartmentSection";

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

function Detail({ label, value }) {
    return (
        <Box
            sx={{
                minWidth: 0,
                p: 1.5,
                borderRadius: 2,
                bgcolor: "#f8fafc",
                border: "1px solid #f1f5f9",
            }}
        >
            <Typography
                fontSize={10}
                fontWeight={700}
                color="#94a3b8"
                textTransform="uppercase"
                letterSpacing="0.5px"
                mb={0.7}
            >
                {label}
            </Typography>

            <Typography
                fontSize={13}
                fontWeight={650}
                color="#334155"
                sx={{ overflowWrap: "anywhere" }}
            >
                {value || "—"}
            </Typography>
        </Box>
    );
}

function ProfileSection({ icon, title, description, children }) {
    return (
        <Box>
            <Stack
                direction="row"
                alignItems="center"
                spacing={1.25}
                mb={2}
            >
                <Box
                    sx={{
                        width: 34,
                        height: 34,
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
                        fontSize={14}
                        fontWeight={750}
                        color="#172554"
                    >
                        {title}
                    </Typography>

                    <Typography
                        fontSize={11}
                        color="#94a3b8"
                    >
                        {description}
                    </Typography>
                </Box>
            </Stack>

            {children}
        </Box>
    );
}

export default function DoctorViewDialog({ open, doctor, onClose }) {
    if (!doctor) return null;

    const personalDetails = [
        ["Gender", doctor.gender],
        ["Date of Birth", formatDate(doctor.date_of_birth)],
        ["Mobile Number", doctor.mobile_number],
        ["Email Address", doctor.email],
        ["Address", doctor.address],
        ["Linked User ID", doctor.user_id],
    ];

    const registrationDetails = [
        ["Registration Number", doctor.registration_number],
        ["Registration Council", doctor.registration_council],
        ["Registration Date", formatDate(doctor.registration_date)],
        ["Registration Expiry", formatDate(doctor.registration_expiry)],
    ];

    const professionalDetails = [
        ["Qualification", doctor.qualification],
        ["Specialization", doctor.specialization],
        ["Designation", doctor.designation],
        [
            "Experience",
            doctor.experience_years != null && doctor.experience_years !== ""
                ? `${doctor.experience_years} years`
                : "—",
        ],
    ];

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="md"
            scroll="paper"
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: "hidden",
                    bgcolor: "#ffffff",
                },
            }}
        >
            {/* Profile header */}
            <Box
                sx={{
                    background:
                        "linear-gradient(120deg, #102a43 0%, #164e63 60%, #0f766e 100%)",
                    color: "#ffffff",
                    px: { xs: 2, sm: 3 },
                    py: 3,
                }}
            >
                <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    spacing={2}
                >
                    <Box>
                        <Typography
                            fontSize={11}
                            fontWeight={700}
                            letterSpacing="1px"
                            color="#a7f3d0"
                            textTransform="uppercase"
                        >
                            Medical Staff
                        </Typography>

                        <Typography
                            fontSize={20}
                            fontWeight={750}
                            mt={0.5}
                        >
                            Doctor Profile
                        </Typography>

                        <Typography
                            fontSize={12}
                            color="#cbd5e1"
                            mt={0.5}
                        >
                            Professional and personal information
                        </Typography>
                    </Box>

                    <IconButton
                        onClick={onClose}
                        size="small"
                        sx={{
                            color: "#ffffff",
                            bgcolor: "rgba(255,255,255,0.12)",
                            "&:hover": {
                                bgcolor: "rgba(255,255,255,0.22)",
                            },
                        }}
                    >
                        <CloseRoundedIcon fontSize="small" />
                    </IconButton>
                </Stack>

                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    spacing={2}
                    mt={3}
                >
                    <Avatar
                        src={doctor.profile_photo || undefined}
                        alt={doctor.full_name}
                        sx={{
                            width: 84,
                            height: 84,
                            fontSize: 30,
                            fontWeight: 700,
                            bgcolor: "#ccfbf1",
                            color: "#0f766e",
                            border: "3px solid rgba(255,255,255,0.85)",
                            boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
                        }}
                    >
                        {doctor.full_name?.charAt(0)?.toUpperCase()}
                    </Avatar>

                    <Box flex={1} minWidth={0}>
                        <Typography
                            fontSize={21}
                            fontWeight={750}
                            sx={{ overflowWrap: "anywhere" }}
                        >
                            {doctor.full_name || "Unnamed Doctor"}
                        </Typography>

                        <Typography
                            fontSize={13}
                            color="#ccfbf1"
                            mt={0.4}
                        >
                            {doctor.designation || "Doctor"}
                            {doctor.specialization
                                ? ` • ${doctor.specialization}`
                                : ""}
                        </Typography>

                        <Stack
                            direction="row"
                            flexWrap="wrap"
                            gap={1}
                            mt={1.5}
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
                                        color: "#a7f3d0",
                                    },
                                }}
                            />

                            <Chip
                                size="small"
                                label={doctor.is_active ? "Active" : "Inactive"}
                                sx={{
                                    color: doctor.is_active ? "#bbf7d0" : "#e2e8f0",
                                    bgcolor: doctor.is_active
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

            {/* Profile details */}
            <DialogContent
                sx={{
                    p: { xs: 2, sm: 3 },
                    bgcolor: "#ffffff",
                }}
            >
                <Stack spacing={3}>
                    {/* Personal information */}
                    <ProfileSection
                        icon={<PersonRoundedIcon fontSize="small" />}
                        title="Personal Information"
                        description="Basic details and contact information"
                    >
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
                            {personalDetails.map(([label, value]) => (
                                <Detail
                                    key={label}
                                    label={label}
                                    value={value}
                                />
                            ))}
                        </Box>
                    </ProfileSection>

                    <Divider sx={{ borderColor: "#eef2f6" }} />

                    {/* Registration */}
                    <ProfileSection
                        icon={<WorkspacePremiumRoundedIcon fontSize="small" />}
                        title="Medical Registration"
                        description="Professional registration and licensing details"
                    >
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
                            {registrationDetails.map(([label, value]) => (
                                <Detail
                                    key={label}
                                    label={label}
                                    value={value}
                                />
                            ))}
                        </Box>
                    </ProfileSection>

                    <Divider sx={{ borderColor: "#eef2f6" }} />

                    {/* Professional information */}
                    <ProfileSection
                        icon={<MedicalServicesRoundedIcon fontSize="small" />}
                        title="Professional Information"
                        description="Qualifications, specialization and experience"
                    >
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
                            {professionalDetails.map(([label, value]) => (
                                <Detail
                                    key={label}
                                    label={label}
                                    value={value}
                                />
                            ))}
                        </Box>
                    </ProfileSection>

                    <Divider sx={{ borderColor: "#eef2f6" }} />

                    {/* Record information */}
                    <Box>
                        <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                            mb={1.5}
                        >
                            <CalendarMonthRoundedIcon
                                sx={{ fontSize: 18, color: "#0f766e" }}
                            />

                            <Typography
                                fontSize={13}
                                fontWeight={750}
                                color="#172554"
                            >
                                Record Information
                            </Typography>
                        </Stack>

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
                            <Detail
                                label="Created At"
                                value={
                                    doctor.created_at
                                        ? new Date(doctor.created_at).toLocaleString(
                                            "en-IN"
                                        )
                                        : "—"
                                }
                            />

                            <Detail
                                label="Last Updated"
                                value={
                                    doctor.updated_at
                                        ? new Date(doctor.updated_at).toLocaleString(
                                            "en-IN"
                                        )
                                        : "—"
                                }
                            />
                        </Box>
                    </Box>

                    <Divider sx={{ borderColor: "#eef2f6" }} />

                    <ProfileSection
                        icon={<MedicalServicesRoundedIcon fontSize="small" />}
                        title="Department Assignments"
                        description="Departments associated with this doctor"
                    >
                        <DoctorDepartmentSection doctorId={doctor.id} />
                    </ProfileSection>
                </Stack>
            </DialogContent>
        </Dialog>
    );
}
