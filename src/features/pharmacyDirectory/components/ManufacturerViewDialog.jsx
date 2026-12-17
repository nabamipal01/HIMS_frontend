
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

import { Factory } from "lucide-react";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import FactoryRoundedIcon from "@mui/icons-material/FactoryRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import QrCodeRoundedIcon from "@mui/icons-material/QrCodeRounded";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { useEffect, useState } from "react";
import { getManufacturerById } from "../api/manufacturersApi";
import { FactoryOutlined } from "@mui/icons-material";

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
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !manufacturer?.id) {
            setDetails(null);
            setError("");
            return;
        }

        let isMounted = true;

        const fetchManufacturerDetails = async () => {
            try {
                setLoading(true);
                setError("");
                setDetails(null);

                const response = await getManufacturerById(manufacturer.id);

                if (isMounted) {
                    setDetails(response.data.data);
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        "Failed to load manufacturer details."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchManufacturerDetails();

        return () => {
            isMounted = false;
        };
    }, [open, manufacturer?.id]);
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
                            <Factory />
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

                    <IconButton onClick={onClose} size="small" sx={{ ml: "auto" }}>
                        <CloseRoundedIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ py: 3 }}>
                {loading ? (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            minHeight: 180,
                        }}
                    >
                        <CircularProgress size={30} />
                    </Box>
                ) : error ? (
                    <Alert severity="error">{error}</Alert>
                ) : details ? (
                    <Grid container spacing={2}>
                        {[
                            {
                                label: "Manufacturer Name",
                                value: details.manufacturer_name,
                                icon: <FactoryOutlined />,
                            },
                            {
                                label: "Manufacturer Code",
                                value: details.manufacturer_code,
                                icon: <QrCodeRoundedIcon />,
                            },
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
                                label: "Address",
                                value: details.address,
                                icon: <LocationOnOutlinedIcon />,
                            },
                        ].map((item) => (
                            <Grid key={item.label} size={{ xs: 12, sm: 4 }}>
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
                                        variant="body2"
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
                ) : null}
            </DialogContent>
        </Dialog>
    );
};

export default ManufacturerViewDialog;
