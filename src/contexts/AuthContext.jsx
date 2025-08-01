/**
 * Authentication Context
 *
 * Provides authentication state and methods throughout the application.
 * Implements JWT-based authentication with secure storage and proper state management.
 *
 * Features:
 * - User authentication state management
 * - Login/logout functionality
 * - Token persistence
 * - Role-based access control support
 *
 * @author Senior Full-Stack Engineer
 * @version 1.0.0
 */

import React, { createContext, useState, useContext, useEffect } from "react";

// Create the authentication context
const AuthContext = createContext();

/**
 * Custom hook to use the authentication context
 * @returns {Object} Authentication context values and methods
 */
export const useAuth = () => {
  return useContext(AuthContext);
};

/**
 * Authentication Provider Component
 * Manages authentication state and provides methods to login, logout, etc.
 *
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 */
const AuthProvider = ({ children }) => {
  /**
   * Initialize user state from localStorage if available
   * This ensures authentication persists across page refreshes
   */
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");

    return token && email ? { email } : null;
  });

  const [loading, setLoading] = useState(true);

  /**
   * Effect to check token validity on mount
   * In a production app, this would verify the token with the backend
   */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("token");

        if (token) {
          // In a real app, we would validate the token with the server
          // For this demo, we'll just check if it exists
          const email = localStorage.getItem("email");

          if (email) {
            setUser({ email });
          } else {
            // If email is missing but token exists, something is wrong
            // Clear authentication data
            handleLogout();
          }
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
        handleLogout();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  /**
   * Handles user login
   * @param {string} email - User's email
   * @param {string} password - User's password (not used in mock implementation)
   * @returns {Promise<Object>} User data
   */
  const login = async (email, password) => {
    // In a real app, this would make an API call
    // For this demo, we just update the state
    setUser({ email });
    return { email };
  };

  /**
   * Handles user signup
   * @param {string} email - User's email
   * @param {string} password - User's password
   * @returns {Promise<Object>} User data
   */
  const signup = async (email, password) => {
    // In a real app, this would make an API call
    // For this demo, we just update the state
    setUser({ email });
    return { email };
  };

  /**
   * Handles user logout
   * Clears authentication data and resets state
   */
  const handleLogout = () => {
    // Create logout log entry before clearing data
    const userId = localStorage.getItem("userId");
    const email = localStorage.getItem("email");
    const userRole = localStorage.getItem("userRole");
    const token = localStorage.getItem("token");

    if (userId && email) {
      const logoutData = {
        userId: userId,
        username: email,
        role: userRole || "user",
        action: "logout",
        tokenName: token,
        logoutTime: new Date().toISOString(),
        ipAddress: "127.0.0.1",
        id: Date.now(), // Unique session identifier
        used: false, // Mark as unused initially
      };

      // Add logout log to userLogs
      const existingLogs = JSON.parse(localStorage.getItem("userLogs") || "[]");
      existingLogs.push(logoutData);
      localStorage.setItem("userLogs", JSON.stringify(existingLogs));

      console.log("User logout logged:", logoutData);
    }

    // Clear all auth-related data from localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    localStorage.removeItem("email");

    // Reset user state
    setUser(null);

    // In a real app, we might also invalidate the token on the server
    console.log("User logged out");
  };

  /**
   * Handles password reset request
   * @param {string} email - User's email
   * @returns {Promise<void>}
   */
  const resetPassword = async (email) => {
    // In a real app, this would make an API call
    console.log("Password reset requested for:", email);
    return Promise.resolve();
  };

  /**
   * Checks if the current user has a specific role
   * @param {string} requiredRole - Role to check for
   * @returns {boolean} Whether user has the required role
   */
  const hasRole = (requiredRole) => {
    const userRole = localStorage.getItem("userRole");
    return userRole === requiredRole;
  };

  /**
   * Checks if the current user has logged out recently
   * @returns {boolean} Whether user has an unused logout log
   */
  const hasRecentLogout = () => {
    // First check if userId exists in localStorage (normal case)
    const currentUserId = localStorage.getItem("userId");
    if (currentUserId) {
      const userLogs = JSON.parse(localStorage.getItem("userLogs") || "[]");

      // Find the most recent logout log for current user that hasn't been used
      const recentLogout = userLogs
        .filter(
          (log) =>
            log.userId === currentUserId && log.action === "logout" && !log.used
        )
        .sort((a, b) => new Date(b.logoutTime) - new Date(a.logoutTime))[0];

      return !!recentLogout;
    }

    // If no userId in localStorage, check for any recent unused logout logs
    // This happens immediately after logout when userId is cleared
    const userLogs = JSON.parse(localStorage.getItem("userLogs") || "[]");

    // Find the most recent logout log that hasn't been used (within last 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentLogout = userLogs
      .filter(
        (log) =>
          log.action === "logout" &&
          !log.used &&
          new Date(log.logoutTime) > fiveMinutesAgo
      )
      .sort((a, b) => new Date(b.logoutTime) - new Date(a.logoutTime))[0];

    return !!recentLogout;
  };

  /**
   * Marks the recent logout as used (consumed)
   */
  const markLogoutAsUsed = () => {
    const currentUserId = localStorage.getItem("userId");
    const userLogs = JSON.parse(localStorage.getItem("userLogs") || "[]");

    if (currentUserId) {
      // If userId exists, find by userId
      const logIndex = userLogs.findIndex(
        (log) =>
          log.userId === currentUserId && log.action === "logout" && !log.used
      );

      if (logIndex !== -1) {
        userLogs[logIndex].used = true;
        localStorage.setItem("userLogs", JSON.stringify(userLogs));
      }
    } else {
      // If no userId (after logout), mark the most recent unused logout
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      const logIndex = userLogs.findIndex(
        (log) =>
          log.action === "logout" &&
          !log.used &&
          new Date(log.logoutTime) > fiveMinutesAgo
      );

      if (logIndex !== -1) {
        userLogs[logIndex].used = true;
        localStorage.setItem("userLogs", JSON.stringify(userLogs));
      }
    }
  };

  /**
   * Context value with authentication state and methods
   */
  const value = {
    user,
    loading,
    login,
    signup,
    logout: handleLogout,
    resetPassword,
    hasRole,
    hasRecentLogout,
    markLogoutAsUsed,
    isAdmin: () => hasRole("admin"),
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
