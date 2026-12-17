
import {
    Box,
    IconButton,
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
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import FactoryRoundedIcon from "@mui/icons-material/FactoryRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";

const ManufacturerTable = ({
    manufacturers = [],
    onView,
    onEdit,
    onDeactivate,
}) => {
    return (
        <TableContainer>
            <Table sx={{ minWidth: 750 }}>
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>
                            Manufacturer
                        </TableCell>

                        <TableCell sx={{ fontWeight: 700 }}>
                            Manufacturer Code
                        </TableCell>

                        <TableCell sx={{ fontWeight: 700 }}>
                            Contact Person
                        </TableCell>

                        <TableCell sx={{ fontWeight: 700 }}>
                            Phone
                        </TableCell>

                        <TableCell
                            align="center"
                            sx={{ fontWeight: 700 }}
                        >
                            Actions
                        </TableCell>
                    </TableRow>
                </TableHead>

                <TableBody>
                    {manufacturers.map((manufacturer) => (
                        <TableRow
                            key={manufacturer.id}
                            hover
                        >
                            <TableCell>
                                <Box display="flex" alignItems="center" gap={1.5}>
                                    <Box
                                        sx={{
                                            width: 38,
                                            height: 38,
                                            borderRadius: 2,
                                            bgcolor: "primary.50",
                                            color: "primary.main",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <FactoryRoundedIcon fontSize="small" />
                                    </Box>

                                    <Typography
                                        variant="body2"
                                        fontWeight={600}
                                    >
                                        {manufacturer.manufacturer_name || "—"}
                                    </Typography>
                                </Box>
                            </TableCell>

                            <TableCell>
                                {manufacturer.manufacturer_code || "—"}
                            </TableCell>

                            <TableCell>
                                {manufacturer.contact_person || "—"}
                            </TableCell>

                            <TableCell>
                                {manufacturer.phone || "—"}
                            </TableCell>

                            <TableCell align="center">
                                <Box
                                    display="flex"
                                    justifyContent="center"
                                    gap={0.5}
                                >
                                    {/* View */}
                                    <Tooltip title="View manufacturer">
                                        <IconButton
                                            size="small"
                                            color="primary"
                                            onClick={() => onView?.(manufacturer)}
                                        >
                                            <VisibilityRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>

                                    {/* Edit */}
                                    <Tooltip title="Edit manufacturer">
                                        <IconButton
                                            size="small"
                                            color="primary"
                                            onClick={() => onEdit?.(manufacturer)}
                                        >
                                            <EditRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>

                                    {/* Deactivate */}
                                    <Tooltip title="Deactivate manufacturer">
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => onDeactivate?.(manufacturer)}
                                        >
                                            <DeleteOutlineRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                            </TableCell>
                        </TableRow>
                    ))}

                    {manufacturers.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} align="center">
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    py={4}
                                >
                                    No manufacturers found.
                                </Typography>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default ManufacturerTable;
