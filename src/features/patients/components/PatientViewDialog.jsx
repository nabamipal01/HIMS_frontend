
import { useCallback, useEffect, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    Paper,
    Stack,
    Tab,
    Tabs,
    Tooltip,
    Typography,
} from "@mui/material";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";

import { getPatientById } from "../api/patientsApi";
import {
    getPatientContacts,
    deactivatePatientContact,
} from "../api/patientContactsApi";
import { getPatientAddresses, deactivatePatientAddress } from "../api/patientAddressesApi";
import {
    getPatientIdentifiers,
} from "../api/patientIdentifiersApi";

import PatientContactDialog from "./PatientContactDialog";
import PatientAddressDialog from "./PatientAddressDialog";
import PatientIdentifierDialog from "./PatientIdentifierDialog";

function Detail({ label, value }) {
    return (
        <Box sx={{ minWidth: 0 }}>
            <Typography
                fontSize={11}
                color="text.secondary"
                fontWeight={600}
                mb={0.4}
            >
                {label}
            </Typography>

            <Typography
                fontSize={13}
                fontWeight={600}
                sx={{ overflowWrap: "anywhere" }}
            >
                {value || "—"}
            </Typography>
        </Box>
    );
}


function EmptyState({ message }) {
    return (
        <Box py={5} textAlign="center">
            <Typography color="text.secondary" fontSize={13}>
                {message}
            </Typography>
        </Box>
    );
}


function SectionHeader({ icon: Icon, title, count }) {
    return (
        <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            mb={2}
        >
            <Stack direction="row" alignItems="center" spacing={1}>
                <Icon color="action" fontSize="small" />

                <Typography fontWeight={750} fontSize={14}>
                    {title}
                </Typography>
            </Stack>

            {count !== undefined && (
                <Chip
                    size="small"
                    label={`${count} records`}
                    variant="outlined"
                />
            )}
        </Stack>
    );
}


function extractList(response) {
    const data = response?.data?.data;

    if (Array.isArray(data)) {
        return data;
    }

    return Array.isArray(data?.results) ? data.results : [];
}


function PatientViewDialog({ open, patientId, onClose }) {
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [patient, setPatient] = useState(null);
    const [contacts, setContacts] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [identifiers, setIdentifiers] = useState([]);

    const [contactDialogOpen, setContactDialogOpen] = useState(false);
    const [selectedContact, setSelectedContact] = useState(null);
    const [contactActionError, setContactActionError] = useState("");

    const [addressDialogOpen, setAddressDialogOpen] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [addressActionError, setAddressActionError] = useState("");

    const [identifierDialogOpen, setIdentifierDialogOpen] = useState(false);
    const [selectedIdentifier, setSelectedIdentifier] = useState(null);
    const [identifierActionError, setIdentifierActionError] = useState("");

    // Reusable profile-loading function.
    // It is used both when opening the profile and after contact changes.
    const loadPatientProfile = useCallback(
        async (isCancelled = () => false) => {
            if (!patientId) return;

            setLoading(true);
            setError("");

            try {
                const [
                    patientResponse,
                    contactsResponse,
                    addressesResponse,
                    identifiersResponse,
                ] = await Promise.all([
                    getPatientById(patientId),
                    getPatientContacts(patientId),
                    getPatientAddresses(patientId),
                    getPatientIdentifiers(patientId),
                ]);

                if (isCancelled()) return;

                setPatient(patientResponse?.data?.data || null);
                setContacts(extractList(contactsResponse));
                setAddresses(extractList(addressesResponse));
                setIdentifiers(extractList(identifiersResponse));
            } catch (err) {
                if (isCancelled()) return;

                setError(
                    err.response?.data?.message ||
                    err.response?.data?.detail ||
                    "Unable to load patient profile."
                );
            } finally {
                if (!isCancelled()) {
                    setLoading(false);
                }
            }
        },
        [patientId]
    );

    // Load profile whenever the dialog opens or patient changes.
    useEffect(() => {
        if (!open || !patientId) return;

        let cancelled = false;

        loadPatientProfile(() => cancelled);

        return () => {
            cancelled = true;
        };
    }, [open, patientId, loadPatientProfile]);

    // Reset profile state when the dialog closes.
    useEffect(() => {
        if (!open) {
            setActiveTab(0);
            setPatient(null);
            setContacts([]);
            setAddresses([]);
            setIdentifiers([]);
            setError("");

            setContactActionError("");
            setContactDialogOpen(false);
            setSelectedContact(null);

            setAddressActionError("");
            setAddressDialogOpen(false);
            setSelectedAddress(null);

            setIdentifierActionError("");
            setIdentifierDialogOpen(false);
            setSelectedIdentifier(null);
        }
    }, [open]);

    const openAddContact = () => {
        setSelectedContact(null);
        setContactActionError("");
        setContactDialogOpen(true);
    };

    const openEditContact = (contact) => {
        setSelectedContact(contact);
        setContactActionError("");
        setContactDialogOpen(true);
    };

    const closeContactDialog = () => {
        setContactDialogOpen(false);
        setSelectedContact(null);
    };

    const handleDeactivateContact = async (contactId) => {
        const confirmed = window.confirm(
            "Are you sure you want to deactivate this contact?"
        );

        if (!confirmed) return;

        try {
            setContactActionError("");

            await deactivatePatientContact(patientId, contactId);

            await loadPatientProfile();
        } catch (err) {
            setContactActionError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to deactivate this contact."
            );
        }
    };

    const openAddAddress = () => {
        setSelectedAddress(null);
        setAddressActionError("");
        setAddressDialogOpen(true);
    };

    const openEditAddress = (address) => {
        setSelectedAddress(address);
        setAddressActionError("");
        setAddressDialogOpen(true);
    };

    const closeAddressDialog = () => {
        setAddressDialogOpen(false);
        setSelectedAddress(null);
    };

    const handleDeactivateAddress = async (addressId) => {
        const confirmed = window.confirm(
            "Are you sure you want to deactivate this address?"
        );

        if (!confirmed) return;

        try {
            setAddressActionError("");

            await deactivatePatientAddress(patientId, addressId);

            await loadPatientProfile();
        } catch (err) {
            setAddressActionError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to deactivate this address."
            );
        }
    };

    const handleAddIdentifier = () => {
        setSelectedIdentifier(null);
        setIdentifierActionError("");
        setIdentifierDialogOpen(true);
    };

    const handleEditIdentifier = (identifier) => {
        setSelectedIdentifier(identifier);
        setIdentifierActionError("");
        setIdentifierDialogOpen(true);
    };

    const handleCloseIdentifierDialog = () => {
        setIdentifierDialogOpen(false);
        setSelectedIdentifier(null);
        setIdentifierActionError("");
    };

    const formatDate = (value) => {
        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
            });
    };

    const activeContacts = contacts.filter((item) => item.is_active);
    const activeAddresses = addresses.filter((item) => item.is_active);
    const activeIdentifiers = identifiers.filter((item) => item.is_active);

    return (
        <>
            <Dialog
                open={open}
                onClose={onClose}
                fullWidth
                maxWidth="md"
                scroll="paper"
            >
                <DialogTitle sx={{ pb: 2 }}>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                    >
                        <Box>
                            <Typography fontSize={19} fontWeight={800}>
                                Patient Profile
                            </Typography>

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                Patient #{patientId}
                            </Typography>
                        </Box>

                        <IconButton onClick={onClose}>
                            <CloseRoundedIcon />
                        </IconButton>
                    </Stack>
                </DialogTitle>

                <Divider />

                <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
                    {loading ? (
                        <Box
                            py={9}
                            display="flex"
                            flexDirection="column"
                            alignItems="center"
                            gap={2}
                        >
                            <CircularProgress size={30} />

                            <Typography color="text.secondary" fontSize={13}>
                                Loading patient profile...
                            </Typography>
                        </Box>
                    ) : error ? (
                        <Alert severity="error">{error}</Alert>
                    ) : patient ? (
                        <Stack spacing={3}>
                            {/* Patient identity header */}
                            <Box
                                sx={{
                                    p: 2.5,
                                    borderRadius: 3,
                                    bgcolor: "action.hover",
                                }}
                            >
                                <Stack
                                    direction={{
                                        xs: "column",
                                        sm: "row",
                                    }}
                                    spacing={2}
                                    alignItems={{
                                        xs: "flex-start",
                                        sm: "center",
                                    }}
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
                                        <Typography
                                            fontWeight={800}
                                            fontSize={19}
                                        >
                                            {patient.full_name}
                                        </Typography>

                                        <Typography
                                            color="text.secondary"
                                            fontSize={12}
                                            mt={0.4}
                                        >
                                            Patient #{patient.id}
                                        </Typography>

                                        <Stack
                                            direction="row"
                                            spacing={1}
                                            mt={1}
                                            flexWrap="wrap"
                                        >
                                            <Chip
                                                size="small"
                                                label={
                                                    patient.is_active
                                                        ? "Active"
                                                        : "Inactive"
                                                }
                                                color={
                                                    patient.is_active
                                                        ? "success"
                                                        : "default"
                                                }
                                            />

                                            <Chip
                                                size="small"
                                                label={patient.registration_type}
                                                variant="outlined"
                                            />
                                        </Stack>
                                    </Box>
                                </Stack>
                            </Box>

                            {/* Tabs */}
                            <Tabs
                                value={activeTab}
                                onChange={(_, value) => setActiveTab(value)}
                                variant="scrollable"
                                scrollButtons="auto"
                            >
                                <Tab label="Personal" />
                                <Tab
                                    label={`Contacts (${activeContacts.length})`}
                                />
                                <Tab
                                    label={`Addresses (${activeAddresses.length})`}
                                />
                                <Tab
                                    label={`Identifiers (${activeIdentifiers.length})`}
                                />
                            </Tabs>

                            {/* Personal information */}
                            {activeTab === 0 && (
                                <Box>
                                    <SectionHeader
                                        icon={PersonRoundedIcon}
                                        title="Personal Information"
                                    />

                                    <Box
                                        display="grid"
                                        gridTemplateColumns={{
                                            xs: "repeat(2, minmax(0, 1fr))",
                                            sm: "repeat(3, minmax(0, 1fr))",
                                        }}
                                        gap={2.5}
                                    >
                                        <Detail
                                            label="First Name"
                                            value={patient.first_name}
                                        />
                                        <Detail
                                            label="Middle Name"
                                            value={patient.middle_name}
                                        />
                                        <Detail
                                            label="Last Name"
                                            value={patient.last_name}
                                        />
                                        <Detail
                                            label="Date of Birth"
                                            value={formatDate(patient.date_of_birth)}
                                        />
                                        <Detail
                                            label="Age"
                                            value={
                                                patient.age != null
                                                    ? `${patient.age} years`
                                                    : "—"
                                            }
                                        />
                                        <Detail
                                            label="Gender"
                                            value={patient.gender}
                                        />
                                        <Detail
                                            label="Blood Group"
                                            value={patient.blood_group}
                                        />
                                        <Detail
                                            label="Marital Status"
                                            value={patient.marital_status}
                                        />
                                        <Detail
                                            label="Registration Type"
                                            value={patient.registration_type}
                                        />
                                        <Detail
                                            label="Created At"
                                            value={formatDate(patient.created_at)}
                                        />
                                        <Detail
                                            label="Last Updated"
                                            value={formatDate(patient.updated_at)}
                                        />
                                    </Box>
                                </Box>
                            )}

                            {/* Contacts */}
                            {activeTab === 1 && (
                                <Stack spacing={2}>
                                    <Stack
                                        direction="row"
                                        alignItems="center"
                                        justifyContent="space-between"
                                    >
                                        <Typography
                                            variant="h6"
                                            fontWeight={600}
                                        >
                                            Contact Information
                                        </Typography>

                                        <Button
                                            variant="contained"
                                            size="small"
                                            startIcon={<AddRoundedIcon />}
                                            onClick={openAddContact}
                                        >
                                            Add Contact
                                        </Button>
                                    </Stack>

                                    {contactActionError && (
                                        <Alert severity="error">
                                            {contactActionError}
                                        </Alert>
                                    )}

                                    {activeContacts.length === 0 ? (
                                        <Alert severity="info">
                                            No active contacts have been added
                                            for this patient.
                                        </Alert>
                                    ) : (
                                        activeContacts.map((contact) => (
                                            <Paper
                                                key={contact.id}
                                                variant="outlined"
                                                sx={{
                                                    p: 2,
                                                    borderRadius: 2,
                                                }}
                                            >
                                                <Stack
                                                    direction="row"
                                                    justifyContent="space-between"
                                                    alignItems="center"
                                                    spacing={1}
                                                >
                                                    <Box sx={{ minWidth: 0 }}>
                                                        <Typography fontWeight={600}>
                                                            {contact.contact_value}
                                                        </Typography>

                                                        <Typography
                                                            variant="body2"
                                                            color="text.secondary"
                                                        >
                                                            {(contact.contact_type || "")
                                                                .replaceAll("_", " ")}
                                                        </Typography>

                                                        {contact.contact_name && (
                                                            <Typography variant="body2">
                                                                {contact.contact_name}
                                                                {contact.relationship
                                                                    ? ` • ${contact.relationship}`
                                                                    : ""}
                                                            </Typography>
                                                        )}

                                                        <Chip
                                                            size="small"
                                                            label={
                                                                contact.is_verified
                                                                    ? "Verified"
                                                                    : "Not Verified"
                                                            }
                                                            color={
                                                                contact.is_verified
                                                                    ? "success"
                                                                    : "default"
                                                            }
                                                            sx={{ mt: 1 }}
                                                        />
                                                    </Box>

                                                    <Stack
                                                        direction="row"
                                                        spacing={0.5}
                                                    >
                                                        <Tooltip title="Edit contact">
                                                            <IconButton
                                                                color="primary"
                                                                onClick={() =>
                                                                    openEditContact(contact)
                                                                }
                                                            >
                                                                <EditRoundedIcon />
                                                            </IconButton>
                                                        </Tooltip>

                                                        <Tooltip title="Deactivate contact">
                                                            <IconButton
                                                                color="error"
                                                                onClick={() =>
                                                                    handleDeactivateContact(
                                                                        contact.id
                                                                    )
                                                                }
                                                            >
                                                                <DeleteOutlineRoundedIcon />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Stack>
                                                </Stack>
                                            </Paper>
                                        ))
                                    )}
                                </Stack>
                            )}


                            {/* Addresses */}
                            {activeTab === 2 && (
                                <Stack spacing={2}>
                                    <Stack
                                        direction="row"
                                        alignItems="center"
                                        justifyContent="space-between"
                                    >
                                        <Typography variant="h6" fontWeight={600}>
                                            Address Information
                                        </Typography>

                                        <Button
                                            variant="contained"
                                            size="small"
                                            startIcon={<AddRoundedIcon />}
                                            onClick={openAddAddress}
                                        >
                                            Add Address
                                        </Button>
                                    </Stack>

                                    {addressActionError && (
                                        <Alert severity="error">
                                            {addressActionError}
                                        </Alert>
                                    )}

                                    {activeAddresses.length === 0 ? (
                                        <Alert severity="info">
                                            No active addresses have been added for this patient.
                                        </Alert>
                                    ) : (
                                        activeAddresses.map((address) => (
                                            <Paper
                                                key={address.id}
                                                variant="outlined"
                                                sx={{ p: 2, borderRadius: 2 }}
                                            >
                                                <Stack
                                                    direction="row"
                                                    justifyContent="space-between"
                                                    alignItems="flex-start"
                                                    spacing={1}
                                                >
                                                    <Box sx={{ minWidth: 0 }}>
                                                        <Typography
                                                            fontWeight={700}
                                                            fontSize={13}
                                                            mb={1}
                                                        >
                                                            {address.address_type}
                                                        </Typography>

                                                        <Typography fontSize={13} fontWeight={600}>
                                                            {address.address_line1}
                                                        </Typography>

                                                        {address.address_line2 && (
                                                            <Typography fontSize={13}>
                                                                {address.address_line2}
                                                            </Typography>
                                                        )}

                                                        <Typography
                                                            fontSize={13}
                                                            color="text.secondary"
                                                            mt={0.5}
                                                        >
                                                            {[
                                                                address.city,
                                                                address.district,
                                                                address.state,
                                                                address.postal_code,
                                                                address.country,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(", ") || "—"}
                                                        </Typography>
                                                    </Box>

                                                    <Stack direction="row" spacing={0.5}>
                                                        <Tooltip title="Edit address">
                                                            <IconButton
                                                                color="primary"
                                                                onClick={() => openEditAddress(address)}
                                                            >
                                                                <EditRoundedIcon />
                                                            </IconButton>
                                                        </Tooltip>

                                                        <Tooltip title="Deactivate address">
                                                            <IconButton
                                                                color="error"
                                                                onClick={() =>
                                                                    handleDeactivateAddress(address.id)
                                                                }
                                                            >
                                                                <DeleteOutlineRoundedIcon />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Stack>
                                                </Stack>
                                            </Paper>
                                        ))
                                    )}
                                </Stack>
                            )}

                            {/* Identifiers */}
                            {activeTab === 3 && (
                                <Stack spacing={2}>
                                    <Stack
                                        direction="row"
                                        alignItems="center"
                                        justifyContent="space-between"
                                    >
                                        <Typography fontWeight={700} fontSize={16}>
                                            Patient Identifiers
                                        </Typography>

                                        <Button
                                            variant="contained"
                                            size="small"
                                            startIcon={<AddRoundedIcon />}
                                            onClick={handleAddIdentifier}
                                        >
                                            Add Identifier
                                        </Button>
                                    </Stack>

                                    {activeIdentifiers.length === 0 ? (
                                        <EmptyState message="No identifiers have been added for this patient." />
                                    ) : (
                                        activeIdentifiers.map((identifier) => {
                                            const identifierLabel = {
                                                UHID: "UHID",
                                                AADHAAR: "Aadhaar",
                                                PAN: "PAN",
                                                VOTER_ID: "Voter ID",
                                                PASSPORT: "Passport",
                                            }[identifier.identifier_subtype] ||
                                                identifier.identifier_subtype ||
                                                identifier.identifier_type;
                                            const isUHID = identifier.identifier_type === "UHID";
                                            return (
                                                <Paper
                                                    key={identifier.id}
                                                    variant="outlined"
                                                    sx={{
                                                        p: 2,
                                                        borderRadius: 2,
                                                    }}
                                                >
                                                    <Stack
                                                        direction="row"
                                                        alignItems="center"
                                                        justifyContent="space-between"
                                                        spacing={2}
                                                    >
                                                        <Box sx={{ minWidth: 0 }}>
                                                            <Typography
                                                                fontWeight={700}
                                                                fontSize={14}
                                                            >
                                                                {identifierLabel}
                                                            </Typography>

                                                            <Typography
                                                                color="text.secondary"
                                                                fontSize={13}
                                                                sx={{
                                                                    mt: 0.5,
                                                                    overflowWrap: "anywhere",
                                                                }}
                                                            >
                                                                {identifier.identifier_value}
                                                            </Typography>
                                                        </Box>

                                                        {!isUHID && (
                                                            <Tooltip title="Edit identifier">
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => handleEditIdentifier(identifier)}
                                                                >
                                                                    <EditRoundedIcon fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        )}
                                                    </Stack>
                                                </Paper>
                                            );
                                        })
                                    )}
                                </Stack>
                            )}
                        </Stack>
                    ) : null}
                </DialogContent>
            </Dialog>

            {/* Contact add/edit dialog */}
            <PatientContactDialog
                open={contactDialogOpen}
                patientId={patientId}
                contact={selectedContact}
                onClose={closeContactDialog}
                onSuccess={loadPatientProfile}
            />

            <PatientAddressDialog
                open={addressDialogOpen}
                patientId={patientId}
                address={selectedAddress}
                onClose={closeAddressDialog}
                onSuccess={loadPatientProfile}
            />

            <PatientIdentifierDialog
                open={identifierDialogOpen}
                patientId={patientId}
                identifier={selectedIdentifier}
                onClose={handleCloseIdentifierDialog}
                onSuccess={loadPatientProfile}
            />
        </>
    );
}

export default PatientViewDialog;
