// API service for activity operations
import axios from 'axios';

// Get token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api/activities',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for authentication
api.interceptors.request.use(
  (config) => {
    // Add authentication token
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please try again.');
    }
    
    // Handle network errors (backend not running)
    if (!error.response) {
      console.error('Network error - backend may not be running:', error);
      throw new Error('Failed to connect to server. Please check if the backend is running.');
    }
    
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Clear token and redirect to login for both 401 (Unauthorized) and 403 (Forbidden/Expired token)
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.reload();
      throw new Error('Session expired. Please login again.');
    }
    
    if (error.response?.status === 500) {
      throw new Error('Server error. Please try again later.');
    }
    
    return Promise.reject(error);
  }
);

// Activity service functions
export const activityService = {
  // Get all activities with optional filters
  async getAll(filters = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.opportunity_id) params.append('opportunity_id', filters.opportunity_id);
      if (filters.client_id) params.append('client_id', filters.client_id);
      if (filters.type) params.append('type', filters.type);
      
      const queryString = params.toString();
      const url = queryString ? `/?${queryString}` : '/';
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching activities:', error);
      throw error;
    }
  },

  // Get activity by ID
  async getById(id) {
    try {
      const response = await api.get(`/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching activity:', error);
      throw error;
    }
  },

  // Create new activity
  async create(activityData) {
    try {
      const response = await api.post('/', activityData);
      return response.data;
    } catch (error) {
      console.error('Error creating activity:', error);
      throw error;
    }
  },

  // Update activity
  async update(id, activityData) {
    try {
      const response = await api.put(`/${id}`, activityData);
      return response.data;
    } catch (error) {
      console.error('Error updating activity:', error);
      throw error;
    }
  },

  // Delete activity
  async delete(id) {
    try {
      const response = await api.delete(`/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting activity:', error);
      throw error;
    }
  }
};

// Export individual functions for convenience
export const getActivities = activityService.getAll;
export const getActivity = activityService.getById;
export const createActivity = activityService.create;
export const updateActivity = activityService.update;
export const deleteActivity = activityService.delete;
