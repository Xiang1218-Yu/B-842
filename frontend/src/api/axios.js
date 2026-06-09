import axios from 'axios';

// Create axios instance with credentials enabled for session cookies
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// CSRF token storage
let csrfToken = null;

// Set CSRF token
export const setCSRFToken = (token) => {
  csrfToken = token;
};

// Get CSRF token
export const getCSRFToken = () => {
  return csrfToken;
};

// Request interceptor to add CSRF token to state-changing requests
api.interceptors.request.use(
  (config) => {
    // Add CSRF token to POST, PUT, DELETE requests
    if (['post', 'put', 'delete'].includes(config.method) && csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Handle CSRF token errors
      if (error.response.status === 403 && error.response.data?.message?.includes('CSRF')) {
        console.error('CSRF token validation failed. Please refresh the page.');
      }

      // Handle rate limiting errors
      if (error.response.status === 429) {
        console.error('Too many requests. Please try again later.');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
