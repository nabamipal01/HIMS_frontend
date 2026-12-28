
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from "@mui/material";

const AppointmentTypeDeactivateDialog = ({
    open,
    onClose,
    onConfirm,
    appointmentType,
    loading = false,
}) => {
    const isActive = appointmentType?.is_active;

    const action = isActive ? "deactivate" : "activate";

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="xs"
        >
            <DialogTitle
                sx={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#1e293b",
                }}
            >
                {isActive ? "Deactivate" : "Activate"} Appointment Type
            </DialogTitle>

            <DialogContent>
                <Typography sx={{ fontSize: 13, color: "#475569", mb: 2 }}>
                    Are you sure you want to {action}{" "}
                    <strong>{appointmentType?.type_name}</strong>?
                </Typography>

                <Alert
                    severity={isActive ? "warning" : "info"}
                    sx={{ fontSize: 12 }}
                >
                    {isActive
                        ? "This appointment type will no longer be available for new appointments."
                        : "This appointment type will become available for use again."}
                </Alert>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button
                    onClick={onClose}
                    color="inherit"
                    disabled={loading}
                    sx={{ textTransform: "none" }}
                >
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    color={isActive ? "error" : "success"}
                    onClick={onConfirm}
                    disabled={loading}
                    sx={{ textTransform: "none", boxShadow: "none" }}
                >
                    {loading
                        ? "Processing..."
                        : isActive
                          ? "Deactivate"
                          : "Activate"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AppointmentTypeDeactivateDialog;
