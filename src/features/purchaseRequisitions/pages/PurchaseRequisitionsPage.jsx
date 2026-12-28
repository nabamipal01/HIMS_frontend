
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    IconButton,
    InputAdornment,
    MenuItem,
    Paper,
    Select,
    Snackbar,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";

import {
    Add,
    AssignmentOutlined,
    Close,
    DeleteOutlined,
    EditNoteOutlined,
    Search,
    VisibilityOutlined,
} from "@mui/icons-material";

import {
    getPurchaseRequisitions,
    getPurchaseRequisitionById,
    deactivatePurchaseRequisition,
} from "../api/purchaseRequisitionsApi";

import PurchaseRequisitionForm from "../components/PurchaseRequisitionForm";
import { RefreshCw } from "lucide-react";
import { PurchaseRequisitionTable } from "../components/PurchaseRequisitionTable";
import { formatDate } from "../../../services/utils/formatters";
import PurchaseRequisitionReviewDialog from "../components/PurchaseRequisitionReviewDialog";

// ---------------------------------------------------------
// Constants
// ---------------------------------------------------------

const INITIAL_FILTERS = {
    itemType: "ALL",
    priority: "ALL",
    status: "ALL",
};

const STATUS_CONFIG = {
    SUBMITTED: {
        label: "Submitted",
        color: "#2563EB",
    },
    PENDING: {
        label: "Pending",
        color: "#D97706",
    },
    APPROVED: {
        label: "Approved",
        color: "#15803D",
    },
    REJECTED: {
        label: "Rejected",
        color: "#DC2626",
    },
};

const PRIORITY_CONFIG = {
    NORMAL: {
        label: "Normal",
        color: "#64748B",
    },
    HIGH: {
        label: "High",
        color: "#D97706",
    },
    URGENT: {
        label: "Urgent",
        color: "#DC2626",
    },
};

const ITEM_TYPE_LABELS = {
    MEDICINE: "Medicine",
    GENERAL_INVENTORY: "General Inventory",
};

// ---------------------------------------------------------
// Helper functions
// ---------------------------------------------------------

const getResponseData = (response) => {
    const data = response?.data?.data;
    return Array.isArray(data)
        ? data
        : data?.results ?? [];
};

// const formatDate = (date) => {
//     if (!date) return "-";

//     return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//     });
// };

const StatusChip = ({ status }) => {
    const config = STATUS_CONFIG[status] || {
        label: status || "Unknown",
        color: "#64748B",
    };

    return (
        <Typography
            component="span"
            sx={{
                fontWeight: 600,
                fontSize: 11,
                minWidth: 82,
                borderRadius: 1.5,
                color: config.color,
            }}
        >
            {config.label}
        </Typography>
    );
};

const PriorityChip = ({ priority }) => {
    const config = PRIORITY_CONFIG[priority] || {
        label: priority || "Normal",
        color: "#64748B",
    };

    return (
        <Typography
            component="span"
            sx={{
                fontSize: 12,
                fontWeight: 600,
                color: config.color,
                whiteSpace: "nowrap",
            }}
        >
            {config.label}
        </Typography>
    );
};

// ---------------------------------------------------------
// Main component
// ---------------------------------------------------------

const PurchaseRequisitionsPage = () => {
    const [requisitions, setRequisitions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const [searchText, setSearchText] = useState("");

    const [filters, setFilters] = useState(INITIAL_FILTERS);

    const [selectedRequisition, setSelectedRequisition] = useState(null);

    const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);

    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");

    const [reviewRequisition, setReviewRequisition] = useState(null);

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // -----------------------------------------------------
    // Snackbar
    // -----------------------------------------------------

    const showSnackbar = (message, severity = "success") => {
        setSnackbar({
            open: true,
            message,
            severity,
        });
    };

    const closeSnackbar = () => {
        setSnackbar((prev) => ({
            ...prev,
            open: false,
        }));
    };

    // -----------------------------------------------------
    // Fetch requisitions
    // -----------------------------------------------------

    const fetchRequisitions = useCallback(async () => {
        try {
            setLoading(true);

            const response = await getPurchaseRequisitions();

            const data = getResponseData(response);
            console.log(data);
            setRequisitions(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching purchase requisitions:", error);

            showSnackbar(
                error?.response?.data?.message ||
                "Failed to load purchase requisitions.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRequisitions();
    }, [fetchRequisitions]);

    // -----------------------------------------------------
    // Search and filters
    // -----------------------------------------------------

    const filteredRequisitions = useMemo(() => {
        const search = searchText.trim().toLowerCase();

        return requisitions
            .filter((item) => item.is_active)
            .filter((item) => {
                if (!search) return true;

                return (
                    item.pr_number?.toLowerCase().includes(search) ||
                    item.requested_by_name?.toLowerCase().includes(search) ||
                    item.purpose?.toLowerCase().includes(search)
                );
            })
            .filter((item) => {
                return (
                    filters.itemType === "ALL" ||
                    item.item_type === filters.itemType
                );
            })
            .filter((item) => {
                return (
                    filters.priority === "ALL" ||
                    item.priority === filters.priority
                );
            })
            .filter((item) => {
                return (
                    filters.status === "ALL" ||
                    item.status === filters.status
                );
            })
            .sort((a, b) => {
                return new Date(b.created_at) - new Date(a.created_at);
            });
    }, [requisitions, searchText, filters]);

    const handleFilterChange = (field, value) => {
        setFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const clearFilters = () => {
        setSearchText("");
        setFilters(INITIAL_FILTERS);
    };

    // -----------------------------------------------------
    // Statistics
    // -----------------------------------------------------

    const activeRequisitions = useMemo(
        () => requisitions.filter((item) => item.is_active),
        [requisitions]
    );

    const statistics = useMemo(
        () => ({
            total: activeRequisitions.length,
            pending: activeRequisitions.filter(
                (item) =>
                    item.status === "PENDING" ||
                    item.status === "SUBMITTED"
            ).length,
            approved: activeRequisitions.filter(
                (item) => item.status === "APPROVED"
            ).length,
            rejected: activeRequisitions.filter(
                (item) => item.status === "REJECTED"
            ).length,
        }),
        [activeRequisitions]
    );

    // -----------------------------------------------------
    // View requisition details
    // -----------------------------------------------------

    const handleView = async (requisition) => {
        setSelectedRequisition(requisition);
        setDetailsLoading(true);
        setDetailsError("");

        try {
            const response = await getPurchaseRequisitionById(
                requisition.id
            );

            const details = response?.data?.data;

            if (!details) {
                throw new Error("Requisition details not found.");
            }

            setSelectedRequisition(details);
        } catch (error) {
            console.error("Error fetching requisition details:", error);

            setDetailsError(
                error?.response?.data?.message ||
                error?.message ||
                "Failed to load requisition details."
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    const closeViewDialog = () => {
        if (detailsLoading) return;

        setSelectedRequisition(null);
        setDetailsError("");
    };

    // -----------------------------------------------------
    // Deactivate requisition
    // -----------------------------------------------------

    const handleDeactivateClick = (requisition) => {
        setSelectedRequisition(requisition);
        setDeactivateDialogOpen(true);
    };

    const closeDeactivateDialog = () => {
        if (actionLoading) return;

        setDeactivateDialogOpen(false);
        setSelectedRequisition(null);
    };

    const handleDeactivate = async () => {
        if (!selectedRequisition) return;

        try {
            setActionLoading(true);

            await deactivatePurchaseRequisition(selectedRequisition.id);

            setRequisitions((prev) =>
                prev.map((item) =>
                    item.id === selectedRequisition.id
                        ? { ...item, is_active: false }
                        : item
                )
            );

            setDeactivateDialogOpen(false);
            setSelectedRequisition(null);

            showSnackbar("Purchase requisition deactivated successfully.");
        } catch (error) {
            console.error("Error deactivating requisition:", error);

            showSnackbar(
                error?.response?.data?.message ||
                "Failed to deactivate purchase requisition.",
                "error"
            );
        } finally {
            setActionLoading(false);
        }
    };

    // -----------------------------------------------------
    // Review action
    // -----------------------------------------------------

    const handleReviewClick = (requisition) => {
        setReviewRequisition(requisition);
    };

    const handleReviewClose = () => {
        setReviewRequisition(null);
    };

    const handleReviewed = (updatedRequisition) => {
        setRequisitions((prev) =>
            prev.map((item) =>
                item.id === reviewRequisition?.id
                    ? {
                        ...item,
                        ...(updatedRequisition || {}),
                        status: updatedRequisition?.status ||
                            reviewRequisition.status,
                    }
                    : item
            )
        );

        const prNumber = reviewRequisition?.pr_number;

        setReviewRequisition(null);

        showSnackbar(
            `${prNumber} reviewed successfully.`,
            "success"
        );
    };

    // -----------------------------------------------------
    // Create action
    // -----------------------------------------------------

    const handleCreateClick = () => {
        setCreateDialogOpen(true);
    };

    const handleCreateClose = () => {
        setCreateDialogOpen(false);
    };

    const handleCreated = (createdRequisition) => {
        setRequisitions((prev) => [createdRequisition, ...prev]);

        setCreateDialogOpen(false);

        showSnackbar(
            `${createdRequisition.pr_number} created successfully.`,
            "success"
        );
    };

    // -----------------------------------------------------
    // Render
    // -----------------------------------------------------

    return (
        <Box sx={{ width: "100%" }}>
            {/* Page Header */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={2}
                mb={3}
            >
                <Box>
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <AssignmentOutlined
                            sx={{ color: "#2563EB", fontSize: 27 }}
                        />

                        <Typography
                            variant="h5"
                            fontWeight={700}
                            color="#1E293B"
                            sx={{ fontSize: { xs: 20, sm: 22 }, letterSpacing: -0.4 }}
                        >
                            Purchase Requisitions
                        </Typography>
                    </Stack>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5, fontSize: 12.5 }}
                    >
                        Manage and track hospital purchase requests.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleCreateClick}
                    sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        px: 2,
                        py: 0.9,
                        fontSize: 13,
                        borderRadius: 1.8,
                        boxShadow: "none",
                        "&:hover": {
                            boxShadow: "0 3px 8px rgba(37,99,235,0.18)",
                        },
                    }}
                >
                    Create Requisition
                </Button>
            </Stack>

            {/* Statistics */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "repeat(2, minmax(0, 1fr))",
                        sm: "repeat(4, minmax(0, 1fr))",
                    },
                    gap: 2,
                    my: 2,
                }}
            >
                {[
                    {
                        label: "Total Requisitions",
                        value: statistics.total,
                        color: "#2563EB",
                    },
                    {
                        label: "Pending Review",
                        value: statistics.pending,
                        color: "#D97706",
                    },
                    {
                        label: "Approved",
                        value: statistics.approved,
                        color: "#16A34A",
                    },
                    {
                        label: "Rejected",
                        value: statistics.rejected,
                        color: "#DC2626",
                    },
                ].map((stat) => (
                    <Paper
                        key={stat.label}
                        elevation={0}
                        sx={{
                            px: 2,
                            py: 1.75,
                            border: "1px solid #E2E8F0",
                            borderRadius: 2,
                            minWidth: 0,
                            backgroundColor: "#FFFFFF",
                            transition: "border-color 0.2s ease",
                            "&:hover": {
                                borderColor: "#CBD5E1",
                            },
                        }}
                    >
                        <Typography
                            variant="body2"
                            color="#64748B"
                            fontWeight={500}
                            sx={{ fontSize: 12 }}
                        >
                            {stat.label}
                        </Typography>

                        <Typography
                            sx={{
                                color: stat.color,
                                mt: 0.5,
                                fontSize: 24,
                                fontWeight: 700,
                                lineHeight: 1.2,
                            }}
                        >
                            {stat.value}
                        </Typography>
                    </Paper>
                ))}
            </Box>

            {/* Listing Container */}
            <Paper
                elevation={0}
                sx={{
                    border: "1px solid #E2E8F0",
                    borderRadius: 2.5,
                    overflow: "hidden",
                    backgroundColor: "#FFFFFF",
                }}
            >
                {/* Search and Filters */}
                <Box sx={{ p: 2 }}>
                    <Stack
                        direction={{ xs: "column", lg: "row" }}
                        spacing={1.5}
                        alignItems={{ xs: "stretch", lg: "center" }}
                    >
                        <TextField
                            size="small"
                            placeholder="Search PR number, requester or purpose..."
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            sx={{
                                flex: 1,
                                minWidth: { lg: 280 },
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: 1.8,
                                    fontSize: 12.5,
                                    backgroundColor: "#FFFFFF",
                                },
                            }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search
                                            fontSize="small"
                                            color="action"
                                        />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Stack
                            direction="row"
                            spacing={1}
                            flexWrap="wrap"
                            useFlexGap
                        >
                            <FormControl size="small" sx={{ minWidth: 145 }}>
                                <Select
                                    value={filters.itemType}
                                    onChange={(e) =>
                                        handleFilterChange(
                                            "itemType",
                                            e.target.value
                                        )
                                    }
                                    displayEmpty
                                    sx={{
                                        borderRadius: 1.8,
                                        fontSize: 12.5,
                                        backgroundColor: "#FFFFFF",
                                    }}
                                >
                                    <MenuItem value="ALL">All Item Types</MenuItem>
                                    <MenuItem value="MEDICINE">
                                        Medicine
                                    </MenuItem>
                                    <MenuItem value="GENERAL_INVENTORY">
                                        General Inventory
                                    </MenuItem>
                                </Select>
                            </FormControl>

                            <FormControl size="small" sx={{ minWidth: 120 }}>
                                <Select
                                    value={filters.priority}
                                    onChange={(e) =>
                                        handleFilterChange(
                                            "priority",
                                            e.target.value
                                        )
                                    }
                                    displayEmpty
                                    sx={{
                                        borderRadius: 1.8,
                                        fontSize: 12.5,
                                        backgroundColor: "#FFFFFF",
                                    }}
                                >
                                    <MenuItem value="ALL">All Priorities</MenuItem>
                                    <MenuItem value="NORMAL">Normal</MenuItem>
                                    <MenuItem value="HIGH">High</MenuItem>
                                    <MenuItem value="URGENT">Urgent</MenuItem>
                                </Select>
                            </FormControl>

                            <FormControl size="small" sx={{ minWidth: 130 }}>
                                <Select
                                    value={filters.status}
                                    onChange={(e) =>
                                        handleFilterChange(
                                            "status",
                                            e.target.value
                                        )
                                    }
                                    displayEmpty
                                    sx={{
                                        borderRadius: 1.8,
                                        fontSize: 12.5,
                                        backgroundColor: "#FFFFFF",
                                    }}
                                >
                                    <MenuItem value="ALL">All Statuses</MenuItem>
                                    <MenuItem value="SUBMITTED">
                                        Submitted
                                    </MenuItem>
                                    <MenuItem value="PENDING">Pending</MenuItem>
                                    <MenuItem value="APPROVED">Approved</MenuItem>
                                    <MenuItem value="REJECTED">Rejected</MenuItem>
                                </Select>
                            </FormControl>

                            <Button
                                variant="outlined"
                                color="inherit"
                                onClick={clearFilters}
                                sx={{
                                    textTransform: "none",
                                    borderRadius: 2,
                                    whiteSpace: "nowrap",
                                    fontSize: 12.5,
                                    color: "red"
                                }}
                            >
                                Clear
                            </Button>
                        </Stack>
                    </Stack>
                </Box>

                <Divider />

                {/* Result Count */}
                <Box
                    sx={{
                        px: 2,
                        py: 1.25,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        backgroundColor: "#FFFFFF",
                    }}
                >
                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        Showing{" "}
                        <Box
                            component="span"
                            fontWeight={700}
                            color="text.primary"
                        >
                            {filteredRequisitions.length}
                        </Box>{" "}
                        of {activeRequisitions.length} requisitions
                    </Typography>

                    <Tooltip title="Refresh">
                        <IconButton
                            size="small"
                            onClick={fetchRequisitions}
                            disabled={loading}
                        >
                            <RefreshCw fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>

                {/* Table */}
                <PurchaseRequisitionTable
                    loading={loading}
                    filteredRequisitions={filteredRequisitions}
                    handleView={handleView}
                    handleReviewClick={handleReviewClick}
                    handleDeactivateClick={handleDeactivateClick}
                    ITEM_TYPE_LABELS={ITEM_TYPE_LABELS}
                    StatusChip={StatusChip}
                    PriorityChip={PriorityChip}
                />
            </Paper>

            {/* View Requisition Details Dialog */}
            <Dialog
                open={Boolean(selectedRequisition) && !deactivateDialogOpen}
                onClose={closeViewDialog}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        pb: 1.5,
                    }}
                >
                    <Box>
                        <Typography fontWeight={700} fontSize={18} color="#1E293B">
                            Purchase Requisition Details
                        </Typography>

                        <Typography fontSize={12} color="text.secondary" sx={{ mt: 0.4 }}>
                            {selectedRequisition?.pr_number}
                        </Typography>
                    </Box>

                    <IconButton
                        onClick={closeViewDialog}
                        size="small"
                        disabled={detailsLoading}
                    >
                        <Close fontSize="small" />
                    </IconButton>
                </DialogTitle>

                <Divider />

                <DialogContent sx={{ p: 2.5 }}>
                    {detailsLoading ? (
                        <Stack
                            alignItems="center"
                            justifyContent="center"
                            spacing={1.5}
                            sx={{ py: 6 }}
                        >
                            <CircularProgress size={28} />

                            <Typography fontSize={12.5} color="text.secondary">
                                Loading requisition details...
                            </Typography>
                        </Stack>
                    ) : detailsError ? (
                        <Alert severity="error">{detailsError}</Alert>
                    ) : selectedRequisition ? (
                        <Stack spacing={2.5}>
                            {/* Status and Priority */}
                            <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                                sx={{
                                    p: 1.5,
                                    border: "1px solid #E2E8F0",
                                    borderRadius: 2,
                                    bgcolor: "#F8FAFC",
                                }}
                            >
                                <Box>
                                    <Typography fontSize={11.5} color="#64748B">
                                        Status
                                    </Typography>

                                    <Box sx={{ mt: 0.5 }}>
                                        <StatusChip status={selectedRequisition.status} />
                                    </Box>
                                </Box>

                                <Box>
                                    <Typography fontSize={11.5} color="#64748B">
                                        Priority
                                    </Typography>

                                    <Box sx={{ mt: 0.5 }}>
                                        <PriorityChip
                                            priority={selectedRequisition.priority}
                                        />
                                    </Box>
                                </Box>
                            </Stack>

                            {/* Requisition Information */}
                            <Box>
                                <Typography
                                    fontSize={13}
                                    fontWeight={700}
                                    color="#1E293B"
                                    mb={1.5}
                                >
                                    Requisition Information
                                </Typography>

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
                                    {[
                                        [
                                            "Item Type",
                                            ITEM_TYPE_LABELS[selectedRequisition.item_type] ||
                                            selectedRequisition.item_type,
                                        ],
                                        ["Requested By", selectedRequisition.requested_by_name],
                                        ["Request Date", formatDate(selectedRequisition.request_date)],
                                        ["Required Date", formatDate(selectedRequisition.required_date)],
                                        ["Total Items", selectedRequisition.total_items],
                                        ["Reviewed By", selectedRequisition.reviewed_by_name],
                                    ].map(([label, value]) => (
                                        <Box key={label} sx={{ minWidth: 0 }}>
                                            <Typography
                                                fontSize={11.5}
                                                color="#64748B"
                                                fontWeight={500}
                                            >
                                                {label}
                                            </Typography>

                                            <Typography
                                                fontSize={12.5}
                                                fontWeight={600}
                                                color="#334155"
                                                sx={{ mt: 0.4, overflowWrap: "anywhere" }}
                                            >
                                                {value ?? "-"}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>

                            {/* Purpose and Remarks */}
                            <Box>
                                <Typography
                                    fontSize={13}
                                    fontWeight={700}
                                    color="#1E293B"
                                    mb={1.5}
                                >
                                    Request Summary
                                </Typography>

                                <Stack spacing={1.5}>
                                    <Box>
                                        <Typography fontSize={11.5} color="#64748B">
                                            Purpose
                                        </Typography>

                                        <Typography
                                            fontSize={12.5}
                                            color="#334155"
                                            sx={{ mt: 0.4, whiteSpace: "pre-wrap" }}
                                        >
                                            {selectedRequisition.purpose || "-"}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography fontSize={11.5} color="#64748B">
                                            Remarks
                                        </Typography>

                                        <Typography
                                            fontSize={12.5}
                                            color="#334155"
                                            sx={{ mt: 0.4, whiteSpace: "pre-wrap" }}
                                        >
                                            {selectedRequisition.remarks || "-"}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </Box>

                            <Divider />

                            {/* Requested Items */}
                            <Box>
                                <Stack
                                    direction="row"
                                    justifyContent="space-between"
                                    alignItems="center"
                                    mb={1.5}
                                >
                                    <Typography
                                        fontSize={13}
                                        fontWeight={700}
                                        color="#1E293B"
                                    >
                                        Requested Items
                                    </Typography>

                                    <Chip
                                        label={`${selectedRequisition.items?.length || 0} Items`}
                                        size="small"
                                        sx={{
                                            height: 23,
                                            fontSize: 11,
                                            fontWeight: 600,
                                            bgcolor: "#EFF6FF",
                                            color: "#2563EB",
                                            borderRadius: 1.5,
                                        }}
                                    />
                                </Stack>

                                {selectedRequisition.items?.length > 0 ? (
                                    <TableContainer
                                        component={Paper}
                                        elevation={0}
                                        sx={{
                                            border: "1px solid #E2E8F0",
                                            borderRadius: 2,
                                            overflowX: "auto",
                                        }}
                                    >
                                        <Table size="small" sx={{ minWidth: 650 }}>
                                            <TableHead>
                                                <TableRow
                                                    sx={{
                                                        bgcolor: "#F8FAFC",
                                                        "& th": {
                                                            fontSize: 11.5,
                                                            fontWeight: 700,
                                                            color: "#64748B",
                                                            py: 1.25,
                                                            borderBottom: "1px solid #E2E8F0",
                                                            whiteSpace: "nowrap",
                                                        },
                                                    }}
                                                >
                                                    <TableCell width={45}>S.No.</TableCell>
                                                    <TableCell>Item Details</TableCell>
                                                    <TableCell align="right">
                                                        Quantity
                                                    </TableCell>
                                                    <TableCell>Reason for Request</TableCell>
                                                    <TableCell>Remarks</TableCell>
                                                </TableRow>
                                            </TableHead>

                                            <TableBody>
                                                {selectedRequisition.items
                                                    .filter((item) => item.is_active)
                                                    .map((item, index) => {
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
                                                                        fontSize: 12,
                                                                        color: "#334155",
                                                                        py: 1.5,
                                                                        borderBottom:
                                                                            "1px solid #F1F5F9",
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
                                                                        fontSize={12.5}
                                                                        fontWeight={600}
                                                                        color="#1E293B"
                                                                    >
                                                                        {itemName}
                                                                    </Typography>

                                                                    <Typography
                                                                        fontSize={11}
                                                                        color="#64748B"
                                                                        sx={{ mt: 0.3 }}
                                                                    >
                                                                        {itemCode}
                                                                    </Typography>
                                                                </TableCell>

                                                                <TableCell align="right">
                                                                    <Typography
                                                                        fontSize={12.5}
                                                                        fontWeight={700}
                                                                        color="#1E293B"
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
                                ) : (
                                    <Alert severity="info">
                                        No active requisition items found.
                                    </Alert>
                                )}
                            </Box>

                            {/* Review Information */}
                            {selectedRequisition.reviewed_at && (
                                <>
                                    <Divider />

                                    <Box>
                                        <Typography
                                            fontSize={13}
                                            fontWeight={700}
                                            color="#1E293B"
                                            mb={1.5}
                                        >
                                            Review Information
                                        </Typography>

                                        <Box
                                            sx={{
                                                display: "grid",
                                                gridTemplateColumns: {
                                                    xs: "1fr",
                                                    sm: "1fr 1fr",
                                                },
                                                gap: 2,
                                            }}
                                        >
                                            <Box>
                                                <Typography fontSize={11.5} color="#64748B">
                                                    Reviewed By
                                                </Typography>

                                                <Typography
                                                    fontSize={12.5}
                                                    fontWeight={600}
                                                    color="#334155"
                                                    sx={{ mt: 0.4 }}
                                                >
                                                    {selectedRequisition.reviewed_by_name || "-"}
                                                </Typography>
                                            </Box>

                                            <Box>
                                                <Typography fontSize={11.5} color="#64748B">
                                                    Reviewed At
                                                </Typography>

                                                <Typography
                                                    fontSize={12.5}
                                                    fontWeight={600}
                                                    color="#334155"
                                                    sx={{ mt: 0.4 }}
                                                >
                                                    {new Date(
                                                        selectedRequisition.reviewed_at
                                                    ).toLocaleString("en-IN")}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Box sx={{ mt: 1.5 }}>
                                            <Typography fontSize={11.5} color="#64748B">
                                                Review Remarks
                                            </Typography>

                                            <Typography
                                                fontSize={12.5}
                                                color="#334155"
                                                sx={{ mt: 0.4, whiteSpace: "pre-wrap" }}
                                            >
                                                {selectedRequisition.review_remarks || "-"}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </>
                            )}
                        </Stack>
                    ) : null}
                </DialogContent>

                <DialogActions
                    sx={{
                        px: 2.5,
                        py: 1.5,
                        borderTop: "1px solid #E2E8F0",
                    }}
                >
                    <Button
                        onClick={closeViewDialog}
                        variant="outlined"
                        disabled={detailsLoading}
                        sx={{
                            textTransform: "none",
                            fontSize: 12.5,
                            borderRadius: 1.8,
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Deactivate Confirmation */}
            <Dialog
                open={deactivateDialogOpen}
                onClose={closeDeactivateDialog}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle sx={{ fontWeight: 700 }}>
                    Deactivate Requisition?
                </DialogTitle>

                <DialogContent>
                    <Typography variant="body2" color="text.secondary">
                        Are you sure you want to deactivate{" "}
                        <Box
                            component="span"
                            fontWeight={700}
                            color="text.primary"
                        >
                            {selectedRequisition?.pr_number}
                        </Box>
                        ? This requisition will no longer appear in the active
                        requisition list.
                    </Typography>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={closeDeactivateDialog}
                        color="inherit"
                        disabled={actionLoading}
                        sx={{ textTransform: "none" }}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        color="error"
                        onClick={handleDeactivate}
                        disabled={actionLoading}
                        startIcon={
                            actionLoading ? (
                                <CircularProgress size={15} color="inherit" />
                            ) : (
                                <DeleteOutlined />
                            )
                        }
                        sx={{ textTransform: "none" }}
                    >
                        Deactivate
                    </Button>
                </DialogActions>
            </Dialog>

            <PurchaseRequisitionForm
                open={createDialogOpen}
                onClose={handleCreateClose}
                onCreated={handleCreated}
            />

            <PurchaseRequisitionReviewDialog
                open={Boolean(reviewRequisition)}
                requisition={reviewRequisition}
                onClose={handleReviewClose}
                onReviewed={handleReviewed}
            />

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={closeSnackbar}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
            >
                <Alert
                    onClose={closeSnackbar}
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{ width: "100%" }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default PurchaseRequisitionsPage;
