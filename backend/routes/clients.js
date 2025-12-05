// Client routes for CRM API - CRUD operations
const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/clients - Get all clients
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM clients ORDER BY created_at DESC'
    );
    
    res.json({
      success: true,
      data: rows,
      count: rows.length
    });
    
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch clients',
      message: error.message
    });
  }
});

// GET /api/clients/:id - Get a specific client by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ID parameter
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid client ID'
      });
    }
    
    const [rows] = await pool.execute(
      'SELECT * FROM clients WHERE id = ?',
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Client not found'
      });
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
    
  } catch (error) {
    console.error('Error fetching client:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch client',
      message: error.message
    });
  }
});

// POST /api/clients - Create a new client
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, email, phone, company, notes } = req.body;
    
    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: 'Name and email are required fields'
      });
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format'
      });
    }
    
    // Insert new client
    const [result] = await pool.execute(
      'INSERT INTO clients (name, email, phone, company, notes) VALUES (?, ?, ?, ?, ?)',
      [name, email, phone || null, company || null, notes || null]
    );
    
    // Fetch the created client
    const [newClient] = await pool.execute(
      'SELECT * FROM clients WHERE id = ?',
      [result.insertId]
    );
    
    res.status(201).json({
      success: true,
      message: 'Client created successfully',
      data: newClient[0]
    });
    
  } catch (error) {
    console.error('Error creating client:', error);
    
    // Handle duplicate email error
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        error: 'Email already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to create client',
      message: error.message
    });
  }
});

// PUT /api/clients/:id - Update a client
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, company, notes } = req.body;
    
    // Validate ID parameter
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid client ID'
      });
    }
    
    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: 'Name and email are required fields'
      });
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format'
      });
    }
    
    // Check if client exists
    const [existingClient] = await pool.execute(
      'SELECT * FROM clients WHERE id = ?',
      [id]
    );
    
    if (existingClient.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Client not found'
      });
    }
    
    // Update client
    await pool.execute(
      'UPDATE clients SET name = ?, email = ?, phone = ?, company = ?, notes = ? WHERE id = ?',
      [name, email, phone || null, company || null, notes || null, id]
    );
    
    // Fetch the updated client
    const [updatedClient] = await pool.execute(
      'SELECT * FROM clients WHERE id = ?',
      [id]
    );
    
    res.json({
      success: true,
      message: 'Client updated successfully',
      data: updatedClient[0]
    });
    
  } catch (error) {
    console.error('Error updating client:', error);
    
    // Handle duplicate email error
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        error: 'Email already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to update client',
      message: error.message
    });
  }
});

// DELETE /api/clients/:id - Delete a client
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ID parameter
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid client ID'
      });
    }
    
    // Check if client exists
    const [existingClient] = await pool.execute(
      'SELECT * FROM clients WHERE id = ?',
      [id]
    );
    
    if (existingClient.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Client not found'
      });
    }
    
    // Delete client
    await pool.execute('DELETE FROM clients WHERE id = ?', [id]);
    
    res.json({
      success: true,
      message: 'Client deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting client:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete client',
      message: error.message
    });
  }
});

module.exports = router;
