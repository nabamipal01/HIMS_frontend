
import {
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
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";

function SupplierTable({
    suppliers = [],
    onView,
    onEdit,
    onDeactivate,
}) {
    const headerCellSx = {
        color: "text.secondary",
        fontWeight: 700,
        fontSize: 11.5,
        whiteSpace: "nowrap",
        borderBottom: "1px solid",
        borderColor: "divider",
        py: 1.5,
    };

    const bodyCellSx = {
        borderColor: "divider",
        py: 1.5,
        fontSize: 12,
    };

    return (
        <Box>
            <TableContainer sx={{ overflowX: "auto" }}>
                <Table sx={{ minWidth: 1100 }}>
                    <TableHead>
                        <TableRow
                            sx={{
                                backgroundColor: "action.hover",
                            }}
                        >
                            <TableCell sx={{ ...headerCellSx, width: 65 }}>
                                S.No.
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Supplier Code
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Supplier Name
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Vendor Type
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Contact Person
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Phone
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                Email
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                City
                            </TableCell>

                            <TableCell sx={headerCellSx}>
                                State
                            </TableCell>

                            <TableCell
                                align="center"
                                sx={headerCellSx}
                            >
                                Action
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {suppliers.length > 0 ? (
                            suppliers.map((supplier, index) => (
                                <TableRow
                                    key={supplier.id}
                                    hover
                                    sx={{
                                        "& td": {
                                            borderColor: "divider",
                                        },
                                        "&:last-child td": {
                                            borderBottom: 0,
                                        },
                                    }}
                                >
                                    {/* S.No. */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            fontWeight={500}
                                            color="text.secondary"
                                            textAlign="center"
                                        >
                                            {index + 1}
                                        </Typography>
                                    </TableCell>

                                    {/* Supplier Code */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            fontWeight={600}
                                            color="text.primary"
                                            whiteSpace="nowrap"
                                        >
                                            {supplier.supplier_code || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* Supplier Name */}
                                    <TableCell sx={bodyCellSx}>
                                        <Stack
                                            direction="row"
                                            spacing={1}
                                            alignItems="center"
                                        >
                                            <Box
                                                sx={{
                                                    width: 34,
                                                    height: 34,
                                                    flexShrink: 0,
                                                    borderRadius: 1.5,
                                                    bgcolor: "primary.50",
                                                    color: "primary.main",
                                                    display: "grid",
                                                    placeItems: "center",
                                                }}
                                            >
                                                <BusinessRoundedIcon
                                                    sx={{ fontSize: 19 }}
                                                />
                                            </Box>

                                            <Typography
                                                fontWeight={600}
                                                fontSize={12}
                                                color="text.primary"
                                                minWidth={130}
                                            >
                                                {supplier.supplier_name ||
                                                    "Unnamed Supplier"}
                                            </Typography>
                                        </Stack>
                                    </TableCell>

                                    {/* Vendor Type */}
                                    <TableCell sx={bodyCellSx}>
                                        <Chip
                                            label={supplier.vendor_type || "—"}
                                            size="small"
                                            color={
                                                supplier.vendor_type === "LISTED"
                                                    ? "success"
                                                    : supplier.vendor_type === "UNLISTED"
                                                        ? "default"
                                                        : "default"
                                            }
                                            variant="outlined"
                                            sx={{
                                                height: 23,
                                                fontSize: 10.5,
                                                fontWeight: 600,
                                                borderRadius: 1,
                                            }}
                                        />
                                    </TableCell>

                                    {/* Contact Person */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            color="text.primary"
                                            whiteSpace="nowrap"
                                        >
                                            {supplier.contact_person || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* Phone */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            whiteSpace="nowrap"
                                        >
                                            {supplier.phone || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* Email */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            color="text.secondary"
                                            sx={{
                                                maxWidth: 190,
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                            }}
                                            title={supplier.email || ""}
                                        >
                                            {supplier.email || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* City */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            whiteSpace="nowrap"
                                        >
                                            {supplier.city || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* State */}
                                    <TableCell sx={bodyCellSx}>
                                        <Typography
                                            fontSize={12}
                                            whiteSpace="nowrap"
                                        >
                                            {supplier.state || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell
                                        align="center"
                                        sx={bodyCellSx}
                                    >
                                        <Stack
                                            direction="row"
                                            spacing={0.25}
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
                                                    onClick={() =>
                                                        onView?.(supplier)
                                                    }
                                                >
                                                    <VisibilityRoundedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Edit supplier">
                                                <IconButton
                                                    size="small"
                                                    color="secondary"
                                                    onClick={() =>
                                                        onEdit?.(supplier)
                                                    }
                                                >
                                                    <EditRoundedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Deactivate supplier">
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() =>
                                                        onDeactivate?.(supplier)
                                                    }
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
                                <TableCell colSpan={10}>
                                    <Box py={7} textAlign="center">
                                        <BusinessRoundedIcon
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
