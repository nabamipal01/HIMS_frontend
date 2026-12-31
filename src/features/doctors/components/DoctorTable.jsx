
import {
    Avatar,
    Box,
    IconButton,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";

import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";

import CommonTable from "../../../components/common/CommonTable";

export default function DoctorTable({
    doctors = [],
    onView,
    onEdit,
    onDelete,
}) {
    // Common action button styling.
    const actionButtonSx = {
        width: 32,
        height: 32,
        borderRadius: 1.5,
        color: "text.secondary",
    };

    const columns = [
        // Serial Number
        {
            key: "serial_number",
            label: "S.No.",
            align: "center",
            width: 75,
            render: (_, index) => (
                <Typography
                    color="text.primary"
                    sx={{
                        fontSize: 12,
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                    }}
                >
                    {index + 1}
                </Typography>
            ),
        },

        // Doctor Information
        {
            key: "doctor",
            label: "Doctor",
            width: 250,
            render: (doctor) => (
                <Stack
                    direction="row"
                    spacing={1.25}
                    sx={{
                        minWidth: 180,
                        alignItems: "center",
                    }}
                >
                    <Avatar
                        src={doctor.profile_photo || undefined}
                        alt={doctor.full_name}
                        sx={{
                            width: 36,
                            height: 36,
                            bgcolor: "primary.light",
                            color: "primary.dark",
                            fontWeight: 700,
                            fontSize: 13,
                            flexShrink: 0,
                        }}
                    >
                        {doctor.full_name?.charAt(0)?.toUpperCase()}
                    </Avatar>

                    <Box
                        sx={{
                            minWidth: 0,
                            overflow: "hidden",
                        }}
                    >
                        <Typography
                            color="text.primary"
                            sx={{
                                fontSize: 13,
                                fontWeight: 650,
                                lineHeight: 1.4,
                                whiteSpace: "nowrap",
                            }}
                        >
                            {doctor.full_name || "—"}
                        </Typography>

                        <Typography
                            color="text.secondary"
                            sx={{
                                fontSize: 12,
                                lineHeight: 1.4,
                                mt: 0.2,
                                whiteSpace: "nowrap",
                            }}
                        >
                            {doctor.email || "—"}
                        </Typography>

                        <Typography
                            color="text.secondary"
                            sx={{
                                fontSize: 11,
                                fontWeight: 600,
                                lineHeight: 1.4,
                                mt: 0.2,
                                whiteSpace: "nowrap",
                            }}
                        >
                            ID: {doctor.doctor_id || "—"}
                        </Typography>
                    </Box>
                </Stack>
            ),
        },

        // Registration Number
        {
            key: "registration_number",
            label: "Registration No.",
            render: (doctor) => (
                <Typography
                    color="text.primary"
                    sx={{
                        fontSize: 12,
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                    }}
                >
                    {doctor.registration_number || "—"}
                </Typography>
            ),
        },

        // Specialization
        {
            key: "specialization",
            label: "Specialization",
            render: (doctor) => (
                <Typography
                    color="text.secondary"
                    sx={{
                        fontSize: 12,
                        maxWidth: 150,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                    }}
                >
                    {doctor.specialization || "—"}
                </Typography>
            ),
        },

        // Qualification
        {
            key: "qualification",
            label: "Qualification",
            render: (doctor) => (
                <Typography
                    color="text.secondary"
                    sx={{
                        fontSize: 12,
                        maxWidth: 150,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                    }}
                >
                    {doctor.qualification || "—"}
                </Typography>
            ),
        },

        // Experience
        {
            key: "experience",
            label: "Experience",
            render: (doctor) => (
                <Typography
                    color="text.primary"
                    sx={{
                        fontSize: 12,
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                    }}
                >
                    {doctor.experience_years != null &&
                    doctor.experience_years !== ""
                        ? `${doctor.experience_years} years`
                        : "—"}
                </Typography>
            ),
        },

        // Actions
        {
            key: "actions",
            label: "Actions",
            align: "right",
            width: 130,
            render: (doctor) => (
                <Stack
                    direction="row"
                    spacing={0.5}
                    sx={{
                        justifyContent: "flex-end",
                    }}
                >
                    <Tooltip title="View doctor" arrow>
                        <IconButton
                            size="small"
                            aria-label="View doctor"
                            onClick={() => onView?.(doctor)}
                            sx={{
                                ...actionButtonSx,
                                "&:hover": {
                                    bgcolor: "action.hover",
                                    color: "primary.main",
                                },
                            }}
                        >
                            <VisibilityRoundedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Edit doctor" arrow>
                        <IconButton
                            size="small"
                            aria-label="Edit doctor"
                            onClick={() => onEdit?.(doctor)}
                            sx={{
                                ...actionButtonSx,
                                "&:hover": {
                                    bgcolor: "primary.light",
                                    color: "primary.main",
                                },
                            }}
                        >
                            <EditRoundedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete doctor" arrow>
                        <IconButton
                            size="small"
                            aria-label="Delete doctor"
                            onClick={() => onDelete?.(doctor)}
                            sx={{
                                ...actionButtonSx,
                                "&:hover": {
                                    bgcolor: "error.light",
                                    color: "error.main",
                                },
                            }}
                        >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            ),
        },
    ];

    return (
        <CommonTable
            columns={columns}
            rows={doctors}
            rowKey="id"
            minWidth={950}
            emptyTitle="No doctors found"
            emptyDescription="Try changing your search or add a new doctor."
        />
    );
}
