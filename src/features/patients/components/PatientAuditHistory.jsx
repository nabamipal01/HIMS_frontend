import { useState } from "react";

import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    IconButton,
    Paper,
    Stack,
    Tooltip,
    Typography,
    Collapse,
} from "@mui/material";

import AddCircleOutlineRoundedIcon from "@mui/icons-material/AddCircleOutlineRounded";
import EditNoteRoundedIcon from "@mui/icons-material/EditNoteRounded";
import PowerSettingsNewRoundedIcon from "@mui/icons-material/PowerSettingsNewRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ComputerRoundedIcon from "@mui/icons-material/ComputerRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import LanguageRoundedIcon from "@mui/icons-material/LanguageRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function formatLabel(value) {
    return String(value || "")
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatAuditDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(date);
}

function formatAuditValue(value) {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    if (typeof value === "boolean") {
        return value ? "Active" : "Inactive";
    }

    if (typeof value === "object") {
        return JSON.stringify(value);
    }

    return String(value);
}

function getActionConfig(actionType = "") {
    if (actionType.endsWith("_ADDED")) {
        return {
            label: "Added",
            color: "success",
            icon: <AddCircleOutlineRoundedIcon />,
            bg: "#ecfdf5",
            iconColor: "#059669",
        };
    }

    if (actionType.endsWith("_UPDATED")) {
        return {
            label: "Updated",
            color: "info",
            icon: <EditNoteRoundedIcon />,
            bg: "#eff6ff",
            iconColor: "#2563eb",
        };
    }

    if (actionType.endsWith("_DEACTIVATED")) {
        return {
            label: "Deactivated",
            color: "error",
            icon: <PowerSettingsNewRoundedIcon />,
            bg: "#fef2f2",
            iconColor: "#dc2626",
        };
    }

    return {
        label: "Activity",
        color: "default",
        icon: <HistoryRoundedIcon />,
        bg: "#f1f5f9",
        iconColor: "#64748b",
    };
}

// -----------------------------------------------------------------------------
// Change display
// -----------------------------------------------------------------------------

function AuditChanges({ changes }) {
    if (!changes || typeof changes !== "object") {
        return (
            <Typography fontSize={12} color="text.secondary">
                No change details available.
            </Typography>
        );
    }

    const entries = Object.entries(changes);

    if (!entries.length) {
        return (
            <Typography fontSize={12} color="text.secondary">
                No change details available.
            </Typography>
        );
    }

    return (
        <Stack spacing={1.25}>
            {entries.map(([field, value]) => {
                const isUpdated =
                    value !== null &&
                    typeof value === "object" &&
                    !Array.isArray(value) &&
                    ("old" in value || "new" in value);

                return (
                    <Box key={field} sx={{ minWidth: 0 }}>
                        <Typography
                            sx={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: "#475569",
                                mb: 0.6,
                            }}
                        >
                            {formatLabel(field)}
                        </Typography>

                        {isUpdated ? (
                            <Stack
                                direction={{ xs: "column", sm: "row" }}
                                alignItems={{ xs: "flex-start", sm: "center" }}
                                spacing={1}
                            >
                                <Box
                                    sx={{
                                        px: 1,
                                        py: 0.65,
                                        borderRadius: 1,
                                        bgcolor: "#fef2f2",
                                        color: "#b91c1c",
                                        fontSize: 11,
                                        overflowWrap: "anywhere",
                                        maxWidth: "100%",
                                    }}
                                >
                                    {formatAuditValue(value.old)}
                                </Box>

                                <Typography
                                    fontSize={12}
                                    color="text.secondary"
                                >
                                    →
                                </Typography>

                                <Box
                                    sx={{
                                        px: 1,
                                        py: 0.65,
                                        borderRadius: 1,
                                        bgcolor: "#ecfdf5",
                                        color: "#047857",
                                        fontSize: 11,
                                        overflowWrap: "anywhere",
                                        maxWidth: "100%",
                                    }}
                                >
                                    {formatAuditValue(value.new)}
                                </Box>
                            </Stack>
                        ) : (
                            <Typography
                                sx={{
                                    fontSize: 12,
                                    color: "#334155",
                                    overflowWrap: "anywhere",
                                }}
                            >
                                {formatAuditValue(value)}
                            </Typography>
                        )}
                    </Box>
                );
            })}
        </Stack>
    );
}

// -----------------------------------------------------------------------------
// Audit entry
// -----------------------------------------------------------------------------

function AuditEntry({ item }) {
    const [expanded, setExpanded] = useState(false);

    const config = getActionConfig(item.action_type);

    return (
        <Box sx={{ position: "relative", pl: 5 }}>
            {/* Timeline connector */}
            <Box
                sx={{
                    position: "absolute",
                    left: 17,
                    top: 36,
                    bottom: -20,
                    width: "1px",
                    bgcolor: "#e2e8f0",
                }}
            />

            {/* Action icon */}
            <Box
                sx={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    bgcolor: config.bg,
                    color: config.iconColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    "& svg": { fontSize: 19 },
                }}
            >
                {config.icon}
            </Box>

            <Paper
                variant="outlined"
                sx={{
                    p: 1.75,
                    borderRadius: 2,
                    borderColor: "#e2e8f0",
                    boxShadow: "none",
                    bgcolor: "#fff",
                }}
            >
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    justifyContent="space-between"
                    spacing={1}
                >
                    <Box sx={{ minWidth: 0 }}>
                        {/* Action label */}
                        <Typography
                            sx={{
                                fontSize: 12.5,
                                fontWeight: 700,
                                color: "#1e293b",
                                lineHeight: 1.3,
                            }}
                        >
                            {item.action_label || formatLabel(item.action_type)}
                        </Typography>

                        {/* User and timestamp */}
                        <Stack
                            direction="row"
                            alignItems="center"
                            spacing={0.5}
                            mt={0.35}
                            flexWrap="wrap"
                            useFlexGap
                        >
                            <PersonRoundedIcon
                                sx={{ fontSize: 13, color: "#94a3b8", flexShrink: 0 }}
                            />

                            <Typography
                                sx={{ fontSize: 10.5, color: "#64748b", lineHeight: 1.3 }}
                            >
                                {item.performed_by_name || "Unknown user"}
                            </Typography>

                            <Typography
                                sx={{ fontSize: 10, color: "#cbd5e1", lineHeight: 1 }}
                            >
                                •
                            </Typography>

                            <ScheduleRoundedIcon
                                sx={{ fontSize: 12, color: "#94a3b8", flexShrink: 0 }}
                            />

                            <Typography
                                sx={{ fontSize: 10.5, color: "#64748b", lineHeight: 1.3 }}
                            >
                                {formatAuditDate(item.created_at)}
                            </Typography>
                        </Stack>
                    </Box>

                    <Tooltip title={expanded ? "Hide details" : "View details"}>
                        <IconButton
                            size="small"
                            onClick={() => setExpanded((prev) => !prev)}
                            sx={{
                                color: "#64748b",
                                bgcolor: "#f8fafc",
                                borderRadius: 1.5,
                                flexShrink: 0,
                            }}
                        >
                            {expanded ? (
                                <ExpandLessRoundedIcon fontSize="small" />
                            ) : (
                                <ExpandMoreRoundedIcon fontSize="small" />
                            )}
                        </IconButton>
                    </Tooltip>
                </Stack>

                <Divider sx={{ my: 1.5 }} />

                <AuditChanges changes={item.changes} />

                <Collapse in={expanded}>
                    <Divider sx={{ my: 1.5 }} />

                    <Stack spacing={1}>
                        <Typography
                            fontSize={11}
                            fontWeight={750}
                            color="#475569"
                        >
                            Additional Information
                        </Typography>

                        <Stack direction="row" spacing={1} alignItems="flex-start">
                            <PersonRoundedIcon
                                sx={{ fontSize: 15, color: "#94a3b8", mt: 0.1 }}
                            />
                            <Typography fontSize={11} color="#64748b">
                                Performed by: {item.performed_by_name || "—"}
                                {item.performed_by ? ` (ID: ${item.performed_by})` : ""}
                            </Typography>
                        </Stack>

                        <Stack direction="row" spacing={1} alignItems="flex-start">
                            <LanguageRoundedIcon
                                sx={{ fontSize: 15, color: "#94a3b8", mt: 0.1 }}
                            />
                            <Typography fontSize={11} color="#64748b">
                                IP Address: {item.ip_address || "—"}
                            </Typography>
                        </Stack>

                        <Stack direction="row" spacing={1} alignItems="flex-start">
                            <HistoryRoundedIcon
                                sx={{ fontSize: 15, color: "#94a3b8", mt: 0.1 }}
                            />
                            <Typography
                                fontSize={11}
                                color="#64748b"
                                sx={{ overflowWrap: "anywhere" }}
                            >
                                Reason: {item.reason || "Not provided"}
                            </Typography>
                        </Stack>

                        <Stack direction="row" spacing={1} alignItems="flex-start">
                            <ComputerRoundedIcon
                                sx={{ fontSize: 15, color: "#94a3b8", mt: 0.1 }}
                            />
                            <Typography
                                fontSize={11}
                                color="#64748b"
                                sx={{ overflowWrap: "anywhere" }}
                            >
                                User Agent: {item.user_agent || "—"}
                            </Typography>
                        </Stack>
                    </Stack>
                </Collapse>
            </Paper>
        </Box>
    );
}

// -----------------------------------------------------------------------------
// Main component
// -----------------------------------------------------------------------------

function PatientAuditHistory({
    history,
    count,
    loading,
    error,
    onLoadMore,
    hasMore,
    loadingMore,
}) {
    if (loading) {
        return (
            <Box
                py={7}
                display="flex"
                flexDirection="column"
                alignItems="center"
                gap={1.5}
            >
                <CircularProgress size={28} />
                <Typography fontSize={12} color="text.secondary">
                    Loading audit history...
                </Typography>
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Stack spacing={2}>
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                width="100%"
            >
                <Box>
                    <Typography fontSize={16} fontWeight={750} color="#172b4d">
                        Audit History
                    </Typography>
                    <Typography fontSize={11} color="#64748b" mt={0.35}>
                        Track changes made to this patient's record.
                    </Typography>
                </Box>
            </Stack>

            {history.length === 0 ? (
                <Box
                    py={6}
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    gap={1}
                >
                    <HistoryRoundedIcon
                        sx={{ fontSize: 38, color: "#cbd5e1" }}
                    />
                    <Typography fontSize={13} fontWeight={650} color="#475569">
                        No audit history available
                    </Typography>
                    <Typography fontSize={11} color="#94a3b8">
                        Patient record activities will appear here.
                    </Typography>
                </Box>
            ) : (
                <Stack spacing={2.5} sx={{ pt: 1 }}>
                    {history.map((item, index) => (
                        <AuditEntry
                            key={item.id}
                            item={item}
                            isLast={index === history.length - 1}
                        />
                    ))}
                </Stack>
            )}

            {hasMore && (
                <Box display="flex" justifyContent="center" pt={1}>
                    <Button
                        variant="outlined"
                        size="small"
                        onClick={onLoadMore}
                        disabled={loadingMore}
                        sx={{ textTransform: "none", borderRadius: 1.5 }}
                    >
                        {loadingMore ? (
                            <CircularProgress size={17} />
                        ) : (
                            "Load More"
                        )}
                    </Button>
                </Box>
            )}
        </Stack>
    );
}

export default PatientAuditHistory;