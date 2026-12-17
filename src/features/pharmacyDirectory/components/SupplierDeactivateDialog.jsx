
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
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
            <DialogTitle>
                <Typography fontWeight={700}>
                    Deactivate Supplier
                </Typography>
            </DialogTitle>

            <DialogContent>
                <WarningAmberRoundedIcon
                    color="warning"
                    sx={{ fontSize: 42, mb: 1 }}
                />

                <Typography variant="body2" color="text.secondary">
                    Are you sure you want to deactivate{" "}
                    <strong>{supplier?.supplier_name || "this supplier"}</strong>?
                    This supplier will no longer be available in the Pharmacy
                    Directory.
                </Typography>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button
                    onClick={onClose}
                    color="inherit"
                    disabled={loading}
                >
                    Cancel
                </Button>

                <Button
                    onClick={onConfirm}
                    variant="contained"
                    color="error"
                    disabled={loading}
                >
                    {loading ? "Deactivating..." : "Deactivate"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default SupplierDeactivateDialog;
