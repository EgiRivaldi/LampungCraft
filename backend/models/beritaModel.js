// models/beritaModel.js
// Berisi semua query SQL untuk tabel 'berita'

const { pool } = require('../config/db');

const BeritaModel = {
  // Ambil semua berita, diurutkan dari yang terbaru
  getAll: async () => {
    const [rows] = await pool.query(
      'SELECT * FROM berita ORDER BY tanggal DESC, created_at DESC'
    );
    return rows;
  },

  // Ambil satu berita berdasarkan ID
  getById: async (id) => {
    const [rows] = await pool.query('SELECT * FROM berita WHERE id = ?', [id]);
    return rows[0];
  },

  // Tambah berita baru
  create: async ({ judul, isi, tanggal, gambar }) => {
    const [result] = await pool.query(
      'INSERT INTO berita (judul, isi, tanggal, gambar) VALUES (?, ?, ?, ?)',
      [judul, isi, tanggal, gambar]
    );
    return result.insertId;
  },

  // Update berita
  update: async (id, { judul, isi, tanggal, gambar }) => {
    const [result] = await pool.query(
      'UPDATE berita SET judul = ?, isi = ?, tanggal = ?, gambar = ? WHERE id = ?',
      [judul, isi, tanggal, gambar, id]
    );
    return result.affectedRows;
  },

  // Hapus berita
  delete: async (id) => {
    const [result] = await pool.query('DELETE FROM berita WHERE id = ?', [id]);
    return result.affectedRows;
  }
};

module.exports = BeritaModel;
