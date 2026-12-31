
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
    FormControlLabel,
    Radio,
    RadioGroup,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import {
    reviewPurchaseRequisition,
} from "../api/purchaseRequisitionsApi";

const PurchaseRequisitionReviewDialog = ({
    open,
    requisition,
    onClose,
    onReviewed,
}) => {
    const [decision, setDecision] = useState("APPROVED");
    const [reviewRemarks, setReviewRemarks] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        if (open) {
            setDecision("APPROVED");
            setReviewRemarks("");
            setErrorMessage("");
        }
    }, [open, requisition?.id]);

    const handleSubmit = async () => {
        if (!requisition?.id) return;

        if (decision === "REJECTED" && !reviewRemarks.trim()) {
            setErrorMessage(
                "Review remarks are required when rejecting a requisition."
            );
            return;
        }

        try {
            setLoading(true);
            setErrorMessage("");

            const response = await reviewPurchaseRequisition(
                requisition.id,
                {
                    status: decision,
                    review_remarks: reviewRemarks.trim(),
                }
            );

            const updatedRequisition = response?.data?.data;

            onReviewed(updatedRequisition);
        } catch (error) {
            console.error(
                "Error reviewing purchase requisition:",
                error
            );

            setErrorMessage(
                error?.response?.data?.message ||
                    "Failed to submit requisition review."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="sm"
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: 2.5,
                    },
                },
            }}
        >
            {/* Dialog Header */}

            <DialogTitle
                sx={{
                    px: 2.5,
                    py: 2,
                }}
            >
                <Box>
                    <Typography
                        sx={{
                            fontSize: 18,
                            fontWeight: 700,
                            color: "text.primary",
                        }}
                    >
                        Review Purchase Requisition
                    </Typography>

                    <Typography
                        sx={{
                            mt: 0.4,
                            fontSize: 12,
                            color: "text.secondary",
                        }}
                    >
                        {requisition?.pr_number}
                    </Typography>
                </Box>
            </DialogTitle>

            <Divider />

            {/* Dialog Content */}

            <DialogContent
                sx={{
                    px: 2.5,
                    py: 2.5,
                }}
            >
                <Stack
                    sx={{
                        gap: 2.5,
                    }}
                >
                    {/* Current Status */}

                    <Box
                        sx={{
                            p: 1.5,
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 2,
                            bgcolor: "background.default",
                        }}
                    >
                        <Typography
                            sx={{
                                fontSize: 11.5,
                                color: "text.secondary",
                            }}
                        >
                            Current Status
                        </Typography>

                        <Typography
                            sx={{
                                mt: 0.5,
                                fontSize: 13,
                                fontWeight: 600,
                                color: "warning.main",
                            }}
                        >
                            {requisition?.status || "Pending"}
                        </Typography>
                    </Box>

                    {/* Review Decision */}

                    <Box>
                        <Typography
                            sx={{
                                mb: 1,
                                fontSize: 13,
                                fontWeight: 700,
                                color: "text.primary",
                            }}
                        >
                            Review Decision
                        </Typography>

                        <RadioGroup
                            row
                            value={decision}
                            onChange={(e) => {
                                setDecision(e.target.value);
                                setErrorMessage("");
                            }}
                        >
                            <FormControlLabel
                                value="APPROVED"
                                control={
                                    <Radio
                                        size="small"
                                        sx={{
                                            color: "success.main",
                                            "&.Mui-checked": {
                                                color: "success.main",
                                            },
                                        }}
                                    />
                                }
                                label={
                                    <Typography
                                        sx={{
                                            fontSize: 13,
                                            fontWeight: 600,
                                            color: "success.main",
                                        }}
                                    >
                                        Approve
                                    </Typography>
                                }
                            />

                            <FormControlLabel
                                value="REJECTED"
                                control={
                                    <Radio
                                        size="small"
                                        sx={{
                                            color: "error.main",
                                            "&.Mui-checked": {
                                                color: "error.main",
                                            },
                                        }}
                                    />
                                }
                                label={
                                    <Typography
                                        sx={{
                                            fontSize: 13,
                                            fontWeight: 600,
                                            color: "error.main",
                                        }}
                                    >
                                        Reject
                                    </Typography>
                                }
                            />
                        </RadioGroup>
                    </Box>

                    {/* Review Remarks */}

                    <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        maxRows={5}
                        size="small"
                        label="Review Remarks"
                        placeholder={
                            decision === "REJECTED"
                                ? "Enter the reason for rejection..."
                                : "Enter review remarks (optional)..."
                        }
                        value={reviewRemarks}
                        onChange={(e) => {
                            setReviewRemarks(e.target.value);
                            setErrorMessage("");
                        }}
                        required={decision === "REJECTED"}
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 1.8,
                                fontSize: 12.5,
                            },
                            "& .MuiInputLabel-root": {
                                fontSize: 12.5,
                            },
                        }}
                    />

                    {/* Rejection Warning */}

                    {decision === "REJECTED" && (
                        <Alert
                            severity="warning"
                            sx={{
                                borderRadius: 1.8,
                                fontSize: 12.5,
                            }}
                        >
                            Rejection remarks are required before submitting.
                        </Alert>
                    )}

                    {/* Error Message */}

                    {errorMessage && (
                        <Alert
                            severity="error"
                            sx={{
                                borderRadius: 1.8,
                                fontSize: 12.5,
                            }}
                        >
                            {errorMessage}
                        </Alert>
                    )}
                </Stack>
            </DialogContent>

            <Divider />

            {/* Dialog Footer */}

            <DialogActions
                sx={{
                    px: 2.5,
                    py: 1.75,
                    gap: 1,
                }}
            >
                <Button
                    onClick={onClose}
                    disabled={loading}
                    color="inherit"
                    sx={{
                        px: 2,
                        borderRadius: 1.8,
                        color: "text.secondary",
                        fontSize: 12.5,
                        textTransform: "none",
                    }}
                >
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={loading}
                    color={decision === "REJECTED" ? "error" : "success"}
                    startIcon={
                        loading ? (
                            <CircularProgress
                                size={15}
                                color="inherit"
                            />
                        ) : undefined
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
                    {loading
                        ? "Submitting..."
                        : decision === "APPROVED"
                            ? "Approve Requisition"
                            : "Reject Requisition"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default PurchaseRequisitionReviewDialog;
