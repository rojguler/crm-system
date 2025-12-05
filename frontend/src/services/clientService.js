// API service for client operations
import axios from 'axios';

// Get token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api/clients',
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

// Client service functions
export const clientService = {
  // Get all clients
  async getAll() {
    try {
      const response = await api.get('/');
      return response.data;
    } catch (error) {
      console.error('Error fetching clients:', error);
      throw error;
    }
  },

  // Get client by ID
  async getById(id) {
    try {
      const response = await api.get(`/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching client:', error);
      throw error;
    }
  },

  // Create new client
  async create(clientData) {
    try {
      const response = await api.post('/', clientData);
      return response.data;
    } catch (error) {
      console.error('Error creating client:', error);
      throw error;
    }
  },

  // Update client
  async update(id, clientData) {
    try {
      const response = await api.put(`/${id}`, clientData);
      return response.data;
    } catch (error) {
      console.error('Error updating client:', error);
      throw error;
    }
  },

  // Delete client
  async delete(id) {
    try {
      const response = await api.delete(`/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting client:', error);
      throw error;
    }
  }
};

// Export individual functions for convenience
export const getClients = clientService.getAll;
export const getClient = clientService.getById;
export const createClient = clientService.create;
export const updateClient = clientService.update;
export const deleteClient = clientService.delete;
