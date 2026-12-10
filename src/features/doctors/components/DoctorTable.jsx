
import {
    Avatar,
    Box,
    Chip,
    IconButton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    Tooltip,
    Typography,
} from "@mui/material";

import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";

const headerCellSx = {
    bgcolor: "#f8fafc",
    color: "#64748b",
    fontSize: 11,
    fontWeight: 750,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    whiteSpace: "nowrap",
    py: 1.8,
    borderBottom: "1px solid #e8edf3",
};

const bodyCellSx = {
    py: 1.8,
    borderBottom: "1px solid #f1f5f9",
    color: "#334155",
};

const actionButtonSx = {
    width: 32,
    height: 32,
    borderRadius: 1.5,
    color: "#64748b",
    "&:hover": {
        bgcolor: "#f1f5f9",
        color: "#0f766e",
    },
};

export default function DoctorTable({
    doctors = [],
    page,
    rowsPerPage,
    onPageChange,
    onRowsPerPageChange,
    onView,
    onEdit,
    onDelete,
    onToggleStatus,
}) {
    const visibleDoctors = doctors.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    return (
        <Box>
            <TableContainer sx={{ overflowX: "auto" }}>
                <Table
                    sx={{
                        minWidth: 950,
                        borderCollapse: "separate",
                        borderSpacing: 0,
                    }}
                >
                    {/* Table header */}
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ ...headerCellSx, pl: 3 }}>
                                Doctor
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Registration No.
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Specialization
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Qualification
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Experience
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Status
                            </TableCell>

                            <TableCell
                                align="right"
                                sx={{ ...headerCellSx, pr: 3 }}
                            >
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    {/* Table body */}
                    <TableBody>
                        {visibleDoctors.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    align="center"
                                    sx={{
                                        py: 8,
                                        borderBottom: 0,
                                    }}
                                >
                                    <Stack
                                        alignItems="center"
                                        spacing={1.5}
                                    >
                                        <Box
                                            sx={{
                                                width: 54,
                                                height: 54,
                                                borderRadius: "50%",
                                                bgcolor: "#f1f5f9",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                color: "#94a3b8",
                                            }}
                                        >
                                            <VisibilityRoundedIcon fontSize="large" />
                                        </Box>

                                        <Typography
                                            fontWeight={700}
                                            color="#334155"
                                            fontSize={14}
                                        >
                                            No doctors found
                                        </Typography>

                                        <Typography
                                            color="#94a3b8"
                                            fontSize={12}
                                        >
                                            Try changing your search or add a new doctor.
                                        </Typography>
                                    </Stack>
                                </TableCell>
                            </TableRow>
                        ) : (
                            visibleDoctors.map((doctor) => (
                                <TableRow
                                    key={doctor.id}
                                    hover
                                    sx={{
                                        transition: "background-color 0.15s ease",
                                        "&:hover": {
                                            bgcolor: "#f8fafc",
                                        },
                                        "&:last-child td": {
                                            borderBottom: 0,
                                        },
                                    }}
                                >
                                    {/* Doctor details */}
                                    <TableCell sx={{ ...bodyCellSx, pl: 3 }}>
                                        <Stack
                                            direction="row"
                                            spacing={1.5}
                                            alignItems="center"
                                            minWidth={190}
                                        >
                                            <Avatar
                                                src={doctor.profile_photo || undefined}
                                                alt={doctor.full_name}
                                                sx={{
                                                    width: 42,
                                                    height: 42,
                                                    bgcolor: "#e0f2f1",
                                                    color: "#0f766e",
                                                    fontWeight: 700,
                                                    fontSize: 15,
                                                    border: "2px solid #ffffff",
                                                    boxShadow: "0 0 0 1px #e2e8f0",
                                                }}
                                            >
                                                {doctor.full_name
                                                    ?.charAt(0)
                                                    ?.toUpperCase()}
                                            </Avatar>

                                            <Box minWidth={0}>
                                                <Typography
                                                    fontSize={13}
                                                    fontWeight={700}
                                                    color="#172554"
                                                    noWrap
                                                >
                                                    {doctor.full_name || "—"}
                                                </Typography>

                                                <Typography
                                                    fontSize={11}
                                                    color="#64748b"
                                                    noWrap
                                                >
                                                    {doctor.email || "—"}
                                                </Typography>

                                                <Typography
                                                    fontSize={10}
                                                    color="#94a3b8"
                                                    fontWeight={600}
                                                    mt={0.3}
                                                >
                                                    {doctor.doctor_id || "—"}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </TableCell>

                                    {/* Registration */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            fontWeight={600}
                                            color="#334155"
                                            whiteSpace="nowrap"
                                        >
                                            {doctor.registration_number || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* Specialization */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            color="#475569"
                                            maxWidth={160}
                                        >
                                            {doctor.specialization || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* Qualification */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            color="#475569"
                                            maxWidth={150}
                                        >
                                            {doctor.qualification || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* Experience */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            fontWeight={600}
                                            color="#334155"
                                            whiteSpace="nowrap"
                                        >
                                            {doctor.experience_years != null &&
                                                doctor.experience_years !== ""
                                                ? `${doctor.experience_years} years`
                                                : "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* Status */}
                                    <TableCell sx={bodyCellSx}>
                                        <Chip
                                            label={
                                                doctor.is_active
                                                    ? "Active"
                                                    : "Inactive"
                                            }
                                            size="small"
                                            icon={
                                                <Box
                                                    component="span"
                                                    sx={{
                                                        width: 6,
                                                        height: 6,
                                                        borderRadius: "50%",
                                                        bgcolor: doctor.is_active
                                                            ? "#059669"
                                                            : "#94a3b8",
                                                        ml: "8px !important",
                                                    }}
                                                />
                                            }
                                            sx={{
                                                height: 25,
                                                borderRadius: 1.5,
                                                bgcolor: doctor.is_active
                                                    ? "#ecfdf5"
                                                    : "#f1f5f9",
                                                color: doctor.is_active
                                                    ? "#047857"
                                                    : "#64748b",
                                                fontSize: 11,
                                                fontWeight: 700,
                                                border: "1px solid",
                                                borderColor: doctor.is_active
                                                    ? "#d1fae5"
                                                    : "#e2e8f0",
                                                "& .MuiChip-icon": {
                                                    mr: 0.5,
                                                },
                                                "& .MuiChip-label": {
                                                    px: 1,
                                                },
                                            }}
                                        />
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell
                                        align="right"
                                        sx={{ ...bodyCellSx, pr: 3 }}
                                    >
                                        <Stack
                                            direction="row"
                                            justifyContent="flex-end"
                                            spacing={0.5}
                                        >
                                            <Tooltip title="View doctor" arrow>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => onView(doctor)}
                                                    sx={actionButtonSx}
                                                >
                                                    <VisibilityRoundedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Edit doctor" arrow>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => onEdit(doctor)}
                                                    sx={{
                                                        ...actionButtonSx,
                                                        "&:hover": {
                                                            bgcolor: "#eff6ff",
                                                            color: "#2563eb",
                                                        },
                                                    }}
                                                >
                                                    <EditRoundedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip
                                                title={
                                                    doctor.is_active
                                                        ? "Deactivate doctor"
                                                        : "Activate doctor"
                                                }
                                                arrow
                                            >
                                                <IconButton
                                                    size="small"
                                                    onClick={() =>
                                                        onToggleStatus(doctor)
                                                    }
                                                    sx={{
                                                        ...actionButtonSx,
                                                        color: doctor.is_active
                                                            ? "#d97706"
                                                            : "#059669",
                                                        "&:hover": {
                                                            bgcolor: doctor.is_active
                                                                ? "#fffbeb"
                                                                : "#ecfdf5",
                                                        },
                                                    }}
                                                >
                                                    {doctor.is_active ? (
                                                        <BlockRoundedIcon fontSize="small" />
                                                    ) : (
                                                        <CheckCircleOutlineRoundedIcon fontSize="small" />
                                                    )}
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Delete doctor" arrow>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => onDelete(doctor)}
                                                    sx={{
                                                        ...actionButtonSx,
                                                        "&:hover": {
                                                            bgcolor: "#fef2f2",
                                                            color: "#dc2626",
                                                        },
                                                    }}
                                                >
                                                    <DeleteOutlineRoundedIcon fontSize="small" />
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

            {/* Pagination */}
            <Box
                sx={{
                    borderTop: "1px solid #eef2f6",
                    bgcolor: "#fbfcfe",
                }}
            >
                <TablePagination
                    component="div"
                    count={doctors.length}
                    page={page}
                    onPageChange={onPageChange}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={onRowsPerPageChange}
                    rowsPerPageOptions={[5, 10, 25]}
                    sx={{
                        color: "#64748b",
                        "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
                            fontSize: 12,
                        },
                        "& .MuiTablePagination-select": {
                            fontSize: 12,
                        },
                        "& .MuiIconButton-root": {
                            borderRadius: 1.5,
                        },
                    }}
                />
            </Box>
        </Box>
    );
}
