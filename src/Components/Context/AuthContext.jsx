import { createContext, useContext, useState, useEffect } from "react";
import api from "../APIs/axios";

const AuthContext = createContext(null);

// Fetch the roles assigned to a user and return a display string
async function fetchUserRole(userId) {
  try {
    const res = await api.get(`/users/${userId}/roles/`);
    // Handle both array and paginated responses
    const roles =
      res.data?.data?.results ||
      res.data?.data ||
      res.data?.results ||
      res.data ||
      [];
    if (!Array.isArray(roles) || roles.length === 0) return "No Role Assigned";
    return roles
      .map((r) => r?.role?.name || r?.name || r?.title || "")
      .filter(Boolean)
      .join(", ");
  } catch {
    return "No Role Assigned";
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  // If user is loaded from storage but has no roleName, re-fetch it
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return;
    const parsed = JSON.parse(stored);
    if (parsed && !parsed.roleName) {
      setLoading(true);
      fetchUserRole(parsed.id).then((roleName) => {
        const enriched = { ...parsed, roleName };
        localStorage.setItem("user", JSON.stringify(enriched));
        setUser(enriched);
        setLoading(false);
      });
    }
  }, []);

  // login(accessToken, userData) — called from Login.jsx after successful API login
  const login = async (accessToken, userData) => {
    localStorage.setItem("access_token", accessToken);

    // Fetch the user's role name from the API
    const roleName = await fetchUserRole(userData.id);
    const enrichedUser = { ...userData, roleName };

    localStorage.setItem("user", JSON.stringify(enrichedUser));
    setUser(enrichedUser);
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
