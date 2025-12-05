// Opportunity table component for displaying and managing sales opportunities
import React, { useState } from 'react';
import { Table, Button, Badge, Spinner, Form, InputGroup } from 'react-bootstrap';

const OpportunityTable = ({ opportunities, loading, onEdit, onDelete, onViewActivities }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Format currency for display
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('tr-TR');
  };


  // Filter opportunities based on search term
  const filteredOpportunities = opportunities.filter(opportunity => 
    opportunity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opportunity.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (opportunity.client_company && opportunity.client_company.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (opportunity.stage_name && opportunity.stage_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (opportunity.description && opportunity.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Loading state
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spinner animation="border" role="status" style={{ color: '#404040' }}>
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p style={{ marginTop: '16px', fontSize: '14px', color: '#737373' }}>Loading opportunities...</p>
      </div>
    );
  }

  // Empty state
  if (opportunities.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <div style={{ 
          border: '1px solid #e5e5e5',
          borderRadius: '12px',
          backgroundColor: '#fafafa',
          padding: '40px'
        }}>
          <h5 style={{ fontSize: '16px', fontWeight: 600, color: '#404040', marginBottom: '12px' }}>
            No opportunities found
          </h5>
          <p style={{ fontSize: '14px', color: '#737373', margin: 0 }}>
            Start by creating your first sales opportunity.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      border: '1px solid #e5e5e5',
      borderRadius: '12px',
      backgroundColor: '#fff',
      overflow: 'hidden'
    }}>
      <div style={{ 
        backgroundColor: '#fafafa',
        borderBottom: '1px solid #e5e5e5',
        padding: '20px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h5 style={{ 
            fontSize: '16px',
            fontWeight: 600,
            color: '#000',
            margin: 0,
            letterSpacing: '-0.2px'
          }}>
            Sales Opportunities ({filteredOpportunities.length})
          </h5>
          <Badge bg="secondary" style={{ 
            fontSize: '12px',
            fontWeight: 600,
            padding: '4px 10px',
            backgroundColor: '#404040'
          }}>
            Total: {opportunities.length}
          </Badge>
        </div>
        
        {/* Search Bar */}
        <InputGroup>
          <InputGroup.Text style={{
            backgroundColor: '#fafafa',
            border: '1px solid #d4d4d4',
            borderRight: 'none',
            color: '#404040'
          }}>
            <i className="bi bi-search"></i>
          </InputGroup.Text>
          <Form.Control
            type="text"
            placeholder="Search opportunities by title, client, stage, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              border: '1px solid #d4d4d4',
              borderLeft: 'none',
              borderRadius: '0 8px 8px 0'
            }}
          />
          {searchTerm && (
            <Button
              variant="outline-secondary"
              onClick={() => setSearchTerm('')}
              title="Clear search"
              style={{
                border: '1px solid #d4d4d4',
                borderLeft: 'none',
                backgroundColor: '#fff',
                color: '#404040'
              }}
            >
              <i className="bi bi-x"></i>
            </Button>
          )}
        </InputGroup>
      </div>
      
      <div className="card-body p-0">
        <div className="table-responsive">
          <Table hover className="mb-0">
            <thead>
              <tr>
                <th className="border-0">Title</th>
                <th className="border-0">Client</th>
                <th className="border-0">Stage</th>
                <th className="border-0">Value</th>
                <th className="border-0">Probability</th>
                <th className="border-0">Expected Close</th>
                <th className="border-0">Status</th>
                <th className="border-0 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOpportunities.map((opportunity) => (
                <tr key={opportunity.id}>
                  <td className="align-middle">
                    <div style={{ fontWeight: 500, color: '#000' }}>
                      {opportunity.title}
                    </div>
                    {opportunity.description && (
                      <small style={{ color: '#737373', fontSize: '12px' }}>
                        {opportunity.description.length > 50 
                          ? opportunity.description.substring(0, 50) + '...' 
                          : opportunity.description}
                      </small>
                    )}
                  </td>
                  <td className="align-middle">
                    <div style={{ fontWeight: 500, color: '#000' }}>
                      {opportunity.client_name}
                    </div>
                    <small style={{ color: '#737373', fontSize: '12px' }}>
                      {opportunity.client_company || opportunity.client_email}
                    </small>
                  </td>
                  <td className="align-middle">
                    <Badge bg="secondary" style={{ 
                      backgroundColor: '#404040',
                      fontSize: '11px',
                      padding: '4px 10px'
                    }}>
                      {opportunity.stage_name}
                    </Badge>
                  </td>
                  <td className="align-middle">
                    <span style={{ fontWeight: 600, color: '#000' }}>
                      {formatCurrency(opportunity.value)}
                    </span>
                  </td>
                  <td className="align-middle">
                    <Badge 
                      bg="secondary"
                      style={{ 
                        backgroundColor: '#525252',
                        fontSize: '11px',
                        padding: '4px 10px'
                      }}
                    >
                      {opportunity.probability}%
                    </Badge>
                  </td>
                  <td className="align-middle">
                    <small style={{ color: '#737373', fontSize: '13px' }}>
                      {formatDate(opportunity.expected_close_date)}
                    </small>
                  </td>
                  <td className="align-middle">
                    <Badge 
                      bg="secondary"
                      style={{ 
                        backgroundColor: '#404040',
                        fontSize: '11px',
                        padding: '4px 10px'
                      }}
                    >
                      {opportunity.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="align-middle text-center">
                    <div className="btn-group" role="group">
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => onViewActivities(opportunity)}
                        title="View activities"
                        style={{
                          border: '1px solid #d4d4d4',
                          color: '#404040',
                          marginRight: '4px'
                        }}
                      >
                        <i className="bi bi-list-ul"></i>
                      </Button>
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => onEdit(opportunity)}
                        title="Edit opportunity"
                        style={{
                          border: '1px solid #d4d4d4',
                          color: '#404040',
                          marginRight: '4px'
                        }}
                      >
                        <i className="bi bi-pencil"></i>
                      </Button>
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => onDelete(opportunity.id)}
                        title="Delete opportunity"
                        style={{
                          border: '1px solid #d4d4d4',
                          color: '#404040'
                        }}
                      >
                        <i className="bi bi-trash"></i>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default OpportunityTable;
