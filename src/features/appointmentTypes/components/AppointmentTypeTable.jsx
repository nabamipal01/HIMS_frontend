
import {
    Avatar,
    Box,
    Chip,
    CircularProgress,
    IconButton,
    InputAdornment,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";

import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import PowerSettingsNewRoundedIcon from "@mui/icons-material/PowerSettingsNewRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";

const AppointmentTypeTable = ({
    appointmentTypes = [],
    loading = false,
    search = "",
    onSearchChange,
    onRefresh,
    onView,
    onEdit,
    onToggleStatus,
}) => {
    const headerCellSx = {
        fontSize: 11,
        fontWeight: 700,
        color: "#64748b",
        backgroundColor: "#f8fafc",
        whiteSpace: "nowrap",
        py: 1.25,
        borderBottom: "1px solid #e2e8f0",
    };

    const bodyCellSx = {
        fontSize: 12,
        color: "#334155",
        py: 1.2,
        borderBottom: "1px solid #f1f5f9",
        verticalAlign: "middle",
    };

    const actionButtonSx = {
        width: 29,
        height: 29,
        borderRadius: 1.5,
        "&:hover": {
            bgcolor: "#f1f5f9",
        },
    };

    return (
        <Paper
            variant="outlined"
            sx={{
                borderRadius: 2.5,
                borderColor: "#e2e8f0",
                overflow: "hidden",
                bgcolor: "#fff",
                mt: 3,
            }}
        >
            {/* Table Toolbar */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "stretch", sm: "center" }}
                // justifyContent="space-between"
                spacing={1.5}
                sx={{
                    px: 2,
                    py: 1.5,
                    borderBottom: "1px solid #e2e8f0",
                    justifyContent: "space-between"
                }}
            >
                {/* Directory Heading - Left */}
                <Box>
                    <Typography
                        sx={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: "#1e293b",
                        }}
                    >
                        Appointment Type Directory
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 11,
                            color: "#94a3b8",
                            mt: 0.25,
                        }}
                    >
                        Manage and maintain appointment type master records
                    </Typography>
                </Box>

                {/* Search + Refresh - Right */}
                <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    justifyContent="flex-end"
                    sx={{
                        width: { xs: "100%", sm: "auto" },
                    }}
                >
                    <TextField
                        size="small"
                        placeholder="Search name, code or description..."
                        value={search}
                        onChange={(event) =>
                            onSearchChange(event.target.value)
                        }
                        sx={{
                            width: { xs: "100%", sm: 280 },
                            "& .MuiOutlinedInput-root": {
                                bgcolor: "#f8fafc",
                                borderRadius: 2,
                                fontSize: 12,
                                height: 36,
                            },
                        }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchRoundedIcon
                                            sx={{
                                                fontSize: 18,
                                                color: "#94a3b8",
                                            }}
                                        />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    <Tooltip title="Refresh list">
                        <IconButton
                            size="small"
                            onClick={onRefresh}
                            disabled={loading}
                            sx={{
                                width: 36,
                                height: 36,
                                flexShrink: 0,
                                border: "1px solid #e2e8f0",
                                borderRadius: 2,
                                color: "#64748b",
                                "&:hover": {
                                    bgcolor: "#f1f5f9",
                                },
                            }}
                        >
                            <RefreshRoundedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            </Stack>

            {/* Table */}
            <TableContainer sx={{ overflowX: "auto" }}>
                <Table size="small" sx={{ minWidth: 850 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell
                                align="center"
                                sx={{ ...headerCellSx, width: 65 }}
                            >
                                S.No.
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Appointment Type
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Type Code
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Description
                            </TableCell>

                            <TableCell
                                align="center"
                                sx={headerCellSx}
                            >
                                Duration
                            </TableCell>

                            <TableCell
                                align="center"
                                sx={headerCellSx}
                            >
                                Status
                            </TableCell>

                            <TableCell
                                align="center"
                                sx={headerCellSx}
                            >
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    align="center"
                                    sx={{ py: 6 }}
                                >
                                    <CircularProgress
                                        size={26}
                                        thickness={4}
                                    />

                                    <Typography
                                        sx={{
                                            mt: 1.5,
                                            fontSize: 12,
                                            color: "#64748b",
                                        }}
                                    >
                                        Loading appointment types...
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : appointmentTypes.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    align="center"
                                    sx={{ py: 6 }}
                                >
                                    <Avatar
                                        variant="rounded"
                                        sx={{
                                            width: 46,
                                            height: 46,
                                            mx: "auto",
                                            mb: 1.5,
                                            bgcolor: "#f1f5f9",
                                            color: "#94a3b8",
                                        }}
                                    >
                                        <SearchRoundedIcon />
                                    </Avatar>

                                    <Typography
                                        sx={{
                                            fontSize: 13,
                                            fontWeight: 650,
                                            color: "#475569",
                                        }}
                                    >
                                        No appointment types found
                                    </Typography>

                                    <Typography
                                        sx={{
                                            fontSize: 11,
                                            color: "#94a3b8",
                                            mt: 0.5,
                                        }}
                                    >
                                        Try another search keyword or add a new appointment type.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            appointmentTypes.map((item, index) => (
                                <TableRow
                                    key={item.id}
                                    hover
                                    sx={{
                                        transition: "background-color 0.15s",
                                        "&:hover": {
                                            bgcolor: "#f8fafc",
                                        },
                                        "&:last-child td": {
                                            borderBottom: 0,
                                        },
                                    }}
                                >
                                    {/* S.No. */}
                                    <TableCell
                                        align="center"
                                        sx={bodyCellSx}
                                    >
                                        <Typography
                                            sx={{
                                                fontSize: 11,
                                                fontWeight: 600,
                                                color: "#94a3b8",
                                            }}
                                        >
                                            {index + 1}
                                        </Typography>
                                    </TableCell>

                                    {/* Appointment Type */}
                                    <TableCell sx={bodyCellSx}>
                                        <Stack
                                            direction="row"
                                            alignItems="center"
                                            spacing={1.2}
                                            minWidth={170}
                                        >
                                            <Avatar
                                                variant="rounded"
                                                sx={{
                                                    width: 34,
                                                    height: 34,
                                                    bgcolor: item.is_active
                                                        ? "#eff6ff"
                                                        : "#f1f5f9",
                                                    color: item.is_active
                                                        ? "#2563eb"
                                                        : "#94a3b8",
                                                    borderRadius: 1.8,
                                                }}
                                            >
                                                <CalendarMonthRoundedIcon
                                                    sx={{ fontSize: 17 }}
                                                />
                                            </Avatar>

                                            <Box minWidth={0}>
                                                <Typography
                                                    sx={{
                                                        fontSize: 12,
                                                        fontWeight: 700,
                                                        color: "#1e293b",
                                                    }}
                                                    noWrap
                                                >
                                                    {item.type_name || "—"}
                                                </Typography>

                                                <Typography
                                                    sx={{
                                                        fontSize: 10,
                                                        color: "#94a3b8",
                                                        mt: 0.2,
                                                    }}
                                                >
                                                    Appointment category
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </TableCell>

                                    {/* Type Code */}
                                    <TableCell sx={bodyCellSx}>
                                        <Chip
                                            size="small"
                                            label={item.type_code || "—"}
                                            sx={{
                                                height: 23,
                                                borderRadius: 1.2,
                                                bgcolor: "#f1f5f9",
                                                color: "#475569",
                                                fontFamily: "monospace",
                                                fontSize: 10,
                                                fontWeight: 650,
                                            }}
                                        />
                                    </TableCell>

                                    {/* Description */}
                                    <TableCell
                                        sx={{
                                            ...bodyCellSx,
                                            maxWidth: 260,
                                        }}
                                    >
                                        <Tooltip
                                            title={item.description || ""}
                                            placement="top"
                                        >
                                            <Typography
                                                sx={{
                                                    fontSize: 11,
                                                    color: "#64748b",
                                                    maxWidth: 260,
                                                }}
                                                noWrap
                                            >
                                                {item.description || "—"}
                                            </Typography>
                                        </Tooltip>
                                    </TableCell>

                                    {/* Duration */}
                                    <TableCell
                                        align="center"
                                        sx={bodyCellSx}
                                    >
                                        <Chip
                                            icon={
                                                <AccessTimeRoundedIcon
                                                    sx={{
                                                        fontSize: "14px !important",
                                                    }}
                                                />
                                            }
                                            label={`${item.default_duration_minutes} min`}
                                            size="small"
                                            sx={{
                                                height: 25,
                                                borderRadius: 1.5,
                                                bgcolor: "#eef2ff",
                                                color: "#4338ca",
                                                fontSize: 10.5,
                                                fontWeight: 700,
                                                "& .MuiChip-icon": {
                                                    color: "#6366f1",
                                                    ml: 0.75,
                                                },
                                            }}
                                        />
                                    </TableCell>

                                    {/* Status */}
                                    <TableCell
                                        align="center"
                                        sx={bodyCellSx}
                                    >
                                        <Chip
                                            size="small"
                                            label={
                                                item.is_active
                                                    ? "Active"
                                                    : "Inactive"
                                            }
                                            sx={{
                                                height: 23,
                                                minWidth: 65,
                                                borderRadius: 1.5,
                                                fontSize: 10,
                                                fontWeight: 700,
                                                bgcolor: item.is_active
                                                    ? "#dcfce7"
                                                    : "#f1f5f9",
                                                color: item.is_active
                                                    ? "#15803d"
                                                    : "#64748b",
                                            }}
                                        />
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell
                                        align="center"
                                        sx={bodyCellSx}
                                    >
                                        <Stack
                                            direction="row"
                                            alignItems="center"
                                            justifyContent="center"
                                            spacing={0.5}
                                        >
                                            <Tooltip title="View details">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => onView(item)}
                                                    sx={{
                                                        ...actionButtonSx,
                                                        color: "#64748b",
                                                    }}
                                                >
                                                    <VisibilityRoundedIcon
                                                        sx={{ fontSize: 17 }}
                                                    />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Edit appointment type">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => onEdit(item)}
                                                    sx={{
                                                        ...actionButtonSx,
                                                        color: "#2563eb",
                                                        "&:hover": {
                                                            bgcolor: "#eff6ff",
                                                        },
                                                    }}
                                                >
                                                    <EditRoundedIcon
                                                        sx={{ fontSize: 17 }}
                                                    />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip
                                                title={
                                                    item.is_active
                                                        ? "Deactivate"
                                                        : "Activate"
                                                }
                                            >
                                                <IconButton
                                                    size="small"
                                                    onClick={() =>
                                                        onToggleStatus(item)
                                                    }
                                                    sx={{
                                                        ...actionButtonSx,
                                                        color: item.is_active
                                                            ? "#dc2626"
                                                            : "#16a34a",
                                                        "&:hover": {
                                                            bgcolor: item.is_active
                                                                ? "#fef2f2"
                                                                : "#f0fdf4",
                                                        },
                                                    }}
                                                >
                                                    <PowerSettingsNewRoundedIcon
                                                        sx={{ fontSize: 17 }}
                                                    />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Paper>
    );
};

export default AppointmentTypeTable;
