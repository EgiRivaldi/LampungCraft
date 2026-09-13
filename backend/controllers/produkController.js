// controllers/produkController.js
// Berisi semua handler untuk operasi CRUD produk
// Setiap fungsi menangani satu endpoint API

const ProdukModel = require('../models/produkModel');
const path = require('path');
const fs = require('fs');

const produkController = {
  // GET /api/produk — Ambil semua produk
  getAll: async (req, res) => {
    try {
      const produk = await ProdukModel.getAll();
      res.json({ success: true, data: produk });
    } catch (error) {
      console.error('Error getAll produk:', error);
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil data produk dari database.'
      });
    }
  },

  // GET /api/produk/latest — Ambil produk terbaru (untuk halaman Beranda)
  getLatest: async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const produk = await ProdukModel.getLatest(limit);
      res.json({ success: true, data: produk });
    } catch (error) {
      console.error('Error getLatest produk:', error);
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil data produk terbaru.'
      });
    }
  },

  // GET /api/produk/:id — Ambil satu produk berdasarkan ID
  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const produk = await ProdukModel.getById(id);

      if (!produk) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan.'
        });
      }

      res.json({ success: true, data: produk });
    } catch (error) {
      console.error('Error getById produk:', error);
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil data produk.'
      });
    }
  },

  // POST /api/produk — Tambah produk baru (membutuhkan autentikasi)
  create: async (req, res) => {
    try {
      const { nama, kategori_id, deskripsi, harga, stok, no_wa } = req.body;

      // Helper pembersih file jika gagal
      const cleanupFiles = () => {
        if (req.files) {
          Object.values(req.files).forEach((files) => {
            files.forEach((f) => {
              if (f?.path && fs.existsSync(f.path)) fs.unlinkSync(f.path);
            });
          });
        }
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      };

      // Validasi field wajib di sisi server
      if (!nama || !harga || !kategori_id) {
        cleanupFiles();
        return res.status(400).json({
          success: false,
          message: 'Nama produk, harga, dan kategori wajib diisi.'
        });
      }

      // Validasi harga harus angka positif
      if (isNaN(harga) || parseFloat(harga) <= 0) {
        cleanupFiles();
        return res.status(400).json({
          success: false,
          message: 'Harga harus berupa angka positif.'
        });
      }

      // Ambil 3 file gambar yang diupload
      const gambar = req.files?.['gambar']?.[0]?.filename || (req.file ? req.file.filename : null);
      const gambar_2 = req.files?.['gambar_2']?.[0]?.filename || null;
      const gambar_3 = req.files?.['gambar_3']?.[0]?.filename || null;

      const newId = await ProdukModel.create({
        nama,
        kategori_id: parseInt(kategori_id),
        deskripsi,
        harga: parseFloat(harga),
        stok: parseInt(stok) || 0,
        gambar,
        gambar_2,
        gambar_3,
        no_wa: no_wa || null,
      });

      // Ambil data produk yang baru dibuat untuk dikirim kembali ke client
      const newProduk = await ProdukModel.getById(newId);

      res.status(201).json({
        success: true,
        message: 'Produk berhasil ditambahkan!',
        data: newProduk
      });
    } catch (error) {
      console.error('Error create produk:', error);
      if (req.files) {
        Object.values(req.files).forEach((files) => {
          files.forEach((f) => {
            if (f?.path && fs.existsSync(f.path)) fs.unlinkSync(f.path);
          });
        });
      }
      res.status(500).json({
        success: false,
        message: 'Gagal menambahkan produk. Silakan coba lagi.'
      });
    }
  },

  // PUT /api/produk/:id — Update produk (membutuhkan autentikasi)
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { nama, kategori_id, deskripsi, harga, stok, no_wa } = req.body;

      const cleanupFiles = () => {
        if (req.files) {
          Object.values(req.files).forEach((files) => {
            files.forEach((f) => {
              if (f?.path && fs.existsSync(f.path)) fs.unlinkSync(f.path);
            });
          });
        }
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      };

      // Cek apakah produk yang akan diupdate ada
      const existingProduk = await ProdukModel.getById(id);
      if (!existingProduk) {
        cleanupFiles();
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan.'
        });
      }

      // Validasi field wajib
      if (!nama || !harga || !kategori_id) {
        cleanupFiles();
        return res.status(400).json({
          success: false,
          message: 'Nama produk, harga, dan kategori wajib diisi.'
        });
      }

      const removeOld = (filename) => {
        if (!filename) return;
        const oldPath = path.join(__dirname, '../uploads', filename);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      };

      // Handle Gambar 1 (Utama)
      let gambar = existingProduk.gambar;
      if (req.files?.['gambar']?.[0]) {
        removeOld(existingProduk.gambar);
        gambar = req.files['gambar'][0].filename;
      } else if (req.file) {
        removeOld(existingProduk.gambar);
        gambar = req.file.filename;
      } else if (req.body.hapus_gambar === 'true') {
        removeOld(existingProduk.gambar);
        gambar = null;
      }

      // Handle Gambar 2 (Tumpukan 2)
      let gambar_2 = existingProduk.gambar_2;
      if (req.files?.['gambar_2']?.[0]) {
        removeOld(existingProduk.gambar_2);
        gambar_2 = req.files['gambar_2'][0].filename;
      } else if (req.body.hapus_gambar_2 === 'true') {
        removeOld(existingProduk.gambar_2);
        gambar_2 = null;
      }

      // Handle Gambar 3 (Tumpukan 3)
      let gambar_3 = existingProduk.gambar_3;
      if (req.files?.['gambar_3']?.[0]) {
        removeOld(existingProduk.gambar_3);
        gambar_3 = req.files['gambar_3'][0].filename;
      } else if (req.body.hapus_gambar_3 === 'true') {
        removeOld(existingProduk.gambar_3);
        gambar_3 = null;
      }

      await ProdukModel.update(id, {
        nama,
        kategori_id: parseInt(kategori_id),
        deskripsi,
        harga: parseFloat(harga),
        stok: parseInt(stok) || 0,
        gambar,
        gambar_2,
        gambar_3,
        no_wa: no_wa || null,
      });

      const updatedProduk = await ProdukModel.getById(id);

      res.json({
        success: true,
        message: 'Produk berhasil diperbarui!',
        data: updatedProduk
      });
    } catch (error) {
      console.error('Error update produk:', error);
      if (req.files) {
        Object.values(req.files).forEach((files) => {
          files.forEach((f) => {
            if (f?.path && fs.existsSync(f.path)) fs.unlinkSync(f.path);
          });
        });
      }
      res.status(500).json({
        success: false,
        message: 'Gagal memperbarui produk. Silakan coba lagi.'
      });
    }
  },

  // DELETE /api/produk/:id — Hapus produk (membutuhkan autentikasi)
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      // Cek apakah produk ada
      const existingProduk = await ProdukModel.getById(id);
      if (!existingProduk) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan.'
        });
      }

      const removeOld = (filename) => {
        if (!filename) return;
        const imagePath = path.join(__dirname, '../uploads', filename);
        if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
      };

      // Hapus 3 file gambar jika ada
      removeOld(existingProduk.gambar);
      removeOld(existingProduk.gambar_2);
      removeOld(existingProduk.gambar_3);

      await ProdukModel.delete(id);

      res.json({
        success: true,
        message: 'Produk berhasil dihapus!'
      });
    } catch (error) {
      console.error('Error delete produk:', error);
      res.status(500).json({
        success: false,
        message: 'Gagal menghapus produk. Silakan coba lagi.'
      });
    }
  },

  // GET /api/produk/stats — Ambil statistik untuk dashboard
  getStats: async (req, res) => {
    try {
      const totalProduk = await ProdukModel.count();
      res.json({ success: true, data: { totalProduk } });
    } catch (error) {
      console.error('Error getStats produk:', error);
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil statistik produk.'
      });
    }
  },

  // PATCH /api/produk/:id/stok — Update stok produk secara cepat
  updateStok: async (req, res) => {
    try {
      const { id } = req.params;
      const { stok } = req.body;

      if (stok === undefined || isNaN(stok) || parseInt(stok) < 0) {
        return res.status(400).json({
          success: false,
          message: 'Jumlah stok harus berupa angka minimal 0.'
        });
      }

      const existingProduk = await ProdukModel.getById(id);
      if (!existingProduk) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan.'
        });
      }

      await ProdukModel.updateStok(id, parseInt(stok));
      const updated = await ProdukModel.getById(id);

      res.json({
        success: true,
        message: `Stok produk "${updated.nama}" berhasil diperbarui menjadi ${updated.stok}!`,
        data: updated
      });
    } catch (error) {
      console.error('Error update stok:', error);
      res.status(500).json({
        success: false,
        message: 'Gagal memperbarui stok produk.'
      });
    }
  }
};

module.exports = produkController;
