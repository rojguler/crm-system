// Advanced Dashboard component with charts and analytics
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Alert, Button } from 'react-bootstrap';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { getDashboardStats, getDashboardCharts } from '../services/dashboardService';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AdvancedDashboard = ({ clients, opportunities, loading }) => {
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
  const [chartData, setChartData] = useState({
    monthlyRevenue: null,
    opportunitiesByStage: null,
    topClients: null
  });
  const [chartsLoading, setChartsLoading] = useState(true);

  // Fetch dashboard statistics and charts from API
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setDashboardLoading(true);
        setChartsLoading(true);
        setError(null);
        
        // Fetch stats and charts in parallel
        const [statsResponse, chartsResponse] = await Promise.all([
          getDashboardStats(),
          getDashboardCharts()
        ]);
        
        if (statsResponse.success) {
          const data = statsResponse.data;
          setStats({
            totalClients: data.totalClients,
            totalOpportunities: data.totalOpportunities,
            totalValue: data.totalValue,
            wonOpportunities: data.statusCounts.won || 0,
            openOpportunities: data.statusCounts.open || 0,
            averageDealSize: data.averageDealSize,
            winRate: data.winRate
          });

          // Prepare chart data with real API data
          if (chartsResponse.success) {
            prepareChartData(data, chartsResponse.data);
          } else {
            prepareChartData(data, null);
          }
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        // Provide more specific error messages
        if (err.message && err.message.includes('Session expired')) {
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
        setChartsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Prepare chart data - Minimal Black/White/Gray with real API data
  const prepareChartData = (statsData, chartsData) => {
    // Gray scale palette for charts
    const grayPalette = [
      '#171717', // darkest
      '#404040', // dark
      '#737373', // medium
      '#a3a3a3', // light
      '#d4d4d4', // lighter
      '#e5e5e5'  // lightest
    ];

    // Monthly Revenue Chart - Use real API data
    let monthlyRevenue = null;
    if (chartsData && chartsData.monthlyOpportunities && chartsData.monthlyOpportunities.length > 0) {
      const monthlyData = chartsData.monthlyOpportunities;
      monthlyRevenue = {
        labels: monthlyData.map(item => {
          // Format month label (e.g., "2024-01" -> "Jan 2024")
          const [year, month] = item.month.split('-');
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          return `${monthNames[parseInt(month) - 1]} ${year.substring(2)}`;
        }),
        datasets: [
          {
            label: 'Revenue (₺)',
            data: monthlyData.map(item => parseFloat(item.total_value) || 0),
            borderColor: '#000',
            backgroundColor: 'rgba(0, 0, 0, 0.05)',
            tension: 0.4,
            fill: true,
            borderWidth: 2
          }
        ]
      };
    } else {
      // Fallback: Show empty chart with last 6 months
      const months = [];
      const values = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        months.push(`${monthNames[date.getMonth()]} ${date.getFullYear().toString().substring(2)}`);
        values.push(0);
      }
      monthlyRevenue = {
        labels: months,
        datasets: [
          {
            label: 'Revenue (₺)',
            data: values,
            borderColor: '#000',
            backgroundColor: 'rgba(0, 0, 0, 0.05)',
            tension: 0.4,
            fill: true,
            borderWidth: 2
          }
        ]
      };
    }

    // Opportunities by Stage - Use real API data
    const opportunitiesByStage = {
      labels: Object.keys(statsData.stageCounts || {}),
      datasets: [
        {
          label: 'Opportunities',
          data: Object.values(statsData.stageCounts || {}),
          backgroundColor: grayPalette.slice(0, Math.max(Object.keys(statsData.stageCounts || {}).length, 1)),
          borderColor: '#fff',
          borderWidth: 1
        }
      ]
    };

    // Top Clients Doughnut Chart - Use real API data
    let topClients = null;
    if (chartsData && chartsData.topClients && chartsData.topClients.length > 0) {
      const topClientsData = chartsData.topClients.slice(0, 5); // Top 5 clients
      const totalValue = topClientsData.reduce((sum, client) => sum + parseFloat(client.total_value || 0), 0);
      
      // Calculate percentage for each client
      const clientLabels = topClientsData.map(client => client.client_name || 'Unknown');
      const clientValues = topClientsData.map(client => parseFloat(client.total_value || 0));
      
      // If there are more clients, add "Others" category
      if (chartsData.topClients.length > 5) {
        const othersValue = chartsData.topClients.slice(5).reduce((sum, client) => 
          sum + parseFloat(client.total_value || 0), 0
        );
        if (othersValue > 0) {
          clientLabels.push('Others');
          clientValues.push(othersValue);
        }
      }
      
      topClients = {
        labels: clientLabels,
        datasets: [
          {
            data: clientValues,
            backgroundColor: grayPalette.slice(0, clientLabels.length),
            borderColor: '#fff',
            borderWidth: 2
          }
        ]
      };
    } else {
      // Fallback: Show empty chart
      topClients = {
        labels: ['No data'],
        datasets: [
          {
            data: [1],
            backgroundColor: ['#e5e5e5'],
            borderColor: '#fff',
            borderWidth: 2
          }
        ]
      };
    }

    setChartData({
      monthlyRevenue,
      opportunitiesByStage,
      topClients
    });
  };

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

  // Chart options - Minimal Black/White/Gray
  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#404040',
          font: {
            size: 12
          }
        }
      },
      title: {
        display: true,
        text: 'Monthly Revenue Trend',
        color: '#000',
        font: {
          size: 16,
          weight: 600
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: '#f5f5f5'
        },
        ticks: {
          color: '#737373'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#f5f5f5'
        },
        ticks: {
          color: '#737373',
          callback: function(value) {
            return '₺' + value.toLocaleString();
          }
        }
      }
    }
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#404040',
          font: {
            size: 12
          }
        }
      },
      title: {
        display: true,
        text: 'Opportunities by Stage',
        color: '#000',
        font: {
          size: 16,
          weight: 600
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: '#f5f5f5'
        },
        ticks: {
          color: '#737373'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#f5f5f5'
        },
        ticks: {
          color: '#737373'
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#404040',
          font: {
            size: 12
          }
        }
      },
      title: {
        display: true,
        text: 'Top Clients by Revenue',
        color: '#000',
        font: {
          size: 16,
          weight: 600
        }
      }
    }
  };

  if (loading || dashboardLoading) {
    return (
      <Container className="py-4">
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Spinner animation="border" role="status" style={{ color: '#404040' }}>
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p style={{ marginTop: '16px', fontSize: '14px', color: '#737373' }}>Loading advanced dashboard...</p>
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
          Advanced Dashboard
        </h1>
        <p style={{ 
          fontSize: '14px', 
          color: '#737373', 
          margin: 0 
        }}>
          Comprehensive analytics and insights
        </p>
      </div>

      {/* Main Statistics Cards - Minimal Black/White/Gray */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card style={{ 
            border: '1px solid #e5e5e5',
            borderRadius: '12px',
            height: '100%',
            transition: 'all 0.2s ease'
          }}>
            <Card.Body style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{ 
                marginBottom: '16px',
                color: '#404040'
              }}>
                <i className="bi bi-people" style={{ fontSize: '32px' }}></i>
              </div>
              <h3 style={{ 
                fontSize: '32px', 
                fontWeight: 600, 
                color: '#000',
                marginBottom: '8px',
                letterSpacing: '-0.5px'
              }}>
                {stats.totalClients}
              </h3>
              <p style={{ fontSize: '13px', color: '#737373', margin: 0 }}>
                Total Clients
              </p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card style={{ 
            border: '1px solid #e5e5e5',
            borderRadius: '12px',
            height: '100%',
            transition: 'all 0.2s ease'
          }}>
            <Card.Body style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{ 
                marginBottom: '16px',
                color: '#404040'
              }}>
                <i className="bi bi-bullseye" style={{ fontSize: '32px' }}></i>
              </div>
              <h3 style={{ 
                fontSize: '32px', 
                fontWeight: 600, 
                color: '#000',
                marginBottom: '8px',
                letterSpacing: '-0.5px'
              }}>
                {stats.totalOpportunities}
              </h3>
              <p style={{ fontSize: '13px', color: '#737373', margin: 0 }}>
                Total Opportunities
              </p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card style={{ 
            border: '1px solid #e5e5e5',
            borderRadius: '12px',
            height: '100%',
            transition: 'all 0.2s ease'
          }}>
            <Card.Body style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{ 
                marginBottom: '16px',
                color: '#404040'
              }}>
                <i className="bi bi-currency-dollar" style={{ fontSize: '32px' }}></i>
              </div>
              <h3 style={{ 
                fontSize: '28px', 
                fontWeight: 600, 
                color: '#000',
                marginBottom: '8px',
                letterSpacing: '-0.5px'
              }}>
                {formatCurrency(stats.totalValue)}
              </h3>
              <p style={{ fontSize: '13px', color: '#737373', margin: 0 }}>
                Total Value
              </p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card style={{ 
            border: '1px solid #e5e5e5',
            borderRadius: '12px',
            height: '100%',
            transition: 'all 0.2s ease'
          }}>
            <Card.Body style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{ 
                marginBottom: '16px',
                color: '#404040'
              }}>
                <i className="bi bi-graph-up" style={{ fontSize: '32px' }}></i>
              </div>
              <h3 style={{ 
                fontSize: '32px', 
                fontWeight: 600, 
                color: '#000',
                marginBottom: '8px',
                letterSpacing: '-0.5px'
              }}>
                {formatPercentage(stats.winRate)}
              </h3>
              <p style={{ fontSize: '13px', color: '#737373', margin: 0 }}>
                Win Rate
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts Section */}
      <Row className="mb-4">
        {/* Monthly Revenue Chart */}
        <Col md={8} className="mb-3">
          <Card style={{ 
            border: '1px solid #e5e5e5',
            borderRadius: '12px',
            height: '100%'
          }}>
            <Card.Header style={{ 
              backgroundColor: '#fafafa',
              borderBottom: '1px solid #e5e5e5',
              padding: '16px 20px'
            }}>
              <h5 style={{ 
                fontSize: '15px',
                fontWeight: 600,
                color: '#000',
                margin: 0,
                letterSpacing: '-0.2px'
              }}>
                Monthly Revenue Trend
              </h5>
            </Card.Header>
            <Card.Body>
              {chartsLoading || !chartData.monthlyRevenue ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <Spinner animation="border" size="sm" style={{ color: '#404040' }} />
                  <p style={{ marginTop: '12px', fontSize: '14px', color: '#737373' }}>Loading chart data...</p>
                </div>
              ) : (
                <Line data={chartData.monthlyRevenue} options={lineChartOptions} />
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Top Clients Chart */}
        <Col md={4} className="mb-3">
          <Card style={{ 
            border: '1px solid #e5e5e5',
            borderRadius: '12px',
            height: '100%'
          }}>
            <Card.Header style={{ 
              backgroundColor: '#fafafa',
              borderBottom: '1px solid #e5e5e5',
              padding: '16px 20px'
            }}>
              <h5 style={{ 
                fontSize: '15px',
                fontWeight: 600,
                color: '#000',
                margin: 0,
                letterSpacing: '-0.2px'
              }}>
                Top Clients
              </h5>
            </Card.Header>
            <Card.Body>
              {chartsLoading || !chartData.topClients ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <Spinner animation="border" size="sm" style={{ color: '#404040' }} />
                  <p style={{ marginTop: '12px', fontSize: '14px', color: '#737373' }}>Loading chart data...</p>
                </div>
              ) : (
                <Doughnut data={chartData.topClients} options={doughnutOptions} />
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Opportunities by Stage Chart */}
      <Row className="mb-4">
        <Col md={12}>
          <Card style={{ 
            border: '1px solid #e5e5e5',
            borderRadius: '12px'
          }}>
            <Card.Header style={{ 
              backgroundColor: '#fafafa',
              borderBottom: '1px solid #e5e5e5',
              padding: '16px 20px'
            }}>
              <h5 style={{ 
                fontSize: '15px',
                fontWeight: 600,
                color: '#000',
                margin: 0,
                letterSpacing: '-0.2px'
              }}>
                Opportunities by Stage
              </h5>
            </Card.Header>
            <Card.Body>
              {chartsLoading || !chartData.opportunitiesByStage ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <Spinner animation="border" size="sm" style={{ color: '#404040' }} />
                  <p style={{ marginTop: '12px', fontSize: '14px', color: '#737373' }}>Loading chart data...</p>
                </div>
              ) : (
                <Bar data={chartData.opportunitiesByStage} options={barChartOptions} />
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Secondary Statistics */}
      <Row className="mb-4">
        <Col md={4} className="mb-3">
          <Card className="h-100 border-0 shadow-sm hover-card">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="text-success me-3">
                  <i className="bi bi-check-circle-fill" style={{ fontSize: '2rem' }}></i>
                </div>
                <div>
                  <h4 className="mb-1 fw-bold">{stats.wonOpportunities}</h4>
                  <p className="text-muted mb-0">Won Opportunities</p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-3">
          <Card className="h-100 border-0 shadow-sm hover-card">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="text-primary me-3">
                  <i className="bi bi-clock-fill" style={{ fontSize: '2rem' }}></i>
                </div>
                <div>
                  <h4 className="mb-1 fw-bold">{stats.openOpportunities}</h4>
                  <p className="text-muted mb-0">Open Opportunities</p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-3">
          <Card className="h-100 border-0 shadow-sm hover-card">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="text-warning me-3">
                  <i className="bi bi-calculator" style={{ fontSize: '2rem' }}></i>
                </div>
                <div>
                  <h4 className="mb-1 fw-bold">{formatCurrency(stats.averageDealSize)}</h4>
                  <p className="text-muted mb-0">Average Deal Size</p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Export Options */}
      <Row>
        <Col md={12}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-light border-0">
              <h5 className="mb-0">📤 Export Options</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex gap-2">
                <Button variant="outline-primary" size="sm">
                  <i className="bi bi-file-earmark-pdf me-2"></i>
                  Export PDF
                </Button>
                <Button variant="outline-success" size="sm">
                  <i className="bi bi-file-earmark-excel me-2"></i>
                  Export Excel
                </Button>
                <Button variant="outline-info" size="sm">
                  <i className="bi bi-download me-2"></i>
                  Download Data
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdvancedDashboard;
