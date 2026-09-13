// models/kategoriModel.js
// Berisi semua query SQL untuk tabel 'kategori'

const { pool } = require('../config/db');

const KategoriModel = {
  // Ambil semua kategori
  getAll: async () => {
    const [rows] = await pool.query('SELECT * FROM kategori ORDER BY nama_kategori ASC');
    return rows;
  },

  // Ambil satu kategori berdasarkan ID
  getById: async (id) => {
    const [rows] = await pool.query('SELECT * FROM kategori WHERE id = ?', [id]);
    return rows[0];
  },

  // Tambah kategori baru
  create: async (nama_kategori) => {
    const [result] = await pool.query(
      'INSERT INTO kategori (nama_kategori) VALUES (?)',
      [nama_kategori]
    );
    return result.insertId;
  },

  // Update nama kategori
  update: async (id, nama_kategori) => {
    const [result] = await pool.query(
      'UPDATE kategori SET nama_kategori = ? WHERE id = ?',
      [nama_kategori, id]
    );
    return result.affectedRows;
  },

  // Hapus kategori
  delete: async (id) => {
    const [result] = await pool.query('DELETE FROM kategori WHERE id = ?', [id]);
    return result.affectedRows;
  },

  // Hitung total kategori
  count: async () => {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM kategori');
    return rows[0].total;
  }
};

module.exports = KategoriModel;
