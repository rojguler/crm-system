// Dashboard routes for CRM API - Statistics and analytics
const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard/stats - Get dashboard statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    // Get basic counts
    const [clientCount] = await pool.execute('SELECT COUNT(*) as count FROM clients');
    const [opportunityCount] = await pool.execute('SELECT COUNT(*) as count FROM opportunities');
    
    // Get total value of all opportunities
    const [totalValue] = await pool.execute('SELECT COALESCE(SUM(value), 0) as total FROM opportunities');
    
    // Get opportunities by status
    const [statusCounts] = await pool.execute(`
      SELECT 
        status,
        COUNT(*) as count
      FROM opportunities 
      GROUP BY status
    `);
    
    // Get opportunities by stage
    const [stageCounts] = await pool.execute(`
      SELECT 
        s.name as stage_name,
        COUNT(o.id) as count
      FROM sales_stages s
      LEFT JOIN opportunities o ON s.id = o.stage_id
      WHERE s.is_active = TRUE
      GROUP BY s.id, s.name
      ORDER BY s.order_index
    `);
    
    // Calculate win rate
    const [winRateData] = await pool.execute(`
      SELECT 
        COUNT(CASE WHEN status = 'won' THEN 1 END) as won_count,
        COUNT(CASE WHEN status IN ('won', 'lost') THEN 1 END) as closed_count
      FROM opportunities
    `);
    
    // Calculate average deal size
    const [avgDealSize] = await pool.execute(`
      SELECT COALESCE(AVG(value), 0) as average
      FROM opportunities 
      WHERE value > 0
    `);
    
    // Get recent activities (last 7 days)
    const [recentActivities] = await pool.execute(`
      SELECT 
        'client' as type,
        'New client added' as description,
        name as title,
        created_at
      FROM clients 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      
      UNION ALL
      
      SELECT 
        'opportunity' as type,
        'New opportunity created' as description,
        title,
        created_at
      FROM opportunities 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      
      ORDER BY created_at DESC
      LIMIT 10
    `);
    
    // Format status counts
    const statusCountsObj = {};
    statusCounts.forEach(row => {
      statusCountsObj[row.status] = row.count;
    });
    
    // Format stage counts
    const stageCountsObj = {};
    stageCounts.forEach(row => {
      stageCountsObj[row.stage_name] = row.count;
    });
    
    // Calculate win rate percentage
    const winRate = winRateData[0].closed_count > 0 
      ? (winRateData[0].won_count / winRateData[0].closed_count) * 100 
      : 0;
    
    res.json({
      success: true,
      data: {
        totalClients: clientCount[0].count,
        totalOpportunities: opportunityCount[0].count,
        totalValue: parseFloat(totalValue[0].total),
        averageDealSize: parseFloat(avgDealSize[0].average),
        winRate: parseFloat(winRate.toFixed(1)),
        statusCounts: statusCountsObj,
        stageCounts: stageCountsObj,
        recentActivities: recentActivities
      }
    });
    
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard statistics',
      message: error.message
    });
  }
});

// GET /api/dashboard/charts - Get chart data
router.get('/charts', authenticateToken, async (req, res) => {
  try {
    // Opportunities by month (last 12 months)
    const [monthlyOpportunities] = await pool.execute(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as count,
        COALESCE(SUM(value), 0) as total_value
      FROM opportunities 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month
    `);
    
    // Opportunities by stage with values
    const [stageValues] = await pool.execute(`
      SELECT 
        s.name as stage_name,
        COUNT(o.id) as count,
        COALESCE(SUM(o.value), 0) as total_value
      FROM sales_stages s
      LEFT JOIN opportunities o ON s.id = o.stage_id
      WHERE s.is_active = TRUE
      GROUP BY s.id, s.name
      ORDER BY s.order_index
    `);
    
    // Top clients by opportunity value
    const [topClients] = await pool.execute(`
      SELECT 
        c.name as client_name,
        c.company,
        COUNT(o.id) as opportunity_count,
        COALESCE(SUM(o.value), 0) as total_value
      FROM clients c
      LEFT JOIN opportunities o ON c.id = o.client_id
      GROUP BY c.id, c.name, c.company
      HAVING total_value > 0
      ORDER BY total_value DESC
      LIMIT 10
    `);
    
    res.json({
      success: true,
      data: {
        monthlyOpportunities,
        stageValues,
        topClients
      }
    });
    
  } catch (error) {
    console.error('Error fetching chart data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch chart data',
      message: error.message
    });
  }
});

module.exports = router;
