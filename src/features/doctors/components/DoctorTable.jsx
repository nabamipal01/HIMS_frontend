
import {
    Avatar,
    Box,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    IconButton,
    Typography,
} from "@mui/material";

import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteIcon from "@mui/icons-material/Delete";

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
    onView,
    onEdit,
    onDelete,
}) {

    return (
        <Box>
            <TableContainer sx={{ overflowX: "auto" }}>
                <Table
                    sx={{
                        minWidth: 850,
                        borderCollapse: "separate",
                        borderSpacing: 0,
                    }}
                >
                    {/* Table header */}
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ ...headerCellSx, pl: 3 }}>
                                S.No.
                            </TableCell>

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

                            <TableCell
                                align="center"
                                sx={{ ...headerCellSx, pr: 3 }}
                            >
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    {/* Table body */}
                    <TableBody>
                        {doctors.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    align="center"
                                    sx={{
                                        py: 8,
                                        borderBottom: 0,
                                        textAlign: "center",
                                    }}
                                >
                                    <Stack
                                        direction="column"
                                        sx={{
                                            width: "100%",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            textAlign: "center",
                                        }}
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
                            doctors.map((doctor, index) => (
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

                                    {/* S.No. */}
                                    <TableCell sx={bodyCellSx} align="center">
                                        <Typography
                                            fontSize={12}
                                            fontWeight={600}
                                            color="#334155"
                                            whiteSpace="nowrap"
                                        >
                                            {index + 1}
                                        </Typography>
                                    </TableCell>

                                    {/* Doctor details */}
                                    <TableCell sx={{ ...bodyCellSx, pl: 2.5 }}>
                                        <Stack
                                            direction="row"
                                            spacing={1.25}
                                            alignItems="center"
                                            minWidth={180}
                                        >
                                            <Avatar
                                                src={doctor.profile_photo || undefined}
                                                alt={doctor.full_name}
                                                sx={{
                                                    width: 36,
                                                    height: 36,
                                                    bgcolor: "#e0f2f1",
                                                    color: "#0f766e",
                                                    fontWeight: 700,
                                                    fontSize: 13,
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {doctor.full_name?.charAt(0)?.toUpperCase()}
                                            </Avatar>

                                            <Box minWidth={0}>
                                                <Typography
                                                    sx={{
                                                        fontSize: 14,
                                                        fontWeight: 650,
                                                        color: "#1e293b",
                                                        lineHeight: 1.4,
                                                    }}
                                                    noWrap
                                                >
                                                    {doctor.full_name || "—"}
                                                </Typography>

                                                <Typography
                                                    sx={{
                                                        fontSize: 12,
                                                        color: "#64748b",
                                                        lineHeight: 1.4,
                                                        mt: 0.2,
                                                    }}
                                                    noWrap
                                                >
                                                    {doctor.email || "—"}
                                                </Typography>

                                                <Typography
                                                    sx={{
                                                        fontSize: 12,
                                                        color: "#94a3b8",
                                                        fontWeight: 600,
                                                        lineHeight: 1.4,
                                                        mt: 0.2,
                                                    }}
                                                    noWrap
                                                >
                                                    ID: {doctor.doctor_id || "—"}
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

                                    {/* Actions */}
                                    <TableCell
                                        align="center"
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

                                            <Tooltip title="Delete doctor" arrow>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => onDelete(doctor)}
                                                    sx={{
                                                        ...actionButtonSx,
                                                        "&:hover": {
                                                            bgcolor: "#fffbeb",
                                                            color: "#fc2509",
                                                        },
                                                    }}
                                                >
                                                    <DeleteIcon fontSize="small" />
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
        </Box>
    );
}
