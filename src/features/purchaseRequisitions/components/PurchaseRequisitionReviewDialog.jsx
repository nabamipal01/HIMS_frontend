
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
            setErrorMessage("Review remarks are required when rejecting a requisition.");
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
            console.error("Error reviewing purchase requisition:", error);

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
        >
            <DialogTitle sx={{ pb: 1.5 }}>
                <Typography
                    fontSize={18}
                    fontWeight={700}
                    color="#1E293B"
                >
                    Review Purchase Requisition
                </Typography>

                <Typography
                    fontSize={12}
                    color="text.secondary"
                    sx={{ mt: 0.4 }}
                >
                    {requisition?.pr_number}
                </Typography>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ py: 2.5 }}>
                <Stack spacing={2.5}>
                    <Box
                        sx={{
                            p: 1.5,
                            border: "1px solid #E2E8F0",
                            borderRadius: 2,
                            bgcolor: "#F8FAFC",
                        }}
                    >
                        <Typography
                            fontSize={11.5}
                            color="#64748B"
                        >
                            Current Status
                        </Typography>

                        <Typography
                            fontSize={13}
                            fontWeight={600}
                            color="#D97706"
                            sx={{ mt: 0.5 }}
                        >
                            {requisition?.status || "Pending"}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography
                            fontSize={13}
                            fontWeight={700}
                            color="#1E293B"
                            mb={1}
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
                                            color: "#15803D",
                                            "&.Mui-checked": {
                                                color: "#15803D",
                                            },
                                        }}
                                    />
                                }
                                label={
                                    <Typography
                                        fontSize={13}
                                        fontWeight={600}
                                        color="#15803D"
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
                                            color: "#DC2626",
                                            "&.Mui-checked": {
                                                color: "#DC2626",
                                            },
                                        }}
                                    />
                                }
                                label={
                                    <Typography
                                        fontSize={13}
                                        fontWeight={600}
                                        color="#DC2626"
                                    >
                                        Reject
                                    </Typography>
                                }
                            />
                        </RadioGroup>
                    </Box>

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

                    {decision === "REJECTED" && (
                        <Alert severity="warning">
                            Rejection remarks are required before submitting.
                        </Alert>
                    )}

                    {errorMessage && (
                        <Alert severity="error">
                            {errorMessage}
                        </Alert>
                    )}
                </Stack>
            </DialogContent>

            <DialogActions
                sx={{
                    px: 2.5,
                    py: 1.5,
                    borderTop: "1px solid #E2E8F0",
                }}
            >
                <Button
                    onClick={onClose}
                    disabled={loading}
                    color="inherit"
                    sx={{
                        textTransform: "none",
                        fontSize: 12.5,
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
                            <CircularProgress size={15} color="inherit" />
                        ) : undefined
                    }
                    sx={{
                        textTransform: "none",
                        fontSize: 12.5,
                        fontWeight: 600,
                        borderRadius: 1.8,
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
