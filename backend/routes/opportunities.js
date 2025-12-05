// Opportunities routes for CRM API - Sales opportunity management
const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/opportunities - Get all opportunities with client and stage info
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, due_in_days } = req.query;
    let filterQuery = '';
    const params = [];

    if (status) {
      filterQuery += ' AND o.status = ?';
      params.push(status);
    }

    if (due_in_days && !isNaN(due_in_days)) {
      filterQuery += ' AND o.expected_close_date IS NOT NULL AND o.expected_close_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)';
      params.push(Number(due_in_days));
    }

    const [rows] = await pool.execute(`
      SELECT 
        o.*,
        c.name as client_name,
        c.email as client_email,
        c.company as client_company,
        s.name as stage_name,
        s.description as stage_description
      FROM opportunities o
      LEFT JOIN clients c ON o.client_id = c.id
      LEFT JOIN sales_stages s ON o.stage_id = s.id
      WHERE 1 = 1
      ${filterQuery}
      ORDER BY o.created_at DESC
    `, params);
    
    res.json({
      success: true,
      data: rows,
      count: rows.length
    });
    
  } catch (error) {
    console.error('Error fetching opportunities:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch opportunities',
      message: error.message
    });
  }
});

// GET /api/opportunities/:id - Get specific opportunity
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid opportunity ID'
      });
    }
    
    const [rows] = await pool.execute(`
      SELECT 
        o.*,
        c.name as client_name,
        c.email as client_email,
        c.company as client_company,
        s.name as stage_name,
        s.description as stage_description
      FROM opportunities o
      LEFT JOIN clients c ON o.client_id = c.id
      LEFT JOIN sales_stages s ON o.stage_id = s.id
      WHERE o.id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Opportunity not found'
      });
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
    
  } catch (error) {
    console.error('Error fetching opportunity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch opportunity',
      message: error.message
    });
  }
});

// POST /api/opportunities - Create new opportunity
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { 
      client_id, 
      title, 
      description, 
      value, 
      stage_id, 
      probability, 
      expected_close_date 
    } = req.body;
    
    // Validate required fields
    if (!client_id || !title || !stage_id) {
      return res.status(400).json({
        success: false,
        error: 'Client ID, title, and stage ID are required'
      });
    }
    
    // Validate client exists
    const [clientCheck] = await pool.execute(
      'SELECT id FROM clients WHERE id = ?',
      [client_id]
    );
    
    if (clientCheck.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Client not found'
      });
    }
    
    // Validate stage exists
    const [stageCheck] = await pool.execute(
      'SELECT id FROM sales_stages WHERE id = ?',
      [stage_id]
    );
    
    if (stageCheck.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Sales stage not found'
      });
    }
    
    // Insert new opportunity
    const [result] = await pool.execute(`
      INSERT INTO opportunities 
      (client_id, title, description, value, stage_id, probability, expected_close_date) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      client_id, 
      title, 
      description || null, 
      value || 0, 
      stage_id, 
      probability || 0, 
      expected_close_date || null
    ]);
    
    // Fetch the created opportunity with related data
    const [newOpportunity] = await pool.execute(`
      SELECT 
        o.*,
        c.name as client_name,
        c.email as client_email,
        c.company as client_company,
        s.name as stage_name,
        s.description as stage_description
      FROM opportunities o
      LEFT JOIN clients c ON o.client_id = c.id
      LEFT JOIN sales_stages s ON o.stage_id = s.id
      WHERE o.id = ?
    `, [result.insertId]);
    
    res.status(201).json({
      success: true,
      message: 'Opportunity created successfully',
      data: newOpportunity[0]
    });
    
  } catch (error) {
    console.error('Error creating opportunity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create opportunity',
      message: error.message
    });
  }
});

// PUT /api/opportunities/:id - Update opportunity
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      title, 
      description, 
      value, 
      stage_id, 
      probability, 
      expected_close_date,
      status,
      actual_close_date
    } = req.body;
    
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid opportunity ID'
      });
    }
    
    // Check if opportunity exists
    const [existingOpportunity] = await pool.execute(
      'SELECT * FROM opportunities WHERE id = ?',
      [id]
    );
    
    if (existingOpportunity.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Opportunity not found'
      });
    }
    
    // Update opportunity
    await pool.execute(`
      UPDATE opportunities SET 
        title = ?, 
        description = ?, 
        value = ?, 
        stage_id = ?, 
        probability = ?, 
        expected_close_date = ?,
        status = ?,
        actual_close_date = ?
      WHERE id = ?
    `, [
      title, 
      description || null, 
      value || 0, 
      stage_id, 
      probability || 0, 
      expected_close_date || null,
      status || 'open',
      actual_close_date || null,
      id
    ]);
    
    // Fetch the updated opportunity
    const [updatedOpportunity] = await pool.execute(`
      SELECT 
        o.*,
        c.name as client_name,
        c.email as client_email,
        c.company as client_company,
        s.name as stage_name,
        s.description as stage_description
      FROM opportunities o
      LEFT JOIN clients c ON o.client_id = c.id
      LEFT JOIN sales_stages s ON o.stage_id = s.id
      WHERE o.id = ?
    `, [id]);
    
    res.json({
      success: true,
      message: 'Opportunity updated successfully',
      data: updatedOpportunity[0]
    });
    
  } catch (error) {
    console.error('Error updating opportunity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update opportunity',
      message: error.message
    });
  }
});

// DELETE /api/opportunities/:id - Delete opportunity
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid opportunity ID'
      });
    }
    
    // Check if opportunity exists
    const [existingOpportunity] = await pool.execute(
      'SELECT * FROM opportunities WHERE id = ?',
      [id]
    );
    
    if (existingOpportunity.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Opportunity not found'
      });
    }
    
    // Delete opportunity (activities will be deleted due to CASCADE)
    await pool.execute('DELETE FROM opportunities WHERE id = ?', [id]);
    
    res.json({
      success: true,
      message: 'Opportunity deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting opportunity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete opportunity',
      message: error.message
    });
  }
});

// GET /api/opportunities/stages - Get all sales stages
router.get('/stages/all', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM sales_stages WHERE is_active = TRUE ORDER BY order_index ASC'
    );
    
    res.json({
      success: true,
      data: rows
    });
    
  } catch (error) {
    console.error('Error fetching sales stages:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch sales stages',
      message: error.message
    });
  }
});

module.exports = router;
