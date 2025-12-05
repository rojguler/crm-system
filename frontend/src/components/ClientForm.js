// Client form component for adding and editing clients
import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Row, Col, Alert } from 'react-bootstrap';

const ClientForm = ({ client, onSubmit, onCancel, isEditing }) => {
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    notes: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form data when client prop changes
  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name || '',
        email: client.email || '',
        phone: client.phone || '',
        company: client.company || '',
        notes: client.notes || ''
      });
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        notes: ''
      });
    }
    setErrors({});
  }, [client]);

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
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    // Required field validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else {
      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }

    // Phone validation (optional but if provided, should be valid)
    // More flexible validation: allows international format with +, spaces, dashes, parentheses
    if (formData.phone && formData.phone.trim()) {
      const cleanedPhone = formData.phone.replace(/[\s\-().]/g, '');
      // Allow: + prefix, 7-15 digits (international format)
      const phoneRegex = /^\+?[1-9]\d{6,14}$/;
      if (!phoneRegex.test(cleanedPhone)) {
        newErrors.phone = 'Please enter a valid phone number (7-15 digits, international format allowed)';
      }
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

    setIsSubmitting(true);
    
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal show={true} onHide={onCancel} size="lg" centered>
      <Modal.Header closeButton style={{ 
        borderBottom: '1px solid #e5e5e5',
        backgroundColor: '#fff',
        padding: '24px 28px',
        borderRadius: '16px 16px 0 0'
      }}>
        <Modal.Title style={{ 
          fontSize: '22px',
          fontWeight: 700,
          color: '#000',
          letterSpacing: '-0.5px'
        }}>
          {isEditing ? 'Edit Client' : 'Add New Client'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body style={{ padding: '28px' }}>
          <Row>
            {/* Name Field */}
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ 
                  fontWeight: 600, 
                  color: '#262626', 
                  marginBottom: '10px',
                  fontSize: '13px',
                  letterSpacing: '-0.1px'
                }}>
                  Name <span style={{ color: '#000' }}>*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  isInvalid={!!errors.name}
                  placeholder="Enter client name"
                  disabled={isSubmitting}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.name}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            {/* Email Field */}
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ 
                  fontWeight: 600, 
                  color: '#262626', 
                  marginBottom: '10px',
                  fontSize: '13px',
                  letterSpacing: '-0.1px'
                }}>
                  Email <span style={{ color: '#000' }}>*</span>
                </Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  isInvalid={!!errors.email}
                  placeholder="Enter email address"
                  disabled={isSubmitting}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.email}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            {/* Phone Field */}
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ 
                  fontWeight: 600, 
                  color: '#262626', 
                  marginBottom: '10px',
                  fontSize: '13px',
                  letterSpacing: '-0.1px'
                }}>
                  Phone
                </Form.Label>
                <Form.Control
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  isInvalid={!!errors.phone}
                  placeholder="Enter phone number"
                  disabled={isSubmitting}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.phone}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            {/* Company Field */}
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ 
                  fontWeight: 600, 
                  color: '#262626', 
                  marginBottom: '10px',
                  fontSize: '13px',
                  letterSpacing: '-0.1px'
                }}>
                  Company
                </Form.Label>
                <Form.Control
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  disabled={isSubmitting}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Notes Field */}
          <Form.Group className="mb-4">
            <Form.Label style={{ 
              fontWeight: 600, 
              color: '#262626', 
              marginBottom: '10px',
              fontSize: '13px',
              letterSpacing: '-0.1px'
            }}>
              Notes
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Enter any additional notes about the client"
              disabled={isSubmitting}
            />
          </Form.Group>

          {/* Required fields note */}
          <Alert variant="light" style={{
            backgroundColor: '#fafafa',
            border: '1px solid #e5e5e5',
            borderRadius: '8px',
            marginBottom: 0
          }}>
            <small style={{ color: '#737373', fontSize: '13px' }}>
              <span style={{ color: '#262626' }}>*</span> Required fields
            </small>
          </Alert>
        </Modal.Body>

        <Modal.Footer style={{ 
          borderTop: '1px solid #e5e5e5',
          backgroundColor: '#fafafa',
          padding: '20px 28px',
          borderRadius: '0 0 16px 16px'
        }}>
          <Button
            variant="outline-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
            style={{
              border: '1px solid #d4d4d4',
              color: '#404040',
              borderRadius: '10px',
              padding: '10px 22px',
              fontWeight: 500,
              fontSize: '14px',
              letterSpacing: '-0.1px',
              transition: 'all 0.2s ease'
            }}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={isSubmitting}
            style={{
              backgroundColor: '#000',
              border: '1px solid #000',
              borderRadius: '10px',
              padding: '10px 24px',
              fontWeight: 500,
              fontSize: '14px',
              letterSpacing: '-0.1px',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.08)',
              transition: 'all 0.2s ease'
            }}
          >
            {isSubmitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                {isEditing ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              isEditing ? 'Update Client' : 'Create Client'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ClientForm;
