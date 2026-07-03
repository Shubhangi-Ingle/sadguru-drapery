const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

// All inventory routes require a logged-in owner
router.use(requireAuth);

// GET all inventory
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM inventory ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch inventory.' });
  }
});

// POST add new costume
router.post('/', async (req, res) => {
  try {
    const { name, category, size, rate, stock } = req.body;
    if (!name || rate === undefined || stock === undefined) {
      return res.status(400).json({ error: 'Name, rate, and stock are required.' });
    }
    const result = await pool.query(
      'INSERT INTO inventory (name, category, size, rate, stock) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [name, category || null, size || null, rate, stock]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add costume.' });
  }
});

// PUT edit an existing costume
router.put('/:id', async (req, res) => {
  try {
    const { name, category, size, rate, stock } = req.body;
    const result = await pool.query(
      'UPDATE inventory SET name=$1, category=$2, size=$3, rate=$4, stock=$5 WHERE id=$6 RETURNING *',
      [name, category || null, size || null, rate, stock, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Costume not found.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update costume.' });
  }
});

// DELETE a costume
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM inventory WHERE id=$1', [req.params.id]);
    res.json({ message: 'Deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete costume.' });
  }
});

module.exports = router;