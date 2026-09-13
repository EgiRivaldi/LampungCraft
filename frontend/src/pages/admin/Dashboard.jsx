// pages/admin/Dashboard.jsx
// Dashboard admin — menampilkan ringkasan data dan navigasi cepat

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { produkAPI, kategoriAPI, beritaAPI, galeriAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Dashboard = () => {
  const { admin } = useAuth();
  const [stats, setStats] = useState({ totalProduk: 0, totalKategori: 0, totalBerita: 0, totalGaleri: 0 });
  const [produkTerbaru, setProdukTerbaru] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);
        const [produkStatsRes, kategoriRes, beritaRes, produkTerbaruRes, galeriStatsRes] = await Promise.all([
          produkAPI.getStats(),
          kategoriAPI.getAll(),
          beritaAPI.getAll(),
          produkAPI.getLatest(5),
          galeriAPI.getStats(),
        ]);

        setStats({
          totalProduk: produkStatsRes.data.data.totalProduk,
          totalKategori: kategoriRes.data.data.length,
          totalBerita: beritaRes.data.data.length,
          totalGaleri: galeriStatsRes.data.data.totalGaleri,
        });
        setProdukTerbaru(produkTerbaruRes.data.data || []);
      } catch (err) {
        console.error('Error fetch dashboard stats:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const formatHarga = (harga) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
  }).format(harga);

  const statCards = [
    { label: 'Total Produk', value: stats.totalProduk, icon: '🛍️', color: '#fef3c7', textColor: '#d97706', link: '/admin/produk' },
    { label: 'Total Kategori', value: stats.totalKategori, icon: '📦', color: '#dcfce7', textColor: '#15803d', link: '/admin/kategori' },
    { label: 'Total Berita', value: stats.totalBerita, icon: '📰', color: '#ede9fe', textColor: '#7c3aed', link: '/admin/berita' },
    { label: 'Total Galeri', value: stats.totalGaleri, icon: '🖼️', color: '#fce7f3', textColor: '#db2777', link: '/admin/galeri' },
  ];

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Header Dashboard */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.3rem' }}>
            Dashboard Admin 🔧
          </h1>
          <p style={{ color: '#6b7280' }}>
            Selamat datang kembali, <strong>{admin?.username}</strong>!
            Kelola data produk dan kategori UMKM dari sini.
          </p>
        </div>

        {/* Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
          {statCards.map((card) => (
            <Link key={card.label} to={card.link} style={{ textDecoration: 'none' }}>
              <div className="stat-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div className="stat-icon" style={{ background: card.color, fontSize: '1.5rem' }}>
                  {card.icon}
                </div>
                <div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: card.textColor, fontFamily: 'var(--font-heading)', lineHeight: 1 }}>
                    {isLoading ? '...' : card.value}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '0.2rem' }}>{card.label}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
          <div className="card" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>⚡ Aksi Cepat</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <Link to="/admin/produk/tambah">
                <button className="btn-primary" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  ➕ Tambah Produk Baru
                </button>
              </Link>
              <Link to="/admin/produk">
                <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  📋 Kelola Produk
                </button>
              </Link>
              <Link to="/admin/kategori">
                <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  📦 Kelola Kategori
                </button>
              </Link>
              <Link to="/admin/berita">
                <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  📰 Kelola Berita
                </button>
              </Link>
              <Link to="/admin/galeri">
                <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  🖼️ Kelola Galeri
                </button>
              </Link>
              <Link to="/admin/profil">
                <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  ✏️ Edit Profil
                </button>
              </Link>
            </div>
          </div>

          {/* Info Panel */}
          <div className="card" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, #c8401a, #a83214)', color: 'white' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.75rem', color: 'white' }}>
              📊 Ringkasan Sistem
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.9 }}>
                <span>Status Database</span>
                <span style={{ fontWeight: 700 }}>✅ Terhubung</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.9 }}>
                <span>Backend API</span>
                <span style={{ fontWeight: 700 }}>✅ Online</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.9 }}>
                <span>Admin Login</span>
                <span style={{ fontWeight: 700 }}>✅ Aktif</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.6rem 0.85rem', marginTop: '0.35rem', fontSize: '0.82rem', opacity: 0.85 }}>
                💡 Semua perubahan akan langsung terlihat di halaman publik.
              </div>
            </div>
          </div>
        </div>

        {/* Tabel Produk Terbaru */}
        <div className="card">
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>📋 Produk Terbaru</h2>
            <Link to="/admin/produk" style={{ textDecoration: 'none', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.88rem' }}>
              Lihat Semua →
            </Link>
          </div>
          <div style={{ overflowX: 'auto' }}>
            {isLoading ? (
              <div className="spinner" />
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Kategori</th>
                    <th>Harga</th>
                    <th>Stok</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {produkTerbaru.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: '#9ca3af', padding: '2rem' }}>Belum ada produk</td></tr>
                  ) : (
                    produkTerbaru.map((p) => (
                      <tr key={p.id}>
                        <td style={{ fontWeight: 600 }}>{p.nama}</td>
                        <td>
                          <span className="badge badge-primary">{p.nama_kategori || '-'}</span>
                        </td>
                        <td style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{formatHarga(p.harga)}</td>
                        <td>
                          <span className={`badge ${p.stok > 0 ? 'badge-green' : ''}`}
                            style={p.stok === 0 ? { background: '#fee2e2', color: '#dc2626' } : {}}>
                            {p.stok}
                          </span>
                        </td>
                        <td>
                          <Link to={`/admin/produk/edit/${p.id}`}>
                            <button className="btn-edit">Edit</button>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
