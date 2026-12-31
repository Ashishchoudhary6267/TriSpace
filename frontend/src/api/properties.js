import { apiFetch, getAuthHeader } from './client';

/**
 * Add a new property
 */
export const addProperty = async (propertyData) => {
  return apiFetch('/properties/add', {
    method: 'POST',
    headers: getAuthHeader(),
    body: JSON.stringify(propertyData),
  });
};

/**
 * Get one live listing
 */
export const getProperty = async (propertyId) => {
  return apiFetch(`/properties/${propertyId}`);
};

/**
 * Get the logged-in user's own listings
 */
export const getMyProperties = async () => {
  return apiFetch('/properties/mine', {
    headers: getAuthHeader(),
  });
};

/**
 * Edit your own listing
 */
export const updateProperty = async (propertyId, propertyData) => {
  return apiFetch(`/properties/${propertyId}`, {
    method: 'PUT',
    headers: getAuthHeader(),
    body: JSON.stringify(propertyData),
  });
};

/**
 * Mark your own listing as rented (true) or available (false)
 */
export const setPropertyRented = async (propertyId, rented) => {
  return apiFetch(`/properties/${propertyId}/rented`, {
    method: 'PATCH',
    headers: getAuthHeader(),
    body: JSON.stringify({ rented }),
  });
};

/**
 * Delete your own listing
 */
export const deleteMyProperty = async (propertyId) => {
  return apiFetch(`/properties/${propertyId}`, {
    method: 'DELETE',
    headers: getAuthHeader(),
  });
};

/**
 * Upload property images. Returns { imageUrls }
 */
export const uploadPropertyImages = async (files) => {
  const formData = new FormData();
  files.forEach((file) => formData.append('images', file));
  return apiFetch('/properties/upload', {
    method: 'POST',
    headers: getAuthHeader(),
    body: formData,
  });
};

/**
 * Get the owner's contact details (login required)
 */
export const getOwnerContact = async (propertyId) => {
  return apiFetch(`/properties/${propertyId}/contact`, {
    headers: getAuthHeader(),
  });
};

/**
 * Get all live properties (Admin only, includes owner details)
 */
export const getApprovedProperties = async () => {
  return apiFetch('/properties/admin/approved', {
    headers: getAuthHeader(),
  });
};

/**
 * Delete a live property (Admin only)
 */
export const deleteProperty = async (propertyId) => {
  return apiFetch(`/properties/delete/${propertyId}`, {
    method: 'DELETE',
    headers: getAuthHeader(),
  });
};

/**
 * Get all approved properties
 */
export const getAllProperties = async () => {
  return apiFetch('/properties/all');
};

/**
 * Get all pending properties (Admin only)
 */
export const getPendingProperties = async () => {
  return apiFetch('/properties/admin/pending', {
    headers: getAuthHeader(),
  });
};

/**
 * Approve a property (Admin only)
 */
export const approveProperty = async (propertyId) => {
  return apiFetch(`/properties/approve/${propertyId}`, {
    method: 'PATCH',
    headers: getAuthHeader(),
  });
};

/**
 * Reject a property (Admin only)
 */
export const rejectProperty = async (propertyId, reason) => {
  return apiFetch(`/properties/reject/${propertyId}`, {
    method: 'PATCH',
    headers: getAuthHeader(),
    body: JSON.stringify({ reason }),
  });
};

/**
 * Toggle property favorite status
 */
export const togglePropertyFavorite = async (propertyId) => {
  return apiFetch(`/properties/favorite/${propertyId}`, {
    method: 'POST',
    headers: getAuthHeader(),
  });
};

/**
 * Get user's favorite properties
 */
export const getFavoriteProperties = async () => {
  return apiFetch('/properties/favorites', {
    headers: getAuthHeader(),
  });
};
