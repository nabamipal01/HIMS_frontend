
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

import { Warehouse } from "lucide-react";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import QrCodeRoundedIcon from "@mui/icons-material/QrCodeRounded";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { formatLabel } from "../../../services/utils/formatters";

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

const StoreViewDialog = ({
    open,
    store,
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
                            <Warehouse />
                        </Box>

                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                Storage Location Details
                            </Typography>

                            <Typography variant="caption" color="text.secondary">
                                Storage location information
                            </Typography>
                        </Box>
                    </Stack>

                    <IconButton onClick={onClose} size="small" sx={{ ml: "auto" }}>
                        <CloseRoundedIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ py: 3 }}>
                <Grid container spacing={2}>
                    {[
                        {
                            label: "Store Name",
                            value: store?.store_name,
                            icon: <WarehouseOutlinedIcon />,
                        },
                        {
                            label: "Store Code",
                            value: store?.store_code,
                            icon: <QrCodeRoundedIcon />,
                        },
                        {
                            label: "Store Type",
                            value: formatLabel(store?.store_type),
                            icon: <CategoryOutlinedIcon />,
                        },
                        {
                            label: "Store Location",
                            value: store?.store_location,
                            icon: <LocationOnOutlinedIcon />,
                        },
                    ].map((item) => (
                        <Grid key={item.label} size={{ xs: 12, sm: 6 }}>
                            <Box
                                sx={{
                                    height: "100%",
                                    p: 2.5,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: 2.5,
                                    bgcolor: "background.paper",
                                }}
                            >
                                <Stack
                                    direction="row"
                                    spacing={1.2}
                                    alignItems="center"
                                >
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
                                    variant="body1"
                                    fontWeight={600}
                                    color="text.primary"
                                    sx={{
                                        mt: 1.5,
                                        overflowWrap: "anywhere",
                                    }}
                                >
                                    {item.value || "—"}
                                </Typography>
                            </Box>
                        </Grid>
                    ))}
                </Grid>
            </DialogContent>
        </Dialog>
    );
};

export default StoreViewDialog;
