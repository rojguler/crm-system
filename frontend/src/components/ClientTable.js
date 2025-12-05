// Client table component for displaying and managing clients
import React, { useState } from 'react';
import { Table, Button, Spinner, Badge, Form, InputGroup } from 'react-bootstrap';

const ClientTable = ({ clients, loading, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Truncate text for display
  const truncateText = (text, maxLength = 50) => {
    if (!text) return '-';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  // Filter clients based on search term
  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (client.company && client.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (client.phone && client.phone.includes(searchTerm))
  );

  // Loading state
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spinner animation="border" role="status" style={{ color: '#404040' }}>
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p style={{ marginTop: '16px', fontSize: '14px', color: '#737373' }}>Loading clients...</p>
      </div>
    );
  }

  // Empty state
  if (clients.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <div style={{ 
          border: '1px solid #e5e5e5',
          borderRadius: '12px',
          backgroundColor: '#fafafa',
          padding: '40px'
        }}>
          <h5 style={{ fontSize: '16px', fontWeight: 600, color: '#404040', marginBottom: '12px' }}>
            No clients found
          </h5>
          <p style={{ fontSize: '14px', color: '#737373', margin: 0 }}>
            Start by adding your first client to the system.
          </p>
        </div>
      </div>
    );
  }

  // No search results
  if (searchTerm && filteredClients.length === 0) {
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
            <h5 style={{ fontSize: '16px', fontWeight: 600, color: '#000', margin: 0 }}>
              Clients (0)
            </h5>
            <Badge bg="secondary" style={{ 
              fontSize: '12px',
              fontWeight: 600,
              padding: '4px 10px',
              backgroundColor: '#404040'
            }}>
              Total: {clients.length}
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
              placeholder="Search clients by name, email, company, or phone..."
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
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <h5 style={{ fontSize: '16px', fontWeight: 600, color: '#404040', marginBottom: '12px' }}>
            No clients found for "{searchTerm}"
          </h5>
          <p style={{ fontSize: '14px', color: '#737373', margin: 0 }}>
            Try adjusting your search terms or clear the search to see all clients.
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
            Clients ({filteredClients.length})
          </h5>
          <Badge bg="secondary" style={{ 
            fontSize: '12px',
            fontWeight: 600,
            padding: '4px 10px',
            backgroundColor: '#404040'
          }}>
            Total: {clients.length}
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
            placeholder="Search clients by name, email, company, or phone..."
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
                <th className="border-0">Name</th>
                <th className="border-0">Email</th>
                <th className="border-0">Phone</th>
                <th className="border-0">Company</th>
                <th className="border-0">Notes</th>
                <th className="border-0">Created</th>
                <th className="border-0 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                <tr key={client.id}>
                  <td className="align-middle">
                    <div style={{ fontWeight: 500, color: '#000' }}>
                      {client.name}
                    </div>
                  </td>
                  <td className="align-middle">
                    <a 
                      href={`mailto:${client.email}`}
                      style={{ textDecoration: 'none', color: '#404040' }}
                    >
                      {client.email}
                    </a>
                  </td>
                  <td className="align-middle">
                    {client.phone ? (
                      <a 
                        href={`tel:${client.phone}`}
                        style={{ textDecoration: 'none', color: '#404040' }}
                      >
                        {client.phone}
                      </a>
                    ) : (
                      <span style={{ color: '#737373' }}>-</span>
                    )}
                  </td>
                  <td className="align-middle">
                    <span style={{ color: '#404040' }}>
                      {client.company || '-'}
                    </span>
                  </td>
                  <td className="align-middle">
                    <span style={{ color: '#737373' }} title={client.notes}>
                      {truncateText(client.notes, 30)}
                    </span>
                  </td>
                  <td className="align-middle">
                    <small style={{ color: '#737373', fontSize: '13px' }}>
                      {formatDate(client.created_at)}
                    </small>
                  </td>
                  <td className="align-middle text-center">
                    <div className="btn-group" role="group">
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => onEdit(client)}
                        title="Edit client"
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
                        onClick={() => onDelete(client.id)}
                        title="Delete client"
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

export default ClientTable;
