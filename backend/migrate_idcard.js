const { pool } = require('../backend/config/db');

async function migrate() {
  try {
    console.log('Running migration for idcard columns in profil_umkm...');
    await pool.query(`
      ALTER TABLE profil_umkm
      ADD COLUMN IF NOT EXISTS idcard_gambar VARCHAR(255) DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS idcard_judul VARCHAR(150) DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS idcard_harga VARCHAR(50) DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS idcard_link VARCHAR(255) DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS idcard_produk_id INT DEFAULT NULL;
    `);
    console.log('Migration successful!');
    process.exit(0);
  } catch (err) {
    console.error('Migration error:', err);
    process.exit(1);
  }
}

migrate();
