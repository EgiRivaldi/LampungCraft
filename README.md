# Rancang Bangun Sistem Informasi Portal Promosi dan Katalog Produk UMKM Lokal Lampung Berbasis Web (LampungCraft)

> "Satu website, semua produk UMKM lokal Lampung."

Platform digital untuk memperkenalkan, mempromosikan, dan mengelola katalog produk UMKM khas Lampung secara luas dan terpusat.

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MySQL |
| Auth | JWT (JSON Web Token) |
| Upload | Multer (gambar produk) |

---

## 📁 Struktur Folder

```
LampungCraft/
├── database/
│   └── lampung_craft.sql      # Schema + data dummy
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── models/
│   ├── uploads/               # Folder gambar (auto-created)
│   ├── .env
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/api.js
│   │   └── context/AuthContext.jsx
│   └── package.json
└── README.md
```

---

## ⚙️ Cara Setup & Menjalankan Project

### Prasyarat
- **Node.js** v18+ (download: https://nodejs.org)
- **MySQL** v8+ (via XAMPP atau instalasi langsung)
- **npm** v8+

---

### 1. Setup Database

1. Buka **phpMyAdmin** atau MySQL CLI
2. Buat database baru bernama `lampung_craft` (atau biarkan script SQL yang membuatnya)
3. Import file SQL:
   ```bash
   # Via MySQL CLI
   mysql -u root -p < database/lampung_craft.sql

   # Atau via phpMyAdmin:
   # Klik "Import" → pilih file database/lampung_craft.sql → klik "Go"
   ```

---

### 2. Setup Backend

```bash
# Masuk ke folder backend
cd backend

# Install semua dependensi
npm install

# Salin file .env.example menjadi .env
copy .env.example .env   # Windows
# cp .env.example .env   # Mac/Linux

# Edit file .env sesuai konfigurasi database kamu
```

**Isi file `.env` yang perlu disesuaikan:**
```env
DB_HOST=localhost
DB_USER=root          # ← sesuaikan dengan username MySQL kamu
DB_PASS=              # ← isi password MySQL kamu (biarkan kosong jika pakai XAMPP default)
DB_NAME=lampung_craft
JWT_SECRET=lampungcraft_secret_key_2024_ganti_ini
PORT=5000
```

```bash
# Jalankan backend server
npm run dev
```

Backend akan berjalan di: **http://localhost:5000**

---

### 3. Setup Frontend

```bash
# Masuk ke folder frontend
cd frontend

# Install semua dependensi
npm install

# Jalankan frontend dev server
npm run dev
```

Frontend akan berjalan di: **http://localhost:5173**

---

### 4. Akses Aplikasi

| URL | Keterangan |
|---|---|
| http://localhost:5173 | Halaman utama (Beranda) |
| http://localhost:5173/katalog | Katalog produk |
| http://localhost:5173/profil | Profil UMKM |
| http://localhost:5173/galeri | Galeri foto |
| http://localhost:5173/berita | Berita & kegiatan |
| http://localhost:5173/login | Login admin |
| http://localhost:5173/admin/dashboard | Dashboard admin |

---

### 5. Kredensial Admin Default

```
Username : admin
Password : admin123
```

> ⚠️ **PENTING:** Ganti password admin melalui database setelah demo selesai untuk keamanan.

---

## 🔌 API Endpoints

### Publik (tanpa autentikasi)
| Method | Endpoint | Keterangan |
|---|---|---|
| GET | /api/produk | Ambil semua produk |
| GET | /api/produk/:id | Detail satu produk |
| GET | /api/kategori | Ambil semua kategori |
| GET | /api/berita | Ambil semua berita |
| GET | /api/berita/:id | Detail satu berita |
| GET | /api/profil | Data profil UMKM |
| POST | /api/auth/login | Login admin |

### Admin (butuh JWT token di header)
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | /api/produk | Tambah produk baru |
| PUT | /api/produk/:id | Edit produk |
| DELETE | /api/produk/:id | Hapus produk |
| POST | /api/kategori | Tambah kategori |
| PUT | /api/kategori/:id | Edit kategori |
| DELETE | /api/kategori/:id | Hapus kategori |

---

## 🐛 Troubleshooting

### Backend tidak bisa konek ke database
- Pastikan MySQL service sudah berjalan (cek XAMPP Control Panel)
- Periksa konfigurasi `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME` di `.env`
- Pastikan database `lampung_craft` sudah diimport

### Frontend tidak bisa koneksi ke backend
- Pastikan backend sudah berjalan di port 5000
- Periksa file `frontend/src/services/api.js` — pastikan `BASE_URL` mengarah ke `http://localhost:5000/api`

### Error CORS
- Pastikan backend mengijinkan origin `http://localhost:5173` (sudah dikonfigurasi di `server.js`)

---

## 📝 Catatan untuk Demonstrasi

Alur yang perlu didemonstrasikan kepada asesor:
1. **Pengunjung:** Beranda → Katalog → Filter Kategori → Detail Produk → Galeri → Berita
2. **Admin Login:** `/login` dengan username `admin` & password `admin123`
3. **CRUD Produk:** Dashboard → Kelola Produk → Tambah → Edit → Hapus (modal konfirmasi)
4. **Verifikasi real-time:** Produk baru langsung muncul di halaman Katalog sisi pengunjung

---

*Dibuat untuk keperluan demonstrasi sertifikasi Junior Web Developer.*
