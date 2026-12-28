
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
} from "@mui/material";

import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

const SupplierDeactivateDialog = ({
    open,
    supplier,
    loading = false,
    onClose,
    onConfirm,
}) => {
    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="xs"
        >
            <DialogTitle sx={{ pb: 1 }}>
                <Typography fontWeight={700} fontSize={17}>
                    Deactivate Supplier
                </Typography>
            </DialogTitle>

            <DialogContent>
                <Stack spacing={2}>
                    <Box
                        sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 2,
                            bgcolor: "warning.50",
                            color: "warning.main",
                            display: "grid",
                            placeItems: "center",
                        }}
                    >
                        <WarningAmberRoundedIcon fontSize="medium" />
                    </Box>

                    <Typography fontSize={13} color="text.secondary">
                        Are you sure you want to deactivate this supplier?
                        The supplier will no longer be available in the
                        Pharmacy Directory.
                    </Typography>

                    {supplier && (
                        <Alert severity="warning" icon={false}>
                            <Typography fontSize={13} fontWeight={700}>
                                {supplier.supplier_name || "Unnamed Supplier"}
                            </Typography>

                            <Typography
                                fontSize={11}
                                color="text.secondary"
                                mt={0.3}
                            >
                                Supplier Code: {supplier.supplier_code || "—"}
                            </Typography>
                        </Alert>
                    )}
                </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button
                    onClick={onClose}
                    color="inherit"
                    disabled={loading}
                    sx={{ textTransform: "none" }}
                >
                    Cancel
                </Button>

                <Button
                    onClick={onConfirm}
                    variant="contained"
                    color="error"
                    disabled={loading}
                    sx={{
                        minWidth: 110,
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 600,
                    }}
                >
                    {loading ? "Deactivating..." : "Deactivate"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default SupplierDeactivateDialog;
