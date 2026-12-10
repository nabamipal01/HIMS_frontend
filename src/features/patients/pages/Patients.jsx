
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Dialog,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    InputAdornment,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import AssignmentIndRoundedIcon from "@mui/icons-material/AssignmentIndRounded";
import EmergencyRoundedIcon from "@mui/icons-material/EmergencyRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import BloodtypeRoundedIcon from "@mui/icons-material/BloodtypeRounded";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/PersonAddAlt1Rounded";
import PatientForm from "../components/PatientForm";
import { getPatients } from "../api/patientsApi";
import PatientTable from "../components/PatientTable";
import PatientViewDialog from "../components/PatientViewDialog";

const summaryCards = [
    {
        key: "total",
        title: "Total Patients",
        icon: PeopleAltRoundedIcon,
        color: "#2563EB",
        background: "#EFF6FF",
    },
    {
        key: "standard",
        title: "Standard Registrations",
        icon: AssignmentIndRoundedIcon,
        color: "#0D9488",
        background: "#F0FDFA",
    },
    {
        key: "emergency",
        title: "Emergency Registrations",
        icon: EmergencyRoundedIcon,
        color: "#D97706",
        background: "#FFFBEB",
    },
    {
        key: "active",
        title: "Active Patients",
        icon: PersonRoundedIcon,
        color: "#16A34A",
        background: "#F0FDF4",
    },
];


function DetailItem({ label, value }) {
    return (
        <Box sx={{ minWidth: 0 }}>
            <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
            >
                {label}
            </Typography>

            <Typography
                fontSize={14}
                fontWeight={600}
                sx={{ overflowWrap: "anywhere" }}
            >
                {value ?? "—"}
            </Typography>
        </Box>
    );
}


function PatientDetailsDialog({ patient, onClose }) {
    if (!patient) return null;

    const formatDate = (value) => {
        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "long",
                year: "numeric",
            });
    };

    return (
        <Dialog
            open={Boolean(patient)}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
        >
            <DialogTitle
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    pb: 2,
                }}
            >
                <Box>
                    <Typography fontWeight={800} fontSize={18}>
                        Patient Profile
                    </Typography>

                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        Patient #{patient.id}
                    </Typography>
                </Box>

                <IconButton onClick={onClose}>
                    <CloseRoundedIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent dividers>
                <Stack spacing={3}>
                    <Stack
                        direction="row"
                        alignItems="center"
                        spacing={2}
                    >
                        <Avatar
                            src={patient.photo || undefined}
                            sx={{
                                width: 68,
                                height: 68,
                                bgcolor: "primary.light",
                                color: "primary.dark",
                            }}
                        >
                            <PersonRoundedIcon fontSize="large" />
                        </Avatar>

                        <Box flex={1}>
                            <Typography fontWeight={800} fontSize={18}>
                                {patient.full_name}
                            </Typography>

                            <Typography
                                color="text.secondary"
                                fontSize={13}
                            >
                                Patient #{patient.id}
                            </Typography>

                            <Stack
                                direction="row"
                                spacing={1}
                                mt={1}
                            >
                                <Chip
                                    size="small"
                                    label={patient.is_active ? "Active" : "Inactive"}
                                    color={patient.is_active ? "success" : "default"}
                                />

                                <Chip
                                    size="small"
                                    label={
                                        patient.registration_type === "EMERGENCY"
                                            ? "Emergency"
                                            : "Standard"
                                    }
                                    color={
                                        patient.registration_type === "EMERGENCY"
                                            ? "warning"
                                            : "info"
                                    }
                                    variant="outlined"
                                />
                            </Stack>
                        </Box>
                    </Stack>

                    <Divider />

                    <Typography fontWeight={700} fontSize={14}>
                        Personal Information
                    </Typography>

                    <Box
                        display="grid"
                        gridTemplateColumns="repeat(2, minmax(0, 1fr))"
                        gap={2.5}
                    >
                        <DetailItem
                            label="First Name"
                            value={patient.first_name}
                        />

                        <DetailItem
                            label="Middle Name"
                            value={patient.middle_name}
                        />

                        <DetailItem
                            label="Last Name"
                            value={patient.last_name}
                        />

                        <DetailItem
                            label="Date of Birth"
                            value={formatDate(patient.date_of_birth)}
                        />

                        <DetailItem
                            label="Age"
                            value={patient.age != null ? `${patient.age} years` : "—"}
                        />

                        <DetailItem
                            label="Gender"
                            value={patient.gender}
                        />

                        <DetailItem
                            label="Blood Group"
                            value={patient.blood_group}
                        />

                        <DetailItem
                            label="Marital Status"
                            value={patient.marital_status}
                        />
                    </Box>

                    <Divider />

                    <Typography fontWeight={700} fontSize={14}>
                        Registration Information
                    </Typography>

                    <Box
                        display="grid"
                        gridTemplateColumns="repeat(2, minmax(0, 1fr))"
                        gap={2.5}
                    >
                        <DetailItem
                            label="Registration Type"
                            value={patient.registration_type}
                        />

                        <DetailItem
                            label="Created At"
                            value={formatDate(patient.created_at)}
                        />

                        <DetailItem
                            label="Last Updated"
                            value={formatDate(patient.updated_at)}
                        />
                    </Box>

                    <Alert severity="info">
                        Contacts, addresses and identifiers will be available
                        in the detailed patient profile sections in the next step.
                    </Alert>
                </Stack>
            </DialogContent>
        </Dialog>
    );
}


function Patients() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [registrationType, setRegistrationType] = useState("STANDARD");
    const [search, setSearch] = useState("");
    const [registrationFilter, setRegistrationFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [selectedPatient, setSelectedPatient] = useState(null);

    const openRegistrationForm = (type) => {
        setRegistrationType(type);
        setFormOpen(true);
    };

    const closeRegistrationForm = () => {
        setFormOpen(false);
    };

    const fetchPatients = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getPatients();

            const data = response?.data?.data;

            const patientList = Array.isArray(data)
                ? data
                : Array.isArray(data?.results)
                    ? data.results
                    : [];

            setPatients(patientList);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to load patients. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPatients();
    }, [fetchPatients]);

    // Summary calculations
    const summary = useMemo(() => ({
        total: patients.length,

        standard: patients.filter(
            (patient) => patient.registration_type === "STANDARD"
        ).length,

        emergency: patients.filter(
            (patient) => patient.registration_type === "EMERGENCY"
        ).length,

        active: patients.filter(
            (patient) => patient.is_active
        ).length,
    }), [patients]);

    // Search and filters
    const filteredPatients = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return patients.filter((patient) => {
            const matchesSearch =
                !searchValue ||
                String(patient.id).includes(searchValue) ||
                (patient.full_name || "").toLowerCase().includes(searchValue) ||
                (patient.first_name || "").toLowerCase().includes(searchValue) ||
                (patient.last_name || "").toLowerCase().includes(searchValue);

            const matchesRegistration =
                registrationFilter === "ALL" ||
                patient.registration_type === registrationFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && patient.is_active) ||
                (statusFilter === "INACTIVE" && !patient.is_active);

            return (
                matchesSearch &&
                matchesRegistration &&
                matchesStatus
            );
        });
    }, [patients, search, registrationFilter, statusFilter]);

    return (
        <Box
            sx={{
                p: { xs: 2, md: 3 },
                minHeight: "100%",
                bgcolor: "background.default",
            }}
        >
            {/* Page heading */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={2}
                mb={3}
            >
                <Box>
                    <Typography
                        variant="h5"
                        fontWeight={800}
                        letterSpacing="-0.5px"
                    >
                        Patients
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        mt={0.5}
                    >
                        Manage patient registrations and medical records.
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Button
                        variant="outlined"
                        startIcon={<RefreshRoundedIcon />}
                        onClick={fetchPatients}
                        disabled={loading}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 700,
                        }}
                    >
                        Refresh
                    </Button>

                    <Button
                        variant="outlined"
                        color="warning"
                        startIcon={<EmergencyRoundedIcon />}
                        onClick={() => openRegistrationForm("EMERGENCY")}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 700,
                        }}
                    >
                        Emergency Registration
                    </Button>

                    <Button
                        variant="contained"
                        startIcon={<PersonAddAlt1RoundedIcon />}
                        onClick={() => openRegistrationForm("STANDARD")}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 700,
                        }}
                    >
                        Register Patient
                    </Button>
                </Stack>
            </Stack>

            {/* Error message */}
            {error && (
                <Alert
                    severity="error"
                    sx={{ mb: 3 }}
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            onClick={fetchPatients}
                        >
                            Retry
                        </Button>
                    }
                >
                    {error}
                </Alert>
            )}

            {/* Summary cards */}
            <Box
                display="grid"
                gridTemplateColumns={{
                    xs: "repeat(1, minmax(0, 1fr))",
                    sm: "repeat(2, minmax(0, 1fr))",
                    lg: "repeat(4, minmax(0, 1fr))",
                }}
                gap={2}
                mb={3}
            >
                {summaryCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <Card
                            key={card.key}
                            elevation={0}
                            sx={{
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: 3,
                            }}
                        >
                            <CardContent>
                                <Stack
                                    direction="row"
                                    justifyContent="space-between"
                                    alignItems="center"
                                >
                                    <Box>
                                        <Typography
                                            color="text.secondary"
                                            fontSize={12}
                                            fontWeight={600}
                                        >
                                            {card.title}
                                        </Typography>

                                        <Typography
                                            variant="h4"
                                            fontWeight={800}
                                            mt={1}
                                        >
                                            {summary[card.key]}
                                        </Typography>
                                    </Box>

                                    <Avatar
                                        variant="rounded"
                                        sx={{
                                            width: 46,
                                            height: 46,
                                            bgcolor: card.background,
                                            color: card.color,
                                            borderRadius: 2.5,
                                        }}
                                    >
                                        <Icon />
                                    </Avatar>
                                </Stack>
                            </CardContent>
                        </Card>
                    );
                })}
            </Box>

            {/* Patient directory */}
            <Card
                elevation={0}
                sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 3,
                    overflow: "hidden",
                }}
            >
                <Box
                    p={2.5}
                    display="flex"
                    flexDirection={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "stretch", md: "center" }}
                    gap={2}
                >
                    <Box>
                        <Typography fontWeight={800} fontSize={16}>
                            Patient Directory
                        </Typography>

                        <Typography
                            variant="caption"
                            color="text.secondary"
                        >
                            {filteredPatients.length} patient records
                        </Typography>
                    </Box>

                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1.5}
                    >
                        <TextField
                            size="small"
                            placeholder="Search name or patient ID"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            sx={{
                                minWidth: { sm: 230 },
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: 2,
                                },
                            }}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchRoundedIcon
                                                fontSize="small"
                                                color="action"
                                            />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <TextField
                            select
                            size="small"
                            label="Registration"
                            value={registrationFilter}
                            onChange={(event) =>
                                setRegistrationFilter(event.target.value)
                            }
                            sx={{
                                minWidth: 145,
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: 2,
                                },
                            }}
                        >
                            <MenuItem value="ALL">All types</MenuItem>
                            <MenuItem value="STANDARD">Standard</MenuItem>
                            <MenuItem value="EMERGENCY">Emergency</MenuItem>
                        </TextField>

                        <TextField
                            select
                            size="small"
                            label="Status"
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                            sx={{
                                minWidth: 125,
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: 2,
                                },
                            }}
                        >
                            <MenuItem value="ALL">All status</MenuItem>
                            <MenuItem value="ACTIVE">Active</MenuItem>
                            <MenuItem value="INACTIVE">Inactive</MenuItem>
                        </TextField>
                    </Stack>
                </Box>

                <Divider />

                {loading ? (
                    <Box
                        py={9}
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                        gap={1.5}
                    >
                        <CircularProgress size={30} />

                        <Typography
                            color="text.secondary"
                            fontSize={13}
                        >
                            Loading patient records...
                        </Typography>
                    </Box>
                ) : (
                    <PatientTable
                        patients={filteredPatients}
                        onView={setSelectedPatient}
                    />
                )}
            </Card>

            <PatientViewDialog
                open={Boolean(selectedPatient)}
                patientId={selectedPatient?.id}
                onClose={() => setSelectedPatient(null)}
            />

            <PatientForm
                open={formOpen}
                registrationType={registrationType}
                onClose={closeRegistrationForm}
                onSuccess={() => {
                    fetchPatients();
                }}
            />
        </Box>
    );
}

export default Patients;
