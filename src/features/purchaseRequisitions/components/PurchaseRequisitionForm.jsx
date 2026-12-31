
import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    FormHelperText,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import {
    Close,
    SaveOutlined,
    InfoOutlined,
    Inventory2Outlined,
    NotesOutlined,
} from "@mui/icons-material";

import { getMedicines } from "../../medicine/api/medicineApi";
import { getInventoryItems } from "../../pharmacyDirectory/api/inventoryItemsApi";

import { createPurchaseRequisition } from "../api/purchaseRequisitionsApi";
import PurchaseRequisitionItems from "./PurchaseRequisitionItems";

import { FormDialog } from "../../../components/common";

// ---------------------------------------------------------
// Helpers
// ---------------------------------------------------------

const createEmptyItem = () => ({
    medicine: "",
    inventory_item: "",
    requested_quantity: 1,
    reason_for_request: "",
    remarks: "",
});

const createInitialForm = () => ({
    item_type: "MEDICINE",
    required_date: "",
    priority: "NORMAL",
    purpose: "",
    remarks: "",
});

const getResponseData = (response) => {
    const data = response?.data?.data;

    return Array.isArray(data)
        ? data
        : data?.results ?? [];
};

const getLocalDateString = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// ---------------------------------------------------------
// Component
// ---------------------------------------------------------

const PurchaseRequisitionForm = ({
    open,
    onClose,
    onCreated,
}) => {
    const [formData, setFormData] = useState(createInitialForm);
    const [items, setItems] = useState([createEmptyItem()]);

    const [masterItems, setMasterItems] = useState([]);
    const [masterLoading, setMasterLoading] = useState(false);
    const [masterError, setMasterError] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [itemErrors, setItemErrors] = useState([]);

    const isMedicine = formData.item_type === "MEDICINE";

    const selectedMasterLabel = isMedicine
        ? "Medicine"
        : "Inventory Item";

    // -----------------------------------------------------
    // Load master records based on item type
    // -----------------------------------------------------

    useEffect(() => {
        if (!open) return;

        let isMounted = true;

        const loadMasterItems = async () => {
            try {
                setMasterLoading(true);
                setMasterError("");
                setMasterItems([]);

                const response = isMedicine
                    ? await getMedicines()
                    : await getInventoryItems();

                const data = getResponseData(response);

                if (!isMounted) return;

                const activeItems = Array.isArray(data)
                    ? data.filter((item) => item.is_active === true)
                    : [];

                setMasterItems(activeItems);

                if (activeItems.length === 0) {
                    setMasterError(
                        `No active ${selectedMasterLabel.toLowerCase()} records found.`
                    );
                }
            } catch (error) {
                console.error(
                    "Error loading requisition master items:",
                    error
                );

                if (isMounted) {
                    setMasterError(
                        error?.response?.data?.message ||
                            `Failed to load ${selectedMasterLabel.toLowerCase()} records.`
                    );
                }
            } finally {
                if (isMounted) {
                    setMasterLoading(false);
                }
            }
        };

        loadMasterItems();

        return () => {
            isMounted = false;
        };
    }, [open, isMedicine, selectedMasterLabel]);

    // -----------------------------------------------------
    // Form handlers
    // -----------------------------------------------------

    const handleFormChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));

        setFieldErrors((prev) => ({
            ...prev,
            [field]: "",
        }));

        setFormError("");
    };

    const handleItemTypeChange = (value) => {
        setFormData((prev) => ({
            ...prev,
            item_type: value,
        }));

        setItems([createEmptyItem()]);
        setItemErrors([]);
        setMasterItems([]);
        setMasterError("");
        setFormError("");
    };

    const handleAddItem = () => {
        setItems((prev) => [...prev, createEmptyItem()]);
    };

    const handleRemoveItem = (index) => {
        setItems((prev) => prev.filter((_, i) => i !== index));

        setItemErrors((prev) => prev.filter((_, i) => i !== index));
    };

    const handleItemChange = (index, field, value) => {
        setItems((prev) =>
            prev.map((item, i) =>
                i === index
                    ? {
                          ...item,
                          [field]: value,
                      }
                    : item
            )
        );

        setItemErrors((prev) => {
            const next = [...prev];

            next[index] = {
                ...next[index],
                [field]: "",
                ...(field === "medicine" || field === "inventory_item"
                    ? { selectedItem: "" }
                    : {}),
            };

            return next;
        });

        setFormError("");
    };

    // -----------------------------------------------------
    // Validation
    // -----------------------------------------------------

    const validateForm = () => {
        const errors = {};
        const rowErrors = items.map(() => ({}));

        if (!formData.required_date) {
            errors.required_date = "Required date is required.";
        } else if (formData.required_date < getLocalDateString()) {
            errors.required_date = "Required date cannot be in the past.";
        }

        if (!formData.priority) {
            errors.priority = "Please select a priority.";
        }

        if (!formData.purpose.trim()) {
            errors.purpose = "Purpose is required.";
        }

        items.forEach((item, index) => {
            const selectedValue = isMedicine
                ? item.medicine
                : item.inventory_item;

            if (!selectedValue) {
                rowErrors[index].selectedItem =
                    `Please select a ${selectedMasterLabel.toLowerCase()}.`;
            }

            const quantity = Number(item.requested_quantity);

            if (
                !item.requested_quantity ||
                !Number.isInteger(quantity) ||
                quantity <= 0
            ) {
                rowErrors[index].requested_quantity =
                    "Enter a valid quantity greater than zero.";
            }

            if (!item.reason_for_request.trim()) {
                rowErrors[index].reason_for_request =
                    "Reason for request is required.";
            }
        });

        setFieldErrors(errors);
        setItemErrors(rowErrors);

        const hasItemErrors = rowErrors.some(
            (row) => Object.values(row).some(Boolean)
        );

        const hasFormErrors = Object.values(errors).some(Boolean);

        if (items.length === 0) {
            setFormError("Add at least one requisition item.");
        }

        return !hasFormErrors && !hasItemErrors && items.length > 0;
    };

    // -----------------------------------------------------
    // Submit requisition
    // -----------------------------------------------------

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) return;

        const payload = {
            item_type: formData.item_type,
            required_date: formData.required_date,
            priority: formData.priority,
            purpose: formData.purpose.trim(),
            remarks: formData.remarks.trim(),
            items: items.map((item) => ({
                ...(isMedicine
                    ? { medicine: Number(item.medicine) }
                    : {
                          inventory_item: Number(item.inventory_item),
                      }),
                requested_quantity: Number(item.requested_quantity),
                reason_for_request: item.reason_for_request.trim(),
                remarks: item.remarks.trim(),
            })),
        };

        try {
            setSubmitting(true);
            setFormError("");

            const response = await createPurchaseRequisition(payload);

            const createdRequisition = response?.data?.data;

            if (!createdRequisition) {
                throw new Error(
                    "Invalid response received from the server."
                );
            }

            resetForm();
            onCreated?.(createdRequisition);
        } catch (error) {
            console.error(
                "Error creating purchase requisition:",
                error
            );

            setFormError(
                error?.response?.data?.message ||
                    error?.response?.data?.detail ||
                    error.message ||
                    "Failed to create purchase requisition."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // -----------------------------------------------------
    // Close and reset
    // -----------------------------------------------------

    const resetForm = () => {
        setFormData(createInitialForm());
        setItems([createEmptyItem()]);
        setMasterItems([]);
        setMasterError("");
        setFormError("");
        setFieldErrors({});
        setItemErrors([]);
    };

    const handleClose = () => {
        if (submitting) return;

        resetForm();
        onClose?.();
    };

    // -----------------------------------------------------
    // Render
    // -----------------------------------------------------

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="md"
            slotProps={{
                paper: {
                    sx: {
                        maxHeight: "92vh",
                        borderRadius: 2.5,
                        overflow: "hidden",
                    },
                },
            }}
        >
            <Box
                component="form"
                onSubmit={handleSubmit}
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    minHeight: 0,
                }}
            >
                {/* Dialog Header */}

                <DialogTitle
                    sx={{
                        px: 2.5,
                        py: 2,
                    }}
                >
                    <Stack
                        sx={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 2,
                        }}
                    >
                        <Box sx={{ minWidth: 0 }}>
                            <Typography
                                sx={{
                                    color: "text.primary",
                                    fontSize: 18,
                                    fontWeight: 700,
                                }}
                            >
                                Create Purchase Requisition
                            </Typography>

                            <Typography
                                sx={{
                                    mt: 0.4,
                                    color: "text.secondary",
                                    fontSize: 12,
                                }}
                            >
                                Provide the required details and add requisition items.
                            </Typography>
                        </Box>

                        <IconButton
                            size="small"
                            onClick={handleClose}
                            disabled={submitting}
                            aria-label="Close form"
                            sx={{
                                flexShrink: 0,
                            }}
                        >
                            <Close fontSize="small" />
                        </IconButton>
                    </Stack>
                </DialogTitle>

                <Divider />

                {/* Dialog Content */}

                <DialogContent
                    sx={{
                        p: {
                            xs: 2,
                            sm: 2.5,
                        },
                        overflowY: "auto",
                    }}
                >
                    <Stack sx={{ gap: 2.5 }}>
                        {formError && (
                            <Alert
                                severity="error"
                                sx={{
                                    borderRadius: 1.8,
                                    fontSize: 12.5,
                                }}
                            >
                                {formError}
                            </Alert>
                        )}

                        {/* General Information */}

                        <FormDialog
                            icon={<InfoOutlined fontSize="small" />}
                            title="General Information"
                            description="Specify the requisition type, priority and required details."
                        >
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
                                <FormControl
                                    fullWidth
                                    size="small"
                                    disabled={submitting}
                                >
                                    <InputLabel>Item Type</InputLabel>

                                    <Select
                                        label="Item Type"
                                        value={formData.item_type}
                                        onChange={(e) =>
                                            handleItemTypeChange(e.target.value)
                                        }
                                    >
                                        <MenuItem value="MEDICINE">
                                            Medicine
                                        </MenuItem>

                                        <MenuItem value="GENERAL_INVENTORY">
                                            General Inventory
                                        </MenuItem>
                                    </Select>
                                </FormControl>

                                <FormControl
                                    fullWidth
                                    size="small"
                                    error={Boolean(fieldErrors.priority)}
                                    disabled={submitting}
                                >
                                    <InputLabel>Priority</InputLabel>

                                    <Select
                                        label="Priority"
                                        value={formData.priority}
                                        onChange={(e) =>
                                            handleFormChange(
                                                "priority",
                                                e.target.value
                                            )
                                        }
                                    >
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

                                    {fieldErrors.priority && (
                                        <FormHelperText>
                                            {fieldErrors.priority}
                                        </FormHelperText>
                                    )}
                                </FormControl>

                                <TextField
                                    fullWidth
                                    size="small"
                                    label="Required Date"
                                    type="date"
                                    value={formData.required_date}
                                    onChange={(e) =>
                                        handleFormChange(
                                            "required_date",
                                            e.target.value
                                        )
                                    }
                                    error={Boolean(fieldErrors.required_date)}
                                    helperText={fieldErrors.required_date || " "}
                                    slotProps={{
                                        inputLabel: {
                                            shrink: true,
                                        },
                                        htmlInput: {
                                            min: getLocalDateString(),
                                        },
                                    }}
                                    disabled={submitting}
                                />

                                <TextField
                                    fullWidth
                                    size="small"
                                    label="Purpose"
                                    value={formData.purpose}
                                    onChange={(e) =>
                                        handleFormChange(
                                            "purpose",
                                            e.target.value
                                        )
                                    }
                                    error={Boolean(fieldErrors.purpose)}
                                    helperText={fieldErrors.purpose || " "}
                                    placeholder="Enter the purpose of this requisition"
                                    disabled={submitting}
                                />
                            </Box>
                        </FormDialog>

                        {/* Requisition Items */}

                        <FormDialog
                            icon={<Inventory2Outlined fontSize="small" />}
                            title="Requisition Items"
                            description="Add the medicines or inventory items required for this requisition."
                        >
                            <Stack sx={{ gap: 2 }}>
                                {masterError && (
                                    <Alert
                                        severity="warning"
                                        sx={{
                                            borderRadius: 1.8,
                                            fontSize: 12.5,
                                        }}
                                    >
                                        {masterError}
                                    </Alert>
                                )}

                                <PurchaseRequisitionItems
                                    itemType={formData.item_type}
                                    items={items}
                                    masterItems={masterItems}
                                    loading={masterLoading}
                                    onAdd={handleAddItem}
                                    onRemove={handleRemoveItem}
                                    onChange={handleItemChange}
                                    errors={itemErrors}
                                />
                            </Stack>
                        </FormDialog>

                        {/* Additional Information */}

                        <FormDialog
                            icon={<NotesOutlined fontSize="small" />}
                            title="Additional Information"
                            description="Add any other information relevant to this requisition."
                        >
                            <TextField
                                fullWidth
                                multiline
                                minRows={3}
                                size="small"
                                label="General Remarks (Optional)"
                                placeholder="Enter any additional information..."
                                value={formData.remarks}
                                onChange={(e) =>
                                    handleFormChange(
                                        "remarks",
                                        e.target.value
                                    )
                                }
                                disabled={submitting}
                            />
                        </FormDialog>
                    </Stack>
                </DialogContent>

                <Divider />

                {/* Dialog Footer */}

                <DialogActions
                    sx={{
                        px: {
                            xs: 2,
                            sm: 2.5,
                        },
                        py: 1.75,
                        gap: 1,
                    }}
                >
                    <Button
                        variant="outlined"
                        color="inherit"
                        onClick={handleClose}
                        disabled={submitting}
                        sx={{
                            px: 2,
                            borderRadius: 1.8,
                            borderColor: "divider",
                            color: "text.secondary",
                            fontSize: 12.5,
                            textTransform: "none",
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={submitting || masterLoading}
                        startIcon={
                            submitting ? (
                                <CircularProgress
                                    size={16}
                                    color="inherit"
                                />
                            ) : (
                                <SaveOutlined />
                            )
                        }
                        sx={{
                            px: 2.5,
                            borderRadius: 1.8,
                            fontSize: 12.5,
                            fontWeight: 600,
                            textTransform: "none",
                            boxShadow: "none",
                        }}
                    >
                        {submitting
                            ? "Submitting..."
                            : "Submit Requisition"}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
};

export default PurchaseRequisitionForm;
