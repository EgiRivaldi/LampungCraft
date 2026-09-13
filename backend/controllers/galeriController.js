// controllers/galeriController.js
// Berisi handler untuk CRUD data galeri foto

const GaleriModel = require('../models/galeriModel');
const path = require('path');
const fs = require('fs');

const galeriController = {
  // GET /api/galeri — Ambil semua foto galeri
  getAll: async (req, res) => {
    try {
      const galeri = await GaleriModel.getAll();
      res.json({ success: true, data: galeri });
    } catch (error) {
      console.error('Error getAll galeri:', error);
      res.status(500).json({ success: false, message: 'Gagal mengambil data galeri.' });
    }
  },

  // GET /api/galeri/:id — Ambil satu foto galeri
  getById: async (req, res) => {
    try {
      const item = await GaleriModel.getById(req.params.id);
      if (!item) {
        return res.status(404).json({ success: false, message: 'Foto tidak ditemukan.' });
      }
      res.json({ success: true, data: item });
    } catch (error) {
      console.error('Error getById galeri:', error);
      res.status(500).json({ success: false, message: 'Gagal mengambil data galeri.' });
    }
  },

  // POST /api/galeri — Tambah foto baru (admin)
  create: async (req, res) => {
    try {
      const { judul, keterangan } = req.body;
      if (!judul || !judul.trim()) {
        return res.status(400).json({ success: false, message: 'Judul foto wajib diisi.' });
      }
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Gambar wajib diupload.' });
      }
      const id = await GaleriModel.create({
        judul: judul.trim(),
        keterangan: keterangan || '',
        gambar: req.file.filename
      });
      res.status(201).json({ success: true, message: 'Foto berhasil ditambahkan.', data: { id } });
    } catch (error) {
      console.error('Error create galeri:', error);
      res.status(500).json({ success: false, message: 'Gagal menambahkan foto.' });
    }
  },

  // PUT /api/galeri/:id — Update foto galeri (admin)
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { judul, keterangan } = req.body;

      const existing = await GaleriModel.getById(id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Foto tidak ditemukan.' });
      }

      if (!judul || !judul.trim()) {
        return res.status(400).json({ success: false, message: 'Judul foto wajib diisi.' });
      }

      // Jika ada gambar baru, hapus file lama
      let gambar = existing.gambar;
      if (req.file) {
        if (existing.gambar) {
          const oldPath = path.join(__dirname, '../uploads', existing.gambar);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        gambar = req.file.filename;
      }

      await GaleriModel.update(id, {
        judul: judul.trim(),
        keterangan: keterangan || '',
        gambar
      });
      res.json({ success: true, message: 'Foto berhasil diperbarui.' });
    } catch (error) {
      console.error('Error update galeri:', error);
      res.status(500).json({ success: false, message: 'Gagal memperbarui foto.' });
    }
  },

  // DELETE /api/galeri/:id — Hapus foto galeri (admin)
  delete: async (req, res) => {
    try {
      const { id } = req.params;
      const existing = await GaleriModel.getById(id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Foto tidak ditemukan.' });
      }
      // Hapus file gambar dari disk
      if (existing.gambar) {
        const imgPath = path.join(__dirname, '../uploads', existing.gambar);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      }
      await GaleriModel.delete(id);
      res.json({ success: true, message: 'Foto berhasil dihapus.' });
    } catch (error) {
      console.error('Error delete galeri:', error);
      res.status(500).json({ success: false, message: 'Gagal menghapus foto.' });
    }
  },

  // GET /api/galeri/stats — Statistik jumlah foto
  getStats: async (req, res) => {
    try {
      const total = await GaleriModel.count();
      res.json({ success: true, data: { totalGaleri: total } });
    } catch (error) {
      console.error('Error getStats galeri:', error);
      res.status(500).json({ success: false, message: 'Gagal mengambil statistik galeri.' });
    }
  }
};

module.exports = galeriController;
