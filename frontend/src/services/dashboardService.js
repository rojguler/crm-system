// Dashboard service for fetching statistics and analytics
import axios from 'axios';

// Get token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api/dashboard',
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
    
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Clear token and redirect to login for both 401 (Unauthorized) and 403 (Forbidden/Expired token)
      console.error('Dashboard request unauthorized or token expired, clearing stale session.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.reload();
      throw new Error('Session expired. Please login again.');
    }

    if (error.response?.status === 500) {
      throw new Error('Server error. Please try again later.');
    }

    // Handle network errors (backend not running)
    if (!error.response) {
      console.error('Network error - backend may not be running:', error);
      throw new Error('Failed to connect to server. Please check if the backend is running.');
    }
    
    return Promise.reject(error);
  }
);

// Dashboard service functions
export const dashboardService = {
  // Get dashboard statistics
  async getStats() {
    try {
      const response = await api.get('/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  },

  // Get dashboard charts data
  async getCharts() {
    try {
      const response = await api.get('/charts');
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard charts:', error);
      throw error;
    }
  }
};

// Export individual functions for convenience
export const getDashboardStats = dashboardService.getStats;
export const getDashboardCharts = dashboardService.getCharts;
