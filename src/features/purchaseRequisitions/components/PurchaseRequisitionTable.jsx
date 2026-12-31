
import {
    Box,
    CircularProgress,
    IconButton,
    Link,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";

import {
    AssignmentOutlined,
    DeleteOutlined,
    EditNoteOutlined,
    VisibilityOutlined,
} from "@mui/icons-material";

import { CommonTable } from "../../../components/common";
import { formatDate } from "../../../services/utils/formatters";

export const PurchaseRequisitionTable = ({
    loading,
    filteredRequisitions,
    handleView,
    handleReviewClick,
    handleDeactivateClick,
    ITEM_TYPE_LABELS,
    StatusChip,
    PriorityChip,
}) => {
    // -----------------------------------------------------
    // Loading State
    // -----------------------------------------------------

    if (loading) {
        return (
            <Box
                sx={{
                    minHeight: 250,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1.5,
                }}
            >
                <CircularProgress
                    size={28}
                    thickness={4}
                />

                <Typography
                    sx={{
                        color: "text.secondary",
                        fontSize: 12.5,
                    }}
                >
                    Loading purchase requisitions...
                </Typography>
            </Box>
        );
    }

    // -----------------------------------------------------
    // Table Columns
    // -----------------------------------------------------

    const columns = [
        {
            key: "serial",
            label: "S.No.",
            align: "center",
            width: 65,
            render: (_, index) => (
                <Typography
                    sx={{
                        color: "text.secondary",
                        fontSize: 12,
                        fontWeight: 500,
                    }}
                >
                    {index + 1}
                </Typography>
            ),
        },
        {
            key: "pr_number",
            label: "PR Number",
            width: 150,
            bodySx: {
                whiteSpace: "nowrap",
            },
            render: (item) => (
                <Link
                    component="button"
                    type="button"
                    underline="hover"
                    onClick={() => handleView(item)}
                    sx={{
                        p: 0,
                        border: 0,
                        bgcolor: "transparent",
                        color: "primary.main",
                        fontSize: 12.5,
                        fontWeight: 700,
                        letterSpacing: 0.1,
                        whiteSpace: "nowrap",
                        textAlign: "left",
                        cursor: "pointer",
                        "&:hover": {
                            color: "primary.dark",
                        },
                        "&:focus-visible": {
                            outline: "2px solid",
                            outlineColor: "primary.main",
                            outlineOffset: 3,
                            borderRadius: 0.5,
                        },
                    }}
                >
                    {item.pr_number}
                </Link>
            ),
        },
        {
            key: "item_type",
            label: "Item Type",
            width: 150,
            bodySx: {
                whiteSpace: "nowrap",
                fontSize: 12.5,
            },
            render: (item) => (
                <Typography
                    sx={{
                        color: "text.primary",
                        fontSize: 12.5,
                        whiteSpace: "nowrap",
                    }}
                >
                    {ITEM_TYPE_LABELS[item.item_type] || item.item_type}
                </Typography>
            ),
        },
        {
            key: "requested_by_name",
            label: "Requested By",
            width: 150,
            render: (item) => (
                <Typography
                    sx={{
                        color: "text.primary",
                        fontSize: 12.5,
                    }}
                >
                    {item.requested_by_name || "-"}
                </Typography>
            ),
        },
        {
            key: "request_date",
            label: "Request Date",
            width: 120,
            bodySx: {
                whiteSpace: "nowrap",
            },
            render: (item) => (
                <Typography
                    sx={{
                        color: "text.secondary",
                        fontSize: 12,
                        whiteSpace: "nowrap",
                    }}
                >
                    {formatDate(item.request_date)}
                </Typography>
            ),
        },
        {
            key: "required_date",
            label: "Required Date",
            width: 120,
            bodySx: {
                whiteSpace: "nowrap",
            },
            render: (item) => (
                <Typography
                    sx={{
                        color: "text.secondary",
                        fontSize: 12,
                        whiteSpace: "nowrap",
                    }}
                >
                    {formatDate(item.required_date)}
                </Typography>
            ),
        },
        {
            key: "total_items",
            label: "Items",
            align: "center",
            width: 75,
            render: (item) => (
                <Box
                    sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minWidth: 30,
                        px: 1,
                        py: 0.4,
                        borderRadius: 1.5,
                        bgcolor: "action.hover",
                        color: "text.secondary",
                        fontSize: 11.5,
                        fontWeight: 700,
                    }}
                >
                    {item.total_items ?? 0}
                </Box>
            ),
        },
        {
            key: "priority",
            label: "Priority",
            align: "center",
            width: 95,
            render: (item) => (
                <PriorityChip priority={item.priority} />
            ),
        },
        {
            key: "status",
            label: "Status",
            align: "center",
            width: 100,
            render: (item) => (
                <StatusChip status={item.status} />
            ),
        },
        {
            key: "actions",
            label: "Actions",
            align: "center",
            width: 130,
            render: (item) => (
                <Stack
                    sx={{
                        flexDirection: "row",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 0.5,
                    }}
                >
                    <Tooltip title="View Details">
                        <IconButton
                            size="small"
                            color="primary"
                            aria-label={`View ${item.pr_number}`}
                            onClick={() => handleView(item)}
                            sx={{
                                width: 30,
                                height: 30,
                            }}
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
                                aria-label={`Review ${item.pr_number}`}
                                onClick={() => handleReviewClick(item)}
                                sx={{
                                    width: 30,
                                    height: 30,
                                }}
                            >
                                <EditNoteOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}

                    <Tooltip title="Deactivate">
                        <IconButton
                            size="small"
                            color="error"
                            aria-label={`Deactivate ${item.pr_number}`}
                            onClick={() => handleDeactivateClick(item)}
                            sx={{
                                width: 30,
                                height: 30,
                            }}
                        >
                            <DeleteOutlined fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            ),
        },
    ];

    // -----------------------------------------------------
    // Render Common Table
    // -----------------------------------------------------

    return (
        <CommonTable
            columns={columns}
            rows={filteredRequisitions}
            rowKey="id"
            minWidth={1050}
            emptyTitle="No purchase requisitions found"
            emptyDescription="Try changing your search or filters."
            emptyIcon={<AssignmentOutlined />}
        />
    );
};
