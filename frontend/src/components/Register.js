// Register component for user registration - Modern Elegant Design
import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { authService } from '../services/authService';

const Register = ({ onRegisterSuccess, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'sales_rep'
  });
  
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Clear general error
    if (error) {
      setError(null);
    }
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const { confirmPassword, ...registerData } = formData;
      const response = await authService.register(registerData);
      
      if (response.success) {
        // Registration successful
        onRegisterSuccess(response.data.user);
      } else {
        setError(response.error || 'Registration failed');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container className="py-5" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <Row className="justify-content-center w-100">
        <Col md={6} lg={5}>
          <div style={{ marginBottom: '40px', textAlign: 'center' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 600, color: '#000', letterSpacing: '-0.5px', marginBottom: '8px' }}>
              CRM System
            </h1>
            <p style={{ fontSize: '14px', color: '#737373', margin: 0 }}>
              Create your account to get started
            </p>
          </div>

          <Card style={{ border: '1px solid #e5e5e5', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04)' }}>
            <Card.Body style={{ padding: '40px' }}>
              {/* Header */}
              <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 600, color: '#000', letterSpacing: '-0.3px', marginBottom: '8px' }}>
                  Create Account
                </h2>
                <p style={{ fontSize: '14px', color: '#737373', margin: 0 }}>
                  Join our CRM system
                </p>
              </div>

              {/* Error Alert */}
              {error && (
                <Alert variant="danger" className="mb-3" style={{ 
                  backgroundColor: '#fafafa', 
                  border: '1px solid #d4d4d4',
                  color: '#262626',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}>
                  {error}
                </Alert>
              )}

              {/* Registration Form */}
              <Form onSubmit={handleSubmit}>
                {/* Name Field */}
                <Form.Group className="mb-3">
                  <Form.Label style={{ 
                    fontWeight: 500, 
                    color: '#404040', 
                    marginBottom: '8px',
                    fontSize: '13px'
                  }}>
                    Full Name
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    isInvalid={!!errors.name}
                    placeholder="John Doe"
                    disabled={isLoading}
                    autoComplete="name"
                    style={{
                      border: '1px solid #d4d4d4',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      fontSize: '14px'
                    }}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.name}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Email Field */}
                <Form.Group className="mb-3">
                  <Form.Label style={{ 
                    fontWeight: 500, 
                    color: '#404040', 
                    marginBottom: '8px',
                    fontSize: '13px'
                  }}>
                    Email Address
                  </Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    isInvalid={!!errors.email}
                    placeholder="you@example.com"
                    disabled={isLoading}
                    autoComplete="email"
                    style={{
                      border: '1px solid #d4d4d4',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      fontSize: '14px'
                    }}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Role Field */}
                <Form.Group className="mb-3">
                  <Form.Label style={{ 
                    fontWeight: 500, 
                    color: '#404040', 
                    marginBottom: '8px',
                    fontSize: '13px'
                  }}>
                    Role
                  </Form.Label>
                  <Form.Select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    disabled={isLoading}
                    style={{
                      border: '1px solid #d4d4d4',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      fontSize: '14px'
                    }}
                  >
                    <option value="sales_rep">Sales Representative</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Administrator</option>
                  </Form.Select>
                </Form.Group>

                {/* Password Field */}
                <Form.Group className="mb-3">
                  <Form.Label style={{ 
                    fontWeight: 500, 
                    color: '#404040', 
                    marginBottom: '8px',
                    fontSize: '13px'
                  }}>
                    Password
                  </Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    isInvalid={!!errors.password}
                    placeholder="At least 6 characters"
                    disabled={isLoading}
                    autoComplete="new-password"
                    style={{
                      border: '1px solid #d4d4d4',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      fontSize: '14px'
                    }}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Confirm Password Field */}
                <Form.Group className="mb-4">
                  <Form.Label style={{ 
                    fontWeight: 500, 
                    color: '#404040', 
                    marginBottom: '8px',
                    fontSize: '13px'
                  }}>
                    Confirm Password
                  </Form.Label>
                  <Form.Control
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    isInvalid={!!errors.confirmPassword}
                    placeholder="Confirm your password"
                    disabled={isLoading}
                    autoComplete="new-password"
                    style={{
                      border: '1px solid #d4d4d4',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      fontSize: '14px'
                    }}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.confirmPassword}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-100"
                  disabled={isLoading}
                  style={{
                    backgroundColor: '#000',
                    border: '1px solid #000',
                    borderRadius: '8px',
                    padding: '12px',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '24px'
                  }}
                >
                  {isLoading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" style={{ width: '16px', height: '16px' }} />
                      Creating Account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </Button>
              </Form>

              {/* Switch to Login */}
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '14px', color: '#737373', margin: 0 }}>
                  Already have an account?{' '}
                  <Button
                    variant="link"
                    className="p-0 text-decoration-none"
                    onClick={onSwitchToLogin}
                    disabled={isLoading}
                    style={{
                      color: '#000',
                      textDecoration: 'none',
                      padding: 0,
                      border: 'none',
                      fontWeight: 500
                    }}
                  >
                    Sign in here
                  </Button>
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Register;
