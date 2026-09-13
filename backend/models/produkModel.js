// models/produkModel.js
// Berisi semua query SQL untuk tabel 'produk'
// Setiap fungsi mengembalikan Promise, sehingga bisa digunakan dengan async/await

const { pool } = require('../config/db');

const ProdukModel = {
  // Ambil semua produk beserta nama kategorinya (JOIN dengan tabel kategori)
  getAll: async () => {
    const sql = `
      SELECT p.*, k.nama_kategori
      FROM produk p
      LEFT JOIN kategori k ON p.kategori_id = k.id
      ORDER BY p.created_at DESC
    `;
    const [rows] = await pool.query(sql);
    return rows;
  },

  // Ambil produk terbaru (untuk halaman Beranda — diambil 10 produk terbaru)
  getLatest: async (limit = 10) => {
    const sql = `
      SELECT p.*, k.nama_kategori
      FROM produk p
      LEFT JOIN kategori k ON p.kategori_id = k.id
      ORDER BY p.created_at DESC
      LIMIT ?
    `;
    const [rows] = await pool.query(sql, [limit]);
    return rows;
  },

  // Ambil satu produk berdasarkan ID
  getById: async (id) => {
    const sql = `
      SELECT p.*, k.nama_kategori
      FROM produk p
      LEFT JOIN kategori k ON p.kategori_id = k.id
      WHERE p.id = ?
    `;
    const [rows] = await pool.query(sql, [id]);
    return rows[0]; // Kembalikan objek tunggal, bukan array
  },

  // Tambah produk baru
  create: async ({ nama, kategori_id, deskripsi, harga, stok, gambar, gambar_2, gambar_3, no_wa }) => {
    const sql = `
      INSERT INTO produk (nama, kategori_id, deskripsi, harga, stok, gambar, gambar_2, gambar_3, no_wa)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [nama, kategori_id, deskripsi, harga, stok, gambar, gambar_2 || null, gambar_3 || null, no_wa || null]);
    return result.insertId;
  },

  // Update data produk
  update: async (id, { nama, kategori_id, deskripsi, harga, stok, gambar, gambar_2, gambar_3, no_wa }) => {
    const sql = `
      UPDATE produk
      SET nama = ?, kategori_id = ?, deskripsi = ?, harga = ?, stok = ?, gambar = ?, gambar_2 = ?, gambar_3 = ?, no_wa = ?
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [nama, kategori_id, deskripsi, harga, stok, gambar, gambar_2 || null, gambar_3 || null, no_wa || null, id]);
    return result.affectedRows;
  },

  // Hapus produk
  delete: async (id) => {
    const [result] = await pool.query('DELETE FROM produk WHERE id = ?', [id]);
    return result.affectedRows;
  },

  // Update stok produk saja secara langsung
  updateStok: async (id, stok) => {
    const sql = 'UPDATE produk SET stok = ? WHERE id = ?';
    const [result] = await pool.query(sql, [stok, id]);
    return result.affectedRows;
  },

  // Hitung total jumlah produk (untuk dashboard dan statistik)
  count: async () => {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM produk');
    return rows[0].total;
  }
};

module.exports = ProdukModel;
