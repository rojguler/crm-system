// Authentication service for API calls
// Use relative URL with proxy configuration from package.json
const API_BASE_URL = '/api';

// Get token from localStorage
const getToken = () => {
  return localStorage.getItem('token');
};

// Set token in localStorage
const setToken = (token) => {
  localStorage.setItem('token', token);
};

// Remove token from localStorage
const removeToken = () => {
  localStorage.removeItem('token');
};

// Get user from localStorage
const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// Set user in localStorage
const setUser = (user) => {
  localStorage.setItem('user', JSON.stringify(user));
};

// Remove user from localStorage
const removeUser = () => {
  localStorage.removeItem('user');
};

// API request helper with authentication
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    if (!response.ok) {
      // Handle 401/403 by clearing token and redirecting to login
      if (response.status === 401 || response.status === 403) {
        console.error('Request unauthorized or token expired, clearing stale session.');
        removeToken();
        removeUser();
        window.location.reload();
      }
      
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  } catch (error) {
    // Handle network errors (backend not running)
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      console.error('Network error - backend may not be running:', error);
      throw new Error('Failed to connect to server. Please check if the backend is running.');
    }
    throw error;
  }
};

// Authentication API calls
export const authService = {
  // Register new user
  register: async (userData) => {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    if (response.success) {
      setToken(response.data.token);
      setUser(response.data.user);
    }
    
    return response;
  },

  // Login user
  login: async (credentials) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    if (response.success) {
      setToken(response.data.token);
      setUser(response.data.user);
    }
    
    return response;
  },

  // Logout user
  logout: () => {
    removeToken();
    removeUser();
  },

  // Get current user profile
  getProfile: async () => {
    return apiRequest('/auth/profile');
  },

  // Update user profile
  updateProfile: async (profileData) => {
    return apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },

  // Change password
  changePassword: async (passwordData) => {
    return apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(passwordData),
    });
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    const token = getToken();
    const user = getUser();
    return !!(token && user);
  },

  // Get current user
  getCurrentUser: () => {
    return getUser();
  },

  // Get current token
  getCurrentToken: () => {
    return getToken();
  },
};

export default authService;
