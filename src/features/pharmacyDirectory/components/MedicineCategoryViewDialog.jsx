
import {
    Box,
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
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";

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

const MedicineCategoryViewDialog = ({
    open,
    category,
    onClose,
}) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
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
                            <CategoryRoundedIcon />
                        </Box>

                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                Category Details
                            </Typography>

                            <Typography variant="caption" color="text.secondary">
                                Medicine category information
                            </Typography>
                        </Box>
                    </Stack>

                    <IconButton onClick={onClose} size="small">
                        <CloseRoundedIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ py: 3 }}>
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12 }}>
                        <DetailItem
                            label="Category Name"
                            value={category?.category_name}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <DetailItem
                            label="Category Code"
                            value={category?.category_code}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>
    );
};

export default MedicineCategoryViewDialog;
