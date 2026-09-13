// App.jsx
// Komponen utama: mendefinisikan semua routing aplikasi
// Menggunakan React Router v6

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Halaman Publik
import Beranda from './pages/Beranda';
import Profil from './pages/Profil';
import Katalog from './pages/Katalog';
import DetailProduk from './pages/DetailProduk';
import Galeri from './pages/Galeri';
import Berita from './pages/Berita';
import BeritaDetail from './pages/BeritaDetail';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

// Halaman Admin (dilindungi ProtectedRoute)
import Dashboard from './pages/admin/Dashboard';
import KelolaProduk from './pages/admin/KelolaProduk';
import FormProduk from './pages/admin/FormProduk';
import KelolaKategori from './pages/admin/KelolaKategori';
import KelolaBerita from './pages/admin/KelolaBerita';
import KelolaProfil from './pages/admin/KelolaProfil';
import KelolaGaleri from './pages/admin/KelolaGaleri';

function App() {
  return (
    // AuthProvider membungkus seluruh aplikasi agar state login bisa diakses di mana saja
    <AuthProvider>
      <BrowserRouter>
        {/* Layout: Navbar di atas, Footer di bawah, halaman di tengah */}
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />

          <main style={{ flex: 1 }}>
            <Routes>
              {/* ====== Route Publik ====== */}
              <Route path="/" element={<Beranda />} />
              <Route path="/profil" element={<Profil />} />
              <Route path="/katalog" element={<Katalog />} />
              <Route path="/produk/:id" element={<DetailProduk />} />
              <Route path="/galeri" element={<Galeri />} />
              <Route path="/berita" element={<Berita />} />
              <Route path="/berita/:id" element={<BeritaDetail />} />
              <Route path="/login" element={<Login />} />

              {/* ====== Route Admin (dilindungi, perlu login) ====== */}
              <Route path="/admin/dashboard" element={
                <ProtectedRoute><Dashboard /></ProtectedRoute>
              } />
              <Route path="/admin/produk" element={
                <ProtectedRoute><KelolaProduk /></ProtectedRoute>
              } />
              {/* Route tambah produk — PENTING: harus sebelum /edit/:id */}
              <Route path="/admin/produk/tambah" element={
                <ProtectedRoute><FormProduk /></ProtectedRoute>
              } />
              <Route path="/admin/produk/edit/:id" element={
                <ProtectedRoute><FormProduk /></ProtectedRoute>
              } />
              <Route path="/admin/kategori" element={
                <ProtectedRoute><KelolaKategori /></ProtectedRoute>
              } />
              <Route path="/admin/berita" element={
                <ProtectedRoute><KelolaBerita /></ProtectedRoute>
              } />
              <Route path="/admin/profil" element={
                <ProtectedRoute><KelolaProfil /></ProtectedRoute>
              } />
              <Route path="/admin/galeri" element={
                <ProtectedRoute><KelolaGaleri /></ProtectedRoute>
              } />

              {/* ====== 404 Not Found — harus paling bawah ====== */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
