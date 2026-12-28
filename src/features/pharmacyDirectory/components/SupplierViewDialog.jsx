
import {
    Alert,
    Box,
    Chip,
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
import ContactPhoneRoundedIcon from "@mui/icons-material/ContactPhoneRounded";
import AssignmentRoundedIcon from "@mui/icons-material/AssignmentRounded";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";

import { formatDateTime } from "../../../services/utils/formatters";

const DetailItem = ({ label, value }) => (
    <Box sx={{ minWidth: 0 }}>
        <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            fontSize={11}
            mb={0.4}
        >
            {label}
        </Typography>

        <Typography
            fontSize={12}
            fontWeight={500}
            color="text.primary"
            sx={{ overflowWrap: "anywhere" }}
        >
            {value !== null && value !== undefined && value !== ""
                ? value
                : "—"}
        </Typography>
    </Box>
);

const DetailSection = ({ title, subtitle, icon: Icon, children }) => (
    <Box>
        <Stack
            direction="row"
            spacing={1.2}
            alignItems="center"
            mb={2}
        >
            <Icon color="primary" fontSize="small" />

            <Box>
                <Typography fontSize={13} fontWeight={700}>
                    {title}
                </Typography>

                <Typography
                    variant="caption"
                    color="text.secondary"
                >
                    {subtitle}
                </Typography>
            </Box>
        </Stack>

        <Grid container spacing={2}>
            {children}
        </Grid>
    </Box>
);

const SupplierViewDialog = ({ open, supplier, onClose }) => {
    const details = supplier;

    const handleClose = () => {
        onClose?.();
    };

    const formatAddress = () => {
        if (!details) return "—";

        return [
            details.address,
            details.city,
            details.state,
            details.postal_code,
            details.country,
        ]
            .filter((value) => value && String(value).trim())
            .join(", ") || "—";
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="md"
        >
            {/* Dialog Header */}
            <DialogTitle sx={{ pb: 2 }}>
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                >
                    <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                    >
                        <Box
                            sx={{
                                width: 40,
                                height: 40,
                                borderRadius: 2,
                                bgcolor: "primary.50",
                                color: "primary.main",
                                display: "grid",
                                placeItems: "center",
                            }}
                        >
                            <LocalShippingRoundedIcon />
                        </Box>

                        <Box>
                            <Typography fontSize={17} fontWeight={700}>
                                Supplier Details
                            </Typography>

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                Complete supplier information
                            </Typography>
                        </Box>
                    </Stack>

                    <IconButton
                        onClick={handleClose}
                        size="small"
                    >
                        <CloseRoundedIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ py: 3 }}>
                {!details ? (
                    <Alert severity="info">
                        Supplier information is unavailable.
                    </Alert>
                ) : (
                    <Stack spacing={3}>
                        {/* Supplier Header */}
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 2,
                                p: 2,
                                borderRadius: 2.5,
                                bgcolor: "grey.50",
                                border: "1px solid",
                                borderColor: "divider",
                            }}
                        >
                            <Stack
                                direction="row"
                                spacing={1.5}
                                alignItems="center"
                                minWidth={0}
                            >
                                <Box
                                    sx={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        display: "grid",
                                        placeItems: "center",
                                        bgcolor: "primary.50",
                                        color: "primary.main",
                                        flexShrink: 0,
                                    }}
                                >
                                    <BusinessRoundedIcon />
                                </Box>

                                <Box minWidth={0}>
                                    <Typography
                                        fontSize={15}
                                        fontWeight={700}
                                        color="text.primary"
                                        sx={{ overflowWrap: "anywhere" }}
                                    >
                                        {details.supplier_name || "—"}
                                    </Typography>

                                    <Typography
                                        fontSize={11}
                                        color="text.secondary"
                                        mt={0.3}
                                    >
                                        Supplier Code: {details.supplier_code || "—"}
                                    </Typography>
                                </Box>
                            </Stack>

                            <Chip
                                label={details.vendor_type || "—"}
                                size="small"
                                color={
                                    details.vendor_type === "LISTED"
                                        ? "success"
                                        : "default"
                                }
                                variant="outlined"
                                sx={{
                                    fontSize: 10,
                                    fontWeight: 600,
                                    borderRadius: 1,
                                    flexShrink: 0,
                                }}
                            />
                        </Box>

                        {/* Basic Information */}
                        <DetailSection
                            title="Basic Information"
                            subtitle="Supplier identification details"
                            icon={BusinessRoundedIcon}
                        >
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="Supplier Code"
                                    value={details.supplier_code}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="Supplier Name"
                                    value={details.supplier_name}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="Vendor Type"
                                    value={details.vendor_type}
                                />
                            </Grid>
                        </DetailSection>

                        <Divider />

                        {/* Contact Information */}
                        <DetailSection
                            title="Contact Information"
                            subtitle="Supplier contact and address details"
                            icon={ContactPhoneRoundedIcon}
                        >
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

                            <Grid size={{ xs: 12 }}>
                                <DetailItem
                                    label="Address"
                                    value={formatAddress()}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="Country"
                                    value={details.country}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="State"
                                    value={details.state}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="City"
                                    value={details.city}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="Postal Code"
                                    value={details.postal_code}
                                />
                            </Grid>
                        </DetailSection>

                        <Divider />

                        {/* Registration & Tax Information */}
                        <DetailSection
                            title="Registration & Tax Information"
                            subtitle="Supplier registration and tax identification"
                            icon={AssignmentRoundedIcon}
                        >
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="GST Number"
                                    value={details.gst_number}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="PAN Number"
                                    value={details.pan_number}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="Registration Number"
                                    value={details.registration_number}
                                />
                            </Grid>
                        </DetailSection>

                        <Divider />

                        {/* Banking & Payment Information */}
                        <DetailSection
                            title="Banking & Payment Information"
                            subtitle="Supplier banking and payment details"
                            icon={AccountBalanceRoundedIcon}
                        >
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="Payment Terms"
                                    value={details.payment_terms}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="Bank Name"
                                    value={details.bank_name}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="Bank Account Number"
                                    value={details.bank_account_number}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DetailItem
                                    label="IFSC Code"
                                    value={details.ifsc_code}
                                />
                            </Grid>
                        </DetailSection>

                        <Divider />

                        {/* Audit Information */}
                        <Box>
                            <Typography
                                fontSize={13}
                                fontWeight={700}
                                mb={2}
                            >
                                Record Information
                            </Typography>

                            <Grid container spacing={2}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Created By"
                                        value={details.created_by}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Updated By"
                                        value={details.updated_by}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Created At"
                                        value={
                                            details.created_at
                                                ? formatDateTime(details.created_at)
                                                : "—"
                                        }
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <DetailItem
                                        label="Updated At"
                                        value={
                                            details.updated_at
                                                ? formatDateTime(details.updated_at)
                                                : "—"
                                        }
                                    />
                                </Grid>
                            </Grid>
                        </Box>
                    </Stack>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default SupplierViewDialog;
