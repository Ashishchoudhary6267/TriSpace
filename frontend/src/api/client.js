// The live site and its API share one address. In development they don't.
const API_BASE_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

/**
 * Generic fetch wrapper with error handling
 */
const apiFetch = async (endpoint, options = {}) => {
  const headers = { ...options.headers };
  // The browser sets the right Content-Type for file uploads by itself
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
  } catch {
    throw new Error('Could not reach the server. Please check your connection.');
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Logged in, but the session is no longer valid
    if (response.status === 401 && headers.Authorization) {
      window.dispatchEvent(new Event('session-expired'));
    }
    throw new Error(data?.message || 'Something went wrong. Please try again.');
  }

  return data;
};

/**
 * Get authorization header with token
 */
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * Turn an uploaded image path into a full URL
 */
const getImageUrl = (url) =>
  url?.startsWith('/uploads') ? `${API_BASE_URL.replace(/\/api\/?$/, '')}${url}` : url;

export { apiFetch, getAuthHeader, getImageUrl, API_BASE_URL };
