import axios from 'axios';

/**
 * API Service with Axios and JWT interceptors
 * Handles all backend API requests with automatic token injection
 */

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Create axios instance with default config
 */
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Request interceptor - Add JWT token to headers
 */
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - Handle errors and token expiration
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle token expiration (401 Unauthorized)
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('role');
      window.location.href = '/';
    }

    // Return error message
    const message =
      error.response?.data?.message ||
      error.message ||
      'API request failed';

    return Promise.reject(new Error(message));
  }
);

/**
 * Get API health status
 */
export const healthCheck = () => axiosInstance.get('/health');

// ============ AUTH ENDPOINTS ============
export const authAPI = {
  /**
   * Login with email and password
   */
  login: (email, password) =>
    axiosInstance.post('/auth/login', { email, password }),

  /**
   * Register new user
   */
  signup: (userData) =>
    axiosInstance.post('/auth/signup', userData),

  /**
   * Logout
   */
  logout: () =>
    axiosInstance.post('/auth/logout'),

  /**
   * Update user password
   */
  updatePassword: (userId, oldPassword, newPassword) =>
    axiosInstance.patch('/auth/update-password', {
      userId,
      oldPassword,
      newPassword,
    }),
};

// ============ ADMIN ENDPOINTS ============
export const adminAPI = {
  /**
   * Get admin dashboard stats
   */
  getDashboard: () =>
    axiosInstance.get('/admin/dashboard'),

  /**
   * Get paginated list of users with filters
   */
  getUsers: (page = 1, limit = 20, filters = {}) => {
    const params = new URLSearchParams({ page, limit, ...filters });
    return axiosInstance.get(`/admin/users?${params}`);
  },

  /**
   * Get user details by ID
   */
  getUserDetails: (userId) =>
    axiosInstance.get(`/admin/users/${userId}`),

  /**
   * Delete user
   */
  deleteUser: (userId) =>
    axiosInstance.delete(`/admin/users/${userId}`),

  /**
   * Get paginated list of stores with filters
   */
  getStores: (page = 1, limit = 20, filters = {}) => {
    const params = new URLSearchParams({ page, limit, ...filters });
    return axiosInstance.get(`/admin/stores?${params}`);
  },

  /**
   * Get store details
   */
  getStoreDetails: (storeId) =>
    axiosInstance.get(`/admin/stores/${storeId}`),

  /**
   * Delete store
   */
  deleteStore: (storeId) =>
    axiosInstance.delete(`/admin/stores/${storeId}`),
};

// ============ OWNER ENDPOINTS ============
export const ownerAPI = {
  /**
   * Get owner dashboard stats
   */
  getDashboard: () =>
    axiosInstance.get('/owner/dashboard'),

  /**
   * Get paginated ratings for owner's store
   */
  getStoreRatings: (storeId, page = 1, limit = 20) => {
    const params = new URLSearchParams({ page, limit });
    return axiosInstance.get(`/owner/stores/${storeId}/ratings?${params}`);
  },

  /**
   * Get list of raters
   */
  getStoreRaters: (storeId) =>
    axiosInstance.get(`/owner/stores/${storeId}/raters`),

  /**
   * Get store statistics
   */
  getStoreStats: (storeId) =>
    axiosInstance.get(`/owner/stores/${storeId}/stats`),
};

// ============ STORES ENDPOINTS ============
export const storesAPI = {
  /**
   * Get paginated list of stores with filters and sorting
   */
  getStores: (page = 1, limit = 20, filters = {}, sort = {}) => {
    const params = new URLSearchParams({ page, limit, ...filters, ...sort });
    return axiosInstance.get(`/stores?${params}`);
  },

  /**
   * Get single store details
   */
  getStoreDetails: (storeId) =>
    axiosInstance.get(`/stores/${storeId}`),

  /**
   * Get stores by owner
   */
  getOwnerStores: (ownerId) =>
    axiosInstance.get(`/stores/owner/${ownerId}`),

  /**
   * Create new store
   */
  createStore: (storeData) =>
    axiosInstance.post('/stores', storeData),

  /**
   * Update store
   */
  updateStore: (storeId, storeData) =>
    axiosInstance.put(`/stores/${storeId}`, storeData),

  /**
   * Delete store
   */
  deleteStore: (storeId) =>
    axiosInstance.delete(`/stores/${storeId}`),
};

// ============ RATINGS ENDPOINTS ============
export const ratingsAPI = {
  /**
   * Submit rating for a store
   */
  submitRating: (storeId, rating, comment) =>
    axiosInstance.post('/user/ratings', { storeId, rating, comment }),

  /**
   * Update user's rating
   */
  updateRating: (storeId, rating, comment) =>
    axiosInstance.patch(`/user/ratings/${storeId}`, { rating, comment }),

  /**
   * Delete user's rating
   */
  deleteRating: (storeId) =>
    axiosInstance.delete(`/user/ratings/${storeId}`),

  /**
   * Get user's ratings
   */
  getUserRatings: (userId) =>
    axiosInstance.get(`/user/${userId}/ratings`),

  /**
   * Get ratings for a specific store
   */
  getStoreRatings: (storeId, page = 1, limit = 20) => {
    const params = new URLSearchParams({ page, limit });
    return axiosInstance.get(`/stores/${storeId}/ratings?${params}`);
  },
};

// ============ USER PROFILE ENDPOINTS ============
export const userAPI = {
  /**
   * Get user profile
   */
  getProfile: (userId) =>
    axiosInstance.get(`/user/profile/${userId}`),

  /**
   * Update user profile
   */
  updateProfile: (userId, userData) =>
    axiosInstance.patch(`/user/profile/${userId}`, userData),

  /**
   * Get user's stores (for regular users browsing)
   */
  getUserStores: (page = 1, limit = 20, filters = {}) => {
    const params = new URLSearchParams({ page, limit, ...filters });
    return axiosInstance.get(`/user/stores?${params}`);
  },

  /**
   * Get store details from user perspective
   */
  getStoreDetails: (storeId) =>
    axiosInstance.get(`/user/stores/${storeId}`),
};

export default axiosInstance;
