const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

router.get('/orders', authMiddleware, async (req, res) => {
  try {
    const result = await req.db.query(`
      SELECT po.*, 
        (SELECT COUNT(*) FROM production_records WHERE production_order_id = po.id) as record_count
      FROM production_orders po
      ORDER BY created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

router.post('/orders', authMiddleware, async (req, res) => {
  try {
    const { order_number, product_name, quantity, priority, planned_start_date, planned_end_date } = req.body;

    const result = await req.db.query(
      `INSERT INTO production_orders 
       (order_number, product_name, quantity, priority, planned_start_date, planned_end_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')
       RETURNING *`,
      [order_number, product_name, quantity, priority, planned_start_date, planned_end_date]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

router.put('/orders/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, actual_start_date, actual_end_date } = req.body;

    const result = await req.db.query(
      `UPDATE production_orders 
       SET status = COALESCE($1, status),
           actual_start_date = COALESCE($2, actual_start_date),
           actual_end_date = COALESCE($3, actual_end_date)
       WHERE id = $4
       RETURNING *`,
      [status, actual_start_date, actual_end_date, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

router.get('/records', authMiddleware, async (req, res) => {
  try {
    const { order_id, equipment_id, start_date, end_date } = req.query;

    let query = `
      SELECT pr.*, po.order_number, po.product_name, e.name as equipment_name
      FROM production_records pr
      JOIN production_orders po ON pr.production_order_id = po.id
      LEFT JOIN equipment e ON pr.equipment_id = e.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (order_id) {
      query += ` AND pr.production_order_id = $${paramIndex}`;
      params.push(order_id);
      paramIndex++;
    }

    if (equipment_id) {
      query += ` AND pr.equipment_id = $${paramIndex}`;
      params.push(equipment_id);
      paramIndex++;
    }

    if (start_date) {
      query += ` AND pr.record_time >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }

    if (end_date) {
      query += ` AND pr.record_time <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }

    query += ' ORDER BY pr.record_time DESC';

    const result = await req.db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get records error:', error);
    res.status(500).json({ error: 'Failed to fetch records' });
  }
});

router.post('/records', authMiddleware, async (req, res) => {
  try {
    const { production_order_id, equipment_id, quantity, status, operator_id, notes } = req.body;

    const result = await req.db.query(
      `INSERT INTO production_records 
       (production_order_id, equipment_id, quantity, status, operator_id, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [production_order_id, equipment_id, quantity, status, operator_id, notes]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create record error:', error);
    res.status(500).json({ error: 'Failed to create record' });
  }
});

router.get('/schedule', authMiddleware, async (req, res) => {
  try {
    const result = await req.db.query(`
      SELECT po.*, 
        (SELECT COUNT(*) FROM production_records WHERE production_order_id = po.id) as record_count
      FROM production_orders po
      WHERE po.status IN ('pending', 'in_progress')
      ORDER BY po.priority DESC, po.planned_start_date ASC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({ error: 'Failed to fetch schedule' });
  }
});

module.exports = router;