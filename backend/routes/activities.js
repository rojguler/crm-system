// Activities routes for CRM API - Activity tracking and management
const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/activities - Get all activities with related info
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { opportunity_id, client_id, type } = req.query;
    
    let query = `
      SELECT 
        a.*,
        c.name as client_name,
        c.email as client_email,
        c.company as client_company,
        o.title as opportunity_title
      FROM activities a
      LEFT JOIN clients c ON a.client_id = c.id
      LEFT JOIN opportunities o ON a.opportunity_id = o.id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (opportunity_id) {
      query += ' AND a.opportunity_id = ?';
      params.push(opportunity_id);
    }
    
    if (client_id) {
      query += ' AND a.client_id = ?';
      params.push(client_id);
    }
    
    if (type) {
      query += ' AND a.type = ?';
      params.push(type);
    }
    
    query += ' ORDER BY a.activity_date DESC';
    
    const [rows] = await pool.execute(query, params);
    
    res.json({
      success: true,
      data: rows,
      count: rows.length
    });
    
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch activities',
      message: error.message
    });
  }
});

// GET /api/activities/:id - Get specific activity
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid activity ID'
      });
    }
    
    const [rows] = await pool.execute(`
      SELECT 
        a.*,
        c.name as client_name,
        c.email as client_email,
        c.company as client_company,
        o.title as opportunity_title
      FROM activities a
      LEFT JOIN clients c ON a.client_id = c.id
      LEFT JOIN opportunities o ON a.opportunity_id = o.id
      WHERE a.id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Activity not found'
      });
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
    
  } catch (error) {
    console.error('Error fetching activity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch activity',
      message: error.message
    });
  }
});

// POST /api/activities - Create new activity
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { 
      opportunity_id, 
      client_id, 
      type, 
      subject, 
      description, 
      activity_date, 
      duration_minutes, 
      outcome 
    } = req.body;
    
    // Validate required fields
    if (!type || !subject || !activity_date) {
      return res.status(400).json({
        success: false,
        error: 'Type, subject, and activity date are required'
      });
    }
    
    // Validate type
    const validTypes = ['call', 'email', 'meeting', 'note', 'task'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid activity type'
      });
    }
    
    // Validate client exists if provided
    if (client_id) {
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
    }
    
    // Validate opportunity exists if provided
    if (opportunity_id) {
      const [opportunityCheck] = await pool.execute(
        'SELECT id FROM opportunities WHERE id = ?',
        [opportunity_id]
      );
      
      if (opportunityCheck.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Opportunity not found'
        });
      }
    }
    
    // Insert new activity
    const [result] = await pool.execute(`
      INSERT INTO activities 
      (opportunity_id, client_id, type, subject, description, activity_date, duration_minutes, outcome) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      opportunity_id || null,
      client_id || null,
      type,
      subject,
      description || null,
      activity_date,
      duration_minutes || 0,
      outcome || null
    ]);
    
    // Fetch the created activity with related data
    const [newActivity] = await pool.execute(`
      SELECT 
        a.*,
        c.name as client_name,
        c.email as client_email,
        c.company as client_company,
        o.title as opportunity_title
      FROM activities a
      LEFT JOIN clients c ON a.client_id = c.id
      LEFT JOIN opportunities o ON a.opportunity_id = o.id
      WHERE a.id = ?
    `, [result.insertId]);
    
    res.status(201).json({
      success: true,
      message: 'Activity created successfully',
      data: newActivity[0]
    });
    
  } catch (error) {
    console.error('Error creating activity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create activity',
      message: error.message
    });
  }
});

// PUT /api/activities/:id - Update activity
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      type, 
      subject, 
      description, 
      activity_date, 
      duration_minutes, 
      outcome 
    } = req.body;
    
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid activity ID'
      });
    }
    
    // Check if activity exists
    const [existingActivity] = await pool.execute(
      'SELECT * FROM activities WHERE id = ?',
      [id]
    );
    
    if (existingActivity.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Activity not found'
      });
    }
    
    // Update activity
    await pool.execute(`
      UPDATE activities SET 
        type = ?, 
        subject = ?, 
        description = ?, 
        activity_date = ?, 
        duration_minutes = ?, 
        outcome = ?
      WHERE id = ?
    `, [
      type,
      subject,
      description || null,
      activity_date,
      duration_minutes || 0,
      outcome || null,
      id
    ]);
    
    // Fetch the updated activity
    const [updatedActivity] = await pool.execute(`
      SELECT 
        a.*,
        c.name as client_name,
        c.email as client_email,
        c.company as client_company,
        o.title as opportunity_title
      FROM activities a
      LEFT JOIN clients c ON a.client_id = c.id
      LEFT JOIN opportunities o ON a.opportunity_id = o.id
      WHERE a.id = ?
    `, [id]);
    
    res.json({
      success: true,
      message: 'Activity updated successfully',
      data: updatedActivity[0]
    });
    
  } catch (error) {
    console.error('Error updating activity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update activity',
      message: error.message
    });
  }
});

// DELETE /api/activities/:id - Delete activity
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid activity ID'
      });
    }
    
    // Check if activity exists
    const [existingActivity] = await pool.execute(
      'SELECT * FROM activities WHERE id = ?',
      [id]
    );
    
    if (existingActivity.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Activity not found'
      });
    }
    
    // Delete activity
    await pool.execute('DELETE FROM activities WHERE id = ?', [id]);
    
    res.json({
      success: true,
      message: 'Activity deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting activity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete activity',
      message: error.message
    });
  }
});

module.exports = router;
