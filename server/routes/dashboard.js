const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
    try {
        function toLocalDateString(date) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }

        const today = toLocalDateString(new Date());
        const tomorrow = toLocalDateString(new Date(Date.now() + 86400000));

        const todaysBills = await pool.query(
            `SELECT COALESCE(SUM(total),0) AS revenue, COUNT(*) AS count
       FROM bills WHERE out_date::date = $1`,
            [today]
        );

        const dueToday = await pool.query(
            `SELECT COUNT(*) FROM bills WHERE status='out' AND return_date::date = $1`,
            [today]
        );

        const dueTomorrow = await pool.query(
            `SELECT COUNT(*) FROM bills WHERE status='out' AND return_date::date = $1`,
            [tomorrow]
        );

        const overdue = await pool.query(
            `SELECT COUNT(*) FROM bills WHERE status='out' AND return_date::date < $1`,
            [today]
        );

        const lowStock = await pool.query(
            `SELECT id, name, stock FROM inventory WHERE stock <= 2 ORDER BY stock ASC`
        );

        const invStats = await pool.query(
            `SELECT COUNT(*) AS item_count, COALESCE(SUM(rate * stock),0) AS total_value FROM inventory`
        );

        const attention = await pool.query(
      `SELECT id, invoice_no, customer_name, phone, return_date
       FROM bills
       WHERE status='out' AND return_date::date <= $1
       ORDER BY return_date ASC`,
      [tomorrow]
    );

        res.json({
            todaysRevenue: Number(todaysBills.rows[0].revenue),
            todaysBillCount: Number(todaysBills.rows[0].count),
            dueToday: Number(dueToday.rows[0].count),
            dueTomorrow: Number(dueTomorrow.rows[0].count),
            overdue: Number(overdue.rows[0].count),
            inventoryCount: Number(invStats.rows[0].item_count),
            inventoryValue: Number(invStats.rows[0].total_value),
            lowStock: lowStock.rows,
            needsAttention: attention.rows,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load dashboard.' });
    }
});

module.exports = router;