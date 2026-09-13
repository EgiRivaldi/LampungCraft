// routes/profilRoutes.js
// Mendefinisikan endpoint untuk profil UMKM & Pengaturan ID Card Hero

const express = require('express');
const router = express.Router();
const profilController = require('../controllers/profilController');
const { verifyToken } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// GET /api/profil — Ambil profil UMKM & info ID Card (publik)
router.get('/', profilController.get);

// PUT /api/profil/:id — Update profil UMKM (admin only)
router.put('/:id', verifyToken, profilController.update);

// PUT /api/profil/idcard/:id — Update ID Card Hero Best Seller dengan upload gambar (admin only)
router.put('/idcard/:id', verifyToken, upload.single('gambar'), profilController.updateIdCard);

module.exports = router;
