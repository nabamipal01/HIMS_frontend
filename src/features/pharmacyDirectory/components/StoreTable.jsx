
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
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";

const StoreTable = ({
    stores = [],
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
                            Storage Location
                        </TableCell>

                        <TableCell sx={{ fontWeight: 700 }}>
                            Store Code
                        </TableCell>

                        <TableCell sx={{ fontWeight: 700 }}>
                            Store Type
                        </TableCell>

                        <TableCell sx={{ fontWeight: 700 }}>
                            Location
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
                    {stores.map((store) => (
                        <TableRow key={store.id} hover>
                            <TableCell>
                                <Box
                                    display="flex"
                                    alignItems="center"
                                    gap={1.5}
                                >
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
                                        <WarehouseRoundedIcon fontSize="small" />
                                    </Box>

                                    <Typography
                                        variant="body2"
                                        fontWeight={600}
                                    >
                                        {store.store_name || "—"}
                                    </Typography>
                                </Box>
                            </TableCell>

                            <TableCell>
                                {store.store_code || "—"}
                            </TableCell>

                            <TableCell>
                                {store.store_type || "—"}
                            </TableCell>

                            <TableCell>
                                {store.store_location || "—"}
                            </TableCell>

                            <TableCell align="center">
                                <Box
                                    display="flex"
                                    justifyContent="center"
                                    gap={0.5}
                                >
                                    <Tooltip title="View storage location">
                                        <IconButton
                                            size="small"
                                            color="primary"
                                            onClick={() => onView?.(store)}
                                        >
                                            <VisibilityRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Edit storage location">
                                        <IconButton
                                            size="small"
                                            color="primary"
                                            onClick={() => onEdit?.(store)}
                                        >
                                            <EditRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Deactivate storage location">
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => onDeactivate?.(store)}
                                        >
                                            <DeleteOutlineRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                            </TableCell>
                        </TableRow>
                    ))}

                    {stores.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} align="center">
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    py={4}
                                >
                                    No storage locations found.
                                </Typography>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default StoreTable;
