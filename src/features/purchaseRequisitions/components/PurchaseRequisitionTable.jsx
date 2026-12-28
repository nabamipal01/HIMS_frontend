import { Box, Chip, CircularProgress, IconButton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from "@mui/material"
import { formatDate } from "../../../services/utils/formatters"
import { AssignmentOutlined, DeleteOutlined, EditNoteOutlined, VisibilityOutlined } from "@mui/icons-material"

export const PurchaseRequisitionTable = ({
    loading,
    filteredRequisitions,
    handleView,
    handleReviewClick,
    handleDeactivateClick,
    ITEM_TYPE_LABELS,
    StatusChip,
    PriorityChip
}) => {
    return (
        <TableContainer sx={{ overflowX: "auto" }}>
            <Table
                size="small"
                sx={{
                    minWidth: 1050,
                    "& .MuiTableCell-root": {
                        borderColor: "#F1F5F9",
                    },
                }}
            >
                <TableHead>
                    <TableRow
                        sx={{
                            backgroundColor: "#F8FAFC",
                            "& th": {
                                fontWeight: 700,
                                color: "#64748B",
                                fontSize: 11.5,
                                whiteSpace: "nowrap",
                                py: 1.5,
                                backgroundColor: "#F8FAFC",
                                letterSpacing: 0.2,
                            },
                        }}
                    >
                        <TableCell align="center" width={65}>
                            S.No.
                        </TableCell>

                        <TableCell>PR Number</TableCell>

                        <TableCell>Item Type</TableCell>

                        <TableCell>Requested By</TableCell>

                        <TableCell>Request Date</TableCell>

                        <TableCell>Required Date</TableCell>

                        <TableCell align="center">
                            Items
                        </TableCell>

                        <TableCell align="center">
                            Priority
                        </TableCell>

                        <TableCell align="center">
                            Status
                        </TableCell>

                        <TableCell align="center" width={130}>
                            Actions
                        </TableCell>
                    </TableRow>
                </TableHead>

                <TableBody>
                    {loading ? (
                        <TableRow>
                            <TableCell colSpan={10} align="center">
                                <Box py={6}>
                                    <CircularProgress size={30} />

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        mt={1.5}
                                    >
                                        Loading purchase requisitions...
                                    </Typography>
                                </Box>
                            </TableCell>
                        </TableRow>
                    ) : filteredRequisitions.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={10} align="center">
                                <Box py={6}>
                                    <AssignmentOutlined
                                        sx={{
                                            fontSize: 42,
                                            color: "#94A3B8",
                                        }}
                                    />

                                    <Typography
                                        fontWeight={600}
                                        color="#334155"
                                        mt={1}
                                    >
                                        No purchase requisitions found
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        mt={0.5}
                                    >
                                        Try changing your search or filters.
                                    </Typography>
                                </Box>
                            </TableCell>
                        </TableRow>
                    ) : (
                        filteredRequisitions.map((item, index) => (
                            <TableRow
                                key={item.id}
                                hover
                                sx={{
                                    "& td": {
                                        py: 1.6,
                                        fontSize: 12.5,
                                        color: "#334155",
                                    },
                                    "&:hover": {
                                        backgroundColor: "#F8FAFC",
                                    },
                                    transition: "background-color 0.15s ease",
                                }}
                            >
                                <TableCell align="center">
                                    {index + 1}
                                </TableCell>

                                <TableCell>
                                    <Typography
                                        fontWeight={700}
                                        fontSize={12.5}
                                        color="#2563EB"
                                        sx={{ letterSpacing: 0.1 }}
                                    >
                                        {item.pr_number}
                                    </Typography>
                                </TableCell>

                                <TableCell>
                                    <Typography fontSize={12.5}>
                                        {ITEM_TYPE_LABELS[item.item_type] ||
                                            item.item_type}
                                    </Typography>
                                </TableCell>

                                <TableCell>
                                    {item.requested_by_name || "-"}
                                </TableCell>

                                <TableCell>
                                    {formatDate(item.request_date)}
                                </TableCell>

                                <TableCell>
                                    {formatDate(item.required_date)}
                                </TableCell>

                                <TableCell align="center">
                                    <Chip
                                        label={item.total_items ?? 0}
                                        size="small"
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: 11,
                                            height: 23,
                                            minWidth: 30,
                                            borderRadius: 1.5,
                                            color: "#475569",
                                            backgroundColor: "#F1F5F9",
                                        }}
                                    />
                                </TableCell>

                                <TableCell align="center">
                                    <PriorityChip
                                        priority={item.priority}
                                    />
                                </TableCell>

                                <TableCell align="center">
                                    <StatusChip status={item.status} />
                                </TableCell>

                                <TableCell align="center">
                                    <Stack
                                        direction="row"
                                        justifyContent="center"
                                        spacing={0.25}
                                    >
                                        <Tooltip title="View Details">
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                onClick={() =>
                                                    handleView(item)
                                                }
                                            >
                                                <VisibilityOutlined fontSize="small" />
                                            </IconButton>
                                        </Tooltip>

                                        {(item.status === "PENDING" ||
                                            item.status === "SUBMITTED") && (
                                                <Tooltip title="Review">
                                                    <IconButton
                                                        size="small"
                                                        color="success"
                                                        onClick={() =>
                                                            handleReviewClick(item)
                                                        }
                                                    >
                                                        <EditNoteOutlined fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}

                                        <Tooltip title="Deactivate">
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() =>
                                                    handleDeactivateClick(
                                                        item
                                                    )
                                                }
                                            >
                                                <DeleteOutlined fontSize="small" />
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
    )
}