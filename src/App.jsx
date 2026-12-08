import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Login        from "./Components/page/Login";
import Registration from "./Components/page/Registration";
import Dashboard    from "./Components/page/Dashboard";
import Roles        from "./Components/page/Roles";
import Permissions  from "./Components/page/Permission";
import AllUsers     from "./Components/page/users/AllUsers";

// Role-based user sub-pages
import FrontDeskUsers  from "./Components/page/users/FrontDeskUsers";
import DoctorUsers     from "./Components/page/users/DoctorUsers";
import NurseUsers      from "./Components/page/users/NurseUsers";
import LabUsers        from "./Components/page/users/LabUsers";
import PharmacistUsers from "./Components/page/users/PharmacistUsers";
import BillingUsers    from "./Components/page/users/BillingUsers";

//depaertment
import Department from "./Components/page/Department/Department";

import DashBoardLayout from "./Components/Layout/DashBoardLayout";
import { useAuth }     from "./Components/Context/AuthContext";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", marginTop: 80 }}>
        Loading...
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}

function PrivateLayout({ children }) {
  return (
    <ProtectedRoute>
      <DashBoardLayout>{children}</DashBoardLayout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"         element={<Navigate to="/login" replace />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Registration />} />

        {/* Dashboard */}
        <Route path="/dashboard" element={<PrivateLayout><Dashboard /></PrivateLayout>} />

        {/* Users — all users */}
        <Route path="/users" element={<PrivateLayout><AllUsers /></PrivateLayout>} />

        {/* Users — role sub-modules */}
        <Route path="/users/front-desk"  element={<PrivateLayout><FrontDeskUsers /></PrivateLayout>} />
        <Route path="/users/doctors"     element={<PrivateLayout><DoctorUsers /></PrivateLayout>} />
        <Route path="/users/nurses"      element={<PrivateLayout><NurseUsers /></PrivateLayout>} />
        <Route path="/users/lab"         element={<PrivateLayout><LabUsers /></PrivateLayout>} />
        <Route path="/users/pharmacists" element={<PrivateLayout><PharmacistUsers /></PrivateLayout>} />
        <Route path="/users/billing"     element={<PrivateLayout><BillingUsers /></PrivateLayout>} />

        {/* Roles & Permissions */}
        <Route path="/roles"       element={<PrivateLayout><Roles /></PrivateLayout>} />
        <Route path="/permissions" element={<PrivateLayout><Permissions /></PrivateLayout>} />

      {/* Department */}
      <Route path="/department" element={<PrivateLayout><Department /></PrivateLayout>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
