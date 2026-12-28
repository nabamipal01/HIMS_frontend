
import React, { useEffect, useState } from "react";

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
import MedicalServicesRoundedIcon from "@mui/icons-material/MedicalServicesRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import BusinessIcon from "@mui/icons-material/Business";
import MedicationRoundedIcon from "@mui/icons-material/MedicationRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import VaccinesRoundedIcon from "@mui/icons-material/VaccinesRounded";
import StraightenRoundedIcon from "@mui/icons-material/StraightenRounded";
import FolderOpenRoundedIcon from "@mui/icons-material/FolderOpenRounded";
import FactoryRoundedIcon from "@mui/icons-material/FactoryRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import RequestQuoteRoundedIcon from "@mui/icons-material/RequestQuoteRounded";

import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";

const W = 260;


const menuItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: <DashboardRoundedIcon />,
  },

  // ------------------------------------------
  // RBAC
  // ------------------------------------------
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

  // ------------------------------------------
  // Patient Registration & MPI
  // SDD 2.4.1
  // ------------------------------------------
  {
    title: "Patient Registration & MPI",
    icon: <PeopleAltRoundedIcon />,
    children: [
      {
        title: "Patient Directory",
        path: "/patients",
        icon: <PeopleAltRoundedIcon />,
      },

      // Future modules:
      // {
      //     title: "Patient Registration",
      //     path: "/patient-registration",
      //     icon: <PersonAddAltRoundedIcon />,
      // },
      // {
      //     title: "Walk-in Registration",
      //     path: "/patients/walk-in",
      //     icon: <HowToRegRoundedIcon />,
      // },
      // {
      //     title: "Emergency Registration",
      //     path: "/patients/emergency",
      //     icon: <EmergencyRoundedIcon />,
      // },
      // {
      //     title: "Duplicate Detection & Reconciliation",
      //     path: "/patients/reconciliation",
      //     icon: <ManageSearchRoundedIcon />,
      // },
      // {
      //     title: "Patient History",
      //     path: "/patients/history",
      //     icon: <HistoryRoundedIcon />,
      // },
    ],
  },

  // ------------------------------------------
  // Appointment, OPD, IPD & Queue
  // SDD 2.4.2
  // ------------------------------------------
  {
    title: "Appointment, OPD & IPD",
    icon: <CalendarMonthRoundedIcon />,
    children: [
      {
        title: "Appointments",
        path: "/doctor-scheduling",
        icon: <CalendarMonthRoundedIcon />,
      },
      {
        title: "Appointment Types",
        path: "/appointment-types",
        icon: <CategoryRoundedIcon />,
      },

      // Future modules:
      // {
      //     title: "OPD Registration",
      //     path: "/opd/registration",
      //     icon: <HowToRegRoundedIcon />,
      // },
      // {
      //     title: "Token & Queue Management",
      //     path: "/opd/queue",
      //     icon: <QueueRoundedIcon />,
      // },
      // {
      //     title: "IPD Admissions",
      //     path: "/ipd/admissions",
      //     icon: <LocalHospitalRoundedIcon />,
      // },
      // {
      //     title: "Discharge Management",
      //     path: "/ipd/discharge",
      //     icon: <ExitToAppRoundedIcon />,
      // },
    ],
  },

  // ------------------------------------------
  // EHR & Clinical Documentation
  // SDD 2.4.3
  // ------------------------------------------
  // {
  // title: "EHR & Clinical Documentation",
  // icon: <ClinicalNotesRoundedIcon />,
  // children: [
  // Future modules:
  // {
  //     title: "Medical History",
  //     path: "/ehr/medical-history",
  //     icon: <HistoryRoundedIcon />,
  // },
  // {
  //     title: "Consultation Notes",
  //     path: "/ehr/consultation-notes",
  //     icon: <NoteAltRoundedIcon />,
  // },
  // {
  //     title: "Vitals & Observations",
  //     path: "/ehr/vitals",
  //     icon: <MonitorHeartRoundedIcon />,
  // },
  // {
  //     title: "Allergies",
  //     path: "/ehr/allergies",
  //     icon: <WarningAmberRoundedIcon />,
  // },
  // {
  //     title: "Medication History",
  //     path: "/ehr/medication-history",
  //     icon: <MedicationRoundedIcon />,
  // },
  // {
  //     title: "Prescriptions",
  //     path: "/ehr/prescriptions",
  //     icon: <ReceiptLongRoundedIcon />,
  // },
  // {
  //     title: "Diagnostic Orders",
  //     path: "/ehr/diagnostic-orders",
  //     icon: <AssignmentRoundedIcon />,
  // },
  // {
  //     title: "Clinical Reports",
  //     path: "/ehr/clinical-reports",
  //     icon: <DescriptionRoundedIcon />,
  // },
  // {
  //     title: "Discharge Summaries",
  //     path: "/ehr/discharge-summaries",
  //     icon: <SummarizeRoundedIcon />,
  // },
  // ],
  // },

  // ------------------------------------------
  // Laboratory Information System
  // SDD 2.4.4
  // ------------------------------------------
  // {
  // title: "Laboratory",
  // icon: <ScienceRoundedIcon />,
  // children: [
  // Future modules:
  // {
  //     title: "Test Catalog",
  //     path: "/laboratory/test-catalog",
  //     icon: <CategoryRoundedIcon />,
  // },
  // {
  //     title: "Laboratory Orders",
  //     path: "/laboratory/orders",
  //     icon: <AssignmentRoundedIcon />,
  // },
  // {
  //     title: "Specimen Collection",
  //     path: "/laboratory/specimens",
  //     icon: <BiotechRoundedIcon />,
  // },
  // {
  //     title: "Laboratory Worklists",
  //     path: "/laboratory/worklists",
  //     icon: <ListAltRoundedIcon />,
  // },
  // {
  //     title: "Result Entry & Verification",
  //     path: "/laboratory/results",
  //     icon: <FactCheckRoundedIcon />,
  // },
  // {
  //     title: "Laboratory Reports",
  //     path: "/laboratory/reports",
  //     icon: <DescriptionRoundedIcon />,
  // },
  // {
  //     title: "Analyzer Integration",
  //     path: "/laboratory/analyzers",
  //     icon: <DeviceHubRoundedIcon />,
  // },
  // ],
  // },

  // ------------------------------------------
  // Ward, Bed & OT Management
  // SDD 2.4.5
  // ------------------------------------------
  // {
  // title: "Ward, Bed & OT Management",
  // icon: <LocalHospitalRoundedIcon />,
  // children: [
  // Future modules:
  // {
  //     title: "Ward Configuration",
  //     path: "/wards",
  //     icon: <BusinessRoundedIcon />,
  // },
  // {
  //     title: "Bed Management",
  //     path: "/beds",
  //     icon: <BedRoundedIcon />,
  // },
  // {
  //     title: "Admission & Transfers",
  //     path: "/ward/admissions-transfers",
  //     icon: <SwapHorizRoundedIcon />,
  // },
  // {
  //     title: "Bed Tariffs",
  //     path: "/bed-tariffs",
  //     icon: <CurrencyRupeeRoundedIcon />,
  // },
  // {
  //     title: "OT Scheduling",
  //     path: "/ot/scheduling",
  //     icon: <EventAvailableRoundedIcon />,
  // },
  // {
  //     title: "Surgery Records",
  //     path: "/ot/surgery-records",
  //     icon: <SurgicalRoundedIcon />,
  // },
  // {
  //     title: "Staff Rostering",
  //     path: "/ward/staff-rostering",
  //     icon: <GroupsRoundedIcon />,
  // },
  // ],
  // },

  // ------------------------------------------
  // Pharmacy & Inventory
  // SDD 2.4.6
  // ------------------------------------------
  {
    title: "Pharmacy & Inventory",
    icon: <Inventory2RoundedIcon />,
    children: [
      {
        title: "Pharmacy Directory",
        icon: <FolderOpenRoundedIcon />,
        children: [
          {
            title: "Suppliers",
            path: "/pharmacy-directory/suppliers",
            icon: <LocalShippingRoundedIcon />,
          },
          {
            title: "Manufacturers",
            path: "/pharmacy-directory/manufacturers",
            icon: <FactoryRoundedIcon />,
          },
          {
            title: "Medicine Categories",
            path: "/pharmacy-directory/medicine-categories",
            icon: <CategoryRoundedIcon />,
          },
          {
            title: "Storage Locations",
            path: "/pharmacy-directory/stores",
            icon: <WarehouseRoundedIcon />,
          },
        ],
      },
      {
        title: "General Inventory Items",
        path: "/inventory-items",
        icon: <Inventory2RoundedIcon />,
      },

      // Existing / planned medicine master:
      {
        title: "Medicine Master",
        path: "/pharmacy-inventory/medicines",
        icon: <VaccinesRoundedIcon />,
      },

      // Future modules:
      // {
      //     title: "Batch & Expiry Tracking",
      //     path: "/pharmacy-inventory/batches",
      //     icon: <CalendarMonthRoundedIcon />,
      // },
      // {
      //     title: "FEFO Stock Management",
      //     path: "/pharmacy-inventory/fefo",
      //     icon: <InventoryRoundedIcon />,
      // },
      // {
      //     title: "Medicine Dispensing",
      //     path: "/pharmacy-inventory/dispensing",
      //     icon: <MedicationRoundedIcon />,
      // },
      // {
      //     title: "Stock Movements & Adjustments",
      //     path: "/pharmacy-inventory/stock-movements",
      //     icon: <SwapHorizRoundedIcon />,
      // },
      {
        title: "Purchase Requisitions",
        path: "/pharmacy-inventory/purchase-requisitions",
        icon: <RequestQuoteRoundedIcon />,
      },
      // {
      //     title: "Purchase Orders",
      //     path: "/pharmacy-inventory/purchase-orders",
      //     icon: <ShoppingCartRoundedIcon />,
      // },
      // {
      //     title: "Goods Receipt Notes (GRN)",
      //     path: "/pharmacy-inventory/grn",
      //     icon: <InventoryRoundedIcon />,
      // },
      // {
      //     title: "Low Stock & Expiry Alerts",
      //     path: "/pharmacy-inventory/alerts",
      //     icon: <NotificationsActiveRoundedIcon />,
      // },
    ],
  },

  // ------------------------------------------
  // RIS & PACS Integration
  // SDD 2.4.7
  // ------------------------------------------
  // {
  // title: "RIS & PACS",
  // icon: <RadiologyRoundedIcon />,
  // children: [
  // Future modules:
  // {
  //     title: "Radiology Orders",
  //     path: "/radiology/orders",
  //     icon: <AssignmentRoundedIcon />,
  // },
  // {
  //     title: "Imaging Worklists",
  //     path: "/radiology/worklists",
  //     icon: <ListAltRoundedIcon />,
  // },
  // {
  //     title: "Imaging Study Metadata",
  //     path: "/radiology/studies",
  //     icon: <ImageSearchRoundedIcon />,
  // },
  // {
  //     title: "DICOM References",
  //     path: "/radiology/dicom",
  //     icon: <HubRoundedIcon />,
  // },
  // {
  //     title: "PACS Integration",
  //     path: "/radiology/pacs",
  //     icon: <DeviceHubRoundedIcon />,
  // },
  // {
  //     title: "Image Viewer",
  //     path: "/radiology/viewer",
  //     icon: <ImageRoundedIcon />,
  // },
  // ],
  // },

  // ------------------------------------------
  // Billing & Financial Management
  // SDD 2.4.8
  // ------------------------------------------
  // {
  // title: "Billing & Finance",
  // icon: <AccountBalanceWalletRoundedIcon />,
  // children: [
  // Future modules:
  // {
  //     title: "OPD & IPD Charges",
  //     path: "/billing/charge-capture",
  //     icon: <ReceiptLongRoundedIcon />,
  // },
  // {
  //     title: "Patient Invoices",
  //     path: "/billing/invoices",
  //     icon: <ReceiptRoundedIcon />,
  // },
  // {
  //     title: "Payments",
  //     path: "/billing/payments",
  //     icon: <PaymentsRoundedIcon />,
  // },
  // {
  //     title: "Refunds & Adjustments",
  //     path: "/billing/refunds-adjustments",
  //     icon: <CurrencyExchangeRoundedIcon />,
  // },
  // {
  //     title: "Insurance / TPA Claims",
  //     path: "/billing/insurance-claims",
  //     icon: <HealthAndSafetyRoundedIcon />,
  // },
  // {
  //     title: "Financial & Operational Reports",
  //     path: "/billing/reports",
  //     icon: <AssessmentRoundedIcon />,
  // },
  // ],
  // },

  // ------------------------------------------
  // Hospital Master Data
  // Existing master pages
  // ------------------------------------------
  {
    title: "Hospital Masters",
    icon: <SettingsRoundedIcon />,
    children: [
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

      // Future master data:
      // {
      //     title: "Doctor Scheduling & Availability",
      //     path: "/doctor-schedules",
      //     icon: <EventAvailableRoundedIcon />,
      // },
    ],
  },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  // Each expandable menu maintains its own state.
  const [openMenus, setOpenMenus] = useState({});

  const toggleMenu = (title) => {
    setOpenMenus((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  // Automatically expand parent menus for the current route.
  useEffect(() => {
    const activeMenus = {};

    const findActiveMenus = (items) => {
      items.forEach((item) => {
        if (!item.children) return;

        const hasActiveChild = item.children.some((child) => {
          if (child.path === location.pathname) {
            return true;
          }

          return child.children
            ? findActiveMenus([child])
            : false;
        });

        if (hasActiveChild) {
          activeMenus[item.title] = true;
        }
      });

      return items.some((item) =>
        item.children?.some(
          (child) =>
            child.path === location.pathname ||
            child.children?.some(
              (nested) =>
                nested.path === location.pathname
            )
        )
      );
    };

    findActiveMenus(menuItems);

    setOpenMenus((prev) => ({
      ...prev,
      ...activeMenus,
    }));
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const hasActiveChild = (item) => {
    if (!item.children) return false;

    return item.children.some(
      (child) =>
        child.path === location.pathname ||
        hasActiveChild(child)
    );
  };

  const renderMenuItems = (items, depth = 0) => (
    <List disablePadding>
      {items.map((item) => {
        const hasChildren = Boolean(item.children);
        const active =
          item.path === location.pathname ||
          hasActiveChild(item);

        const expanded = Boolean(openMenus[item.title]);

        const isNested = depth > 0;

        return (
          <React.Fragment key={item.title}>
            <Tooltip title="" placement="right">
              <ListItemButton
                onClick={() => {
                  if (hasChildren) {
                    toggleMenu(item.title);
                  } else if (item.path) {
                    navigate(item.path);
                  }
                }}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  px: 2,
                  py: isNested ? 0.85 : 1,
                  ml: depth > 0 ? 1 : 0,
                  width:
                    depth > 0
                      ? "calc(100% - 8px)"
                      : "100%",
                  color: active
                    ? "#93c5fd"
                    : "#94a3b8",
                  bgcolor: active
                    ? "rgba(37,99,235,0.18)"
                    : "transparent",
                  borderLeft:
                    isNested && active
                      ? "3px solid #3b82f6"
                      : "3px solid transparent",
                  "&:hover": {
                    bgcolor:
                      "rgba(255,255,255,0.05)",
                    color: "#cbd5e1",
                  },
                }}
              >
                {item.icon && (
                  <ListItemIcon
                    sx={{
                      minWidth: isNested ? 32 : 36,
                      color: active
                        ? "#3b82f6"
                        : isNested
                          ? "#475569"
                          : "#64748b",
                      "& svg": {
                        fontSize: isNested
                          ? 18
                          : 20,
                      },
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                )}

                <ListItemText
                  primary={item.title}
                  slotProps={{
                    primary: {
                      sx: {
                        fontSize: isNested
                          ? 12
                          : 13.5,
                        fontWeight: active
                          ? 700
                          : 500,
                      },
                    },
                  }}
                />

                {hasChildren &&
                  (expanded ? (
                    <ExpandLessRoundedIcon
                      sx={{ fontSize: 19 }}
                    />
                  ) : (
                    <ExpandMoreRoundedIcon
                      sx={{ fontSize: 19 }}
                    />
                  ))}
              </ListItemButton>
            </Tooltip>

            {hasChildren && (
              <Collapse
                in={expanded}
                timeout="auto"
                unmountOnExit
              >
                <Box
                  sx={{
                    ml: depth === 0 ? 1 : 1.5,
                    pl: 0.5,
                    borderLeft:
                      "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  {renderMenuItems(
                    item.children,
                    depth + 1
                  )}
                </Box>
              </Collapse>
            )}
          </React.Fragment>
        );
      })}
    </List>
  );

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
            background:
              "linear-gradient(135deg, #2563eb, #1d4ed8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 14px rgba(37,99,235,0.45)",
            flexShrink: 0,
          }}
        >
          <LocalHospitalRoundedIcon
            sx={{ color: "#fff", fontSize: 22 }}
          />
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

      <Divider
        sx={{
          borderColor: "rgba(255,255,255,0.06)",
          mx: 2,
        }}
      />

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

      <Box sx={{ px: 1.5, flexGrow: 1, pt: 0 }}>
        {renderMenuItems(menuItems)}
      </Box>

      {/* Logout */}
      <Divider
        sx={{
          borderColor: "rgba(255,255,255,0.06)",
          mx: 2,
        }}
      />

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
              "& .MuiListItemIcon-root": {
                color: "#f87171",
              },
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
