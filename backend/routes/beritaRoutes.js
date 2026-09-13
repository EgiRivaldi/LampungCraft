// routes/beritaRoutes.js
// Mendefinisikan endpoint untuk berita — publik read, admin CRUD

const express = require('express');
const router = express.Router();
const beritaController = require('../controllers/beritaController');
const { verifyToken } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// ====== Route Publik ======
// GET /api/berita — Ambil semua berita
router.get('/', beritaController.getAll);

// GET /api/berita/:id — Detail berita
router.get('/:id', beritaController.getById);

// ====== Route Admin (butuh token JWT) ======
// POST /api/berita — Tambah berita baru (dengan upload gambar opsional)
router.post('/', verifyToken, upload.single('gambar'), beritaController.create);

// PUT /api/berita/:id — Update berita
router.put('/:id', verifyToken, upload.single('gambar'), beritaController.update);

// DELETE /api/berita/:id — Hapus berita
router.delete('/:id', verifyToken, beritaController.delete);

module.exports = router;
