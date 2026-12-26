import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

let inMemoryCsrfToken = null;
let csrfPromise = null;

export const setCsrfToken = (token) => {
  if (typeof token === 'string' && token.length > 0) {
    inMemoryCsrfToken = token;
  }
};

export const clearCsrfToken = () => {
  inMemoryCsrfToken = null;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

const fetchCsrfTokenInternal = async () => {
  if (!csrfPromise) {
    csrfPromise = axios
      .get(`${API_BASE_URL}/auth/csrf-token`, {
        withCredentials: true,
        timeout: 10000,
      })
      .then((response) => {
        const token = response.data?.csrfToken;
        if (token) {
          inMemoryCsrfToken = token;
        }
        return token;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
};

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

// Attach CSRF token to every state-changing request
api.interceptors.request.use(
  async (config) => {
    const method = (config.method || 'get').toLowerCase();

    if (MUTATING_METHODS.has(method)) {
      if (!inMemoryCsrfToken) {
        await fetchCsrfTokenInternal();
      }
      if (inMemoryCsrfToken) {
        config.headers = config.headers || {};
        config.headers['X-CSRF-Token'] = inMemoryCsrfToken;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Keep CSRF token synced & retry once if a CSRF token expires/rotates
api.interceptors.response.use(
  (response) => {
    if (response.data?.csrfToken) {
      setCsrfToken(response.data.csrfToken);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const errorCode = error.response?.data?.code;

    if (
      error.response?.status === 403 &&
      errorCode === 'CSRF_TOKEN_INVALID' &&
      originalRequest &&
      !originalRequest._csrfRetry
    ) {
      originalRequest._csrfRetry = true;
      clearCsrfToken();
      const freshToken = await fetchCsrfTokenInternal();
      if (freshToken) {
        originalRequest.headers['X-CSRF-Token'] = freshToken;
        return api(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to connect to the server. Please verify the backend is running.';
  }
  return error?.message || fallback;
};

export default api;
