
import { Navigate } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", marginTop: 200 }}>
                <div className="loader"></div>
            </div>
        );
    }

    return user ? children : <Navigate to="/login" replace />;
}
