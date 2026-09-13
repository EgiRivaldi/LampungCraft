// controllers/authController.js
// Menangani proses autentikasi admin (login)

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const authController = {
  // POST /api/auth/login
  // Memverifikasi username & password, lalu mengembalikan JWT token
  login: async (req, res) => {
    try {
      const { username, password } = req.body;

      // Validasi: pastikan username dan password tidak kosong
      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: 'Username dan password wajib diisi.'
        });
      }

      // Cari admin di database berdasarkan username
      const [rows] = await pool.query(
        'SELECT * FROM admin WHERE username = ?',
        [username]
      );

      // Jika admin tidak ditemukan
      if (rows.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Username atau password salah.'
        });
      }

      const admin = rows[0];

      // Bandingkan password yang diinput dengan hash di database
      const isPasswordValid = await bcrypt.compare(password, admin.password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Username atau password salah.'
        });
      }

      // Buat JWT token yang berisi ID dan username admin
      // Token berlaku selama 24 jam
      const token = jwt.sign(
        { id: admin.id, username: admin.username },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Kirim token ke client
      res.json({
        success: true,
        message: 'Login berhasil!',
        token,
        admin: {
          id: admin.id,
          username: admin.username
        }
      });

    } catch (error) {
      console.error('Error saat login:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server. Silakan coba lagi.'
      });
    }
  }
};

module.exports = authController;
