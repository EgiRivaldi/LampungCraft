// controllers/kategoriController.js
// Berisi semua handler untuk operasi CRUD kategori

const KategoriModel = require('../models/kategoriModel');

const kategoriController = {
  // GET /api/kategori — Ambil semua kategori
  getAll: async (req, res) => {
    try {
      const kategori = await KategoriModel.getAll();
      res.json({ success: true, data: kategori });
    } catch (error) {
      console.error('Error getAll kategori:', error);
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil data kategori.'
      });
    }
  },

  // GET /api/kategori/:id — Ambil satu kategori
  getById: async (req, res) => {
    try {
      const kategori = await KategoriModel.getById(req.params.id);
      if (!kategori) {
        return res.status(404).json({
          success: false,
          message: 'Kategori tidak ditemukan.'
        });
      }
      res.json({ success: true, data: kategori });
    } catch (error) {
      console.error('Error getById kategori:', error);
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil data kategori.'
      });
    }
  },

  // POST /api/kategori — Tambah kategori baru (admin only)
  create: async (req, res) => {
    try {
      const { nama_kategori } = req.body;

      // Validasi field wajib
      if (!nama_kategori || nama_kategori.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'Nama kategori wajib diisi.'
        });
      }

      const newId = await KategoriModel.create(nama_kategori.trim());
      const newKategori = await KategoriModel.getById(newId);

      res.status(201).json({
        success: true,
        message: 'Kategori berhasil ditambahkan!',
        data: newKategori
      });
    } catch (error) {
      console.error('Error create kategori:', error);
      res.status(500).json({
        success: false,
        message: 'Gagal menambahkan kategori.'
      });
    }
  },

  // PUT /api/kategori/:id — Update kategori (admin only)
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { nama_kategori } = req.body;

      if (!nama_kategori || nama_kategori.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'Nama kategori wajib diisi.'
        });
      }

      // Cek apakah kategori ada
      const existing = await KategoriModel.getById(id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Kategori tidak ditemukan.'
        });
      }

      await KategoriModel.update(id, nama_kategori.trim());
      const updated = await KategoriModel.getById(id);

      res.json({
        success: true,
        message: 'Kategori berhasil diperbarui!',
        data: updated
      });
    } catch (error) {
      console.error('Error update kategori:', error);
      res.status(500).json({
        success: false,
        message: 'Gagal memperbarui kategori.'
      });
    }
  },

  // DELETE /api/kategori/:id — Hapus kategori (admin only)
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      // Cek apakah kategori ada
      const existing = await KategoriModel.getById(id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Kategori tidak ditemukan.'
        });
      }

      await KategoriModel.delete(id);

      res.json({
        success: true,
        message: 'Kategori berhasil dihapus!'
      });
    } catch (error) {
      console.error('Error delete kategori:', error);
      // Tangani error foreign key (jika ada produk yang masih pakai kategori ini)
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(400).json({
          success: false,
          message: 'Kategori tidak bisa dihapus karena masih digunakan oleh produk.'
        });
      }
      res.status(500).json({
        success: false,
        message: 'Gagal menghapus kategori.'
      });
    }
  }
};

module.exports = kategoriController;
