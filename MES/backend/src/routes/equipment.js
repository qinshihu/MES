const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await req.db.query(`
      SELECT e.*, 
        (SELECT COUNT(*) FROM maintenance_records WHERE equipment_id = e.id AND status = 'pending') as pending_maintenance
      FROM equipment e
      ORDER BY e.name
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Get equipment error:', error);
    res.status(500).json({ error: 'Failed to fetch equipment' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, code, type, model, manufacturer, installation_date, status } = req.body;

    const result = await req.db.query(
      `INSERT INTO equipment 
       (name, code, type, model, manufacturer, installation_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, code, type, model, manufacturer, installation_date, status || 'active']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create equipment error:', error);
    res.status(500).json({ error: 'Failed to create equipment' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, type, model, manufacturer, installation_date, status } = req.body;

    const result = await req.db.query(
      `UPDATE equipment 
       SET name = COALESCE($1, name),
           code = COALESCE($2, code),
           type = COALESCE($3, type),
           model = COALESCE($4, model),
           manufacturer = COALESCE($5, manufacturer),
           installation_date = COALESCE($6, installation_date),
           status = COALESCE($7, status)
       WHERE id = $8
       RETURNING *`,
      [name, code, type, model, manufacturer, installation_date, status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Equipment not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update equipment error:', error);
    res.status(500).json({ error: 'Failed to update equipment' });
  }
});

router.get('/:id/oee', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { start_date, end_date } = req.query;

    const result = await req.db.query(
      `SELECT * FROM oee_data 
       WHERE equipment_id = $1 
         AND record_date BETWEEN $2 AND $3
       ORDER BY record_date DESC`,
      [id, start_date || '2024-01-01', end_date || new Date().toISOString().split('T')[0]]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get OEE error:', error);
    res.status(500).json({ error: 'Failed to fetch OEE data' });
  }
});

router.post('/:id/oee', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { record_date, availability, performance, quality, oee } = req.body;

    const result = await req.db.query(
      `INSERT INTO oee_data 
       (equipment_id, record_date, availability, performance, quality, oee)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (equipment_id, record_date) 
       DO UPDATE SET 
         availability = EXCLUDED.availability,
         performance = EXCLUDED.performance,
         quality = EXCLUDED.quality,
         oee = EXCLUDED.oee
       RETURNING *`,
      [id, record_date, availability, performance, quality, oee]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Create OEE error:', error);
    res.status(500).json({ error: 'Failed to create OEE data' });
  }
});

router.get('/:id/maintenance', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await req.db.query(
      `SELECT mr.*, u.name as operator_name 
       FROM maintenance_records mr
       LEFT JOIN users u ON mr.operator_id = u.id
       WHERE mr.equipment_id = $1
       ORDER BY mr.scheduled_date DESC`,
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get maintenance records error:', error);
    res.status(500).json({ error: 'Failed to fetch maintenance records' });
  }
});

router.post('/:id/maintenance', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { type, description, scheduled_date, operator_id, status } = req.body;

    const result = await req.db.query(
      `INSERT INTO maintenance_records 
       (equipment_id, type, description, scheduled_date, operator_id, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, type, description, scheduled_date, operator_id, status || 'pending']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create maintenance record error:', error);
    res.status(500).json({ error: 'Failed to create maintenance record' });
  }
});

module.exports = router;