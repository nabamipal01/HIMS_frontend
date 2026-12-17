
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
import FactoryRoundedIcon from "@mui/icons-material/FactoryRounded";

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

const ManufacturerViewDialog = ({
    open,
    manufacturer,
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
                            <FactoryRoundedIcon />
                        </Box>

                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                Manufacturer Details
                            </Typography>

                            <Typography variant="caption" color="text.secondary">
                                Manufacturer information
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
                            label="Manufacturer Name"
                            value={manufacturer?.manufacturer_name}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                        <DetailItem
                            label="Manufacturer Code"
                            value={manufacturer?.manufacturer_code}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                        <DetailItem
                            label="Contact Person"
                            value={manufacturer?.contact_person}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <DetailItem
                            label="Phone"
                            value={manufacturer?.phone}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>
    );
};

export default ManufacturerViewDialog;
