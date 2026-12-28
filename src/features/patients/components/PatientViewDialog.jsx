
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
import PersonRoundedIcon from "@mui/icons-material/Person";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import ContactPhoneRoundedIcon from "@mui/icons-material/ContactPhoneRounded";

import { getPatientById, getPatientAuditHistory } from "../api/patientsApi";

import {
  getPatientContacts,
  deactivatePatientContact,
} from "../api/patientContactsApi";

import {
  getPatientAddresses,
  deactivatePatientAddress,
} from "../api/patientAddressesApi";

import { getPatientIdentifiers } from "../api/patientIdentifiersApi";

import PatientContactDialog from "./PatientContactDialog";
import PatientAddressDialog from "./PatientAddressDialog";
import PatientIdentifierDialog from "./PatientIdentifierDialog";

import { formatDate } from "../../../services/utils/formatters";
import PatientAuditHistory from "./PatientAuditHistory";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function getPatientName(patient) {
  return (
    patient?.full_name ||
    [
      patient?.first_name,
      patient?.middle_name,
      patient?.last_name,
    ]
      .filter(Boolean)
      .join(" ") ||
    "Patient"
  );
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.detail ||
    fallback
  );
}

function extractList(response) {
  const data = response?.data?.data;

  if (Array.isArray(data)) {
    return data;
  }

  return Array.isArray(data?.results) ? data.results : [];
}

function safeFormatDate(value) {
  if (!value) return "—";

  try {
    return formatDate(value) || "—";
  } catch {
    return "—";
  }
}

function displayValue(value) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  return String(value);
}

// -----------------------------------------------------------------------------
// Reusable form field
// -----------------------------------------------------------------------------

function FormField({ label, value }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        component="div"
        sx={{
          display: "block",
          mb: 0.75,
          fontSize: 12,
          fontWeight: 650,
          color: "#64748b",
          letterSpacing: "0.2px",
        }}
      >
        {label}
      </Typography>

      <Box
        sx={{
          minHeight: 44,
          px: 1.5,
          py: 1.1,
          display: "flex",
          alignItems: "center",
          border: "1px solid #dbe3ed",
          borderRadius: 1.5,
          bgcolor: "#f8fafc",
          color: "#1e293b",
          fontSize: 13,
          fontWeight: 500,
          overflowWrap: "anywhere",
          boxSizing: "border-box",
          transition: "border-color 0.2s ease",
        }}
      >
        {displayValue(value)}
      </Box>
    </Box>
  );
}

// -----------------------------------------------------------------------------
// Reusable form section
// -----------------------------------------------------------------------------

function FormSection({ title, subtitle, children }) {
  return (
    <Paper
      elevation={0}
      sx={{
        border: "1px solid #e2e8f0",
        borderRadius: 2,
        overflow: "hidden",
        bgcolor: "#fff",
      }}
    >
      <Box
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 1.75,
          bgcolor: "#f1f5f9",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 750,
            color: "#334155",
          }}
        >
          {title}
        </Typography>

        {subtitle && (
          <Typography
            sx={{
              mt: 0.4,
              fontSize: 11,
              color: "#64748b",
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>

      <Box
        sx={{
          p: { xs: 2, sm: 2.5 },
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            sm: "repeat(2, minmax(0, 1fr))",
          },
          gap: { xs: 2, sm: 2.5 },
        }}
      >
        {children}
      </Box>
    </Paper>
  );
}

// -----------------------------------------------------------------------------
// Empty state
// -----------------------------------------------------------------------------

function EmptyState({ message }) {
  return (
    <Box py={5} textAlign="center">
      <Typography color="text.secondary" fontSize={13}>
        {message}
      </Typography>
    </Box>
  );
}

// -----------------------------------------------------------------------------
// Main component
// -----------------------------------------------------------------------------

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

  // Audit history
  const [auditHistory, setAuditHistory] = useState([]);
  const [auditCount, setAuditCount] = useState(0);
  const [auditNext, setAuditNext] = useState(null);

  const [auditLoading, setAuditLoading] = useState(false);
  const [auditLoadingMore, setAuditLoadingMore] = useState(false);
  const [auditError, setAuditError] = useState("");
  const [auditLoaded, setAuditLoaded] = useState(false);

  // ---------------------------------------------------------------------------
  // Load patient profile
  // ---------------------------------------------------------------------------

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
          getErrorMessage(err, "Unable to load patient profile.")
        );
      } finally {
        if (!isCancelled()) {
          setLoading(false);
        }
      }
    },
    [patientId]
  );

  useEffect(() => {
    if (!open || !patientId) return;

    let cancelled = false;

    loadPatientProfile(() => cancelled);

    return () => {
      cancelled = true;
    };
  }, [open, patientId, loadPatientProfile]);

  // ---------------------------------------------------------------------------
  // Audit history
  // ---------------------------------------------------------------------------

  const loadAuditHistory = useCallback(async () => {
    if (!patientId) return;

    setAuditLoading(true);
    setAuditError("");

    try {
      const response = await getPatientAuditHistory(patientId);

      const data = response?.data?.data;

      const results = Array.isArray(data?.results)
        ? data.results
        : Array.isArray(data)
          ? data
          : [];

      setAuditHistory(results);
      setAuditCount(data?.count ?? results.length);
      setAuditNext(data?.next ?? null);
      setAuditLoaded(true);
    } catch (err) {
      setAuditError(
        getErrorMessage(err, "Unable to load patient audit history.")
      );
    } finally {
      setAuditLoading(false);
    }
  }, [patientId]);

  const loadMoreAuditHistory = async () => {
    if (!auditNext || auditLoadingMore) return;

    try {
      setAuditLoadingMore(true);

      const response = await getPatientAuditHistoryPage(auditNext);
      const data = response?.data?.data;

      const results = Array.isArray(data?.results)
        ? data.results
        : [];

      setAuditHistory((previous) => [...previous, ...results]);
      setAuditNext(data?.next ?? null);
      setAuditCount(data?.count ?? auditCount);
    } catch (err) {
      setAuditError(
        getErrorMessage(err, "Unable to load more audit history.")
      );
    } finally {
      setAuditLoadingMore(false);
    }
  };

  useEffect(() => {
    if (
      !open ||
      !patientId ||
      auditLoaded
    ) {
      return;
    }

    loadAuditHistory();
  }, [
    open,
    patientId,
    auditLoaded,
    loadAuditHistory,
  ]);

  // ---------------------------------------------------------------------------
  // Reset state when the dialog closes
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (open) return;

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
    setIdentifierActionError("");

    setAuditHistory([]);
    setAuditCount(0);
    setAuditNext(null);
    setAuditLoading(false);
    setAuditLoadingMore(false);
    setAuditError("");
    setAuditLoaded(false);
  }, [open]);

  // ---------------------------------------------------------------------------
  // Contact actions
  // ---------------------------------------------------------------------------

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
        getErrorMessage(err, "Unable to deactivate this contact.")
      );
    }
  };

  // ---------------------------------------------------------------------------
  // Address actions
  // ---------------------------------------------------------------------------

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
        getErrorMessage(err, "Unable to deactivate this address.")
      );
    }
  };

  // ---------------------------------------------------------------------------
  // Identifier actions
  // ---------------------------------------------------------------------------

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

  // ---------------------------------------------------------------------------
  // Active records
  // ---------------------------------------------------------------------------

  const activeContacts = contacts.filter((item) => item.is_active);
  const activeAddresses = addresses.filter((item) => item.is_active);
  const activeIdentifiers = identifiers.filter((item) => item.is_active);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="md"
        scroll="paper"
        PaperProps={{
          sx: {
            borderRadius: { xs: 2, sm: 3 },
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
          <Stack
            direction="row"
            alignItems="center"
            sx={{ width: "100%" }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: "#172b4d",
                }}
              >
                Patient Profile
              </Typography>


            </Box>

            <IconButton
              onClick={onClose}
              size="small"
              aria-label="Close patient profile"
              sx={{ ml: 2, flexShrink: 0 }}
            >
              <CloseRoundedIcon />
            </IconButton>
          </Stack>
        </DialogTitle>

        <Divider />

        <DialogContent
          sx={{
            p: { xs: 1.5, sm: 3 },
            bgcolor: "#fff",
          }}
        >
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
            <Stack spacing={2}>
              <Alert severity="error">{error}</Alert>

              <Box>
                <Button
                  variant="outlined"
                  onClick={() => loadPatientProfile()}
                >
                  Retry
                </Button>
              </Box>
            </Stack>
          ) : patient ? (
            <Stack spacing={2.5}>
              {/* Patient identity header */}

              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, sm: 2.5 },
                  border: "1px solid #e2e8f0",
                  borderRadius: 2,
                  bgcolor: "#f8fafc",
                }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  alignItems={{ xs: "flex-start", sm: "center" }}
                >
                  <Avatar
                    src={patient.photo || undefined}
                    sx={{
                      width: 60,
                      height: 60,
                      bgcolor: "#dbeafe",
                      color: "#1d4ed8",
                    }}
                  >
                    <PersonRoundedIcon fontSize="large" />
                  </Avatar>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: 18,
                        fontWeight: 800,
                        color: "#172b4d",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {getPatientName(patient)}
                    </Typography>

                    {/* <Typography
                      color="text.secondary"
                      fontSize={12}
                      mt={0.5}
                    >
                      Patient #
                      {patient.id ?? patient.patient_id ?? patientId}
                    </Typography> */}

                    <Stack
                      direction="row"
                      spacing={1}
                      mt={1.25}
                      flexWrap="wrap"
                      useFlexGap
                    >
                      <Chip
                        size="small"
                        label={patient.is_active ? "Active" : "Inactive"}
                        color={patient.is_active ? "success" : "default"}
                        variant="outlined"
                      />

                      {patient.registration_type && (
                        <Chip
                          size="small"
                          label={patient.registration_type}
                          variant="outlined"
                        />
                      )}
                    </Stack>
                  </Box>
                </Stack>
              </Paper>

              {/* Navigation tabs */}

              <Tabs
                value={activeTab}
                onChange={(_, value) => setActiveTab(value)}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                sx={{
                  borderBottom: "1px solid #e2e8f0",
                  "& .MuiTab-root": {
                    minHeight: 46,
                    textTransform: "none",
                    fontSize: 13,
                    fontWeight: 650,
                  },
                  "& .MuiTabs-indicator": {
                    height: 3,
                    borderRadius: "3px 3px 0 0",
                  },
                }}
              >
                <Tab label="Personal" />
                <Tab label={`Contacts (${activeContacts.length})`} />
                <Tab label={`Addresses (${activeAddresses.length})`} />
                <Tab label={`Identifiers (${activeIdentifiers.length})`} />
                <Tab label={`Audit History (${auditCount})`} />
              </Tabs>

              {/* ===========================================================
                  PERSONAL INFORMATION
                 =========================================================== */}

              {activeTab === 0 && (
                <Box
                  sx={{
                    p: { xs: 0, sm: 1 },
                    bgcolor: "#f8fafc",
                    borderRadius: 2,
                  }}
                >
                  <Box sx={{ mb: 2.5 }}>
                    <Typography
                      sx={{
                        fontSize: 17,
                        fontWeight: 800,
                        color: "#172b4d",
                      }}
                    >
                      Personal Information
                    </Typography>

                    <Typography
                      sx={{
                        mt: 0.5,
                        fontSize: 12,
                        color: "#64748b",
                      }}
                    >
                      Patient demographics, health details, and record
                      information.
                    </Typography>
                  </Box>

                  <Stack spacing={2}>
                    <FormSection
                      title="Basic Details"
                      subtitle="Personal and demographic information"
                    >
                      <FormField
                        label="First Name"
                        value={patient.first_name}
                      />

                      <FormField
                        label="Middle Name"
                        value={patient.middle_name}
                      />

                      <FormField
                        label="Last Name"
                        value={patient.last_name}
                      />

                      <FormField
                        label="Date of Birth"
                        value={safeFormatDate(patient.date_of_birth)}
                      />

                      <FormField
                        label="Age"
                        value={patient.age}
                      />

                      <FormField
                        label="Gender"
                        value={patient.gender}
                      />
                    </FormSection>

                    <FormSection
                      title="Health & Registration Details"
                      subtitle="Health-related and registration information"
                    >
                      <FormField
                        label="Blood Group"
                        value={patient.blood_group}
                      />

                      <FormField
                        label="Marital Status"
                        value={patient.marital_status}
                      />

                      <FormField
                        label="Registration Type"
                        value={patient.registration_type}
                      />

                      <FormField
                        label="Account Status"
                        value={patient.is_active ? "Active" : "Inactive"}
                      />
                    </FormSection>


                  </Stack>
                </Box>
              )}

              {/* ===========================================================
                  CONTACTS
                 =========================================================== */}

              {activeTab === 1 && (
                <Stack spacing={2}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Typography fontSize={16} fontWeight={750}>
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
                    <Alert severity="error">{contactActionError}</Alert>
                  )}

                  {activeContacts.length === 0 ? (
                    <Alert severity="info">
                      No active contacts have been added for this patient.
                    </Alert>
                  ) : (

                    activeContacts.map((contact) => (
                      <Paper
                        key={contact.id}
                        variant="outlined"
                        sx={{
                          px: { xs: 1.5, sm: 2.5 },
                          py: 2,
                          borderRadius: 2,
                          borderColor: "#dbe3ed",
                          boxShadow: "none",
                          bgcolor: "#fff",
                        }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={2}
                        >
                          {/* Contact icon */}
                          <Box
                            sx={{
                              width: 40,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                              color: "#475569",
                            }}
                          >
                            <ContactPhoneRoundedIcon sx={{ fontSize: 20 }} />
                          </Box>

                          {/* Contact information */}
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                              sx={{
                                fontSize: 14,
                                fontWeight: 700,
                                color: "#172b4d",
                              }}
                            >
                              {{
                                PRIMARY_MOBILE: "Primary Mobile",
                                ALTERNATE_MOBILE: "Alternate Mobile",
                                GUARDIAN: "Guardian",
                              }[contact.contact_type] || contact.contact_type?.replaceAll("_", " ") || "Contact"}
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 13,
                                color: "#334155",
                                mt: 0.5,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {contact.contact_value || "—"}
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 12,
                                color: "#64748b",
                                mt: 0.25,
                              }}
                            >
                              Contact person · {contact.relationship || contact.contact_name || "—"}
                            </Typography>
                          </Box>

                          {/* Edit and Delete on the right */}
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={{ xs: 0, sm: 1 }}
                            sx={{ flexShrink: 0 }}
                          >
                            <Button
                              size="small"
                              startIcon={<EditRoundedIcon />}
                              onClick={() => openEditContact(contact)}
                              sx={{
                                minWidth: 0,
                                px: { xs: 0.5, sm: 1 },
                                color: "#64748b",
                                fontSize: 13,
                                fontWeight: 600,
                                textTransform: "none",
                                "& .MuiButton-startIcon": {
                                  mr: 0.5,
                                },
                              }}
                            >
                              Edit
                            </Button>

                            <Button
                              size="small"
                              startIcon={<DeleteOutlineRoundedIcon />}
                              onClick={() => handleDeactivateContact(contact.id)}
                              sx={{
                                minWidth: 0,
                                px: { xs: 0.5, sm: 1 },
                                color: "#ef4444",
                                fontSize: 13,
                                fontWeight: 600,
                                textTransform: "none",
                                "& .MuiButton-startIcon": {
                                  mr: 0.5,
                                },
                              }}
                            >
                              Delete
                            </Button>
                          </Stack>
                        </Stack>
                      </Paper>
                    ))

                  )}
                </Stack>
              )}

              {/* ===========================================================
                  ADDRESSES
                 =========================================================== */}

              {activeTab === 2 && (
                <Stack spacing={2}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Typography fontSize={16} fontWeight={750}>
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
                    <Alert severity="error">{addressActionError}</Alert>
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
                        sx={{
                          px: { xs: 1.5, sm: 2.5 },
                          py: 2,
                          borderRadius: 2,
                          borderColor: "#dbe3ed",
                          boxShadow: "none",
                          bgcolor: "#fff",
                        }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={2}
                        >
                          {/* Address icon */}
                          <Box
                            sx={{
                              width: 40,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                              color: "#475569",
                            }}
                          >
                            <PersonOutlineRoundedIcon sx={{ fontSize: 21 }} />
                          </Box>

                          {/* Address details */}
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                              sx={{
                                fontSize: 14,
                                fontWeight: 700,
                                color: "#172b4d",
                              }}
                            >
                              {address.address_type || "Address"}
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 13,
                                color: "#334155",
                                mt: 0.5,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {[
                                address.address_line1,
                                address.address_line2,
                              ]
                                .filter(Boolean)
                                .join(", ") || "—"}
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 12,
                                color: "#64748b",
                                mt: 0.25,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {[
                                address.city,
                                address.district,
                                address.state,
                                address.postal_code,
                                address.country,
                              ]
                                .filter(Boolean)
                                .join(", ") || "No additional details"}
                            </Typography>
                          </Box>

                          {/* Actions on the right */}
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={{ xs: 0, sm: 1 }}
                            sx={{ flexShrink: 0 }}
                          >
                            <Button
                              size="small"
                              startIcon={<EditRoundedIcon />}
                              onClick={() => openEditAddress(address)}
                              sx={{
                                minWidth: 0,
                                px: { xs: 0.5, sm: 1 },
                                color: "#64748b",
                                fontSize: 13,
                                fontWeight: 600,
                                textTransform: "none",
                                "& .MuiButton-startIcon": {
                                  mr: 0.5,
                                },
                              }}
                            >
                              Edit
                            </Button>

                            <Button
                              size="small"
                              startIcon={<DeleteOutlineRoundedIcon />}
                              onClick={() => handleDeactivateAddress(address.id)}
                              sx={{
                                minWidth: 0,
                                px: { xs: 0.5, sm: 1 },
                                color: "#ef4444",
                                fontSize: 13,
                                fontWeight: 600,
                                textTransform: "none",
                                "& .MuiButton-startIcon": {
                                  mr: 0.5,
                                },
                              }}
                            >
                              Delete
                            </Button>
                          </Stack>
                        </Stack>
                      </Paper>
                    ))

                  )}
                </Stack>
              )}

              {/* ===========================================================
                  IDENTIFIERS
                 =========================================================== */}

              {activeTab === 3 && (
                <Stack spacing={2}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Typography fontWeight={750} fontSize={16}>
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

                  {identifierActionError && (
                    <Alert severity="error">
                      {identifierActionError}
                    </Alert>
                  )}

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
                        identifier.identifier_type ||
                        "Identifier";

                      const isUHID = identifier.identifier_type === "UHID";

                      return (
                        <Paper
                          key={identifier.id}
                          variant="outlined"
                          sx={{
                            px: { xs: 1.5, sm: 2.5 },
                            py: 2,
                            borderRadius: 2,
                            borderColor: "#dbe3ed",
                            boxShadow: "none",
                            bgcolor: "#fff",
                          }}
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={2}
                          >
                            {/* Identifier icon */}
                            <Box
                              sx={{
                                width: 40,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                                color: "#475569",
                              }}
                            >
                              <PersonOutlineRoundedIcon sx={{ fontSize: 21 }} />
                            </Box>

                            {/* Identifier details */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                sx={{
                                  fontSize: 14,
                                  fontWeight: 700,
                                  color: "#172b4d",
                                }}
                              >
                                {identifierLabel}
                              </Typography>

                              <Typography
                                sx={{
                                  fontSize: 13,
                                  color: "#334155",
                                  mt: 0.5,
                                  overflowWrap: "anywhere",
                                }}
                              >
                                {identifier.identifier_value || "—"}
                              </Typography>

                              <Typography
                                sx={{
                                  fontSize: 12,
                                  color: "#64748b",
                                  mt: 0.25,
                                }}
                              >
                                Identifier type · {identifier.identifier_type || "—"}
                              </Typography>
                            </Box>

                            {/* Edit button on the right */}
                            {!isUHID && (
                              <Button
                                size="small"
                                startIcon={<EditRoundedIcon />}
                                onClick={() => handleEditIdentifier(identifier)}
                                sx={{
                                  flexShrink: 0,
                                  minWidth: 0,
                                  px: { xs: 0.5, sm: 1 },
                                  color: "#64748b",
                                  fontSize: 13,
                                  fontWeight: 600,
                                  textTransform: "none",
                                  "& .MuiButton-startIcon": {
                                    mr: 0.5,
                                  },
                                }}
                              >
                                Edit
                              </Button>
                            )}
                          </Stack>
                        </Paper>
                      );
                    })

                  )}
                </Stack>
              )}

              {/* ===========================================================
                  AUDIT HISTORY
                =========================================================== */}

              {activeTab === 4 && (
                <Box
                  sx={{
                    p: { xs: 0, sm: 1 },
                    bgcolor: "#f8fafc",
                    borderRadius: 2,
                  }}
                >
                  <PatientAuditHistory
                    history={auditHistory}
                    count={auditCount}
                    loading={auditLoading}
                    error={auditError}
                    onLoadMore={loadMoreAuditHistory}
                    hasMore={Boolean(auditNext)}
                    loadingMore={auditLoadingMore}
                  />
                </Box>
              )}
            </Stack>
          ) : (
            <Alert severity="info">No patient information available.</Alert>
          )}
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

      {/* Address add/edit dialog */}

      <PatientAddressDialog
        open={addressDialogOpen}
        patientId={patientId}
        address={selectedAddress}
        onClose={closeAddressDialog}
        onSuccess={loadPatientProfile}
      />

      {/* Identifier add/edit dialog */}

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
