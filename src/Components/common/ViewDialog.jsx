
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    Typography,
    Box,
    Divider,
    Button,
} from "@mui/material";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

export default function ViewDialog({
    open,
    onClose,
    title = "View Details",
    subtitle,
    icon,
    children,
    maxWidth = "sm",
    fullWidth = true,
    actions,
}) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={maxWidth}
            fullWidth={fullWidth}
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: 2.5,
                        overflow: "hidden",
                    },
                },
            }}
        >
            <DialogTitle
                sx={{
                    px: 3,
                    py: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        minWidth: 0,
                    }}
                >
                    {icon && (
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "primary.main",
                            }}
                        >
                            {icon}
                        </Box>
                    )}

                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            sx={{
                                fontSize: 17,
                                fontWeight: 700,
                                color: "text.primary",
                            }}
                        >
                            {title}
                        </Typography>

                        {subtitle && (
                            <Typography
                                sx={{
                                    fontSize: 12,
                                    color: "text.secondary",
                                    mt: 0.25,
                                }}
                            >
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                </Box>

                <IconButton
                    onClick={onClose}
                    size="small"
                    aria-label="Close dialog"
                    sx={{
                        color: "text.secondary",
                    }}
                >
                    <CloseRoundedIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <Divider />

            <DialogContent
                sx={{
                    px: 3,
                    py: 2.5,
                }}
            >
                {children}
            </DialogContent>

            {actions !== false && (
                <>
                    <Divider />

                    <DialogActions
                        sx={{
                            px: 3,
                            py: 1.5,
                        }}
                    >
                        {actions || (
                            <Button
                                variant="outlined"
                                onClick={onClose}
                                size="small"
                            >
                                Close
                            </Button>
                        )}
                    </DialogActions>
                </>
            )}
        </Dialog>
    );
}
