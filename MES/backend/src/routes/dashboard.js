const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

router.get('/overview', authMiddleware, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    const [
      ordersResult,
      equipmentResult,
      qualityResult,
      productionResult
    ] = await Promise.all([
      req.db.query(`
        SELECT 
          COUNT(*) as total_orders,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
          COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_orders,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders
        FROM production_orders
        WHERE created_at BETWEEN $1 AND $2
      `, [start_date || '2024-01-01', end_date || new Date().toISOString().split('T')[0]]),

      req.db.query(`
        SELECT 
          COUNT(*) as total_equipment,
          COUNT(CASE WHEN status = 'active' THEN 1 END) as active_equipment,
          COUNT(CASE WHEN status = 'maintenance' THEN 1 END) as maintenance_equipment,
          COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive_equipment
        FROM equipment
      `),

      req.db.query(`
        SELECT 
          COUNT(*) as total_inspections,
          COUNT(CASE WHEN status = 'passed' THEN 1 END) as passed_inspections,
          COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_inspections,
          ROUND(AVG(CASE WHEN sample_size > 0 THEN (defect_count::numeric / sample_size * 100) END), 2) as avg_defect_rate
        FROM quality_inspections
        WHERE inspection_date BETWEEN $1 AND $2
      `, [start_date || '2024-01-01', end_date || new Date().toISOString().split('T')[0]]),

      req.db.query(`
        SELECT 
          COUNT(*) as total_records,
          SUM(quantity) as total_produced,
          ROUND(AVG(oee), 2) as avg_oee
        FROM oee_data
        WHERE record_date BETWEEN $1 AND $2
      `, [start_date || '2024-01-01', end_date || new Date().toISOString().split('T')[0]])
    ]);

    res.json({
      orders: ordersResult.rows[0],
      equipment: equipmentResult.rows[0],
      quality: qualityResult.rows[0],
      production: productionResult.rows[0]
    });
  } catch (error) {
    console.error('Get dashboard overview error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard overview' });
  }
});

router.get('/production-trend', authMiddleware, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    const result = await req.db.query(`
      SELECT 
        DATE_TRUNC('day', record_time) as date,
        COUNT(*) as record_count,
        SUM(quantity) as total_quantity
      FROM production_records
      WHERE record_time BETWEEN $1 AND $2
      GROUP BY DATE_TRUNC('day', record_time)
      ORDER BY date
    `, [start_date || '2024-01-01', end_date || new Date().toISOString().split('T')[0]]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get production trend error:', error);
    res.status(500).json({ error: 'Failed to fetch production trend' });
  }
});

router.get('/quality-trend', authMiddleware, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    const result = await req.db.query(`
      SELECT 
        DATE_TRUNC('day', inspection_date) as date,
        COUNT(*) as inspection_count,
        SUM(sample_size) as total_sampled,
        SUM(defect_count) as total_defects,
        ROUND(AVG(CASE WHEN sample_size > 0 THEN (defect_count::numeric / sample_size * 100) END), 2) as defect_rate
      FROM quality_inspections
      WHERE inspection_date BETWEEN $1 AND $2
      GROUP BY DATE_TRUNC('day', inspection_date)
      ORDER BY date
    `, [start_date || '2024-01-01', end_date || new Date().toISOString().split('T')[0]]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get quality trend error:', error);
    res.status(500).json({ error: 'Failed to fetch quality trend' });
  }
});

router.get('/equipment-status', authMiddleware, async (req, res) => {
  try {
    const result = await req.db.query(`
      SELECT 
        e.id,
        e.name,
        e.code,
        e.status,
        (SELECT COUNT(*) FROM maintenance_records WHERE equipment_id = e.id AND status = 'pending') as pending_maintenance,
        (SELECT ROUND(AVG(oee), 2) FROM oee_data WHERE equipment_id = e.id AND record_date >= CURRENT_DATE - INTERVAL '30 days') as avg_oee_30d
      FROM equipment e
      ORDER BY e.name
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get equipment status error:', error);
    res.status(500).json({ error: 'Failed to fetch equipment status' });
  }
});

module.exports = router;