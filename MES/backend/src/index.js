require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const logger = require('./utils/logger');

const app = express();

const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

app.use((req, res, next) => {
  req.db = pool;
  next();
});

const authRoutes = require('./routes/auth');
const productionRoutes = require('./routes/production');
const equipmentRoutes = require('./routes/equipment');
const qualityRoutes = require('./routes/quality');
const dashboardRoutes = require('./routes/dashboard');

app.use('/api/auth', authRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/quality', qualityRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'MES Backend is running' });
});

app.use((err, req, res, next) => {
  logger.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  logger.info(`MES Backend server is running on port ${PORT}`);
});