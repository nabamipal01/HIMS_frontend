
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
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";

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
                            <LocalShippingRoundedIcon />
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

                    <IconButton onClick={handleClose} size="small" sx={{ ml: "auto" }}>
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
                        {/* Supplier Header */}
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                                p: 2.5,
                                borderRadius: 3,
                                bgcolor: "grey.50",
                                border: "1px solid",
                                borderColor: "divider",
                            }}
                        >
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2.5,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    bgcolor: "primary.50",
                                    color: "primary.main",
                                    flexShrink: 0,
                                }}
                            >
                                <BusinessRoundedIcon />
                            </Box>

                            <Box sx={{ minWidth: 0 }}>
                                <Typography
                                    variant="h6"
                                    fontWeight={700}
                                    color="text.primary"
                                    noWrap
                                >
                                    {details.supplier_name || "—"}
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                    Supplier Code: {details.supplier_code || "—"}
                                </Typography>
                            </Box>
                        </Box>

                        {/* Supplier Details */}
                        <Grid container spacing={2}>
                            {[
                                {
                                    label: "Contact Person",
                                    value: details.contact_person,
                                    icon: <PersonOutlineRoundedIcon />,
                                },
                                {
                                    label: "Phone Number",
                                    value: details.phone,
                                    icon: <PhoneOutlinedIcon />,
                                },
                                {
                                    label: "Email Address",
                                    value: details.email,
                                    icon: <EmailOutlinedIcon />,
                                },
                                {
                                    label: "GST Number",
                                    value: details.gst_number,
                                    icon: <ReceiptLongOutlinedIcon />,
                                },
                                {
                                    label: "Payment Terms",
                                    value: details.payment_terms,
                                    icon: <PaymentsOutlinedIcon />,
                                },
                            ].map((item) => (
                                <Grid
                                    key={item.label}
                                    size={{ xs: 12, sm: 4 }}
                                >
                                    <Box
                                        sx={{
                                            height: "100%",
                                            p: 2,
                                            border: "1px solid",
                                            borderColor: "divider",
                                            borderRadius: 2.5,
                                            transition: "all 0.2s ease",
                                            "&:hover": {
                                                borderColor: "primary.light",
                                                bgcolor: "action.hover",
                                            },
                                        }}
                                    >
                                        <Stack direction="row" spacing={1.2} alignItems="center">
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    color: "text.secondary",
                                                }}
                                            >
                                                {item.icon}
                                            </Box>

                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                fontWeight={600}
                                            >
                                                {item.label}
                                            </Typography>
                                        </Stack>

                                        <Typography
                                            variant="body2"
                                            fontWeight={600}
                                            color="text.primary"
                                            sx={{
                                                mt: 1.2,
                                                overflowWrap: "anywhere",
                                            }}
                                        >
                                            {item.value || "—"}
                                        </Typography>
                                    </Box>
                                </Grid>
                            ))}

                            {/* Address */}
                            <Grid size={{ xs: 12 }}>
                                <Box
                                    sx={{
                                        p: 2,
                                        border: "1px solid",
                                        borderColor: "divider",
                                        borderRadius: 2.5,
                                    }}
                                >
                                    <Stack direction="row" spacing={1.2} alignItems="center">
                                        <LocationOnOutlinedIcon color="action" />

                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            fontWeight={600}
                                        >
                                            Address
                                        </Typography>
                                    </Stack>

                                    <Typography
                                        variant="body2"
                                        fontWeight={600}
                                        color="text.primary"
                                        sx={{ mt: 1.2, overflowWrap: "anywhere" }}
                                    >
                                        {details.address || "—"}
                                    </Typography>
                                </Box>
                            </Grid>
                        </Grid>
                    </Stack>
                ) : null}
            </DialogContent>
        </Dialog>
    );
};

export default SupplierViewDialog;
