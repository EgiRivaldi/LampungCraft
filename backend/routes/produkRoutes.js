// routes/produkRoutes.js
// Mendefinisikan semua endpoint untuk produk
// Route publik: GET (tidak butuh token)
// Route admin: POST, PUT, DELETE (butuh token JWT)

const express = require('express');
const router = express.Router();
const produkController = require('../controllers/produkController');
const { verifyToken } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// ====== Route Publik (tidak butuh autentikasi) ======
// PENTING: Route spesifik (/latest, /stats) harus didefinisikan SEBELUM route dinamis (/:id)
// agar Express tidak salah menginterpretasi "latest" sebagai ID

// GET /api/produk/stats — Statistik produk (untuk dashboard)
router.get('/stats', produkController.getStats);

// GET /api/produk/latest — Produk terbaru (untuk halaman Beranda)
router.get('/latest', produkController.getLatest);

// GET /api/produk — Semua produk
router.get('/', produkController.getAll);

// GET /api/produk/:id — Detail satu produk
router.get('/:id', produkController.getById);

// ====== Route Admin (butuh autentikasi JWT) ======

// Definisi fields upload: 3 foto produk
const uploadProduk = upload.fields([
  { name: 'gambar', maxCount: 1 },
  { name: 'gambar_2', maxCount: 1 },
  { name: 'gambar_3', maxCount: 1 }
]);

// POST /api/produk — Tambah produk baru (dengan hingga 3 upload foto)
router.post('/', verifyToken, uploadProduk, produkController.create);

// PUT /api/produk/:id — Update produk (dengan hingga 3 upload foto)
router.put('/:id', verifyToken, uploadProduk, produkController.update);

// PATCH /api/produk/:id/stok — Update stok produk secara cepat
router.patch('/:id/stok', verifyToken, produkController.updateStok);

// DELETE /api/produk/:id — Hapus produk
router.delete('/:id', verifyToken, produkController.delete);

module.exports = router;
