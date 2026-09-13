// models/profilModel.js
// Berisi query SQL untuk tabel 'profil_umkm'
// Tabel ini menyimpan profil UMKM dan konfigurasi ID Card Hero

const { pool } = require('../config/db');

const ProfilModel = {
  // Ambil profil UMKM (selalu ambil baris pertama)
  get: async () => {
    const [rows] = await pool.query('SELECT * FROM profil_umkm LIMIT 1');
    return rows[0];
  },

  // Update profil UMKM berdasarkan ID
  update: async (id, { nama_usaha, alamat, kontak, tahun_berdiri, deskripsi, visi, misi }) => {
    const sql = `
      UPDATE profil_umkm
      SET nama_usaha = ?, alamat = ?, kontak = ?, tahun_berdiri = ?,
          deskripsi = ?, visi = ?, misi = ?
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [
      nama_usaha, alamat, kontak, tahun_berdiri, deskripsi, visi, misi, id
    ]);
    return result.affectedRows;
  },

  // Update konfigurasi ID Card Hero Best Seller
  updateIdCard: async (id, { idcard_gambar, idcard_judul, idcard_harga, idcard_link, idcard_produk_id }) => {
    let sql, params;
    if (idcard_gambar !== undefined) {
      sql = `
        UPDATE profil_umkm
        SET idcard_gambar = ?, idcard_judul = ?, idcard_harga = ?, idcard_link = ?, idcard_produk_id = ?
        WHERE id = ?
      `;
      params = [idcard_gambar, idcard_judul, idcard_harga, idcard_link, idcard_produk_id || null, id];
    } else {
      sql = `
        UPDATE profil_umkm
        SET idcard_judul = ?, idcard_harga = ?, idcard_link = ?, idcard_produk_id = ?
        WHERE id = ?
      `;
      params = [idcard_judul, idcard_harga, idcard_link, idcard_produk_id || null, id];
    }
    const [result] = await pool.query(sql, params);
    return result.affectedRows;
  }
};

module.exports = ProfilModel;
