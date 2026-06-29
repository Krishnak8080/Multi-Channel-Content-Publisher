const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

async function initSchema() {
  console.log('Reading schema.sql...');
  
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  console.log('Connecting to database...');
  const client = await pool.connect();

  try {
    console.log('Applying database schema and RLS policies...');
    await client.query(sql);
    console.log('Database schema applied successfully!');
  } catch (error) {
    console.error('Error applying database schema:', error);
  } finally {
    client.release();
    pool.end();
  }
}

initSchema();
