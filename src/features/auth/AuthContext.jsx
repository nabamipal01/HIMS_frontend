
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { getMe } from "./api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem("access_token"))
  );

  // Store authenticated user information after login.
  const login = async (accessToken, userData) => {
    localStorage.setItem("access_token", accessToken);
    localStorage.setItem("user", JSON.stringify(userData));

    setUser(userData);
  };

  // Fetch the latest authenticated user information.
  const refreshUser = async () => {
    try {
      const response = await getMe();

      const currentUser = response.data?.data;

      if (!currentUser || !currentUser.id) {
        throw new Error("Invalid user information received.");
      }

      localStorage.setItem(
        "user",
        JSON.stringify(currentUser)
      );

      setUser(currentUser);

      return currentUser;

    } catch (error) {
      console.error(
        "Unable to fetch current user:",
        error.response?.data || error
      );

      throw error;
    }
  };

  // Restore and refresh user information when the app starts.
  useEffect(() => {
    const accessToken = localStorage.getItem("access_token");

    if (!accessToken) {
      localStorage.removeItem("user");
      setUser(null);
      setLoading(false);
      return;
    }

    let isMounted = true;

    const initializeAuth = async () => {
      try {
        const response = await getMe();

        const currentUser = response.data?.data;

        if (!currentUser || !currentUser.id) {
          throw new Error(
            "Invalid user information received."
          );
        }

        if (isMounted) {
          localStorage.setItem(
            "user",
            JSON.stringify(currentUser)
          );

          setUser(currentUser);
        }

      } catch (error) {
        console.error(
          "Authentication initialization failed:",
          error.response?.data || error
        );

        // Keep cached user information if the failure
        // is a temporary network/server issue.
        // The Axios interceptor handles failed refresh
        // sessions by redirecting to the login page.

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
    };

  }, []);

  const logout = async () => {
    try {
      // Invalidate the backend refresh-token session.
      await logoutRequest();

    } catch (error) {
      console.error(
        "Backend logout failed:",
        error.response?.data || error
      );

    } finally {
      // Always clear local authentication information.
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");

      setUser(null);
    }
  };


  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
        setUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
