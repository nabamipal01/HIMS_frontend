
import {
  Avatar,
  Box,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";

import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";

import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";

const PAGE_MAP = {
  "/dashboard": "Dashboard",
  "/users": "All Users",
  "/users/front-desk": "Reception / Front Desk",
  "/users/doctors": "Doctor / Clinician",
  "/users/nurses": "Nurse / Ward Staff",
  "/users/lab": "Lab / Radiology Tech",
  "/users/pharmacists": "Pharmacists",
  "/users/billing": "Billing / Admin",
  "/roles": "Roles",
  "/permissions": "Permissions",
};

export default function Header() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [anchor, setAnchor] = useState(null);

  // User information
  const name =
    user?.full_name ||
    user?.name ||
    user?.email ||
    "User";

  const role = user?.is_superuser
    ? "Super Admin"
    : user?.roles?.[0]?.role_name || "No Role Assigned";

  const accountLabel = `${role} Account`;

  // Current page name
  const page =
    PAGE_MAP[location.pathname] ||
    "HIMS";

  // User initials
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    setAnchor(null);

    await logout();

    navigate("/login", { replace: true });
  };

  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: 3,
        py: 1.5,
        mb: 3,
        bgcolor: "#ffffff",
        borderRadius: 3,
        boxShadow:
          "0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)",
        border: "1px solid #f1f5f9",
      }}
    >
      {/* Left - Current page */}
      <Typography
        sx={{
          fontSize: 15,
          fontWeight: 700,
          color: "#0f172a",
        }}
      >
        {page}
      </Typography>

      {/* Right - Notifications and Profile */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        {/* Notifications */}
        <Tooltip title="Notifications">
          <IconButton
            size="small"
            sx={{
              bgcolor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: 2,
              width: 36,
              height: 36,
              "&:hover": {
                bgcolor: "#f1f5f9",
              },
            }}
          >
            <NotificationsNoneRoundedIcon
              sx={{
                fontSize: 18,
                color: "#64748b",
              }}
            />
          </IconButton>
        </Tooltip>

        <Divider
          orientation="vertical"
          flexItem
          sx={{
            mx: 0.5,
            borderColor: "#f1f5f9",
          }}
        />

        {/* Profile */}
        <Tooltip title="Account">
          <Stack
            direction="row"
            spacing={1.2}
            onClick={(e) => setAnchor(e.currentTarget)}
            sx={{
              cursor: "pointer",
              px: 1.5,
              py: 0.6,
              borderRadius: 2.5,
              border: "1px solid #e2e8f0",
              bgcolor: "#f8fafc",
              "&:hover": {
                bgcolor: "#f1f5f9",
              },
              transition: "all 0.15s",
              alignItems: "center",
            }}
          >
            <Avatar
              sx={{
                width: 30,
                height: 30,
                fontSize: 12,
                fontWeight: 700,
                background:
                  "linear-gradient(135deg, #2563eb, #1d4ed8)",
              }}
            >
              {initials}
            </Avatar>

            <Box
              sx={{
                display: {
                  xs: "none",
                  md: "block",
                },
              }}
            >
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#0f172a",
                  lineHeight: 1.2,
                }}
              >
                {name}
              </Typography>

              {/* Role displayed only here */}
              <Typography
                sx={{
                  fontSize: 11,
                  color: "#64748b",
                  lineHeight: 1.3,
                  mt: 0.3,
                }}
              >
                {accountLabel}
              </Typography>
            </Box>
          </Stack>
        </Tooltip>

        {/* Profile dropdown */}
        <Menu
          anchorEl={anchor}
          open={Boolean(anchor)}
          onClose={() => setAnchor(null)}
          slotProps={{
            paper: {
              elevation: 0,
              sx: {
                mt: 1.5,
                minWidth: 200,
                borderRadius: 2.5,
                border: "1px solid #e2e8f0",
                boxShadow:
                  "0 8px 24px rgba(0,0,0,0.08)",
                overflow: "visible",
              },
            },
          }}
          transformOrigin={{
            horizontal: "right",
            vertical: "top",
          }}
          anchorOrigin={{
            horizontal: "right",
            vertical: "bottom",
          }}
        >
          {/* User information */}
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography
              fontSize={13}
              fontWeight={700}
              color="#0f172a"
            >
              {name}
            </Typography>

            <Typography
              fontSize={11}
              color="#94a3b8"
            >
              {user?.email}
            </Typography>
          </Box>

          <Divider sx={{ borderColor: "#f1f5f9" }} />

          {/* Profile */}
          <MenuItem
            onClick={() => setAnchor(null)}
            sx={{
              gap: 1.5,
              fontSize: 13,
              py: 1,
              color: "#334155",

              "&:hover": {
                bgcolor: "#f8fafc",
              },

              "&.Mui-focusVisible": {
                bgcolor: "transparent",
              },

              "&.Mui-selected": {
                bgcolor: "transparent",
              },
            }}
          >
            <PersonRoundedIcon
              fontSize="small"
              sx={{ color: "#64748b" }}
            />
            Profile
          </MenuItem>

          {/* Logout */}
          <MenuItem
            onClick={handleLogout}
            sx={{
              gap: 1.5,
              fontSize: 13,
              py: 1,
              color: "#ef4444",
            }}
          >
            <LogoutRoundedIcon
              fontSize="small"
              sx={{ color: "#ef4444" }}
            />
            Logout
          </MenuItem>
        </Menu>
      </Stack>
    </Box>
  );
}
