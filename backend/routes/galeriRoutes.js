// routes/galeriRoutes.js
// Mendefinisikan endpoint untuk galeri foto

const express = require('express');
const router = express.Router();
const galeriController = require('../controllers/galeriController');
const { verifyToken } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// ====== Route Publik ======
// PENTING: /stats harus sebelum /:id agar tidak dianggap sebagai ID
router.get('/stats', galeriController.getStats);
router.get('/', galeriController.getAll);
router.get('/:id', galeriController.getById);

// ====== Route Admin (butuh token JWT) ======
// POST /api/galeri — Tambah foto (gambar wajib)
router.post('/', verifyToken, upload.single('gambar'), galeriController.create);

// PUT /api/galeri/:id — Update foto
router.put('/:id', verifyToken, upload.single('gambar'), galeriController.update);

// DELETE /api/galeri/:id — Hapus foto
router.delete('/:id', verifyToken, galeriController.delete);

module.exports = router;
