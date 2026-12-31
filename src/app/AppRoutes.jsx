
import { Navigate, Route, Routes } from "react-router-dom";

import Login from "../features/auth/pages/Login";
import Registration from "../features/auth/pages/Registration";

import Dashboard from "../features/dashboard/pages/Dashboard";
import Roles from "../features/roles/pages/Roles";
import Permissions from "../features/permissions/pages/Permission";
import Profile from "../features/profile/pages/Profile";
import AllUsers from "../features/users/pages/AllUsers";
import FrontDeskUsers from "../features/users/pages/FrontDeskUsers";
import DoctorUsers from "../features/users/pages/DoctorUsers";
import NurseUsers from "../features/users/pages/NurseUsers";
import LabUsers from "../features/users/pages/LabUsers";
import PharmacistUsers from "../features/users/pages/PharmacistUsers";
import BillingUsers from "../features/users/pages/BillingUsers";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../components/layouts/DashboardLayout";
import Department from "../features/department/pages/Department";
import Doctors from "../features/doctors/pages/Doctors";
import Patients from "../features/patients/pages/Patients";
import Suppliers from "../features/pharmacyDirectory/pages/Suppliers";
import Manufacturers from "../features/pharmacyDirectory/pages/Manufacturers";
import MedicineCategories from "../features/pharmacyDirectory/pages/MedicineCategories";
import Stores from "../features/pharmacyDirectory/pages/Stores";
import Medicine from "../features/medicine/pages/Medicine";
import InventoryItem from "../features/pharmacyDirectory/pages/InventoryItem";
import AppointmentTypes from "../features/appointmentTypes/pages/AppointmentTypes";
import DoctorSchedulingCalendar from "../features/appointments/pages/DoctorSchedulingCalendar";
import PurchaseRequisitionsPage from "../features/purchaseRequisitions/pages/PurchaseRequisitionsPage";

function PrivateLayout({ children }) {
    return (
        <ProtectedRoute>
            <DashboardLayout>{children}</DashboardLayout>
        </ProtectedRoute>
    );
}

export default function AppRoutes() {
    return (
        <Routes>
            {/* Public routes */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Registration />} />

            {/* Dashboard */}
            <Route
                path="/dashboard"
                element={<PrivateLayout><Dashboard /></PrivateLayout>}
            />

            {/* Profile */}
            <Route
                path="/profile"
                element={<PrivateLayout><Profile /></PrivateLayout>}
            />

            {/* Users */}
            <Route
                path="/users"
                element={<PrivateLayout><AllUsers /></PrivateLayout>}
            />

            <Route
                path="/users/front-desk"
                element={<PrivateLayout><FrontDeskUsers /></PrivateLayout>}
            />

            <Route
                path="/users/doctors"
                element={<PrivateLayout><DoctorUsers /></PrivateLayout>}
            />

            <Route
                path="/users/nurses"
                element={<PrivateLayout><NurseUsers /></PrivateLayout>}
            />

            <Route
                path="/users/lab"
                element={<PrivateLayout><LabUsers /></PrivateLayout>}
            />

            <Route
                path="/users/pharmacists"
                element={<PrivateLayout><PharmacistUsers /></PrivateLayout>}
            />

            <Route
                path="/users/billing"
                element={<PrivateLayout><BillingUsers /></PrivateLayout>}
            />

            {/* Roles and permissions */}
            <Route
                path="/roles"
                element={<PrivateLayout><Roles /></PrivateLayout>}
            />

            <Route
                path="/permissions"
                element={<PrivateLayout><Permissions /></PrivateLayout>}
            />

            <Route
                path="/department"
                element={<PrivateLayout><Department /></PrivateLayout>}
            />

            <Route
                path="/doctors"
                element={<PrivateLayout><Doctors /></PrivateLayout>}
            />

            <Route
                path="/patients"
                element={<PrivateLayout><Patients /></PrivateLayout>}
            />

            <Route
                path="/pharmacy-directory/suppliers"
                element={<PrivateLayout><Suppliers /></PrivateLayout>}
            />

            <Route
                path="/pharmacy-directory/manufacturers"
                element={<PrivateLayout><Manufacturers /></PrivateLayout>}
            />

            <Route
                path="/pharmacy-directory/medicine-categories"
                element={<PrivateLayout><MedicineCategories /></PrivateLayout>}
            />

            <Route
                path="/pharmacy-directory/stores"
                element={<PrivateLayout><Stores /></PrivateLayout>}
            />

            <Route
                path="/pharmacy-inventory/medicines"
                element={<PrivateLayout><Medicine /></PrivateLayout>}
            />

            <Route
                path="/inventory-items"
                element={<PrivateLayout><InventoryItem /></PrivateLayout>}
            />

            <Route
                path="/appointment-types"
                element={<PrivateLayout><AppointmentTypes /></PrivateLayout>}
            />

            <Route
                path="/doctor-scheduling"
                element={<PrivateLayout><DoctorSchedulingCalendar /></PrivateLayout>}
            />

            <Route
                path="/pharmacy-inventory/purchase-requisitions"
                element={<PrivateLayout><PurchaseRequisitionsPage /></PrivateLayout>}
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    );
}
