
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Grid,
    Stack,
    Typography,
} from "@mui/material";

import CalendarClockIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CodeIcon from "@mui/icons-material/Tag";
import DescriptionIcon from "@mui/icons-material/Description";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import UpdateIcon from "@mui/icons-material/Update";

const AppointmentTypeViewDialog = ({
    open,
    onClose,
    appointmentType,
    onEdit,
}) => {
    if (!appointmentType) {
        return null;
    }

    const isActive = appointmentType.is_active;

    const formatDateTime = (value) => {
        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const DetailItem = ({
        icon,
        label,
        value,
        fullWidth = false,
    }) => (
        <Grid size={{ xs: 12, sm: fullWidth ? 12 : 6 }}>
            <Box
                sx={{
                    px: 1.5,
                    py: 1.25,
                    height: "100%",
                    border: "1px solid #e2e8f0",
                    borderRadius: 1.5,
                    bgcolor: "#ffffff",
                }}
            >
                <Stack
                    direction="row"
                    spacing={0.75}
                    alignItems="center"
                    mb={0.5}
                >
                    <Box
                        sx={{
                            display: "flex",
                            color: "#64748b",
                            "& svg": {
                                fontSize: 15,
                            },
                        }}
                    >
                        {icon}
                    </Box>

                    <Typography
                        sx={{
                            fontSize: "11px",
                            fontWeight: 500,
                            color: "#64748b",
                            lineHeight: 1.4,
                        }}
                    >
                        {label}
                    </Typography>
                </Stack>

                <Typography
                    sx={{
                        fontSize: "12px",
                        fontWeight: 400,
                        color: "#0f172a",
                        lineHeight: 1.5,
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                    }}
                >
                    {value || "—"}
                </Typography>
            </Box>
        </Grid>
    );

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: "hidden",
                },
            }}
        >
            {/* Header */}
            <DialogTitle
                sx={{
                    px: 3,
                    py: 2.25,
                    bgcolor: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                }}
            >
                <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                >
                    <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                    >
                        <Box
                            sx={{
                                width: 42,
                                height: 42,
                                borderRadius: 2,
                                bgcolor: "#e0e7ff",
                                color: "#4338ca",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <CalendarClockIcon fontSize="medium" />
                        </Box>

                        <Box>
                            <Typography
                                sx={{
                                    fontSize: "18px",
                                    fontWeight: 700,
                                    color: "#0f172a"
                                }}
                            >
                                Appointment Type Details
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: "13px",
                                    color: "#64748b"
                                }}
                            >
                                View appointment type information
                            </Typography>
                        </Box>
                    </Stack>

                    <Chip
                        label={isActive ? "Active" : "Inactive"}
                        size="small"
                        color={isActive ? "success" : "default"}
                        sx={{
                            fontWeight: 600,
                            fontSize: 11,
                            ml: "auto"
                        }}
                    />
                </Stack>
            </DialogTitle>

            {/* Content */}
            <DialogContent
                sx={{
                    px: 3,
                    py: 2.5,
                    bgcolor: "#ffffff",
                    mt: 3
                }}
            >
                {/* Appointment Type Name */}
                <Box
                    sx={{
                        mb: 2.5,
                        p: 2,
                        borderRadius: 2,
                        bgcolor: "#f8fafc",
                        border: "1px solid #e2e8f0",
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: "12px",
                            fontWeight: 600,
                            color: "#64748b",
                        }}
                        mb={0.75}
                    >
                        APPOINTMENT TYPE
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: "11px",
                            fontWeight: 400,
                            color: "#0f172a",
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                        }}
                    >
                        {appointmentType.type_name || "—"}
                    </Typography>
                </Box>

                <Grid container spacing={1.5}>
                    <DetailItem
                        icon={<CodeIcon fontSize="small" />}
                        label="Type Code"
                        value={appointmentType.type_code}
                    />

                    <DetailItem
                        icon={<AccessTimeIcon fontSize="small" />}
                        label="Default Duration"
                        value={
                            appointmentType.default_duration_minutes
                                ? `${appointmentType.default_duration_minutes} minutes`
                                : "—"
                        }
                    />

                    <DetailItem
                        icon={<DescriptionIcon fontSize="small" />}
                        label="Description"
                        value={appointmentType.description}
                        fullWidth
                    />

                    <DetailItem
                        icon={<EventAvailableIcon fontSize="small" />}
                        label="Created At"
                        value={formatDateTime(appointmentType.created_at)}
                    />

                    <DetailItem
                        icon={<UpdateIcon fontSize="small" />}
                        label="Last Updated"
                        value={formatDateTime(appointmentType.updated_at)}
                    />
                </Grid>
            </DialogContent>

            <Divider />

            {/* Footer */}
            <DialogActions
                sx={{
                    px: 3,
                    py: 2,
                    bgcolor: "#f8fafc",
                    gap: 1,
                }}
            >
                <Button
                    variant="outlined"
                    startIcon={<CloseIcon />}
                    onClick={onClose}
                    sx={{
                        textTransform: "none",
                        fontSize: 13,
                        fontWeight: 600,
                        borderRadius: 2,
                        px: 2,
                        color: "#475569",
                        borderColor: "#cbd5e1",
                    }}
                >
                    Close
                </Button>

                <Button
                    variant="contained"
                    startIcon={<EditIcon />}
                    onClick={() => onEdit?.(appointmentType)}
                    sx={{
                        textTransform: "none",
                        fontSize: 13,
                        fontWeight: 600,
                        borderRadius: 2,
                        px: 2.5,
                        boxShadow: "none",
                    }}
                >
                    Edit Appointment Type
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AppointmentTypeViewDialog;
