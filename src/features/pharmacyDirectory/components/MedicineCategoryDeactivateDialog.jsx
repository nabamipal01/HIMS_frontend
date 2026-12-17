
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from "@mui/material";

import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

const MedicineCategoryDeactivateDialog = ({
    open,
    category,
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
                    Deactivate Medicine Category
                </Typography>
            </DialogTitle>

            <DialogContent>
                <WarningAmberRoundedIcon
                    color="warning"
                    sx={{ fontSize: 42, mb: 1 }}
                />

                <Typography variant="body2" color="text.secondary">
                    Are you sure you want to deactivate{" "}
                    <strong>
                        {category?.category_name || "this category"}
                    </strong>
                    ? This category will no longer be available in the
                    Pharmacy Directory.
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

export default MedicineCategoryDeactivateDialog;
