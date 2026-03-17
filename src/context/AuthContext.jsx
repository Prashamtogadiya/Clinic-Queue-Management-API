import React, { useEffect, useState } from "react";
import { authService } from "../services/authServices";
import { clearAuthSession, getStoredToken, getStoredUser, storeAuthSession } from "../services/authStorage";
import { getErrorMessage } from "../utils/cms";
import { AuthContext } from "./authContext";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = getStoredToken();
    const storedUser = getStoredUser();

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(storedUser);
    } else {
      clearAuthSession();
    }

    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authService.login({ email, password });

      if (!response?.token || !response?.user) {
        return {
          success: false,
          message: "The server returned an unexpected login response.",
        };
      }

      storeAuthSession(response.token, response.user);
      setToken(response.token);
      setUser(response.user);

      return { success: true, user: response.user };
    } catch (error) {
      clearAuthSession();

      return {
        success: false,
        message: getErrorMessage(error, "Login failed. Check your credentials and try again."),
      };
    }
  };

  const logout = () => {
    clearAuthSession();
    setToken("");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        loading,
        isAuthenticated: Boolean(user && token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};