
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
import DashboardLayout from "../layouts/DashBoardLayout";
import Department from "../features/department/pages/Department";
import Doctors from "../features/doctors/pages/Doctors";
import Patients from "../features/patients/pages/Patients";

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

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    );
}
