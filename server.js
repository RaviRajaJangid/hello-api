const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// PostgreSQL Connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('railway')
    ? { rejectUnauthorized: false }
    : false
});

// Auto-initialize table on startup
async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS visit_logs (
        id SERIAL PRIMARY KEY,
        visited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Database initialized successfully.');
  } catch (err) {
    console.error('Database initialization error:', err);
  }
}
initDB();

// Route 1: Base Health Check
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    service: 'BookMyMarshal API',
    message: 'Hello from Node.js server!'
  });
});

// Route 2: PostgreSQL Hello Endpoint (Records visit and reads from DB)
app.get('/api/hello', async (req, res) => {
  try {
    // Insert a new visit record into PostgreSQL
    await pool.query('INSERT INTO visit_logs DEFAULT VALUES');

    // Get total count of visits stored in PostgreSQL
    const countResult = await pool.query('SELECT COUNT(*) as total_visits FROM visit_logs');
    const totalVisits = countResult.rows[0].total_visits;

    res.json({
      success: true,
      greeting: 'Hello from your API & PostgreSQL Database!',
      storage_type: 'PostgreSQL on Railway',
      total_database_visits: parseInt(totalVisits, 10),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Database query error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});