// controllers/profilController.js
// Berisi handler untuk membaca dan mengupdate data profil UMKM serta ID Card Hero

const ProfilModel = require('../models/profilModel');

const profilController = {
  // GET /api/profil — Ambil profil UMKM
  get: async (req, res) => {
    try {
      const profil = await ProfilModel.get();
      if (!profil) {
        return res.status(404).json({ success: false, message: 'Data profil UMKM belum tersedia.' });
      }
      res.json({ success: true, data: profil });
    } catch (error) {
      console.error('Error get profil:', error);
      res.status(500).json({ success: false, message: 'Gagal mengambil data profil UMKM.' });
    }
  },

  // PUT /api/profil/:id — Update profil UMKM (admin)
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { nama_usaha, alamat, kontak, tahun_berdiri, deskripsi, visi, misi } = req.body;

      if (!nama_usaha || !nama_usaha.trim()) {
        return res.status(400).json({ success: false, message: 'Nama usaha wajib diisi.' });
      }

      const affected = await ProfilModel.update(id, {
        nama_usaha: nama_usaha.trim(),
        alamat: alamat || '',
        kontak: kontak || '',
        tahun_berdiri: tahun_berdiri ? parseInt(tahun_berdiri) : null,
        deskripsi: deskripsi || '',
        visi: visi || '',
        misi: misi || ''
      });

      if (!affected) {
        return res.status(404).json({ success: false, message: 'Data profil tidak ditemukan.' });
      }

      res.json({ success: true, message: 'Profil UMKM berhasil diperbarui.' });
    } catch (error) {
      console.error('Error update profil:', error);
      res.status(500).json({ success: false, message: 'Gagal memperbarui profil UMKM.' });
    }
  },

  // PUT /api/profil/idcard/:id — Update ID Card Hero Best Seller (admin)
  updateIdCard: async (req, res) => {
    try {
      const { id } = req.params;
      const { idcard_judul, idcard_harga, idcard_link, idcard_produk_id, idcard_gambar_existing } = req.body;

      let idcard_gambar = undefined;
      if (req.file) {
        idcard_gambar = req.file.filename;
      } else if (idcard_gambar_existing !== undefined) {
        idcard_gambar = idcard_gambar_existing;
      }

      const affected = await ProfilModel.updateIdCard(id, {
        idcard_gambar,
        idcard_judul: idcard_judul || '',
        idcard_harga: idcard_harga || '',
        idcard_link: idcard_link || '',
        idcard_produk_id: idcard_produk_id ? parseInt(idcard_produk_id) : null
      });

      if (!affected) {
        return res.status(404).json({ success: false, message: 'Data profil tidak ditemukan.' });
      }

      res.json({ success: true, message: 'Pengaturan ID Card Hero berhasil disimpan.' });
    } catch (error) {
      console.error('Error update ID card:', error);
      res.status(500).json({ success: false, message: 'Gagal memperbarui ID Card Hero.' });
    }
  }
};

module.exports = profilController;
