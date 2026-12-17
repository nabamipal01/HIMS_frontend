
import {
    Box,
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
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";

function SupplierTable({
    suppliers = [],
    onView,
    onEdit,
    onDeactivate,
}) {
    return (
        <Box>
            <TableContainer sx={{ overflowX: "auto" }}>
                <Table sx={{ minWidth: 650 }}>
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
                            <TableCell>Suppliers</TableCell>
                            <TableCell>Contact Person</TableCell>
                            <TableCell align="center">Action</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {suppliers.length > 0 ? (
                            suppliers.map((supplier) => (
                                <TableRow
                                    key={supplier.id}
                                    hover
                                    sx={{
                                        "& td": {
                                            borderColor: "divider",
                                            py: 1.8,
                                        },
                                    }}
                                >
                                    <TableCell>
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
                                                    bgcolor: "primary.50",
                                                    color: "primary.main",
                                                    display: "grid",
                                                    placeItems: "center",
                                                }}
                                            >
                                                <BusinessRoundedIcon />
                                            </Box>

                                            <Typography
                                                fontWeight={700}
                                                fontSize={13}
                                            >
                                                {supplier.supplier_name || "Unnamed Supplier"}
                                            </Typography>
                                        </Stack>
                                    </TableCell>

                                    <TableCell>
                                        <Typography fontSize={13}>
                                            {supplier.contact_person || "—"}
                                        </Typography>
                                    </TableCell>

                                    <TableCell align="center">
                                        <Stack
                                            direction="row"
                                            spacing={0.5}
                                            alignItems="center"
                                            justifyContent="center"
                                            sx={{
                                                width: "fit-content",
                                                mx: "auto",
                                            }}
                                        >
                                            <Tooltip title="View supplier">
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    onClick={() => onView?.(supplier)}
                                                >
                                                    <VisibilityRoundedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Edit supplier">
                                                <IconButton
                                                    size="small"
                                                    color="secondary"
                                                    onClick={() => onEdit?.(supplier)}
                                                >
                                                    <EditRoundedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Deactivate supplier">
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => onDeactivate?.(supplier)}
                                                >
                                                    <DeleteOutlineRoundedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={3}>
                                    <Box py={7} textAlign="center">
                                        <BusinessRoundedIcon
                                            sx={{
                                                fontSize: 42,
                                                color: "text.disabled",
                                                mb: 1,
                                            }}
                                        />

                                        <Typography fontWeight={600} fontSize={14}>
                                            No suppliers found
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Try changing your search criteria.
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

export default SupplierTable;
