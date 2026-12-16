
import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ContactPhoneRoundedIcon from "@mui/icons-material/ContactPhoneRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";

import {
  createPatientContact,
  updatePatientContact,
} from "../api/patientContactsApi";

const initialForm = {
  contact_type: "PRIMARY_MOBILE",
  contact_name: "",
  relationship: "",
  contact_value: "",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 1.5,
    bgcolor: "#fff",
    fontSize: 13,
    "& fieldset": {
      borderColor: "#dbe3ed",
    },
    "&:hover fieldset": {
      borderColor: "#94a3b8",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#0d9488",
    },
  },
  "& .MuiInputLabel-root": {
    fontSize: 13,
  },
};

function PatientContactDialog({
  open,
  patientId,
  contact = null,
  onClose,
  onSuccess,
}) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEdit = Boolean(contact);

  useEffect(() => {
    if (!open) return;

    setForm(
      contact
        ? {
            contact_type:
              contact.contact_type || "PRIMARY_MOBILE",
            contact_name: contact.contact_name || "",
            relationship: contact.relationship || "",
            contact_value: contact.contact_value || "",
          }
        : { ...initialForm }
    );

    setError("");
  }, [open, contact]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.contact_value.trim()) {
      setError("Please enter a contact number or value.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        contact_type: form.contact_type,
        contact_name: form.contact_name.trim(),
        relationship: form.relationship.trim(),
        contact_value: form.contact_value.trim(),
      };

      if (isEdit) {
        await updatePatientContact(patientId, contact.id, payload);
      } else {
        await createPatientContact(patientId, payload);
      }

      await onSuccess?.();
      onClose();
    } catch (err) {
      const responseData = err.response?.data;

      const message =
        responseData?.message ||
        responseData?.detail ||
        (typeof responseData === "string" ? responseData : "") ||
        "Unable to save the contact. Please check the details and try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: { xs: 2, sm: 3 },
          overflow: "hidden",
        },
      }}
    >
      <Box component="form" onSubmit={handleSubmit}>
        {/* Dialog header */}

        <DialogTitle
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2.5,
            bgcolor: "#fff",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 44,
                height: 44,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                borderRadius: 2,
                bgcolor: "#e6f7f5",
                color: "#0f766e",
              }}
            >
              {isEdit ? (
                <ContactPhoneRoundedIcon />
              ) : (
                <PersonOutlineRoundedIcon />
              )}
            </Box>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#172b4d",
                }}
              >
                {isEdit ? "Edit Contact" : "Add Contact"}
              </Typography>

              <Typography
                sx={{
                  mt: 0.4,
                  fontSize: 12,
                  color: "#64748b",
                  fontWeight: 400,
                }}
              >
                {isEdit
                  ? "Update the patient's contact information."
                  : "Enter the patient's contact details below."}
              </Typography>
            </Box>

            <Button
              onClick={onClose}
              disabled={loading}
              aria-label="Close dialog"
              sx={{
                minWidth: 36,
                width: 36,
                height: 36,
                p: 0,
                color: "#64748b",
                borderRadius: 1.5,
              }}
            >
              <CloseRoundedIcon fontSize="small" />
            </Button>
          </Stack>
        </DialogTitle>

        <Divider />

        <DialogContent
          sx={{
            p: { xs: 2, sm: 3 },
            bgcolor: "#f8fafc",
          }}
        >
          <Stack spacing={2.5}>
            {error && (
              <Alert severity="error" onClose={() => setError("")}>
                {error}
              </Alert>
            )}

            {/* Contact details section */}

            <Box
              sx={{
                border: "1px solid #e2e8f0",
                borderRadius: 2,
                bgcolor: "#fff",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  px: 2.5,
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
                  Contact Details
                </Typography>

                <Typography
                  sx={{
                    mt: 0.4,
                    fontSize: 11,
                    color: "#64748b",
                  }}
                >
                  Contact type and phone number or contact value
                </Typography>
              </Box>

              <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                <Stack spacing={2.5}>
                  <FormControl fullWidth required sx={inputSx}>
                    <InputLabel id="contact-type-label">
                      Contact Type
                    </InputLabel>

                    <Select
                      labelId="contact-type-label"
                      name="contact_type"
                      value={form.contact_type}
                      label="Contact Type"
                      onChange={handleChange}
                      disabled={loading}
                    >
                      <MenuItem value="PRIMARY_MOBILE">
                        Primary Mobile
                      </MenuItem>

                      <MenuItem value="ALTERNATE_MOBILE">
                        Alternate Mobile
                      </MenuItem>

                      <MenuItem value="GUARDIAN">
                        Guardian
                      </MenuItem>
                    </Select>
                  </FormControl>

                  <TextField
                    label="Contact Number / Value"
                    name="contact_value"
                    value={form.contact_value}
                    onChange={handleChange}
                    required
                    fullWidth
                    disabled={loading}
                    placeholder="Enter phone number or contact value"
                    sx={inputSx}
                    inputProps={{ maxLength: 100 }}
                  />
                </Stack>
              </Box>
            </Box>

            {/* Contact person section */}

            <Box
              sx={{
                border: "1px solid #e2e8f0",
                borderRadius: 2,
                bgcolor: "#fff",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  px: 2.5,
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
                  Contact Person
                </Typography>

                <Typography
                  sx={{
                    mt: 0.4,
                    fontSize: 11,
                    color: "#64748b",
                  }}
                >
                  Optional details about the person associated with this contact
                </Typography>
              </Box>

              <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                <Stack spacing={2.5}>
                  <TextField
                    label="Contact Person Name"
                    name="contact_name"
                    value={form.contact_name}
                    onChange={handleChange}
                    fullWidth
                    disabled={loading}
                    placeholder="Enter contact person's name"
                    sx={inputSx}
                  />

                  <TextField
                    label="Relationship"
                    name="relationship"
                    value={form.relationship}
                    onChange={handleChange}
                    fullWidth
                    disabled={loading}
                    placeholder="e.g. Father, Mother, Spouse"
                    sx={inputSx}
                  />
                </Stack>
              </Box>
            </Box>
          </Stack>
        </DialogContent>

        <Divider />

        {/* Dialog actions */}

        <DialogActions
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2,
            gap: 1,
            bgcolor: "#fff",
          }}
        >
          <Button
            onClick={onClose}
            disabled={loading}
            variant="outlined"
            color="inherit"
            sx={{
              px: 2.5,
              minHeight: 40,
              borderRadius: 1.5,
              textTransform: "none",
              fontWeight: 650,
              borderColor: "#cbd5e1",
            }}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={
              loading ? (
                <CircularProgress size={16} color="inherit" />
              ) : null
            }
            sx={{
              px: 2.5,
              minHeight: 40,
              borderRadius: 1.5,
              textTransform: "none",
              fontWeight: 700,
              bgcolor: "#0f766e",
              boxShadow: "none",
              "&:hover": {
                bgcolor: "#115e59",
                boxShadow: "none",
              },
            }}
          >
            {loading
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Add Contact"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default PatientContactDialog;
