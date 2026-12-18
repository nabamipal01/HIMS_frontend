import React, { useState } from "react";
import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Tooltip,
  Collapse,
} from "@mui/material";

import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import VpnKeyRoundedIcon from "@mui/icons-material/VpnKeyRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import LocalHospitalRoundedIcon from "@mui/icons-material/LocalHospitalRounded";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import DeskRoundedIcon from "@mui/icons-material/DeskRounded";
import MedicalServicesRoundedIcon from "@mui/icons-material/MedicalServicesRounded";
import MonitorHeartRoundedIcon from "@mui/icons-material/MonitorHeartRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import MedicationRoundedIcon from "@mui/icons-material/MedicationRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import BusinessIcon from "@mui/icons-material/Business";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";

const W = 260;

const menuItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: <DashboardRoundedIcon />,
  },
  {
    title: "RBAC",
    icon: <AdminPanelSettingsRoundedIcon />,
    children: [
      {
        title: "Users",
        path: "/users",
        icon: <PeopleAltRoundedIcon />,
      },
      {
        title: "Roles",
        path: "/roles",
        icon: <ShieldRoundedIcon />,
      },
      {
        title: "Permissions",
        path: "/permissions",
        icon: <VpnKeyRoundedIcon />,
      },
    ],
  },

  {
    title: "Department",
    path: "/department",
    icon: <BusinessIcon />,
  },
  {
    title: "Doctors",
    path: "/doctors",
    icon: <MedicalServicesRoundedIcon />,
  },
  {
    title: "Patients",
    path: "/patients",
    icon: <MedicalServicesRoundedIcon />,
  },
  {
    title: "Medicine",
    path: "/medicine",
    icon: <MedicationRoundedIcon />,
  },
  {
    title: "Pharmacy Directory",
    icon: <ReceiptLongRoundedIcon />,
    children: [
      {
        title: "Suppliers",
        path: "/pharmacy-directory/suppliers",
      },
      {
        title: "Manufacturers",
        path: "/pharmacy-directory/manufacturers",
      },
      {
        title: "Medicine Categories",
        path: "/pharmacy-directory/medicine-categories",
      },
      {
        title: "Storage Locations",
        path: "/pharmacy-directory/stores",
      },
    ],
  },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const [usersOpen, setUsersOpen] = useState(
    location.pathname.startsWith("/users"),
  );

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <Box
      sx={{
        width: W,
        flexShrink: 0,
        height: "100vh",
        position: "sticky",
        top: 0,
        display: "flex",
        flexDirection: "column",
        background:
          "linear-gradient(180deg, #0a1628 0%, #0d1f3c 60%, #0a1a30 100%)",
        borderRight: "1px solid rgba(255,255,255,0.05)",
        overflowY: "auto",
        overflowX: "hidden",
        "&::-webkit-scrollbar": { width: 4 },
        "&::-webkit-scrollbar-thumb": {
          bgcolor: "rgba(255,255,255,0.1)",
          borderRadius: 2,
        },
      }}
    >
      {/* Brand */}
      <Box
        sx={{
          px: 3,
          py: 3,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2.5,
            background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 14px rgba(37,99,235,0.45)",
            flexShrink: 0,
          }}
        >
          <LocalHospitalRoundedIcon sx={{ color: "#fff", fontSize: 22 }} />
        </Box>

        <Typography
          sx={{
            fontSize: 20,
            fontWeight: 800,
            color: "#ffffff",
            letterSpacing: 1,
          }}
        >
          HIMS
        </Typography>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.06)", mx: 2 }} />

      {/* Navigation heading */}
      <Typography
        sx={{
          px: 3,
          pt: 2.5,
          pb: 1,
          fontSize: 9.5,
          fontWeight: 700,
          letterSpacing: 1.6,
          color: "#64748b",
          textTransform: "uppercase",
        }}
      >
        Main Navigation
      </Typography>

      <List sx={{ px: 1.5, flexGrow: 1, pt: 0 }}>
        {menuItems.map((item) => {
          const hasChildren = Boolean(item.children);
          const active = item.path
            ? location.pathname === item.path
            : item.children?.some((child) => location.pathname === child.path);

          return (
            <React.Fragment key={item.title}>
              <Tooltip title="" placement="right">
                <ListItemButton
                  onClick={() => {
                    if (hasChildren) {
                      setUsersOpen((prev) => !prev);
                    } else {
                      navigate(item.path);
                    }
                  }}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    px: 2,
                    py: 1,
                    color: active ? "#93c5fd" : "#94a3b8",
                    bgcolor: active ? "rgba(37,99,235,0.18)" : "transparent",
                    "&:hover": {
                      bgcolor: "rgba(255,255,255,0.05)",
                      color: "#cbd5e1",
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 36,
                      color: active ? "#3b82f6" : "#64748b",
                      "& svg": { fontSize: 20 },
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>

                  <ListItemText
                    primary={item.title}
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: 13.5,
                          fontWeight: active ? 700 : 500,
                        },
                      },
                    }}
                  />

                  {hasChildren &&
                    (usersOpen ? (
                      <ExpandLessRoundedIcon sx={{ fontSize: 19 }} />
                    ) : (
                      <ExpandMoreRoundedIcon sx={{ fontSize: 19 }} />
                    ))}
                </ListItemButton>
              </Tooltip>

              {hasChildren && (
                <Collapse in={usersOpen} timeout="auto" unmountOnExit>
                  <List disablePadding>
                    {item.children.map((child) => {
                      const childActive = location.pathname === child.path;

                      return (
                        <ListItemButton
                          key={child.path}
                          onClick={() => navigate(child.path)}
                          sx={{
                            ml: 1,
                            width: "calc(100% - 8px)",
                            borderRadius: 2,
                            mb: 0.4,
                            pl: childActive ? 2.25 : 2.5,
                            pr: 1,
                            py: 0.85,
                            color: childActive ? "#93c5fd" : "#64748b",
                            bgcolor: childActive
                              ? "rgba(37,99,235,0.18)"
                              : "transparent",
                            borderLeft: childActive
                              ? "3px solid #3b82f6"
                              : "3px solid transparent",
                            "&:hover": {
                              bgcolor: "rgba(255,255,255,0.05)",
                              color: "#cbd5e1",
                            },
                          }}
                        >
                          <ListItemIcon
                            sx={{
                              minWidth: 32,
                              color: childActive ? "#3b82f6" : "#475569",
                              "& svg": { fontSize: 18 },
                            }}
                          >
                            {child.icon}
                          </ListItemIcon>

                          <ListItemText
                            primary={child.title}
                            slotProps={{
                              primary: {
                                sx: {
                                  fontSize: 12,
                                  fontWeight: childActive ? 700 : 500,
                                },
                              },
                            }}
                          />
                        </ListItemButton>
                      );
                    })}
                  </List>
                </Collapse>
              )}
            </React.Fragment>
          );
        })}
      </List>

      {/* Logout */}
      <Divider sx={{ borderColor: "rgba(255,255,255,0.06)", mx: 2 }} />

      <Box sx={{ px: 1.5, py: 2 }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            px: 2,
            py: 1,
            color: "#94a3b8",
            "&:hover": {
              bgcolor: "rgba(239,68,68,0.1)",
              color: "#f87171",
              "& .MuiListItemIcon-root": { color: "#f87171" },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 36,
              color: "inherit",
              "& svg": { fontSize: 20 },
            }}
          >
            <LogoutRoundedIcon />
          </ListItemIcon>

          <ListItemText
            primary="Logout"
            slotProps={{
              primary: {
                sx: {
                  fontSize: 13.5,
                  fontWeight: 500,
                },
              },
            }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );
}
