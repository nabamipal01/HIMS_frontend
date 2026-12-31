
import React, { useEffect, useState } from "react";

import {
  Box,
  Collapse,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";

import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import VpnKeyRoundedIcon from "@mui/icons-material/VpnKeyRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import LocalHospitalRoundedIcon from "@mui/icons-material/LocalHospitalRounded";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import MedicalServicesRoundedIcon from "@mui/icons-material/MedicalServicesRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import BusinessIcon from "@mui/icons-material/Business";
import MedicationRoundedIcon from "@mui/icons-material/MedicationRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import VaccinesRoundedIcon from "@mui/icons-material/VaccinesRounded";
import FolderOpenRoundedIcon from "@mui/icons-material/FolderOpenRounded";
import FactoryRoundedIcon from "@mui/icons-material/FactoryRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import RequestQuoteRoundedIcon from "@mui/icons-material/RequestQuoteRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";

import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

const W = 260;

/*
|--------------------------------------------------------------------------
| Sidebar Menu Configuration
|--------------------------------------------------------------------------
| Active modules:
|   - Authentication & Access Control
|   - Patient Registration & MPI
|   - Hospital & Staff Master Setup
|   - Appointment & Scheduling Management
|   - Pharmacy Management
|   - Inventory Management
|   - Procurement / Purchase Management
|
| Future modules are maintained in commented sections below.
| Existing route paths have been preserved.
|--------------------------------------------------------------------------
*/

const menuItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: <DashboardRoundedIcon />,
  },
  // =========================================================
  // 1. AUTHENTICATION & ACCESS CONTROL
  // =========================================================
  {
    title: "Authentication & Access Control",
    icon: <AdminPanelSettingsRoundedIcon />,
    children: [
      
      {
        title: "User Management",
        icon: <PeopleAltRoundedIcon />,
        children: [
          {
            title: "Users",
            path: "/users",
            icon: <PeopleAltRoundedIcon />,
          },
        ],
      },
      {
        title: "Role Management",
        icon: <ShieldRoundedIcon />,
        children: [
          {
            title: "Roles",
            path: "/roles",
            icon: <ShieldRoundedIcon />,
          },
        ],
      },
      {
        title: "Permission Management",
        icon: <VpnKeyRoundedIcon />,
        children: [
          {
            title: "Permissions",
            path: "/permissions",
            icon: <VpnKeyRoundedIcon />,
          },
        ],
      },

      // Future submodules:
      // {
      //   title: "Role-Based Dashboard",
      // },
      // {
      //   title: "Authentication",
      // },
    ],
  },

  // =========================================================
  // 2. PATIENT REGISTRATION & MPI
  // =========================================================
  {
    title: "Patient Registration & MPI",
    icon: <PeopleAltRoundedIcon />,
    children: [
      {
        title: "Patient Directory",
        path: "/patients",
        icon: <PeopleAltRoundedIcon />,
      },

      // Future submodules:
      // {
      //   title: "Patient Registration",
      // },
      // {
      //   title: "Patient Identifiers",
      // },
      // {
      //   title: "Patient Contacts",
      // },
      // {
      //   title: "Patient Addresses",
      // },
      // {
      //   title: "Patient Audit History",
      // },
      // {
      //   title: "Patient Merge & Reconciliation",
      // },
    ],
  },

  // =========================================================
  // 3. HOSPITAL & STAFF MASTER SETUP
  // =========================================================
  {
    title: "Hospital & Staff Master Setup",
    icon: <LocalHospitalRoundedIcon />,
    children: [
      {
        title: "Department Management",
        path: "/department",
        icon: <BusinessIcon />,
      },
      {
        title: "Doctor Management",
        path: "/doctors",
        icon: <MedicalServicesRoundedIcon />,
      },

      // Future submodules:
      // {
      //   title: "Doctor–Department Mapping",
      // },
    ],
  },

  // =========================================================
  // 4. APPOINTMENT & SCHEDULING MANAGEMENT
  // =========================================================
  {
    title: "Appointment & Scheduling Management",
    icon: <CalendarMonthRoundedIcon />,
    children: [
      {
        title: "Appointment Types",
        path: "/appointment-types",
        icon: <CategoryRoundedIcon />,
      },
      {
        title: "Doctor Scheduling",
        path: "/doctor-scheduling",
        icon: <CalendarMonthRoundedIcon />,
      },

      // Future submodules:
      // {
      //   title: "Appointment Booking & Slot Management",
      // },
    ],
  },

  // =========================================================
  // 5. OPD & QUEUE MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "OPD & Queue Management",
  //   icon: <MedicalServicesRoundedIcon />,
  //   children: [
  //     { title: "OPD Registration & Token Generation" },
  //     { title: "Queue Tracking & Consultation Status" },
  //   ],
  // },

  // =========================================================
  // 6. EHR & CLINICAL DOCUMENTATION
  // =========================================================
  // Future module:
  //
  // {
  //   title: "EHR & Clinical Documentation",
  //   icon: <ReceiptLongRoundedIcon />,
  //   children: [
  //     { title: "Clinical Encounters" },
  //     { title: "Consultation Notes" },
  //     { title: "Medical History" },
  //     { title: "Vitals & Observations" },
  //     { title: "Allergy Management" },
  //     { title: "Diagnosis Management" },
  //     { title: "Electronic Prescriptions" },
  //     { title: "Diagnostic Orders (Clinician View)" },
  //   ],
  // },

  // =========================================================
  // 7. LABORATORY INFORMATION SYSTEM (LIS)
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Laboratory Information System (LIS)",
  //   icon: <ScienceRoundedIcon />,
  //   children: [
  //     { title: "Test Category & Test Master" },
  //     { title: "Laboratory Orders" },
  //     { title: "Specimen Management & Barcode Tracking" },
  //     { title: "Laboratory Worklists" },
  //     { title: "Result Entry, Validation & Verification" },
  //     { title: "Report Publication & Patient Lab History" },
  //     { title: "Analyzer Integration (Future)" },
  //   ],
  // },

  // =========================================================
  // 8. RADIOLOGY INFORMATION SYSTEM (RIS) & PACS
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Radiology Information System (RIS) & PACS",
  //   icon: <FolderOpenRoundedIcon />,
  //   children: [
  //     { title: "Radiology Orders" },
  //     { title: "Imaging Worklists & Study Metadata" },
  //     { title: "PACS & DICOM Integration" },
  //   ],
  // },

  // =========================================================
  // 9. IPD & ADMISSION MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "IPD & Admission Management",
  //   icon: <LocalHospitalRoundedIcon />,
  //   children: [
  //     { title: "Admission Request & Processing" },
  //     { title: "Patient Transfer Management" },
  //     { title: "Discharge Workflow" },
  //   ],
  // },

  // =========================================================
  // 10. WARD & BED MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Ward & Bed Management",
  //   icon: <BusinessIcon />,
  //   children: [
  //     { title: "Ward Management" },
  //     { title: "Bed Management & Availability" },
  //     { title: "Bed Allocation & Occupancy Tracking" },
  //   ],
  // },

  // =========================================================
  // 11. OPERATION THEATRE (OT) MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Operation Theatre (OT) Management",
  //   icon: <MedicalServicesRoundedIcon />,
  //   children: [
  //     { title: "OT / Theatre Master" },
  //     { title: "OT Scheduling & Procedure Records" },
  //   ],
  // },

  // =========================================================
  // 12. PHARMACY MANAGEMENT
  // =========================================================
  {
    title: "Pharmacy Management",
    icon: <MedicationRoundedIcon />,
    children: [
      {
        title: "Medicine Categories",
        path: "/pharmacy-directory/medicine-categories",
        icon: <CategoryRoundedIcon />,
      },
      {
        title: "Medicine Master",
        path: "/pharmacy-inventory/medicines",
        icon: <VaccinesRoundedIcon />,
      },

      // Future submodules:
      // {
      //   title: "Pharmacy Dispensing",
      // },
      // {
      //   title: "Pharmacy Issue & Returns",
      // },
    ],
  },

  // =========================================================
  // 13. INVENTORY MANAGEMENT
  // =========================================================
  {
    title: "Inventory Management",
    icon: <Inventory2RoundedIcon />,
    children: [
      {
        title: "Store Management",
        path: "/pharmacy-directory/stores",
        icon: <WarehouseRoundedIcon />,
      },
      {
        title: "Manufacturer Management",
        path: "/pharmacy-directory/manufacturers",
        icon: <FactoryRoundedIcon />,
      },
      {
        title: "General Inventory Item Master",
        path: "/inventory-items",
        icon: <Inventory2RoundedIcon />,
      },

      // Future submodules:
      // {
      //   title: "Batch & Expiry Tracking",
      // },
      // {
      //   title: "FEFO & Stock Management",
      // },
      // {
      //   title: "Stock Movement",
      // },
      // {
      //   title: "Inventory Notifications",
      // },
    ],
  },

  // =========================================================
  // 14. PROCUREMENT / PURCHASE MANAGEMENT
  // =========================================================
  {
    title: "Procurement / Purchase Management",
    icon: <RequestQuoteRoundedIcon />,
    children: [
      {
        title: "Supplier Management",
        path: "/pharmacy-directory/suppliers",
        icon: <LocalShippingRoundedIcon />,
      },
      {
        title: "Purchase Requisitions (PR)",
        path: "/pharmacy-inventory/purchase-requisitions",
        icon: <RequestQuoteRoundedIcon />,
      },

      // Future submodules:
      // {
      //   title: "PR Review & Approval Workflow",
      // },
      // {
      //   title: "Purchase Orders (PO)",
      // },
      // {
      //   title: "Goods Receipt Note (GRN)",
      // },
    ],
  },

  // =========================================================
  // 15. BILLING & FINANCIAL MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Billing & Financial Management",
  //   icon: <AccountBalanceWalletRoundedIcon />,
  //   children: [
  //     { title: "Patient Billing & Charge Capture" },
  //     { title: "OPD / IPD Billing & Invoices" },
  //     { title: "Revenue, Payment & Collection" },
  //     { title: "Refunds, Adjustments & Outstanding" },
  //     { title: "Insurance / TPA Claims" },
  //   ],
  // },

  // =========================================================
  // 16. REPORTING & ANALYTICS
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Reporting & Analytics",
  //   icon: <ReceiptLongRoundedIcon />,
  //   children: [
  //     { title: "Operational & Registration Reports" },
  //     { title: "Clinical, Lab & Radiology Reports" },
  //     { title: "Pharmacy, Inventory & Procurement Reports" },
  //     { title: "Financial & Revenue Reports" },
  //     { title: "Executive Dashboards & Data Exports" },
  //   ],
  // },

  // =========================================================
  // 17. SYSTEM AUDIT & ADMINISTRATION
  // =========================================================
  // Future module:
  //
  // {
  //   title: "System Audit & Administration",
  //   icon: <SettingsRoundedIcon />,
  //   children: [
  //     { title: "System Audit Logs" },
  //     { title: "System Configuration & Masters" },
  //   ],
  // },

  // =========================================================
  // 18. BLOOD BANK MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Blood Bank Management",
  //   icon: <MedicationRoundedIcon />,
  //   children: [
  //     { title: "Donor Registration & Screening" },
  //     { title: "Blood Collection & Donation Records" },
  //     { title: "Component Separation & Processing" },
  //     { title: "Blood Grouping, TTI Testing & Cross-Matching" },
  //     { title: "Blood Stock Inventory & Cold Storage" },
  //     { title: "Blood Requisition, Issue & Transfusion" },
  //     { title: "Adverse Reaction & Discard Log" },
  //   ],
  // },

  // =========================================================
  // 19. HRMS
  // =========================================================
  // Future module:
  //
  // {
  //   title: "HRMS",
  //   icon: <PeopleAltRoundedIcon />,
  //   children: [
  //     { title: "Employee Master & Profile Management" },
  //     { title: "Attendance, Shift & Duty Roster" },
  //     { title: "Leave Management & Approvals" },
  //     { title: "Payroll, Salary Structure & Payslips" },
  //     { title: "Recruitment, Onboarding & Offboarding" },
  //     { title: "Training, Appraisal & Performance" },
  //     { title: "Credentialing & License Compliance" },
  //   ],
  // },

  // =========================================================
  // 20. FACILITY MANAGEMENT (HOUSEKEEPING)
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Facility Management (Housekeeping)",
  //   icon: <BusinessIcon />,
  //   children: [
  //     { title: "Housekeeping Task Scheduling & Checklists" },
  //     { title: "Room, Ward & Bed Sanitization Tracking" },
  //     { title: "Bio-Medical Waste Management" },
  //     { title: "Pest Control & Deep Cleaning Logs" },
  //     { title: "Staff Allocation & Supervision" },
  //     { title: "Housekeeping Service Requests & Complaints" },
  //   ],
  // },

  // =========================================================
  // 21. NURSING MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Nursing Management (Male & Female)",
  //   icon: <MedicalServicesRoundedIcon />,
  //   children: [
  //     { title: "Nursing Station Setup (Male / Female Units)" },
  //     { title: "Nurse Allocation & Shift Handover" },
  //     { title: "Nursing Assessment & Care Plans" },
  //     { title: "Medication Administration Record (MAR)" },
  //     { title: "Vitals, Intake/Output (I/O) & Nursing Charts" },
  //     { title: "Ward Indents & Consumable Requests" },
  //     { title: "Patient Safety, Wound Care & Risk Tracking" },
  //   ],
  // },

  // =========================================================
  // 22. BUILDING MAINTENANCE
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Building Maintenance",
  //   icon: <SettingsRoundedIcon />,
  //   children: [
  //     { title: "Building, Floor, Wing & Room Master" },
  //     { title: "HVAC, Temperature & Air Quality Monitoring" },
  //     { title: "Electrical, UPS & Power Backup Monitoring" },
  //     { title: "Medical Gas Pipeline System (MGPS)" },
  //     { title: "Fire Safety, Alarms & Access Control" },
  //     { title: "Preventive & Breakdown Maintenance" },
  //     { title: "Utility Consumption Tracking" },
  //   ],
  // },

  // =========================================================
  // 23. EMERGENCY & CASUALTY
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Emergency & Casualty",
  //   icon: <LocalHospitalRoundedIcon />,
  //   children: [
  //     { title: "Emergency Registration & Triage" },
  //     { title: "Emergency Bed / Bay Management" },
  //     { title: "Trauma & Medico-Legal Case (MLC)" },
  //     { title: "Emergency Clinical Notes & STAT Orders" },
  //     { title: "ER Transfer & Referral Workflow" },
  //     { title: "ER Discharge, LAMA & Brought-Dead Records" },
  //   ],
  // },

  // =========================================================
  // 24. DIETITIAN & NUTRITION MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Dietitian & Nutrition Management",
  //   icon: <MedicalServicesRoundedIcon />,
  //   children: [
  //     { title: "Diet Master & Therapeutic Meal Plans" },
  //     { title: "Patient Nutritional Screening & Assessment" },
  //     { title: "Diet Orders & Doctor Coordination" },
  //     { title: "Kitchen Production & Meal Distribution" },
  //     { title: "Food Allergy & Restriction Management" },
  //     { title: "Diet Counseling & Follow-Up" },
  //   ],
  // },

  // =========================================================
  // 25. KITCHEN
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Kitchen",
  //   icon: <BusinessIcon />,
  //   children: [
  //     { title: "Kitchen Menu & Recipe Master" },
  //     { title: "Kitchen Raw Material & Pantry Inventory" },
  //     { title: "Meal Order & Diet Sheet Consolidation" },
  //     { title: "Food Preparation & Production Scheduling" },
  //     { title: "Tray Assembly, Dispatch & Ward Distribution" },
  //     { title: "Canteen, Staff & Attendant Meal Service" },
  //     { title: "Food Safety, Hygiene & Waste Management" },
  //   ],
  // },

  // =========================================================
  // 26. MORTUARY & AMBULANCE MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Mortuary & Ambulance Management",
  //   icon: <LocalHospitalRoundedIcon />,
  //   children: [
  //     { title: "Mortuary Chamber / Freezer Master" },
  //     { title: "Death Registration & Body Preservation" },
  //     { title: "Post-Mortem & MLC Release Coordination" },
  //     { title: "Body Handover & Release Documentation" },
  //     { title: "Ambulance Fleet, Equipment & Driver Master" },
  //     { title: "Ambulance Dispatch & Trip Tracking" },
  //     { title: "Ambulance Fuel, Maintenance & Billing Log" },
  //   ],
  // },

  // =========================================================
  // 27. MIS (MASTER INFORMATION SYSTEM)
  // =========================================================
  // Future module:
  //
  // {
  //   title: "MIS (Master Information System)",
  //   icon: <SettingsRoundedIcon />,
  //   children: [
  //     { title: "IT Helpdesk & Ticketing System" },
  //     { title: "Hardware & Network Asset Register" },
  //     { title: "Access Provisioning & Account Support" },
  //     { title: "Server, Network & Backup Monitoring" },
  //     { title: "Software License, AMC & Warranty Tracking" },
  //     { title: "Cybersecurity & Incident Management" },
  //   ],
  // },

  // =========================================================
  // 28. CLINICAL CERTIFICATION
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Clinical Certification",
  //   icon: <ReceiptLongRoundedIcon />,
  //   children: [
  //     { title: "Certificate Template & Format Master" },
  //     { title: "Medical & Sick Leave Certificates" },
  //     { title: "Birth & Death Certificates" },
  //     { title: "Medical Fitness & Pre-Employment Certificates" },
  //     { title: "MLC, Injury & Insurance Certificates" },
  //     { title: "Approval, Digital Signature & Verification Log" },
  //   ],
  // },

  // =========================================================
  // 29. LAUNDRY MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Laundry Management",
  //   icon: <BusinessIcon />,
  //   children: [
  //     { title: "Linen Master & Category Setup" },
  //     { title: "Soiled Linen Collection & Counting" },
  //     { title: "Washing, Sterilization & QC Cycles" },
  //     { title: "Clean Linen Issue & Distribution" },
  //     { title: "Damaged & Condemned Linen Tracking" },
  //     { title: "External Laundry Vendor Tracking" },
  //   ],
  // },

  // =========================================================
  // 30. THIRD-PARTY INTEGRATION MANAGEMENT
  // =========================================================
  // Future module:
  //
  // {
  //   title: "Third-Party Integration Management",
  //   icon: <SettingsRoundedIcon />,
  //   children: [
  //     { title: "Integration Config & Credentials Vault" },
  //     { title: "Lab Analyzer & Medical Device Interfaces" },
  //     { title: "PACS / DICOM & Radiology Interfaces" },
  //     { title: "HL7 FHIR & Gov. Health Portal (ABDM)" },
  //     { title: "Payment Gateway & Insurance / TPA APIs" },
  //     { title: "SMS, Email & WhatsApp Gateways" },
  //     { title: "Webhook Logs, Retry Queue & Sync Monitoring" },
  //   ],
  // },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  // Each expandable menu maintains its own state.
  const [openMenus, setOpenMenus] = useState({});

  /*
  |--------------------------------------------------------------------------
  | Generate a unique key for each menu
  |--------------------------------------------------------------------------
  | This prevents state conflicts when different modules contain
  | submodules with the same title.
  |--------------------------------------------------------------------------
  */
  const getMenuKey = (item, parentKey = "") =>
    parentKey
      ? `${parentKey}/${item.title}`
      : item.title;

  const toggleMenu = (key) => {
    setOpenMenus((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | Automatically expand parent menus for the current route
  |--------------------------------------------------------------------------
  | Supports any nesting depth.
  |--------------------------------------------------------------------------
  */
  useEffect(() => {
    const activeMenus = {};

    const findActiveMenus = (items, parentKey = "") => {
      items.forEach((item) => {
        if (!item.children) return;

        const currentKey = getMenuKey(item, parentKey);

        const hasActiveDescendant = item.children.some(
          (child) =>
            child.path === location.pathname ||
            hasActiveChild(child)
        );

        if (hasActiveDescendant) {
          activeMenus[currentKey] = true;
        }

        findActiveMenus(item.children, currentKey);
      });
    };

    const hasActiveChild = (item) => {
      if (!item.children) return false;

      return item.children.some(
        (child) =>
          child.path === location.pathname ||
          hasActiveChild(child)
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

  /*
  |--------------------------------------------------------------------------
  | Recursive Menu Renderer
  |--------------------------------------------------------------------------
  | Supports:
  |   Module
  |     Submodule
  |       Nested submodule
  |--------------------------------------------------------------------------
  */
  const renderMenuItems = (
    items,
    depth = 0,
    parentKey = ""
  ) => (
    <List disablePadding>
      {items.map((item) => {
        const hasChildren = Boolean(item.children);
        const currentKey = getMenuKey(item, parentKey);

        const active =
          item.path === location.pathname ||
          hasActiveChild(item);

        const expanded = Boolean(openMenus[currentKey]);
        const isNested = depth > 0;

        return (
          <React.Fragment key={currentKey}>
            <ListItemButton
              onClick={() => {
                if (hasChildren) {
                  toggleMenu(currentKey);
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
                  bgcolor: "rgba(255,255,255,0.05)",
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
                      fontSize: isNested ? 18 : 20,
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
                      fontSize: isNested ? 12 : 13.5,
                      fontWeight: active ? 700 : 500,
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
                    depth + 1,
                    currentKey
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
        "&::-webkit-scrollbar": {
          width: 4,
        },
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
            sx={{
              color: "#fff",
              fontSize: 22,
            }}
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

      {/* Menu Items */}
      <Box
        sx={{
          px: 1.5,
          flexGrow: 1,
          pt: 0,
        }}
      >
        {renderMenuItems(menuItems)}
      </Box>

      {/* Logout */}
      <Divider
        sx={{
          borderColor: "rgba(255,255,255,0.06)",
          mx: 2,
        }}
      />

      <Box
        sx={{
          px: 1.5,
          py: 2,
        }}
      >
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
              "& svg": {
                fontSize: 20,
              },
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
