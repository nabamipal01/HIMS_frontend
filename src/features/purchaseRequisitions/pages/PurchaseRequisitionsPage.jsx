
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
    Search,
} from "@mui/icons-material";

import { RefreshCw } from "lucide-react";

import {
    getPurchaseRequisitions,
    getPurchaseRequisitionById,
    deactivatePurchaseRequisition,
} from "../api/purchaseRequisitionsApi";

import {
    PageContainer,
    PageHeader,
} from "../../../components/common";

import PurchaseRequisitionForm from "../components/PurchaseRequisitionForm";
import { PurchaseRequisitionTable } from "../components/PurchaseRequisitionTable";
import PurchaseRequisitionReviewDialog from "../components/PurchaseRequisitionReviewDialog";

import { formatDate } from "../../../services/utils/formatters";
import PurchaseRequisitionViewDialog from "../components/PurchaseRequisitionViewDialog";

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
        color: "primary.main",
    },
    PENDING: {
        label: "Pending",
        color: "warning.main",
    },
    APPROVED: {
        label: "Approved",
        color: "success.main",
    },
    REJECTED: {
        label: "Rejected",
        color: "error.main",
    },
};

const PRIORITY_CONFIG = {
    NORMAL: {
        label: "Normal",
        color: "text.secondary",
    },
    HIGH: {
        label: "High",
        color: "warning.main",
    },
    URGENT: {
        label: "Urgent",
        color: "error.main",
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

// ---------------------------------------------------------
// Reusable display components
// ---------------------------------------------------------

const StatusChip = ({ status }) => {
    const config = STATUS_CONFIG[status] || {
        label: status || "Unknown",
        color: "text.secondary",
    };

    return (
        <Typography
            component="span"
            sx={{
                display: "inline-block",
                minWidth: 82,
                color: config.color,
                fontSize: 11.5,
                fontWeight: 700,
                whiteSpace: "nowrap",
            }}
        >
            {config.label}
        </Typography>
    );
};

const PriorityChip = ({ priority }) => {
    const config = PRIORITY_CONFIG[priority] || {
        label: priority || "Normal",
        color: "text.secondary",
    };

    return (
        <Typography
            component="span"
            sx={{
                color: config.color,
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: "nowrap",
            }}
        >
            {config.label}
        </Typography>
    );
};

const SectionTitle = ({ children }) => (
    <Typography
        sx={{
            mb: 1.5,
            color: "text.primary",
            fontSize: 13,
            fontWeight: 700,
        }}
    >
        {children}
    </Typography>
);

const DetailField = ({ label, value }) => (
    <Box sx={{ minWidth: 0 }}>
        <Typography
            sx={{
                color: "text.secondary",
                fontSize: 11.5,
                fontWeight: 500,
            }}
        >
            {label}
        </Typography>

        <Typography
            sx={{
                mt: 0.4,
                color: "text.primary",
                fontSize: 12.5,
                fontWeight: 600,
                overflowWrap: "anywhere",
            }}
        >
            {value ?? "-"}
        </Typography>
    </Box>
);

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
            .filter(
                (item) =>
                    filters.itemType === "ALL" ||
                    item.item_type === filters.itemType
            )
            .filter(
                (item) =>
                    filters.priority === "ALL" ||
                    item.priority === filters.priority
            )
            .filter(
                (item) =>
                    filters.status === "ALL" ||
                    item.status === filters.status
            )
            .sort(
                (a, b) =>
                    new Date(b.created_at) - new Date(a.created_at)
            );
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

            showSnackbar(
                "Purchase requisition deactivated successfully."
            );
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
                          status:
                              updatedRequisition?.status ||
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
        setRequisitions((prev) => [
            createdRequisition,
            ...prev,
        ]);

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
        <PageContainer>
            {/* Page Header */}

            <PageHeader
                title="Purchase Requisitions"
                subtitle="Manage and track hospital purchase requests."
                icon={<AssignmentOutlined />}
                action={
                    <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={handleCreateClick}
                        sx={{
                            px: 2,
                            py: 0.9,
                            borderRadius: 1.8,
                            fontSize: 13,
                            fontWeight: 600,
                            textTransform: "none",
                            boxShadow: "none",
                            "&:hover": {
                                boxShadow: 1,
                            },
                        }}
                    >
                        Create Requisition
                    </Button>
                }
            />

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
                        color: "primary.main",
                    },
                    {
                        label: "Pending Review",
                        value: statistics.pending,
                        color: "warning.main",
                    },
                    {
                        label: "Approved",
                        value: statistics.approved,
                        color: "success.main",
                    },
                    {
                        label: "Rejected",
                        value: statistics.rejected,
                        color: "error.main",
                    },
                ].map((stat) => (
                    <Paper
                        key={stat.label}
                        elevation={0}
                        sx={{
                            minWidth: 0,
                            px: 2,
                            py: 1.75,
                            border: 1,
                            borderColor: "divider",
                            borderRadius: 2,
                            bgcolor: "background.paper",
                            transition: "border-color 0.2s ease",
                            "&:hover": {
                                borderColor: "action.disabled",
                            },
                        }}
                    >
                        <Typography
                            sx={{
                                color: "text.secondary",
                                fontSize: 12,
                                fontWeight: 500,
                            }}
                        >
                            {stat.label}
                        </Typography>

                        <Typography
                            sx={{
                                mt: 0.5,
                                color: stat.color,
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
                    overflow: "hidden",
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 2.5,
                    bgcolor: "background.paper",
                }}
            >
                {/* Search and Filters */}

                <Box sx={{ p: 2 }}>
                    <Stack
                        sx={{
                            flexDirection: {
                                xs: "column",
                                lg: "row",
                            },
                            alignItems: {
                                xs: "stretch",
                                lg: "center",
                            },
                            gap: 1.5,
                        }}
                    >
                        <TextField
                            size="small"
                            fullWidth
                            placeholder="Search PR number, requester or purpose..."
                            value={searchText}
                            onChange={(e) =>
                                setSearchText(e.target.value)
                            }
                            sx={{
                                flex: 1,
                                minWidth: {
                                    lg: 280,
                                },
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: 1.8,
                                    bgcolor: "background.paper",
                                    fontSize: 12.5,
                                },
                            }}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search
                                                fontSize="small"
                                                color="action"
                                            />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <Stack
                            sx={{
                                flexDirection: "row",
                                flexWrap: "wrap",
                                alignItems: "center",
                                gap: 1,
                            }}
                        >
                            <FormControl
                                size="small"
                                sx={{ minWidth: 145 }}
                            >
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
                                        bgcolor: "background.paper",
                                        fontSize: 12.5,
                                    }}
                                >
                                    <MenuItem value="ALL">
                                        All Item Types
                                    </MenuItem>
                                    <MenuItem value="MEDICINE">
                                        Medicine
                                    </MenuItem>
                                    <MenuItem value="GENERAL_INVENTORY">
                                        General Inventory
                                    </MenuItem>
                                </Select>
                            </FormControl>

                            <FormControl
                                size="small"
                                sx={{ minWidth: 120 }}
                            >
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
                                        bgcolor: "background.paper",
                                        fontSize: 12.5,
                                    }}
                                >
                                    <MenuItem value="ALL">
                                        All Priorities
                                    </MenuItem>
                                    <MenuItem value="NORMAL">
                                        Normal
                                    </MenuItem>
                                    <MenuItem value="HIGH">
                                        High
                                    </MenuItem>
                                    <MenuItem value="URGENT">
                                        Urgent
                                    </MenuItem>
                                </Select>
                            </FormControl>

                            <FormControl
                                size="small"
                                sx={{ minWidth: 130 }}
                            >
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
                                        bgcolor: "background.paper",
                                        fontSize: 12.5,
                                    }}
                                >
                                    <MenuItem value="ALL">
                                        All Statuses
                                    </MenuItem>
                                    <MenuItem value="SUBMITTED">
                                        Submitted
                                    </MenuItem>
                                    <MenuItem value="PENDING">
                                        Pending
                                    </MenuItem>
                                    <MenuItem value="APPROVED">
                                        Approved
                                    </MenuItem>
                                    <MenuItem value="REJECTED">
                                        Rejected
                                    </MenuItem>
                                </Select>
                            </FormControl>

                            <Button
                                variant="outlined"
                                color="inherit"
                                onClick={clearFilters}
                                sx={{
                                    px: 1.8,
                                    borderRadius: 1.8,
                                    borderColor: "divider",
                                    color: "error.main",
                                    fontSize: 12.5,
                                    textTransform: "none",
                                    whiteSpace: "nowrap",
                                    "&:hover": {
                                        borderColor: "error.main",
                                        bgcolor: "action.hover",
                                    },
                                }}
                            >
                                Clear
                            </Button>
                        </Stack>
                    </Stack>
                </Box>

                <Divider />

                {/* Result Count and Refresh */}

                <Box
                    sx={{
                        px: 2,
                        py: 1.25,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        bgcolor: "background.paper",
                    }}
                >
                    <Typography
                        sx={{
                            color: "text.secondary",
                            fontSize: 12,
                        }}
                    >
                        Showing{" "}
                        <Box
                            component="span"
                            sx={{
                                color: "text.primary",
                                fontWeight: 700,
                            }}
                        >
                            {filteredRequisitions.length}
                        </Box>{" "}
                        of {activeRequisitions.length} requisitions
                    </Typography>

                    <Tooltip title="Refresh">
                        <span>
                            <IconButton
                                size="small"
                                onClick={fetchRequisitions}
                                disabled={loading}
                                sx={{
                                    color: "text.secondary",
                                    "&:hover": {
                                        color: "primary.main",
                                        bgcolor: "action.hover",
                                    },
                                }}
                            >
                                <RefreshCw size={16} />
                            </IconButton>
                        </span>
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

            <PurchaseRequisitionViewDialog
                open={
                    Boolean(selectedRequisition) &&
                    !deactivateDialogOpen
                }
                onClose={closeViewDialog}
                requisition={selectedRequisition}
                loading={detailsLoading}
                error={detailsError}
                StatusChip={StatusChip}
                PriorityChip={PriorityChip}
                SectionTitle={SectionTitle}
                DetailField={DetailField}
                ITEM_TYPE_LABELS={ITEM_TYPE_LABELS}
                formatDate={formatDate}
            />

            {/* Deactivate Confirmation */}

            <Dialog
                open={deactivateDialogOpen}
                onClose={closeDeactivateDialog}
                maxWidth="xs"
                fullWidth
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: 2.5,
                        },
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        px: 2.5,
                        pt: 2.5,
                        pb: 1,
                        color: "text.primary",
                        fontSize: 17,
                        fontWeight: 700,
                    }}
                >
                    Deactivate Requisition?
                </DialogTitle>

                <DialogContent sx={{ px: 2.5, py: 1.5 }}>
                    <Typography
                        sx={{
                            color: "text.secondary",
                            fontSize: 13,
                            lineHeight: 1.7,
                        }}
                    >
                        Are you sure you want to deactivate{" "}
                        <Box
                            component="span"
                            sx={{
                                color: "text.primary",
                                fontWeight: 700,
                            }}
                        >
                            {selectedRequisition?.pr_number}
                        </Box>
                        ? This requisition will no longer appear in the active
                        requisition list.
                    </Typography>
                </DialogContent>

                <DialogActions
                    sx={{
                        px: 2.5,
                        pb: 2,
                        gap: 1,
                    }}
                >
                    <Button
                        onClick={closeDeactivateDialog}
                        color="inherit"
                        disabled={actionLoading}
                        sx={{
                            px: 2,
                            color: "text.secondary",
                            fontSize: 12.5,
                            textTransform: "none",
                        }}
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
                                <CircularProgress
                                    size={15}
                                    color="inherit"
                                />
                            ) : (
                                <DeleteOutlined />
                            )
                        }
                        sx={{
                            px: 2,
                            borderRadius: 1.8,
                            fontSize: 12.5,
                            textTransform: "none",
                            boxShadow: "none",
                        }}
                    >
                        Deactivate
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Create Requisition */}

            <PurchaseRequisitionForm
                open={createDialogOpen}
                onClose={handleCreateClose}
                onCreated={handleCreated}
            />

            {/* Review Requisition */}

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
                    sx={{
                        width: "100%",
                        alignItems: "center",
                        fontSize: 12.5,
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </PageContainer>
    );
};

export default PurchaseRequisitionsPage;
