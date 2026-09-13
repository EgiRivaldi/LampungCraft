// middleware/uploadMiddleware.js
// Konfigurasi multer untuk menangani upload file gambar
// Membatasi tipe file (hanya jpg/png) dan ukuran maksimal (2MB)
// Kompatibel dengan multer v2.x

const { diskStorage, MulterError } = require('multer');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Pastikan folder uploads/ ada — buat jika belum ada
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Konfigurasi penyimpanan file
const storage = multer.diskStorage({
  // Tentukan lokasi penyimpanan file
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  // Buat nama file unik agar tidak terjadi konflik nama
  // Format: timestamp-namafile.ext (contoh: 1704067200000-produk.jpg)
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9.\-_]/g, '');
    const uniqueName = `${Date.now()}-${safeName}`;
    cb(null, uniqueName);
  }
});

// Filter tipe file — hanya izinkan gambar jpg dan png
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true); // Terima file
  } else {
    // Tolak file dan kirim pesan error
    cb(new Error('Format file tidak valid. Hanya JPG dan PNG yang diizinkan.'), false);
  }
};

// Gabungkan konfigurasi storage, filter, dan batas ukuran
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024 // Maksimal 2MB
  }
});

module.exports = upload;
