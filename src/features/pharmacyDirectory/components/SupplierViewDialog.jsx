
import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    CircularProgress,
    Dialog,
    DialogContent,
    DialogTitle,
    Divider,
    Grid,
    IconButton,
    Stack,
    Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";

import { getSupplierById } from "../api/suppliersApi";
import { formatDateTime } from "../../../services/utils/formatters";

const DetailItem = ({ label, value }) => (
    <Box>
        <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            mb={0.5}
        >
            {label}
        </Typography>

        <Typography variant="body2" fontWeight={500}>
            {value || "—"}
        </Typography>
    </Box>
);

const SupplierViewDialog = ({ open, supplier, onClose }) => {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !supplier?.id) {
            setDetails(null);
            setError("");
            return;
        }

        let cancelled = false;

        const fetchDetails = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await getSupplierById(supplier.id);
                const data = response?.data?.data;

                if (!cancelled) {
                    setDetails(data || null);

                    if (!data) {
                        setError("Unable to load supplier details.");
                    }
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        err.response?.data?.detail ||
                        "Failed to load supplier details."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchDetails();

        return () => {
            cancelled = true;
        };
    }, [open, supplier?.id]);

    const handleClose = () => {
        setDetails(null);
        setError("");
        onClose?.();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="md"
        >
            <DialogTitle>
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                >
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                            sx={{
                                width: 42,
                                height: 42,
                                borderRadius: 2,
                                bgcolor: "primary.50",
                                color: "primary.main",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <BusinessRoundedIcon />
                        </Box>

                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                Supplier Details
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                View supplier information
                            </Typography>
                        </Box>
                    </Stack>

                    <IconButton onClick={handleClose} size="small">
                        <CloseRoundedIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ py: 3 }}>
                {loading ? (
                    <Box
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        py={6}
                    >
                        <CircularProgress />
                    </Box>
                ) : error ? (
                    <Alert severity="error">{error}</Alert>
                ) : details ? (
                    <Stack spacing={3}>
                        <Box>
                            <Typography
                                variant="subtitle1"
                                fontWeight={700}
                                mb={2}
                            >
                                Basic Information
                            </Typography>

                            <Grid container spacing={3}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Supplier Name"
                                        value={details.supplier_name}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Supplier Code"
                                        value={details.supplier_code}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Contact Person"
                                        value={details.contact_person}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Phone"
                                        value={details.phone}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Email"
                                        value={details.email}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="GST Number"
                                        value={details.gst_number}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12 }}>
                                    <DetailItem
                                        label="Address"
                                        value={details.address}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Payment Terms"
                                        value={details.payment_terms}
                                    />
                                </Grid>
                            </Grid>
                        </Box>

                        <Divider />

                        <Box>
                            <Typography
                                variant="subtitle1"
                                fontWeight={700}
                                mb={2}
                            >
                                Record Information
                            </Typography>

                            <Grid container spacing={3}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Created On"
                                        value={formatDateTime(details.created_at)}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Last Updated"
                                        value={formatDateTime(details.updated_at)}
                                    />
                                </Grid>
                            </Grid>
                        </Box>
                    </Stack>
                ) : null}
            </DialogContent>
        </Dialog>
    );
};

export default SupplierViewDialog;
