// server.js
// Entry point utama backend Express.js
// File ini mengatur: middleware global, static files, semua route, dan error handling

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import koneksi database
const { testConnection } = require('./config/db');

// Import semua route
const authRoutes = require('./routes/authRoutes');
const produkRoutes = require('./routes/produkRoutes');
const kategoriRoutes = require('./routes/kategoriRoutes');
const beritaRoutes = require('./routes/beritaRoutes');
const profilRoutes = require('./routes/profilRoutes');
const galeriRoutes = require('./routes/galeriRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ====== Middleware Global ======

// Izinkan request dari frontend (localhost:5173)
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse body request dalam format JSON
app.use(express.json());

// Parse body request dalam format URL-encoded (untuk form HTML biasa)
app.use(express.urlencoded({ extended: true }));

// Sajikan folder uploads sebagai file statis
// Gambar bisa diakses via: http://localhost:5000/uploads/namafile.jpg
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ====== Daftarkan Semua Route API ======
app.use('/api/auth', authRoutes);
app.use('/api/produk', produkRoutes);
app.use('/api/kategori', kategoriRoutes);
app.use('/api/berita', beritaRoutes);
app.use('/api/profil', profilRoutes);
app.use('/api/galeri', galeriRoutes);

// ====== Route Default (cek apakah server berjalan) ======
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'SI Lampung Craft API is running!',
    version: '1.0.0'
  });
});

// ====== Handler untuk Route yang Tidak Ditemukan (404) ======
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint '${req.method} ${req.originalUrl}' tidak ditemukan.`
  });
});

// ====== Global Error Handler ======
// Menangkap error dari semua middleware dan route (termasuk error multer)
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);

  // Error dari multer (misalnya ukuran file terlalu besar)
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'Ukuran file terlalu besar. Maksimal 2MB.'
    });
  }

  // Error validasi tipe file dari multer
  if (error.message && error.message.includes('Format file tidak valid')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  // Error umum
  res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server.',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

// ====== Jalankan Server ======
const startServer = async () => {
  // Test koneksi database sebelum server mulai melayani request
  await testConnection();

  app.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    console.log(`📁 Static uploads: http://localhost:${PORT}/uploads`);
  });
};

startServer();
