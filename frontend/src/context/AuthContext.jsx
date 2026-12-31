import { useState, useCallback, useEffect } from 'react';
import { AuthContext } from './authContextValue';
import {
  setCurrentUser,
  getCurrentUser,
  logoutUser as logoutUserAPI,
} from '../api/auth';

// Only treat the visitor as logged in when both parts are stored
const readSession = () => {
  const user = getCurrentUser();
  const token = localStorage.getItem('token');
  return user && token ? { user, token } : { user: null, token: null };
};

/**
 * Auth Context Provider
 */
export const AuthProvider = ({ children }) => {
  const [{ user, token }, setSession] = useState(readSession);

  const login = useCallback((userData, authToken) => {
    setCurrentUser(userData, authToken);
    setSession({ user: userData, token: authToken });
  }, []);

  const logout = useCallback(() => {
    logoutUserAPI();
    setSession({ user: null, token: null });
  }, []);

  // The API client raises this when the server rejects our token
  useEffect(() => {
    window.addEventListener('session-expired', logout);
    return () => window.removeEventListener('session-expired', logout);
  }, [logout]);

  const value = {
    user,
    token,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
};
