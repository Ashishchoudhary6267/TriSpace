// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Common Messages
export const MESSAGES = {
  AUTH: {
    LOGIN_SUCCESS: 'Logged in successfully!',
    LOGOUT_SUCCESS: 'Logged out successfully!',
    REGISTER_SUCCESS: 'Account created successfully!',
    PLEASE_LOGIN: 'Please login to continue',
  },
  PROPERTY: {
    ADDED: 'Property listed successfully!',
    APPROVED: 'Property approved!',
    REJECTED: 'Property rejected!',
    FETCH_ERROR: 'Failed to fetch properties',
  },
  ERRORS: {
    GENERIC: 'Something went wrong. Please try again.',
    NETWORK: 'Network error. Please check your connection.',
  },
};

// Property Types
export const PROPERTY_TYPES = ['Flat', 'Room', 'PG', 'House'];

// Who can rent (value saved in the database -> text shown)
export const TENANT_OPTIONS = {
  Anyone: 'Anyone',
  Women: 'Women only',
  Men: 'Men only',
  Families: 'Families only',
};

// Cities
export const CITIES = ['Mohali', 'Chandigarh', 'Panchkula'];

// Maximum monthly rent options (₹)
export const RENT_LIMITS = [10000, 20000, 30000, 50000];

// User Roles
export const USER_ROLES = {
  TENANT: 'Tenant',
  ADMIN: 'admin',
};

// Property Status
export const PROPERTY_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  RENTED: 'Rented',
};
