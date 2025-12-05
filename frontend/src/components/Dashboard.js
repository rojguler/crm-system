// Dashboard component for CRM system - Overview and statistics
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Spinner, Alert } from 'react-bootstrap';
import { getDashboardStats } from '../services/dashboardService';

const Dashboard = ({ clients, opportunities, loading }) => {
  const [stats, setStats] = useState({
    totalClients: 0,
    totalOpportunities: 0,
    totalValue: 0,
    wonOpportunities: 0,
    openOpportunities: 0,
    averageDealSize: 0,
    winRate: 0
  });
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch dashboard statistics from API
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setDashboardLoading(true);
        setError(null);
        const response = await getDashboardStats();
        
        if (response.success) {
          const data = response.data;
          setStats({
            totalClients: data.totalClients,
            totalOpportunities: data.totalOpportunities,
            totalValue: data.totalValue,
            wonOpportunities: data.statusCounts.won || 0,
            openOpportunities: data.statusCounts.open || 0,
            averageDealSize: data.averageDealSize,
            winRate: data.winRate
          });
        }
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        // Provide more specific error messages
        if (err.message && err.message.includes('Session expired')) {
          // Token expired - will be redirected by interceptor
          setError('Your session has expired. Please login again.');
        } else if (err.message && err.message.includes('connect')) {
          setError('Failed to connect to server. Please check if the backend is running.');
        } else if ((err.message && err.message.includes('expired')) || (err.message && err.message.includes('Invalid'))) {
          setError('Your session has expired. Please login again.');
        } else if (err.message) {
          setError(err.message);
        } else {
          setError('Failed to load dashboard statistics');
        }
      } finally {
        setDashboardLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  // Get opportunities by stage
  const getOpportunitiesByStage = () => {
    const stageCounts = {};
    opportunities.forEach(opp => {
      const stageName = opp.stage_name || 'Unknown';
      stageCounts[stageName] = (stageCounts[stageName] || 0) + 1;
    });
    return stageCounts;
  };

  const stageCounts = getOpportunitiesByStage();

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  // Format percentage
  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  if (loading || dashboardLoading) {
    return (
      <Container className="py-4">
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Spinner animation="border" role="status" style={{ color: '#404040' }}>
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p style={{ marginTop: '16px', fontSize: '14px', color: '#737373' }}>Loading dashboard...</p>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-4">
        <Alert variant="danger" style={{
          backgroundColor: '#fafafa',
          border: '1px solid #d4d4d4',
          color: '#262626',
          borderRadius: '8px'
        }}>
          <Alert.Heading style={{ fontSize: '16px', fontWeight: 600, color: '#000', marginBottom: '8px' }}>
            Error Loading Dashboard
          </Alert.Heading>
          <p style={{ fontSize: '14px', margin: 0 }}>{error}</p>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ 
          fontSize: '24px', 
          fontWeight: 600, 
          color: '#000', 
          letterSpacing: '-0.3px',
          marginBottom: '4px'
        }}>
          Dashboard
        </h1>
        <p style={{ 
          fontSize: '14px', 
          color: '#737373', 
          margin: 0 
        }}>
          Overview and statistics
        </p>
      </div>

      {/* Main Statistics Cards - Elegant Modern Design */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="hover-card" style={{ 
            border: '1px solid #e5e5e5', 
            borderRadius: '16px',
            height: '100%',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
          }}>
            <Card.Body style={{ padding: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontSize: '11px', 
                    fontWeight: 600, 
                    color: '#737373',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    marginBottom: '12px'
                  }}>
                    Total Clients
                  </div>
                  <h3 style={{ 
                    fontSize: '36px', 
                    fontWeight: 700, 
                    color: '#000',
                    margin: 0,
                    letterSpacing: '-1px',
                    lineHeight: '1.1'
                  }}>
                    {stats.totalClients}
                  </h3>
                </div>
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #f5f5f5 0%, #e5e5e5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)'
                }}>
                  <i className="bi bi-people" style={{ fontSize: '22px', color: '#262626' }}></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card className="hover-card" style={{ 
            border: '1px solid #e5e5e5', 
            borderRadius: '16px',
            height: '100%',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
          }}>
            <Card.Body style={{ padding: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontSize: '11px', 
                    fontWeight: 600, 
                    color: '#737373',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    marginBottom: '12px'
                  }}>
                    Total Opportunities
                  </div>
                  <h3 style={{ 
                    fontSize: '36px', 
                    fontWeight: 700, 
                    color: '#000',
                    margin: 0,
                    letterSpacing: '-1px',
                    lineHeight: '1.1'
                  }}>
                    {stats.totalOpportunities}
                  </h3>
                </div>
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #f5f5f5 0%, #e5e5e5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)'
                }}>
                  <i className="bi bi-bullseye" style={{ fontSize: '22px', color: '#262626' }}></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card className="hover-card" style={{ 
            border: '1px solid #e5e5e5', 
            borderRadius: '16px',
            height: '100%',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
          }}>
            <Card.Body style={{ padding: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontSize: '11px', 
                    fontWeight: 600, 
                    color: '#737373',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    marginBottom: '12px'
                  }}>
                    Total Value
                  </div>
                  <h3 style={{ 
                    fontSize: '32px', 
                    fontWeight: 700, 
                    color: '#000',
                    margin: 0,
                    letterSpacing: '-1px',
                    lineHeight: '1.1'
                  }}>
                    {formatCurrency(stats.totalValue)}
                  </h3>
                </div>
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #f5f5f5 0%, #e5e5e5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)'
                }}>
                  <i className="bi bi-currency-dollar" style={{ fontSize: '22px', color: '#262626' }}></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card className="hover-card" style={{ 
            border: '1px solid #e5e5e5', 
            borderRadius: '16px',
            height: '100%',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
          }}>
            <Card.Body style={{ padding: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontSize: '11px', 
                    fontWeight: 600, 
                    color: '#737373',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    marginBottom: '12px'
                  }}>
                    Win Rate
                  </div>
                  <h3 style={{ 
                    fontSize: '36px', 
                    fontWeight: 700, 
                    color: '#000',
                    margin: 0,
                    letterSpacing: '-1px',
                    lineHeight: '1.1'
                  }}>
                    {formatPercentage(stats.winRate)}
                  </h3>
                </div>
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #f5f5f5 0%, #e5e5e5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)'
                }}>
                  <i className="bi bi-graph-up" style={{ fontSize: '22px', color: '#262626' }}></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Secondary Statistics - Elegant Modern Design */}
      <Row className="mb-4">
        <Col md={4} className="mb-3">
          <Card className="hover-card" style={{ 
            border: '1px solid #e5e5e5', 
            borderRadius: '16px',
            height: '100%',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
          }}>
            <Card.Body style={{ padding: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontSize: '11px', 
                    fontWeight: 600, 
                    color: '#737373',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    marginBottom: '12px'
                  }}>
                    Won Opportunities
                  </div>
                  <h4 style={{ 
                    fontSize: '32px', 
                    fontWeight: 700, 
                    color: '#000',
                    margin: 0,
                    letterSpacing: '-1px',
                    lineHeight: '1.1'
                  }}>
                    {stats.wonOpportunities}
                  </h4>
                </div>
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #f5f5f5 0%, #e5e5e5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)'
                }}>
                  <i className="bi bi-check-circle" style={{ fontSize: '22px', color: '#262626' }}></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-3">
          <Card className="hover-card" style={{ 
            border: '1px solid #e5e5e5', 
            borderRadius: '16px',
            height: '100%',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
          }}>
            <Card.Body style={{ padding: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontSize: '11px', 
                    fontWeight: 600, 
                    color: '#737373',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    marginBottom: '12px'
                  }}>
                    Open Opportunities
                  </div>
                  <h4 style={{ 
                    fontSize: '32px', 
                    fontWeight: 700, 
                    color: '#000',
                    margin: 0,
                    letterSpacing: '-1px',
                    lineHeight: '1.1'
                  }}>
                    {stats.openOpportunities}
                  </h4>
                </div>
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #f5f5f5 0%, #e5e5e5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)'
                }}>
                  <i className="bi bi-clock" style={{ fontSize: '22px', color: '#262626' }}></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-3">
          <Card className="hover-card" style={{ 
            border: '1px solid #e5e5e5', 
            borderRadius: '16px',
            height: '100%',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
          }}>
            <Card.Body style={{ padding: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontSize: '11px', 
                    fontWeight: 600, 
                    color: '#737373',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    marginBottom: '12px'
                  }}>
                    Avg Deal Size
                  </div>
                  <h4 style={{ 
                    fontSize: '28px', 
                    fontWeight: 700, 
                    color: '#000',
                    margin: 0,
                    letterSpacing: '-1px',
                    lineHeight: '1.1'
                  }}>
                    {formatCurrency(stats.averageDealSize)}
                  </h4>
                </div>
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #f5f5f5 0%, #e5e5e5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)'
                }}>
                  <i className="bi bi-calculator" style={{ fontSize: '22px', color: '#262626' }}></i>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Opportunities by Stage & Quick Stats - Elegant Modern Design */}
      <Row>
        <Col md={6} className="mb-3">
          <Card style={{ 
            border: '1px solid #e5e5e5', 
            borderRadius: '16px',
            height: '100%',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
          }}>
            <Card.Header style={{ 
              backgroundColor: '#fafafa',
              borderBottom: '1px solid #e5e5e5',
              padding: '20px 24px'
            }}>
              <h5 style={{ 
                fontSize: '16px', 
                fontWeight: 600, 
                color: '#000',
                margin: 0,
                letterSpacing: '-0.3px'
              }}>
                Sales Stage Distribution
              </h5>
            </Card.Header>
            <Card.Body style={{ padding: '24px' }}>
              {Object.keys(stageCounts).length > 0 ? (
                <div>
                  {Object.entries(stageCounts).map(([stage, count]) => (
                    <div key={stage} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      marginBottom: '18px',
                      paddingBottom: '18px',
                      borderBottom: '1px solid #f0f0f0'
                    }}>
                      <span style={{ fontSize: '13px', color: '#525252', fontWeight: 500 }}>{stage}</span>
                      <Badge bg="secondary" style={{ 
                        fontSize: '12px', 
                        fontWeight: 600,
                        backgroundColor: '#262626',
                        padding: '5px 12px',
                        borderRadius: '6px',
                        letterSpacing: '0.2px'
                      }}>
                        {count}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ 
                  fontSize: '14px', 
                  color: '#737373', 
                  textAlign: 'center', 
                  margin: 0 
                }}>
                  No opportunities yet
                </p>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} className="mb-3">
          <Card style={{ 
            border: '1px solid #e5e5e5', 
            borderRadius: '16px',
            height: '100%',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
          }}>
            <Card.Header style={{ 
              backgroundColor: '#fafafa',
              borderBottom: '1px solid #e5e5e5',
              padding: '20px 24px'
            }}>
              <h5 style={{ 
                fontSize: '16px', 
                fontWeight: 600, 
                color: '#000',
                margin: 0,
                letterSpacing: '-0.3px'
              }}>
                Quick Statistics
              </h5>
            </Card.Header>
            <Card.Body style={{ padding: '24px' }}>
              <div style={{ marginBottom: '18px', paddingBottom: '18px', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#525252', fontWeight: 500 }}>Total Clients</span>
                  <strong style={{ fontSize: '17px', color: '#000', fontWeight: 700, letterSpacing: '-0.2px' }}>{stats.totalClients}</strong>
                </div>
              </div>
              <div style={{ marginBottom: '18px', paddingBottom: '18px', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#525252', fontWeight: 500 }}>Open Opportunities</span>
                  <strong style={{ fontSize: '17px', color: '#000', fontWeight: 700, letterSpacing: '-0.2px' }}>{stats.openOpportunities}</strong>
                </div>
              </div>
              <div style={{ marginBottom: '18px', paddingBottom: '18px', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#525252', fontWeight: 500 }}>Won Opportunities</span>
                  <strong style={{ fontSize: '17px', color: '#000', fontWeight: 700, letterSpacing: '-0.2px' }}>{stats.wonOpportunities}</strong>
                </div>
              </div>
              <div style={{ marginBottom: '18px', paddingBottom: '18px', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#525252', fontWeight: 500 }}>Total Value</span>
                  <strong style={{ fontSize: '17px', color: '#000', fontWeight: 700, letterSpacing: '-0.2px' }}>{formatCurrency(stats.totalValue)}</strong>
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#525252', fontWeight: 500 }}>Win Rate</span>
                  <strong style={{ fontSize: '17px', color: '#000', fontWeight: 700, letterSpacing: '-0.2px' }}>{formatPercentage(stats.winRate)}</strong>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
