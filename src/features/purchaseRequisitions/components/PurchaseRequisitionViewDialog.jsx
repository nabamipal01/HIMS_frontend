
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import ViewDialog from "../../../components/common/ViewDialog";

const PurchaseRequisitionViewDialog = ({
    open,
    onClose,
    requisition,
    loading,
    error,
    StatusChip,
    PriorityChip,
    SectionTitle,
    DetailField,
    ITEM_TYPE_LABELS,
    formatDate,
}) => {
    const activeItems =
        requisition?.items?.filter((item) => item.is_active) || [];

    const renderSummaryField = (label, value) => (
        <Box>
            <Typography
                sx={{
                    color: "text.secondary",
                    fontSize: 11.5,
                }}
            >
                {label}
            </Typography>

            <Typography
                sx={{
                    mt: 0.4,
                    color: "text.primary",
                    fontSize: 12.5,
                    whiteSpace: "pre-wrap",
                }}
            >
                {value || "-"}
            </Typography>
        </Box>
    );

    const renderRequestedItems = () => {
        if (activeItems.length === 0) {
            return (
                <Alert severity="info">
                    No active requisition items found.
                </Alert>
            );
        }

        return (
            <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                    overflowX: "auto",
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 2,
                }}
            >
                <Table
                    size="small"
                    sx={{ minWidth: 650 }}
                >
                    <TableHead>
                        <TableRow
                            sx={{
                                bgcolor: "background.default",
                                "& th": {
                                    py: 1.25,
                                    px: 1.5,
                                    borderBottom: 1,
                                    borderColor: "divider",
                                    color: "text.secondary",
                                    fontSize: 11.5,
                                    fontWeight: 700,
                                    whiteSpace: "nowrap",
                                },
                            }}
                        >
                            <TableCell width={55}>
                                S.No.
                            </TableCell>

                            <TableCell>
                                Item Details
                            </TableCell>

                            <TableCell align="right">
                                Quantity
                            </TableCell>

                            <TableCell>
                                Reason for Request
                            </TableCell>

                            <TableCell>
                                Remarks
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {activeItems.map((item, index) => {
                            const itemName =
                                item.medicine_name ||
                                item.inventory_item_name ||
                                "-";

                            const itemCode =
                                item.medicine_code ||
                                item.inventory_item_code ||
                                "-";

                            return (
                                <TableRow
                                    key={item.id}
                                    sx={{
                                        "& td": {
                                            py: 1.5,
                                            px: 1.5,
                                            borderBottom: 1,
                                            borderColor: "divider",
                                            color: "text.primary",
                                            fontSize: 12,
                                            verticalAlign: "top",
                                        },
                                        "&:last-child td": {
                                            borderBottom: 0,
                                        },
                                    }}
                                >
                                    <TableCell>
                                        {index + 1}
                                    </TableCell>

                                    <TableCell>
                                        <Typography
                                            sx={{
                                                color: "text.primary",
                                                fontSize: 12.5,
                                                fontWeight: 600,
                                            }}
                                        >
                                            {itemName}
                                        </Typography>

                                        <Typography
                                            sx={{
                                                mt: 0.3,
                                                color: "text.secondary",
                                                fontSize: 11,
                                            }}
                                        >
                                            {itemCode}
                                        </Typography>
                                    </TableCell>

                                    <TableCell align="right">
                                        <Typography
                                            sx={{
                                                color: "text.primary",
                                                fontSize: 12.5,
                                                fontWeight: 700,
                                            }}
                                        >
                                            {item.requested_quantity}
                                        </Typography>
                                    </TableCell>

                                    <TableCell>
                                        {item.reason_for_request || "-"}
                                    </TableCell>

                                    <TableCell>
                                        {item.remarks || "-"}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        );
    };

    return (
        <ViewDialog
            open={open}
            onClose={onClose}
            closeDisabled={loading}
            title="Purchase Requisition Details"
            subtitle={requisition?.pr_number}
            maxWidth="md"
            actions={
                <Button
                    onClick={onClose}
                    variant="outlined"
                    disabled={loading}
                    sx={{
                        px: 2,
                        borderRadius: 1.8,
                        fontSize: 12.5,
                        textTransform: "none",
                    }}
                >
                    Close
                </Button>
            }
        >
            {loading ? (
                <Stack
                    sx={{
                        minHeight: 220,
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 1.5,
                    }}
                >
                    <CircularProgress size={28} />

                    <Typography
                        sx={{
                            color: "text.secondary",
                            fontSize: 12.5,
                        }}
                    >
                        Loading requisition details...
                    </Typography>
                </Stack>
            ) : error ? (
                <Alert severity="error">
                    {error}
                </Alert>
            ) : requisition ? (
                <Stack sx={{ gap: 2.5 }}>
                    {/* Status and Priority */}

                    <Stack
                        sx={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 2,
                            p: 1.5,
                            border: 1,
                            borderColor: "divider",
                            borderRadius: 2,
                            bgcolor: "background.default",
                        }}
                    >
                        <Box>
                            <Typography
                                sx={{
                                    color: "text.secondary",
                                    fontSize: 11.5,
                                }}
                            >
                                Status
                            </Typography>

                            <Box sx={{ mt: 0.5 }}>
                                <StatusChip
                                    status={requisition.status}
                                />
                            </Box>
                        </Box>

                        <Box>
                            <Typography
                                sx={{
                                    color: "text.secondary",
                                    fontSize: 11.5,
                                }}
                            >
                                Priority
                            </Typography>

                            <Box sx={{ mt: 0.5 }}>
                                <PriorityChip
                                    priority={requisition.priority}
                                />
                            </Box>
                        </Box>
                    </Stack>

                    {/* Requisition Information */}

                    <Box>
                        <SectionTitle>
                            Requisition Information
                        </SectionTitle>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "repeat(3, minmax(0, 1fr))",
                                },
                                gap: 2,
                            }}
                        >
                            <DetailField
                                label="Item Type"
                                value={
                                    ITEM_TYPE_LABELS[
                                        requisition.item_type
                                    ] || requisition.item_type
                                }
                            />

                            <DetailField
                                label="Requested By"
                                value={requisition.requested_by_name}
                            />

                            <DetailField
                                label="Request Date"
                                value={formatDate(
                                    requisition.request_date
                                )}
                            />

                            <DetailField
                                label="Required Date"
                                value={formatDate(
                                    requisition.required_date
                                )}
                            />

                            <DetailField
                                label="Total Items"
                                value={requisition.total_items}
                            />

                            <DetailField
                                label="Reviewed By"
                                value={requisition.reviewed_by_name}
                            />
                        </Box>
                    </Box>

                    {/* Purpose and Remarks */}

                    <Box>
                        <SectionTitle>
                            Request Summary
                        </SectionTitle>

                        <Stack sx={{ gap: 1.5 }}>
                            {renderSummaryField(
                                "Purpose",
                                requisition.purpose
                            )}

                            {renderSummaryField(
                                "Remarks",
                                requisition.remarks
                            )}
                        </Stack>
                    </Box>

                    <Divider />

                    {/* Requested Items */}

                    <Box>
                        <Stack
                            sx={{
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1,
                                mb: 1.5,
                            }}
                        >
                            <SectionTitle>
                                Requested Items
                            </SectionTitle>

                            <Chip
                                label={`${activeItems.length} Items`}
                                size="small"
                                sx={{
                                    height: 23,
                                    borderRadius: 1.5,
                                    bgcolor: "primary.light",
                                    color: "primary.dark",
                                    fontSize: 11,
                                    fontWeight: 600,
                                }}
                            />
                        </Stack>

                        {renderRequestedItems()}
                    </Box>

                    {/* Review Information */}

                    {requisition.reviewed_at && (
                        <>
                            <Divider />

                            <Box>
                                <SectionTitle>
                                    Review Information
                                </SectionTitle>

                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: {
                                            xs: "1fr",
                                            sm: "repeat(2, minmax(0, 1fr))",
                                        },
                                        gap: 2,
                                    }}
                                >
                                    <DetailField
                                        label="Reviewed By"
                                        value={
                                            requisition.reviewed_by_name
                                        }
                                    />

                                    <DetailField
                                        label="Reviewed At"
                                        value={new Date(
                                            requisition.reviewed_at
                                        ).toLocaleString("en-IN")}
                                    />
                                </Box>

                                <Box sx={{ mt: 1.5 }}>
                                    {renderSummaryField(
                                        "Review Remarks",
                                        requisition.review_remarks
                                    )}
                                </Box>
                            </Box>
                        </>
                    )}
                </Stack>
            ) : null}
        </ViewDialog>
    );
};

export default PurchaseRequisitionViewDialog;
