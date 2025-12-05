// Login component for user authentication - Modern Elegant Design
import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { authService } from '../services/authService';

const Login = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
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
      const response = await authService.login(formData);
      
      if (response.success) {
        // Login successful
        onLoginSuccess(response.data.user);
      } else {
        setError(response.error || 'Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container className="py-5" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <Row className="justify-content-center w-100">
        <Col md={5} lg={4} xl={3}>
          <div style={{ marginBottom: '40px', textAlign: 'center' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 600, color: '#000', letterSpacing: '-0.5px', marginBottom: '8px' }}>
              CRM System
            </h1>
            <p style={{ fontSize: '14px', color: '#737373', margin: 0 }}>
              Professional Customer Relationship Management
            </p>
          </div>

          <Card style={{ border: '1px solid #e5e5e5', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04)' }}>
            <Card.Body style={{ padding: '44px' }}>
              {/* Header */}
              <div style={{ textAlign: 'center', marginBottom: '36px' }}>
                <h2 style={{ fontSize: '26px', fontWeight: 700, color: '#000', letterSpacing: '-0.5px', marginBottom: '10px' }}>
                  Welcome Back
                </h2>
                <p style={{ fontSize: '15px', color: '#737373', margin: 0, letterSpacing: '-0.1px' }}>
                  Sign in to continue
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

              {/* Login Form */}
              <Form onSubmit={handleSubmit}>
                {/* Email Field */}
                <Form.Group className="mb-4">
                  <Form.Label style={{ 
                    fontWeight: 600, 
                    color: '#262626', 
                    marginBottom: '10px',
                    fontSize: '13px',
                    letterSpacing: '-0.1px'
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
                      borderRadius: '10px',
                      padding: '12px 16px',
                      fontSize: '14px',
                      transition: 'all 0.2s ease'
                    }}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Password Field */}
                <Form.Group className="mb-5">
                  <Form.Label style={{ 
                    fontWeight: 600, 
                    color: '#262626', 
                    marginBottom: '10px',
                    fontSize: '13px',
                    letterSpacing: '-0.1px'
                  }}>
                    Password
                  </Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    isInvalid={!!errors.password}
                    placeholder="Enter your password"
                    disabled={isLoading}
                    autoComplete="current-password"
                    style={{
                      border: '1px solid #d4d4d4',
                      borderRadius: '10px',
                      padding: '12px 16px',
                      fontSize: '14px',
                      transition: 'all 0.2s ease'
                    }}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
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
                    borderRadius: '10px',
                    padding: '13px',
                    fontSize: '15px',
                    fontWeight: 600,
                    letterSpacing: '-0.1px',
                    marginBottom: '24px',
                    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {isLoading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" style={{ width: '16px', height: '16px' }} />
                      Signing In...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </Form>

              {/* Demo Credentials */}
              <div style={{ 
                marginTop: '28px', 
                padding: '18px', 
                backgroundColor: '#fafafa', 
                borderRadius: '12px',
                border: '1px solid #e5e5e5'
              }}>
                <div style={{ 
                  fontSize: '11px', 
                  fontWeight: 600, 
                  color: '#525252', 
                  marginBottom: '14px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px'
                }}>
                  Demo Credentials
                </div>
                <div style={{ fontSize: '13px', color: '#737373', lineHeight: '1.8' }}>
                  <div style={{ marginBottom: '8px' }}>
                    <strong style={{ color: '#262626', fontWeight: 600 }}>Admin:</strong> admin@crm.com / admin123
                  </div>
                  <div>
                    <strong style={{ color: '#262626', fontWeight: 600 }}>Sales:</strong> sales@crm.com / admin123
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;
