// models/galeriModel.js
// Berisi semua query SQL untuk tabel 'galeri'

const { pool } = require('../config/db');

const GaleriModel = {
  // Ambil semua foto galeri, diurutkan dari terbaru
  getAll: async () => {
    const [rows] = await pool.query(
      'SELECT * FROM galeri ORDER BY created_at DESC'
    );
    return rows;
  },

  // Ambil satu foto berdasarkan ID
  getById: async (id) => {
    const [rows] = await pool.query('SELECT * FROM galeri WHERE id = ?', [id]);
    return rows[0];
  },

  // Tambah foto baru
  create: async ({ judul, keterangan, gambar }) => {
    const [result] = await pool.query(
      'INSERT INTO galeri (judul, keterangan, gambar) VALUES (?, ?, ?)',
      [judul, keterangan, gambar]
    );
    return result.insertId;
  },

  // Update foto galeri
  update: async (id, { judul, keterangan, gambar }) => {
    const [result] = await pool.query(
      'UPDATE galeri SET judul = ?, keterangan = ?, gambar = ? WHERE id = ?',
      [judul, keterangan, gambar, id]
    );
    return result.affectedRows;
  },

  // Hapus foto galeri
  delete: async (id) => {
    const [result] = await pool.query('DELETE FROM galeri WHERE id = ?', [id]);
    return result.affectedRows;
  },

  // Hitung total foto galeri (untuk statistik dashboard)
  count: async () => {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM galeri');
    return rows[0].total;
  }
};

module.exports = GaleriModel;
