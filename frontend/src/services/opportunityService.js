// API service for opportunity operations
import axios from 'axios';

// Get token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api/opportunities',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for authentication and logging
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

// Opportunity service functions
export const opportunityService = {
  // Get all opportunities
  async getAll() {
    try {
      const response = await api.get('/');
      return response.data;
    } catch (error) {
      console.error('Error fetching opportunities:', error);
      throw error;
    }
  },

  // Get opportunity by ID
  async getById(id) {
    try {
      const response = await api.get(`/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching opportunity:', error);
      throw error;
    }
  },

  // Create new opportunity
  async create(opportunityData) {
    try {
      const response = await api.post('/', opportunityData);
      return response.data;
    } catch (error) {
      console.error('Error creating opportunity:', error);
      throw error;
    }
  },

  // Update opportunity
  async update(id, opportunityData) {
    try {
      const response = await api.put(`/${id}`, opportunityData);
      return response.data;
    } catch (error) {
      console.error('Error updating opportunity:', error);
      throw error;
    }
  },

  // Delete opportunity
  async delete(id) {
    try {
      const response = await api.delete(`/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting opportunity:', error);
      throw error;
    }
  },

  // Get all sales stages
  async getStages() {
    try {
      const response = await api.get('/stages/all');
      return response.data;
    } catch (error) {
      console.error('Error fetching sales stages:', error);
      throw error;
    }
  }
};

// Export individual functions for convenience
export const getOpportunities = opportunityService.getAll;
export const getOpportunity = opportunityService.getById;
export const createOpportunity = opportunityService.create;
export const updateOpportunity = opportunityService.update;
export const deleteOpportunity = opportunityService.delete;
export const getSalesStages = opportunityService.getStages;
