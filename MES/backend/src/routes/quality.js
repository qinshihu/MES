const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

router.get('/inspections', authMiddleware, async (req, res) => {
  try {
    const { order_id, start_date, end_date, status } = req.query;

    let query = `
      SELECT qi.*, po.order_number, po.product_name, u.name as inspector_name
      FROM quality_inspections qi
      JOIN production_orders po ON qi.production_order_id = po.id
      LEFT JOIN users u ON qi.inspector_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (order_id) {
      query += ` AND qi.production_order_id = $${paramIndex}`;
      params.push(order_id);
      paramIndex++;
    }

    if (start_date) {
      query += ` AND qi.inspection_date >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }

    if (end_date) {
      query += ` AND qi.inspection_date <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }

    if (status) {
      query += ` AND qi.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    query += ' ORDER BY qi.inspection_date DESC';

    const result = await req.db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get inspections error:', error);
    res.status(500).json({ error: 'Failed to fetch inspections' });
  }
});

router.post('/inspections', authMiddleware, async (req, res) => {
  try {
    const { production_order_id, inspector_id, inspection_date, sample_size, defect_count, status, notes } = req.body;

    const result = await req.db.query(
      `INSERT INTO quality_inspections 
       (production_order_id, inspector_id, inspection_date, sample_size, defect_count, status, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [production_order_id, inspector_id, inspection_date, sample_size, defect_count, status || 'pending', notes]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create inspection error:', error);
    res.status(500).json({ error: 'Failed to create inspection' });
  }
});

router.get('/defects', authMiddleware, async (req, res) => {
  try {
    const { inspection_id, start_date, end_date } = req.query;

    let query = `
      SELECT dq.*, qi.inspection_date, po.order_number, po.product_name
      FROM defect_records dq
      JOIN quality_inspections qi ON dq.inspection_id = qi.id
      JOIN production_orders po ON qi.production_order_id = po.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (inspection_id) {
      query += ` AND dq.inspection_id = $${paramIndex}`;
      params.push(inspection_id);
      paramIndex++;
    }

    if (start_date) {
      query += ` AND qi.inspection_date >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }

    if (end_date) {
      query += ` AND qi.inspection_date <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }

    query += ' ORDER BY dq.created_at DESC';

    const result = await req.db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get defects error:', error);
    res.status(500).json({ error: 'Failed to fetch defects' });
  }
});

router.post('/defects', authMiddleware, async (req, res) => {
  try {
    const { inspection_id, defect_type, quantity, description, severity } = req.body;

    const result = await req.db.query(
      `INSERT INTO defect_records 
       (inspection_id, defect_type, quantity, description, severity)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [inspection_id, defect_type, quantity, description, severity]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create defect record error:', error);
    res.status(500).json({ error: 'Failed to create defect record' });
  }
});

router.get('/statistics', authMiddleware, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    const result = await req.db.query(`
      SELECT 
        COUNT(*) as total_inspections,
        COUNT(CASE WHEN status = 'passed' THEN 1 END) as passed_inspections,
        COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_inspections,
        SUM(sample_size) as total_sampled,
        SUM(defect_count) as total_defects,
        CASE 
          WHEN SUM(sample_size) > 0 
          THEN ROUND((SUM(defect_count)::numeric / SUM(sample_size) * 100), 2)
          ELSE 0 
        END as defect_rate
      FROM quality_inspections
      WHERE inspection_date BETWEEN $1 AND $2
    `, [start_date || '2024-01-01', end_date || new Date().toISOString().split('T')[0]]);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get quality statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch quality statistics' });
  }
});

module.exports = router;