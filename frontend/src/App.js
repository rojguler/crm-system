// Main App component for CRM system
import React, { useState, useEffect } from 'react';
import { Container, Navbar, Nav, Alert, Dropdown, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import ClientTable from './components/ClientTable';
import ClientForm from './components/ClientForm';
import OpportunityTable from './components/OpportunityTable';
import OpportunityForm from './components/OpportunityForm';
import Dashboard from './components/Dashboard';
import AdvancedDashboard from './components/AdvancedDashboard';
import Login from './components/Login';
import Register from './components/Register';
import { getClients, createClient, updateClient, deleteClient } from './services/clientService';
import { getOpportunities, createOpportunity, updateOpportunity, deleteOpportunity, getSalesStages } from './services/opportunityService';
import { authService } from './services/authService';

function App() {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  
  // State management for clients and UI
  const [clients, setClients] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [salesStages, setSalesStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [editingClient, setEditingClient] = useState(null);
  const [editingOpportunity, setEditingOpportunity] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showOpportunityForm, setShowOpportunityForm] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardMode, setDashboardMode] = useState('basic'); // 'basic' or 'advanced'

  // Check authentication on component mount
  useEffect(() => {
    checkAuthentication();
  }, []);

  // Load data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  // Check if user is authenticated
  const checkAuthentication = () => {
    const authenticated = authService.isAuthenticated();
    const currentUser = authService.getCurrentUser();
    
    setIsAuthenticated(authenticated);
    setUser(currentUser);
    setLoading(false);
  };

  // Handle successful login
  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    setShowLogin(false);
    setError(null);
  };

  // Handle successful registration
  const handleRegisterSuccess = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    setShowRegister(false);
    setError(null);
  };

  // Handle logout
  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUser(null);
    setClients([]);
    setOpportunities([]);
    setSalesStages([]);
    setActiveTab('dashboard');
  };

  // Show login form
  const handleShowLogin = () => {
    setShowLogin(true);
    setShowRegister(false);
    setError(null);
  };

  // Show register form
  const handleShowRegister = () => {
    setShowRegister(true);
    setShowLogin(false);
    setError(null);
  };

  // Switch to login from register
  const handleSwitchToLogin = () => {
    setShowLogin(true);
    setShowRegister(false);
  };

  // Function to load all data
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load clients, opportunities, and sales stages in parallel
      const [clientsResponse, opportunitiesResponse, stagesResponse] = await Promise.all([
        getClients(),
        getOpportunities(),
        getSalesStages()
      ]);
      
      setClients(clientsResponse.data);
      setOpportunities(opportunitiesResponse.data);
      setSalesStages(stagesResponse.data);
    } catch (err) {
      // Provide more specific error messages
      if (err.message && err.message.includes('connect')) {
        setError('Failed to connect to server. Please check if the backend is running.');
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('Failed to load data. Please check if the backend server is running.');
      }
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };


  // Function to handle client creation
  const handleCreateClient = async (clientData) => {
    try {
      setError(null);
      const response = await createClient(clientData);
      setClients([response.data, ...clients]);
      setSuccess('Client created successfully!');
      setShowForm(false);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create client');
      console.error('Error creating client:', err);
    }
  };

  // Function to handle client update
  const handleUpdateClient = async (clientData) => {
    try {
      setError(null);
      const response = await updateClient(editingClient.id, clientData);
      setClients(clients.map(client => 
        client.id === editingClient.id ? response.data : client
      ));
      setSuccess('Client updated successfully!');
      setEditingClient(null);
      setShowForm(false);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update client');
      console.error('Error updating client:', err);
    }
  };

  // Function to handle client deletion
  const handleDeleteClient = async (clientId) => {
    if (window.confirm('Are you sure you want to delete this client?')) {
      try {
        setError(null);
        await deleteClient(clientId);
        setClients(clients.filter(client => client.id !== clientId));
        setSuccess('Client deleted successfully!');
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to delete client');
        console.error('Error deleting client:', err);
      }
    }
  };

  // Function to handle edit button click
  const handleEditClient = (client) => {
    setEditingClient(client);
    setShowForm(true);
  };

  // Function to handle form cancellation
  const handleCancelForm = () => {
    setShowForm(false);
    setEditingClient(null);
    setError(null);
  };

  // Function to handle new client button click
  const handleNewClient = () => {
    setEditingClient(null);
    setShowForm(true);
    setError(null);
  };

  // Function to handle opportunity creation
  const handleCreateOpportunity = async (opportunityData) => {
    try {
      setError(null);
      const response = await createOpportunity(opportunityData);
      setOpportunities([response.data, ...opportunities]);
      setSuccess('Opportunity created successfully!');
      setShowOpportunityForm(false);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create opportunity');
      console.error('Error creating opportunity:', err);
    }
  };

  // Function to handle opportunity update
  const handleUpdateOpportunity = async (opportunityData) => {
    try {
      setError(null);
      const response = await updateOpportunity(editingOpportunity.id, opportunityData);
      setOpportunities(opportunities.map(opportunity => 
        opportunity.id === editingOpportunity.id ? response.data : opportunity
      ));
      setSuccess('Opportunity updated successfully!');
      setEditingOpportunity(null);
      setShowOpportunityForm(false);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update opportunity');
      console.error('Error updating opportunity:', err);
    }
  };

  // Function to handle opportunity deletion
  const handleDeleteOpportunity = async (opportunityId) => {
    if (window.confirm('Are you sure you want to delete this opportunity?')) {
      try {
        setError(null);
        await deleteOpportunity(opportunityId);
        setOpportunities(opportunities.filter(opportunity => opportunity.id !== opportunityId));
        setSuccess('Opportunity deleted successfully!');
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to delete opportunity');
        console.error('Error deleting opportunity:', err);
      }
    }
  };

  // Function to handle edit opportunity button click
  const handleEditOpportunity = (opportunity) => {
    setEditingOpportunity(opportunity);
    setShowOpportunityForm(true);
  };

  // Function to handle new opportunity button click
  const handleNewOpportunity = () => {
    setEditingOpportunity(null);
    setShowOpportunityForm(true);
    setError(null);
  };

  // Function to handle opportunity form cancellation
  const handleCancelOpportunityForm = () => {
    setShowOpportunityForm(false);
    setEditingOpportunity(null);
    setError(null);
  };

  // Show loading screen
  if (loading) {
    return (
      <div className="App">
        <Container className="py-5">
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted">Loading CRM System...</p>
          </div>
        </Container>
      </div>
    );
  }

  // Show login/register if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="App">
        {showLogin && (
          <Login 
            onLoginSuccess={handleLoginSuccess}
          />
        )}
        {showRegister && (
          <Register 
            onRegisterSuccess={handleRegisterSuccess}
            onSwitchToLogin={handleSwitchToLogin}
          />
        )}
        {!showLogin && !showRegister && (
          <Container className="py-5" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
            <Row className="justify-content-center w-100">
              <Col md={6} lg={4}>
                <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                  <h1 style={{ fontSize: '32px', fontWeight: 600, color: '#000', letterSpacing: '-0.5px', marginBottom: '8px' }}>
                    CRM System
                  </h1>
                  <p style={{ fontSize: '15px', color: '#737373', margin: 0 }}>
                    Professional Customer Relationship Management
                  </p>
                </div>
                <Card style={{ border: '1px solid #e5e5e5', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
                  <Card.Body style={{ padding: '40px', textAlign: 'center' }}>
                    <h3 style={{ fontSize: '22px', fontWeight: 600, color: '#000', letterSpacing: '-0.3px', marginBottom: '12px' }}>
                      Welcome
                    </h3>
                    <p style={{ fontSize: '14px', color: '#737373', marginBottom: '32px' }}>
                      Please sign in to access your CRM dashboard
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <Button 
                        variant="primary" 
                        size="lg"
                        onClick={handleShowLogin}
                        style={{
                          backgroundColor: '#000',
                          border: '1px solid #000',
                          borderRadius: '8px',
                          padding: '12px',
                          fontSize: '14px',
                          fontWeight: 500
                        }}
                      >
                        Sign In
                      </Button>
                      <Button 
                        variant="outline-secondary" 
                        size="lg"
                        onClick={handleShowRegister}
                        style={{
                          backgroundColor: 'transparent',
                          border: '1px solid #d4d4d4',
                          color: '#404040',
                          borderRadius: '8px',
                          padding: '12px',
                          fontSize: '14px',
                          fontWeight: 500
                        }}
                      >
                        Create Account
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Container>
        )}
      </div>
    );
  }

  return (
    <div className="App">
      {/* Modern Minimal Navigation Bar */}
      <Navbar expand="lg" style={{ 
        backgroundColor: '#ffffff', 
        borderBottom: '1px solid #e5e5e5',
        padding: '16px 0'
      }}>
        <Container>
          <Navbar.Brand href="#home" style={{ 
            fontSize: '19px', 
            fontWeight: 600, 
            color: '#000', 
            letterSpacing: '-0.6px'
          }}>
            CRM System
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" style={{ border: '1px solid #d4d4d4' }} />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto">
              <Dropdown>
                <Dropdown.Toggle variant="outline-secondary" id="user-dropdown" style={{
                  border: '1px solid #d4d4d4',
                  color: '#404040',
                  fontSize: '14px',
                  padding: '8px 16px',
                  borderRadius: '8px'
                }}>
                  {user?.name}
                </Dropdown.Toggle>
                <Dropdown.Menu style={{
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  padding: '8px'
                }}>
                  <Dropdown.Header style={{
                    padding: '12px',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#737373',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    <div style={{ fontWeight: 600, color: '#000', fontSize: '14px', marginBottom: '4px' }}>
                      {user?.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#737373', marginBottom: '8px' }}>
                      {user?.email}
                    </div>
                    <Badge bg="secondary" style={{
                      backgroundColor: '#404040',
                      fontSize: '10px',
                      padding: '4px 8px',
                      textTransform: 'capitalize'
                    }}>
                      {user?.role}
                    </Badge>
                  </Dropdown.Header>
                  <Dropdown.Divider style={{ borderColor: '#e5e5e5', margin: '4px 0' }} />
                  <Dropdown.Item onClick={handleLogout} style={{
                    fontSize: '14px',
                    color: '#404040',
                    padding: '10px 12px',
                    borderRadius: '4px'
                  }}>
                    Sign Out
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Main Content */}
      <Container className="py-4">
        {/* Success/Error Messages */}
        {success && (
          <Alert variant="success" dismissible onClose={() => setSuccess(null)} style={{
            backgroundColor: '#fafafa',
            border: '1px solid #d4d4d4',
            color: '#404040',
            borderRadius: '8px',
            fontSize: '14px',
            marginBottom: '24px'
          }}>
            {success}
          </Alert>
        )}
        
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)} style={{
            backgroundColor: '#fafafa',
            border: '1px solid #d4d4d4',
            color: '#262626',
            borderRadius: '8px',
            fontSize: '14px',
            marginBottom: '24px'
          }}>
            {error}
          </Alert>
        )}

        {/* Page Header */}
        <div style={{ marginBottom: '36px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div>
              <h1 style={{ 
                fontSize: '30px', 
                fontWeight: 700, 
                color: '#000', 
                letterSpacing: '-0.8px',
                marginBottom: '6px'
              }}>
                CRM System
              </h1>
              <p style={{ 
                fontSize: '15px', 
                color: '#737373', 
                margin: 0,
                letterSpacing: '-0.1px'
              }}>
                Manage clients and sales opportunities
              </p>
            </div>
            <div style={{ 
              display: 'flex', 
              gap: '8px',
              flexWrap: 'wrap'
            }}>
              <div style={{ 
                display: 'inline-flex',
                border: '1px solid #e5e5e5',
                borderRadius: '10px',
                overflow: 'hidden',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)'
              }}>
                <Button 
                  variant={activeTab === 'dashboard' ? 'primary' : 'outline-secondary'}
                  onClick={() => setActiveTab('dashboard')}
                  style={{
                    borderRadius: 0,
                    borderRight: activeTab === 'dashboard' ? 'none' : '1px solid #e5e5e5',
                    borderLeft: 'none',
                    borderTop: 'none',
                    borderBottom: 'none',
                    backgroundColor: activeTab === 'dashboard' ? '#000' : '#fff',
                    color: activeTab === 'dashboard' ? '#fff' : '#404040',
                    fontSize: '14px',
                    fontWeight: 500,
                    padding: '10px 22px',
                    letterSpacing: '-0.1px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  Dashboard
                </Button>
                {activeTab === 'dashboard' && (
                  <>
                    <Button 
                      variant={dashboardMode === 'basic' ? 'secondary' : 'outline-secondary'}
                      size="sm"
                      onClick={() => setDashboardMode('basic')}
                      style={{
                        borderRadius: 0,
                        borderRight: '1px solid #e5e5e5',
                        borderLeft: 'none',
                        borderTop: 'none',
                        borderBottom: 'none',
                        backgroundColor: dashboardMode === 'basic' ? '#404040' : '#fff',
                        color: dashboardMode === 'basic' ? '#fff' : '#404040',
                        fontSize: '13px',
                        padding: '8px 14px'
                      }}
                    >
                      Basic
                    </Button>
                    <Button 
                      variant={dashboardMode === 'advanced' ? 'secondary' : 'outline-secondary'}
                      size="sm"
                      onClick={() => setDashboardMode('advanced')}
                      style={{
                        borderRadius: 0,
                        borderLeft: 'none',
                        borderTop: 'none',
                        borderBottom: 'none',
                        borderRight: 'none',
                        backgroundColor: dashboardMode === 'advanced' ? '#404040' : '#fff',
                        color: dashboardMode === 'advanced' ? '#fff' : '#404040',
                        fontSize: '13px',
                        padding: '8px 14px'
                      }}
                    >
                      Advanced
                    </Button>
                  </>
                )}
                <Button 
                  variant={activeTab === 'clients' ? 'primary' : 'outline-secondary'}
                  onClick={() => setActiveTab('clients')}
                  style={{
                    borderRadius: 0,
                    borderRight: activeTab === 'clients' ? 'none' : '1px solid #e5e5e5',
                    borderLeft: 'none',
                    borderTop: 'none',
                    borderBottom: 'none',
                    backgroundColor: activeTab === 'clients' ? '#000' : '#fff',
                    color: activeTab === 'clients' ? '#fff' : '#404040',
                    fontSize: '14px',
                    fontWeight: 500,
                    padding: '10px 22px',
                    letterSpacing: '-0.1px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  Clients
                </Button>
                <Button 
                  variant={activeTab === 'opportunities' ? 'primary' : 'outline-secondary'}
                  onClick={() => setActiveTab('opportunities')}
                  style={{
                    borderRadius: 0,
                    borderLeft: 'none',
                    borderTop: 'none',
                    borderBottom: 'none',
                    borderRight: 'none',
                    backgroundColor: activeTab === 'opportunities' ? '#000' : '#fff',
                    color: activeTab === 'opportunities' ? '#fff' : '#404040',
                    fontSize: '14px',
                    fontWeight: 500,
                    padding: '10px 22px',
                    letterSpacing: '-0.1px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  Opportunities
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {activeTab !== 'dashboard' && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <div>
              {activeTab === 'clients' && (
                <Button 
                  variant="primary"
                  onClick={handleNewClient}
                  disabled={loading}
                  style={{
                    backgroundColor: '#000',
                    border: '1px solid #000',
                    borderRadius: '10px',
                    padding: '11px 24px',
                    fontSize: '14px',
                    fontWeight: 500,
                    letterSpacing: '-0.1px',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.08)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  Add New Client
                </Button>
              )}
              {activeTab === 'opportunities' && (
                <Button 
                  variant="primary"
                  onClick={handleNewOpportunity}
                  disabled={loading}
                  style={{
                    backgroundColor: '#000',
                    border: '1px solid #000',
                    borderRadius: '10px',
                    padding: '11px 24px',
                    fontSize: '14px',
                    fontWeight: 500,
                    letterSpacing: '-0.1px',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.08)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  Add New Opportunity
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Client Form Modal */}
        {showForm && (
          <ClientForm
            client={editingClient}
            onSubmit={editingClient ? handleUpdateClient : handleCreateClient}
            onCancel={handleCancelForm}
            isEditing={!!editingClient}
          />
        )}

        {/* Opportunity Form Modal */}
        {showOpportunityForm && (
          <OpportunityForm
            opportunity={editingOpportunity}
            clients={clients}
            stages={salesStages}
            onSubmit={editingOpportunity ? handleUpdateOpportunity : handleCreateOpportunity}
            onCancel={handleCancelOpportunityForm}
            isEditing={!!editingOpportunity}
          />
        )}

        {/* Content based on active tab */}
        {activeTab === 'dashboard' && (
          dashboardMode === 'basic' ? (
          <Dashboard
            clients={clients}
            opportunities={opportunities}
            loading={loading}
          />
          ) : (
            <AdvancedDashboard
              clients={clients}
              opportunities={opportunities}
              loading={loading}
            />
          )
        )}

        {activeTab === 'clients' && (
          <ClientTable
            clients={clients}
            loading={loading}
            onEdit={handleEditClient}
            onDelete={handleDeleteClient}
          />
        )}

        {activeTab === 'opportunities' && (
          <OpportunityTable
            opportunities={opportunities}
            loading={loading}
            onEdit={handleEditOpportunity}
            onDelete={handleDeleteOpportunity}
            onViewActivities={(opportunity) => {
              alert(`Activities view for "${opportunity.title}" will be implemented soon.`);
            }}
          />
        )}
      </Container>
    </div>
  );
}

export default App;
