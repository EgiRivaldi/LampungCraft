// config/db.js
// Modul koneksi ke database MySQL menggunakan mysql2/promise
// Menggunakan connection pool agar efisien untuk banyak request bersamaan

const mysql = require('mysql2/promise');
require('dotenv').config();

// Buat connection pool
// Pool lebih baik dari single connection karena menangani banyak request secara bersamaan
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,   // Maksimal 10 koneksi aktif secara bersamaan
  queueLimit: 0
});

// Fungsi untuk mengetes koneksi saat server pertama kali dijalankan
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Koneksi database MySQL berhasil!');
    connection.release(); // Kembalikan koneksi ke pool
  } catch (error) {
    console.error('❌ Koneksi database gagal:', error.message);
    // Hentikan proses jika database tidak bisa diakses
    process.exit(1);
  }
};

module.exports = { pool, testConnection };
