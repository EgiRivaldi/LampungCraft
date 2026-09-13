// routes/kategoriRoutes.js
// Mendefinisikan semua endpoint untuk kategori

const express = require('express');
const router = express.Router();
const kategoriController = require('../controllers/kategoriController');
const { verifyToken } = require('../middleware/authMiddleware');

// GET /api/kategori — Ambil semua kategori (publik)
router.get('/', kategoriController.getAll);

// GET /api/kategori/:id — Ambil satu kategori (publik)
router.get('/:id', kategoriController.getById);

// POST /api/kategori — Tambah kategori (admin only)
router.post('/', verifyToken, kategoriController.create);

// PUT /api/kategori/:id — Update kategori (admin only)
router.put('/:id', verifyToken, kategoriController.update);

// DELETE /api/kategori/:id — Hapus kategori (admin only)
router.delete('/:id', verifyToken, kategoriController.delete);

module.exports = router;
