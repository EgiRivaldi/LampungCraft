// pages/NotFound.jsx
// Halaman 404 — ditampilkan ketika route tidak ditemukan

import { Link, useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      textAlign: 'center', padding: '2rem',
    }}>
      <div>
        {/* Angka 404 besar */}
        <div style={{
          fontSize: 'clamp(5rem, 15vw, 9rem)',
          fontWeight: 900,
          fontFamily: 'var(--font-heading)',
          color: 'var(--color-primary)',
          opacity: 0.15,
          lineHeight: 1,
          marginBottom: '-1rem',
        }}>
          404
        </div>

        <div style={{ fontSize: '4rem', margin: '0.5rem 0' }}>🗺️</div>

        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>
          Halaman Tidak Ditemukan
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '2rem', maxWidth: '400px' }}>
          Halaman yang kamu cari tidak ada atau mungkin sudah dipindahkan.
          Yuk kembali ke halaman utama.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn-secondary" onClick={() => navigate(-1)}>
            ← Kembali
          </button>
          <Link to="/">
            <button className="btn-primary">🏠 Ke Beranda</button>
          </Link>
          <Link to="/katalog">
            <button className="btn-secondary">🛍️ Lihat Katalog</button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
