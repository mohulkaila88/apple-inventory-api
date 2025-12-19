// server.js
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    return console.error('Error connecting to database:', err.stack);
  }
  console.log('✅ Connected to Neon PostgreSQL database');
  release();
});

// ==================== ROUTES ====================

// Health check
app.get('/', (req, res) => {
  res.json({ 
    message: 'Apple Inventory API is running!',
    endpoints: {
      'GET /api/inventory': 'Get all inventory items',
      'GET /api/inventory/:id': 'Get specific item by ID',
      'GET /api/inventory/sku/:sku': 'Get item by SKU',
      'GET /api/inventory/category/:category': 'Get items by category',
      'POST /api/inventory': 'Create new item',
      'PUT /api/inventory/:id': 'Update item',
      'DELETE /api/inventory/:id': 'Delete item',
      'GET /api/inventory/search?q=query': 'Search inventory'
    }
  });
});

// GET all inventory items
app.get('/api/inventory', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM inventory ORDER BY id ASC'
    );
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// GET item by ID
app.get('/api/inventory/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM inventory WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Item not found' 
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// GET item by SKU
app.get('/api/inventory/sku/:sku', async (req, res) => {
  try {
    const { sku } = req.params;
    const result = await pool.query(
      'SELECT * FROM inventory WHERE sku = $1',
      [sku]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Item not found' 
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// GET items by category
app.get('/api/inventory/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const result = await pool.query(
      'SELECT * FROM inventory WHERE category = $1 ORDER BY name ASC',
      [category]
    );
    
    res.json({
      success: true,
      count: result.rows.length,
      category: category,
      data: result.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// SEARCH inventory
app.get('/api/inventory/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ 
        success: false, 
        error: 'Search query required' 
      });
    }
    
    const result = await pool.query(
      `SELECT * FROM inventory 
       WHERE name ILIKE $1 OR sku ILIKE $1 OR category ILIKE $1
       ORDER BY name ASC`,
      [`%${q}%`]
    );
    
    res.json({
      success: true,
      count: result.rows.length,
      query: q,
      data: result.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// POST create new item
app.post('/api/inventory', async (req, res) => {
  try {
    const { sku, name, quantity, price, category, location } = req.body;
    
    // Validation
    if (!sku || !name || quantity === undefined || !price || !category || !location) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: sku, name, quantity, price, category, location' 
      });
    }
    
    const result = await pool.query(
      `INSERT INTO inventory (sku, name, quantity, price, category, location) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [sku, name, quantity, price, category, location]
    );
    
    res.status(201).json({
      success: true,
      message: 'Item created successfully',
      data: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    if (err.code === '23505') { // Unique violation
      return res.status(400).json({ 
        success: false, 
        error: 'SKU already exists' 
      });
    }
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// PUT update item
app.put('/api/inventory/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { sku, name, quantity, price, category, location } = req.body;
    
    // Check if item exists
    const checkResult = await pool.query(
      'SELECT * FROM inventory WHERE id = $1',
      [id]
    );
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Item not found' 
      });
    }
    
    const result = await pool.query(
      `UPDATE inventory 
       SET sku = COALESCE($1, sku),
           name = COALESCE($2, name),
           quantity = COALESCE($3, quantity),
           price = COALESCE($4, price),
           category = COALESCE($5, category),
           location = COALESCE($6, location)
       WHERE id = $7
       RETURNING *`,
      [sku, name, quantity, price, category, location, id]
    );
    
    res.json({
      success: true,
      message: 'Item updated successfully',
      data: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(400).json({ 
        success: false, 
        error: 'SKU already exists' 
      });
    }
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// DELETE item
app.delete('/api/inventory/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'DELETE FROM inventory WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Item not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Item deleted successfully',
      data: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});