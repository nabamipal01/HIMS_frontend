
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
    TableRow,
    Tooltip,
    Typography,
} from "@mui/material";

import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import LocalHospitalRoundedIcon from "@mui/icons-material/LocalHospitalRounded";

import { formatDate } from "../../../services/utils/formatters";

const bodyCellSx = {
    py: 1.8,
    borderBottom: "1px solid #f1f5f9",
    color: "#334155",
};

function PatientTable({ patients = [], onView, onEdit }) {
    return (
        <Box>
            <TableContainer sx={{ overflowX: "auto" }}>
                <Table sx={{ minWidth: 850 }}>
                    <TableHead>
                        <TableRow
                            sx={{
                                backgroundColor: "action.hover",
                                "& th": {
                                    color: "text.secondary",
                                    fontWeight: 700,
                                    fontSize: 12,
                                    whiteSpace: "nowrap",
                                    borderBottom: "1px solid",
                                    borderColor: "divider",
                                },
                            }}
                        >
                            <TableCell>Patient</TableCell>
                            <TableCell>Age / Gender</TableCell>
                            <TableCell>Blood Group</TableCell>
                            <TableCell>Registration Type</TableCell>
                            <TableCell>Registered On</TableCell>
                            <TableCell align="center">Action</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {patients.length > 0 ? (
                            patients.map((patient) => (
                                <TableRow
                                    key={patient.id}
                                    hover
                                    sx={{
                                        "& td": {
                                            borderColor: "divider",
                                            py: 1.8,
                                        },
                                    }}
                                >
                                    {/* Patient information */}
                                    <TableCell sx={{ ...bodyCellSx, verticalAlign: "middle" }}>
                                        <Stack
                                            direction="row"
                                            spacing={1.5}
                                            alignItems="center"
                                        >
                                            <Avatar
                                                src={patient.photo || undefined}
                                                alt={patient.full_name}
                                                sx={{
                                                    width: 42,
                                                    height: 42,
                                                    bgcolor: "primary.light",
                                                    color: "primary.dark",
                                                    flexShrink: 0,
                                                }}
                                            >
                                                <PersonRoundedIcon />
                                            </Avatar>

                                            <Typography
                                                fontWeight={700}
                                                fontSize={13}
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    lineHeight: 1.4,
                                                }}
                                            >
                                                {patient.full_name || "Unnamed Patient"}
                                            </Typography>
                                        </Stack>
                                    </TableCell>

                                    {/* Age and gender */}
                                    <TableCell>
                                        <Typography fontSize={13}>
                                            {patient.age != null
                                                ? `${patient.age} years`
                                                : "—"}
                                        </Typography>

                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                        >
                                            {patient.gender || "Unknown"}
                                        </Typography>
                                    </TableCell>

                                    {/* Blood group */}
                                    <TableCell>
                                        <Chip
                                            label={patient.blood_group || "Not specified"}
                                            size="small"
                                            variant="outlined"
                                            sx={{
                                                fontWeight: 600,
                                                borderRadius: 1.5,
                                            }}
                                        />
                                    </TableCell>

                                    {/* Registration type */}
                                    <TableCell>
                                        <Chip
                                            icon={
                                                <LocalHospitalRoundedIcon
                                                    sx={{ fontSize: 15 }}
                                                />
                                            }
                                            label={
                                                patient.registration_type === "EMERGENCY"
                                                    ? "Emergency"
                                                    : patient.registration_type === "STANDARD"
                                                        ? "Standard"
                                                        : patient.registration_type || "—"
                                            }
                                            size="small"
                                            color={
                                                patient.registration_type === "EMERGENCY"
                                                    ? "warning"
                                                    : "info"
                                            }
                                            variant="outlined"
                                            sx={{
                                                fontWeight: 600,
                                                borderRadius: 1.5,
                                            }}
                                        />
                                    </TableCell>

                                    {/* Registration date */}
                                    <TableCell>
                                        <Typography fontSize={13}>
                                            {formatDate(patient.created_at)}
                                        </Typography>
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell align="center">
                                        <Stack
                                            direction="row"
                                            spacing={0.5}
                                            justifyContent="center"
                                        >
                                            <Tooltip title="View patient">
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    onClick={() => onView?.(patient)}
                                                >
                                                    <VisibilityRoundedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Edit patient">
                                                <IconButton
                                                    size="small"
                                                    color="secondary"
                                                    onClick={() => onEdit?.(patient)}
                                                >
                                                    <EditRoundedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7}>
                                    <Box py={7} textAlign="center">
                                        <PersonRoundedIcon
                                            sx={{
                                                fontSize: 42,
                                                color: "text.disabled",
                                                mb: 1,
                                            }}
                                        />

                                        <Typography
                                            fontWeight={600}
                                            fontSize={14}
                                        >
                                            No patients found
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Try changing your search or filters.
                                        </Typography>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default PatientTable;
