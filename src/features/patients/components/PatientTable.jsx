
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
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import LocalHospitalRoundedIcon from "@mui/icons-material/LocalHospitalRounded";

import { useState } from "react";

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function PatientTable({ patients, onView }) {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const handlePageChange = (event, newPage) => {
        setPage(newPage);
    };

    const handleRowsPerPageChange = (event) => {
        setRowsPerPage(Number(event.target.value));
        setPage(0);
    };

    const visiblePatients = patients.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    return (
        <Box>
            <TableContainer>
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
                            <TableCell>Status</TableCell>
                            <TableCell align="center">Action</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {visiblePatients.length > 0 ? (
                            visiblePatients.map((patient) => (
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
                                    <TableCell>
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
                                                }}
                                            >
                                                <PersonRoundedIcon />
                                            </Avatar>

                                            <Box>
                                                <Typography
                                                    fontWeight={700}
                                                    fontSize={13}
                                                >
                                                    {patient.full_name || "Unnamed Patient"}
                                                </Typography>

                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    Patient #{patient.id}
                                                </Typography>
                                            </Box>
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

                                    {/* Status */}
                                    <TableCell>
                                        <Chip
                                            label={
                                                patient.is_active
                                                    ? "Active"
                                                    : "Inactive"
                                            }
                                            size="small"
                                            color={
                                                patient.is_active
                                                    ? "success"
                                                    : "default"
                                            }
                                            sx={{
                                                minWidth: 76,
                                                fontWeight: 600,
                                            }}
                                        />
                                    </TableCell>

                                    {/* Action */}
                                    <TableCell align="center">
                                        <Tooltip title="View patient">
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                onClick={() => onView(patient)}
                                            >
                                                <VisibilityRoundedIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7}>
                                    <Box
                                        py={7}
                                        textAlign="center"
                                    >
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

            <TablePagination
                component="div"
                count={patients.length}
                page={page}
                onPageChange={handlePageChange}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleRowsPerPageChange}
                rowsPerPageOptions={[5, 10, 25, 50]}
            />
        </Box>
    );
}

export default PatientTable;
