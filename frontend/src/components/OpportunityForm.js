// Opportunity form component for adding and editing sales opportunities
import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Row, Col, Alert } from 'react-bootstrap';

const OpportunityForm = ({ opportunity, clients, stages, onSubmit, onCancel, isEditing }) => {
  // Form state
  const [formData, setFormData] = useState({
    client_id: '',
    title: '',
    description: '',
    value: '',
    stage_id: '',
    probability: '',
    expected_close_date: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form data when opportunity prop changes
  useEffect(() => {
    if (opportunity) {
      setFormData({
        client_id: opportunity.client_id || '',
        title: opportunity.title || '',
        description: opportunity.description || '',
        value: opportunity.value || '',
        stage_id: opportunity.stage_id || '',
        probability: opportunity.probability || '',
        expected_close_date: opportunity.expected_close_date || ''
      });
    } else {
      setFormData({
        client_id: '',
        title: '',
        description: '',
        value: '',
        stage_id: '',
        probability: '',
        expected_close_date: ''
      });
    }
    setErrors({});
  }, [opportunity]);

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
    if (!formData.client_id) {
      newErrors.client_id = 'Client is required';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.stage_id) {
      newErrors.stage_id = 'Stage is required';
    }

    // Value validation
    if (formData.value && isNaN(parseFloat(formData.value))) {
      newErrors.value = 'Value must be a valid number';
    }

    // Probability validation
    if (formData.probability) {
      const prob = parseInt(formData.probability);
      if (isNaN(prob) || prob < 0 || prob > 100) {
        newErrors.probability = 'Probability must be between 0 and 100';
      }
    }

    // Date validation
    if (formData.expected_close_date) {
      const date = new Date(formData.expected_close_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (date < today) {
        newErrors.expected_close_date = 'Expected close date cannot be in the past';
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
          {isEditing ? 'Edit Opportunity' : 'Add New Opportunity'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body style={{ padding: '28px' }}>
          <Row>
            {/* Client Selection */}
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ 
                  fontWeight: 600, 
                  color: '#262626', 
                  marginBottom: '10px',
                  fontSize: '13px',
                  letterSpacing: '-0.1px'
                }}>
                  Client <span style={{ color: '#000' }}>*</span>
                </Form.Label>
                <Form.Select
                  name="client_id"
                  value={formData.client_id}
                  onChange={handleChange}
                  isInvalid={!!errors.client_id}
                  disabled={isSubmitting}
                >
                  <option value="">Select a client</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>
                      {client.name} {client.company ? `(${client.company})` : ''}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.client_id}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            {/* Stage Selection */}
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ 
                  fontWeight: 600, 
                  color: '#262626', 
                  marginBottom: '10px',
                  fontSize: '13px',
                  letterSpacing: '-0.1px'
                }}>
                  Stage <span style={{ color: '#000' }}>*</span>
                </Form.Label>
                <Form.Select
                  name="stage_id"
                  value={formData.stage_id}
                  onChange={handleChange}
                  isInvalid={!!errors.stage_id}
                  disabled={isSubmitting}
                >
                  <option value="">Select a stage</option>
                  {stages.map(stage => (
                    <option key={stage.id} value={stage.id}>
                      {stage.name}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.stage_id}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          {/* Title */}
          <Form.Group className="mb-4">
            <Form.Label style={{ 
              fontWeight: 600, 
              color: '#262626', 
              marginBottom: '10px',
              fontSize: '13px',
              letterSpacing: '-0.1px'
            }}>
              Title <span style={{ color: '#000' }}>*</span>
            </Form.Label>
            <Form.Control
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              isInvalid={!!errors.title}
              placeholder="Enter opportunity title"
              disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">
              {errors.title}
            </Form.Control.Feedback>
          </Form.Group>

          <Row>
            {/* Value */}
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ 
                  fontWeight: 600, 
                  color: '#262626', 
                  marginBottom: '10px',
                  fontSize: '13px',
                  letterSpacing: '-0.1px'
                }}>
                  Value (₺)
                </Form.Label>
                <Form.Control
                  type="number"
                  name="value"
                  value={formData.value}
                  onChange={handleChange}
                  isInvalid={!!errors.value}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  disabled={isSubmitting}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.value}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            {/* Probability */}
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ 
                  fontWeight: 600, 
                  color: '#262626', 
                  marginBottom: '10px',
                  fontSize: '13px',
                  letterSpacing: '-0.1px'
                }}>
                  Probability (%)
                </Form.Label>
                <Form.Control
                  type="number"
                  name="probability"
                  value={formData.probability}
                  onChange={handleChange}
                  isInvalid={!!errors.probability}
                  placeholder="0"
                  min="0"
                  max="100"
                  disabled={isSubmitting}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.probability}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          {/* Expected Close Date */}
          <Form.Group className="mb-4">
            <Form.Label style={{ 
              fontWeight: 600, 
              color: '#262626', 
              marginBottom: '10px',
              fontSize: '13px',
              letterSpacing: '-0.1px'
            }}>
              Expected Close Date
            </Form.Label>
            <Form.Control
              type="date"
              name="expected_close_date"
              value={formData.expected_close_date}
              onChange={handleChange}
              isInvalid={!!errors.expected_close_date}
              disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">
              {errors.expected_close_date}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Description */}
          <Form.Group className="mb-4">
            <Form.Label style={{ 
              fontWeight: 600, 
              color: '#262626', 
              marginBottom: '10px',
              fontSize: '13px',
              letterSpacing: '-0.1px'
            }}>
              Description
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter opportunity description"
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
              isEditing ? 'Update Opportunity' : 'Create Opportunity'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default OpportunityForm;
