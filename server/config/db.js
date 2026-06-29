// Database connection pool and RLS context managers
const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString || connectionString.includes('your-supabase-project-ref')) {
  console.warn(
    '\x1b[33m%s\x1b[0m',
    'WARNING: DATABASE_URL is not configured correctly in server/.env.\n' +
    'Please set a valid Supabase PostgreSQL connection string to run the database operations.'
  );
}

const pool = new Pool({
  connectionString: connectionString,
  ssl: connectionString && connectionString.includes('supabase.co') 
    ? { rejectUnauthorized: false } 
    : false
});

pool.on('error', (err) => {
  console.error('Unexpected database client error in pool:', err);
});

module.exports = {
  pool,
  /**
   * Standard query execution bypassing custom RLS context (useful for internal scripts or background jobs run by super_admin)
   */
  query: (text, params) => pool.query(text, params),

  /**
   * Execute queries inside a transaction while setting local session variables.
   * This is required for PostgreSQL RLS policies to evaluate the role/user correctly.
   * @param {string} text - SQL Query text
   * @param {Array} params - Query parameters
   * @param {string} userId - UUID of the authenticated user
   * @param {string} userRole - Role string ('super_admin', 'editor', 'viewer')
   */
  queryWithUser: async (text, params, userId, userRole) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      // Set local variables scoped to the current transaction
      if (userId) {
        await client.query(`SELECT set_config('app.current_user_id', $1, true)`, [userId]);
      }
      if (userRole) {
        await client.query(`SELECT set_config('app.current_user_role', $2, true)`, [userRole]);
      }
      
      const res = await client.query(text, params);
      await client.query('COMMIT');
      return res;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
};
