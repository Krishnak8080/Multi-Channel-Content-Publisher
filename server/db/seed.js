const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function seed() {
  console.log('Starting database seeding...');
  
  const client = await pool.connect();
  try {
    // 1. Create table structure if they don't exist yet (backup)
    console.log('Verifying table schemas...');
    
    // Hash passwords
    const adminHash = await bcrypt.hash('admin123', 10);
    const editorHash = await bcrypt.hash('editor123', 10);
    const viewerHash = await bcrypt.hash('viewer123', 10);

    await client.query('BEGIN');

    // 2. Insert mock users
    const users = [
      { email: 'super_admin@example.com', password_hash: adminHash, role: 'super_admin' },
      { email: 'editor@example.com', password_hash: editorHash, role: 'editor' },
      { email: 'viewer@example.com', password_hash: viewerHash, role: 'viewer' }
    ];

    for (const user of users) {
      await client.query(`
        INSERT INTO users (email, password_hash, role)
        VALUES ($1, $2, $3)
        ON CONFLICT (email) DO UPDATE 
        SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role;
      `, [user.email, user.password_hash, user.role]);
      console.log(`Seeded user: ${user.email} as ${user.role}`);
    }

    await client.query('COMMIT');
    console.log('Database seeding completed successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error seeding database:', error);
  } finally {
    client.release();
    pool.end();
  }
}

seed();
