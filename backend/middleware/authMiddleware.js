// middleware/authMiddleware.js
// Middleware untuk memverifikasi JWT token pada route yang dilindungi
// Dipasang pada setiap route admin yang membutuhkan autentikasi

const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  // Ambil token dari header Authorization (format: "Bearer <token>")
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Ambil bagian setelah "Bearer "

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token autentikasi tidak ditemukan.'
    });
  }

  try {
    // Verifikasi token dengan secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Simpan data admin dari token ke object request, agar bisa diakses di controller
    req.admin = decoded;

    next(); // Lanjutkan ke handler berikutnya
  } catch (error) {
    // Token tidak valid atau sudah expired
    return res.status(403).json({
      success: false,
      message: 'Token tidak valid atau sudah kadaluarsa. Silakan login kembali.'
    });
  }
};

module.exports = { verifyToken };
