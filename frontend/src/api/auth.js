import { apiFetch, getAuthHeader } from './client';

/**
 * Register a new user
 */
export const registerUser = async (userData) => {
  return apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

/**
 * Login user
 */
export const loginUser = async (email, password) => {
  return apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
};

/**
 * Get the logged-in user's profile
 */
export const getProfile = async () => {
  return apiFetch('/auth/me', { headers: getAuthHeader() });
};

/**
 * Update name and mobile number
 */
export const updateProfile = async (details) => {
  return apiFetch('/auth/me', {
    method: 'PATCH',
    headers: getAuthHeader(),
    body: JSON.stringify(details),
  });
};

/**
 * Change password. Returns a new token, because the old one stops working
 */
export const changePassword = async (currentPassword, newPassword) => {
  return apiFetch('/auth/password', {
    method: 'POST',
    headers: getAuthHeader(),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
};

/**
 * Logout user (client-side only)
 */
export const logoutUser = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

/**
 * Get current user from localStorage
 */
export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

/**
 * Set user in localStorage
 */
export const setCurrentUser = (user, token) => {
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('token', token);
};
