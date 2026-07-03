const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();
router.use(requireAuth);

// GET all bills, with optional filters via query params
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM bills ORDER BY created_at DESC');
    const bills = result.rows;

    // attach items to each bill
    for (const bill of bills) {
      const itemsResult = await pool.query('SELECT * FROM bill_items WHERE bill_id = $1', [bill.id]);
      bill.items = itemsResult.rows;
    }

    res.json(bills);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bills.' });
  }
});

// POST create a new bill (uses a transaction)
router.post('/', async (req, res) => {
  const { customerName, phone, outDate, returnDate, items } = req.body;

  if (!customerName || !outDate || !returnDate || !items || items.length === 0) {
    return res.status(400).json({ error: 'Customer name, dates, and at least one item are required.' });
  }

  const client = await pool.connect(); // get a dedicated connection for the transaction

  try {
    await client.query('BEGIN');

    // calculate total (days * rate * qty for each item)
    const days = Math.max(1, Math.round((new Date(returnDate) - new Date(outDate)) / (1000 * 60 * 60 * 24)));
    let total = 0;
    for (const item of items) {
      total += item.rate * item.qty * days;
    }

    // insert the bill
    const billResult = await client.query(
      `INSERT INTO bills (customer_name, phone, out_date, return_date, total, status)
       VALUES ($1, $2, $3, $4, $5, 'out') RETURNING *`,
      [customerName, phone || null, outDate, returnDate, total]
    );
    const bill = billResult.rows[0];

    // insert each bill item + decrement stock
    for (const item of items) {
      await client.query(
        `INSERT INTO bill_items (bill_id, item_id, item_name, qty, rate) VALUES ($1,$2,$3,$4,$5)`,
        [bill.id, item.itemId, item.name, item.qty, item.rate]
      );

      const stockCheck = await client.query('SELECT stock FROM inventory WHERE id = $1', [item.itemId]);
      if (stockCheck.rows.length === 0 || stockCheck.rows[0].stock < item.qty) {
        throw new Error(`Not enough stock for ${item.name}.`);
      }

      await client.query('UPDATE inventory SET stock = stock - $1 WHERE id = $2', [item.qty, item.itemId]);
    }

    await client.query('COMMIT'); // everything succeeded — save it all permanently
    bill.items = items;
    res.json(bill);

  } catch (err) {
    await client.query('ROLLBACK'); // something failed — undo everything above
    console.error(err);
    res.status(400).json({ error: err.message || 'Failed to create bill.' });
  } finally {
    client.release(); // always give the connection back to the pool
  }
});

// PATCH mark a bill as returned (restocks inventory)
router.patch('/:id/return', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const billResult = await client.query('SELECT * FROM bills WHERE id = $1', [req.params.id]);
    if (billResult.rows.length === 0) {
      throw new Error('Bill not found.');
    }
    const bill = billResult.rows[0];

    const itemsResult = await client.query('SELECT * FROM bill_items WHERE bill_id = $1', [bill.id]);
    for (const item of itemsResult.rows) {
      await client.query('UPDATE inventory SET stock = stock + $1 WHERE id = $2', [item.qty, item.item_id]);
    }

    const updated = await client.query(
      `UPDATE bills SET status = 'returned', returned_on = CURRENT_DATE, returned_at = NOW() WHERE id = $1 RETURNING *`,
      [bill.id]
    );

    await client.query('COMMIT');
    res.json(updated.rows[0]);

  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(400).json({ error: err.message || 'Failed to mark as returned.' });
  } finally {
    client.release();
  }
});

module.exports = router;