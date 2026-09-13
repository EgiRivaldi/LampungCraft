// controllers/beritaController.js
// Berisi handler untuk CRUD data berita (admin)

const BeritaModel = require('../models/beritaModel');
const path = require('path');
const fs = require('fs');

const beritaController = {
  // GET /api/berita — Ambil semua berita
  getAll: async (req, res) => {
    try {
      const berita = await BeritaModel.getAll();
      res.json({ success: true, data: berita });
    } catch (error) {
      console.error('Error getAll berita:', error);
      res.status(500).json({ success: false, message: 'Gagal mengambil data berita.' });
    }
  },

  // GET /api/berita/:id — Ambil satu berita berdasarkan ID
  getById: async (req, res) => {
    try {
      const berita = await BeritaModel.getById(req.params.id);
      if (!berita) {
        return res.status(404).json({ success: false, message: 'Berita tidak ditemukan.' });
      }
      res.json({ success: true, data: berita });
    } catch (error) {
      console.error('Error getById berita:', error);
      res.status(500).json({ success: false, message: 'Gagal mengambil data berita.' });
    }
  },

  // POST /api/berita — Tambah berita baru (admin)
  create: async (req, res) => {
    try {
      const { judul, isi, tanggal } = req.body;
      if (!judul || !judul.trim()) {
        return res.status(400).json({ success: false, message: 'Judul berita wajib diisi.' });
      }
      const gambar = req.file ? req.file.filename : null;
      const id = await BeritaModel.create({
        judul: judul.trim(),
        isi: isi || '',
        tanggal: tanggal || null,
        gambar
      });
      res.status(201).json({ success: true, message: 'Berita berhasil ditambahkan.', data: { id } });
    } catch (error) {
      console.error('Error create berita:', error);
      res.status(500).json({ success: false, message: 'Gagal menambahkan berita.' });
    }
  },

  // PUT /api/berita/:id — Update berita (admin)
  update: async (req, res) => {
    try {
      const { judul, isi, tanggal } = req.body;
      const { id } = req.params;

      const existing = await BeritaModel.getById(id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Berita tidak ditemukan.' });
      }

      if (!judul || !judul.trim()) {
        return res.status(400).json({ success: false, message: 'Judul berita wajib diisi.' });
      }

      // Jika ada gambar baru, hapus gambar lama
      let gambar = existing.gambar;
      if (req.file) {
        if (existing.gambar) {
          const oldPath = path.join(__dirname, '../uploads', existing.gambar);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        gambar = req.file.filename;
      }

      await BeritaModel.update(id, {
        judul: judul.trim(),
        isi: isi || '',
        tanggal: tanggal || null,
        gambar
      });
      res.json({ success: true, message: 'Berita berhasil diperbarui.' });
    } catch (error) {
      console.error('Error update berita:', error);
      res.status(500).json({ success: false, message: 'Gagal memperbarui berita.' });
    }
  },

  // DELETE /api/berita/:id — Hapus berita (admin)
  delete: async (req, res) => {
    try {
      const { id } = req.params;
      const existing = await BeritaModel.getById(id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Berita tidak ditemukan.' });
      }
      // Hapus file gambar jika ada
      if (existing.gambar) {
        const imgPath = path.join(__dirname, '../uploads', existing.gambar);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      }
      await BeritaModel.delete(id);
      res.json({ success: true, message: 'Berita berhasil dihapus.' });
    } catch (error) {
      console.error('Error delete berita:', error);
      res.status(500).json({ success: false, message: 'Gagal menghapus berita.' });
    }
  }
};

module.exports = beritaController;
