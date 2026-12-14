
import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import {
  PersonOutlineRounded,
  EmailOutlined,
  BadgeOutlined,
} from "@mui/icons-material";

import { getMe } from "../../auth/api/authApi";
import { useAuth } from "../../auth/AuthContext";

function ProfileDetail({ icon, label, value }) {
  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2,
          bgcolor: "#f1f5f9",
          color: "#475569",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography fontSize={12} color="text.secondary">
          {label}
        </Typography>

        <Typography fontSize={14} fontWeight={600}>
          {value || "Not available"}
        </Typography>
      </Box>
    </Stack>
  );
}

export default function Profile() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMe();
        const userData = response.data?.data;

        if (!userData?.id) {
          throw new Error("Unable to retrieve profile information.");
        }

        if (isMounted) {
          setProfile((previous) => ({
            ...previous,
            ...userData,
          }));
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Failed to load profile."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const role = profile?.is_superuser
    ? "Super Admin"
    : profile?.roles?.[0]?.role_name || "No Role Assigned";

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={8}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box mb={3}>
        <Typography variant="h5" fontWeight={700}>
          My Profile
        </Typography>

        <Typography color="text.secondary" fontSize={14} mt={0.5}>
          View your account information.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          border: "1px solid #e2e8f0",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            p: 3,
            bgcolor: "#f8fafc",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ xs: "flex-start", sm: "center" }}
          >
            <Avatar
              sx={{
                width: 68,
                height: 68,
                bgcolor: "#dbeafe",
                color: "#1d4ed8",
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {(profile?.full_name || profile?.name || profile?.email || "User")
                .split(" ")
                .filter(Boolean)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </Avatar>

            <Box>
              <Typography variant="h6" fontWeight={700}>
                {profile?.full_name || "User"}
              </Typography>

              <Typography color="text.secondary" fontSize={14}>
                {profile?.email}
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Box p={3}>
          <Typography fontWeight={700} mb={3}>
            Account Information
          </Typography>

          <Stack spacing={3}>
            <ProfileDetail
              icon={<PersonOutlineRounded />}
              label="Full Name"
              value={profile?.full_name}
            />

            <ProfileDetail
              icon={<EmailOutlined />}
              label="Email Address"
              value={profile?.email}
            />

            <ProfileDetail
              icon={<BadgeOutlined />}
              label="Account Type"
              value={role}
            />
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
