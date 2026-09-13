// pages/BeritaDetail.jsx
// Halaman detail satu berita berdasarkan ID di URL

import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { beritaAPI, getImageUrl } from '../services/api';

const formatTanggal = (tanggalStr) => {
  if (!tanggalStr) return '-';
  return new Date(tanggalStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
};

const BeritaDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [berita, setBerita] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBerita = async () => {
      try {
        setIsLoading(true);
        const res = await beritaAPI.getById(id);
        setBerita(res.data.data);
      } catch (err) {
        setError(err.response?.status === 404 ? 'Berita tidak ditemukan.' : 'Gagal memuat berita.');
        console.error('Error fetch detail berita:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBerita();
  }, [id]);

  if (isLoading) return <div className="container page-wrapper"><div className="spinner" /></div>;

  if (error) return (
    <div className="container page-wrapper" style={{ textAlign: 'center', paddingTop: '4rem' }}>
      <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>😕</div>
      <h2>{error}</h2>
      <button className="btn-secondary" onClick={() => navigate('/berita')} style={{ marginTop: '1rem' }}>
        ← Kembali ke Berita
      </button>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '760px' }}>
        {/* Breadcrumb */}
        <nav style={{ marginBottom: '1.75rem', fontSize: '0.88rem', color: '#6b7280' }}>
          <Link to="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Beranda</Link>
          {' / '}
          <Link to="/berita" style={{ color: '#6b7280', textDecoration: 'none' }}>Berita</Link>
          {' / '}
          <span style={{ color: 'var(--color-primary)' }}>Detail</span>
        </nav>

        {/* Artikel */}
        <article className="card" style={{ overflow: 'hidden' }}>
          {/* Gambar banner (jika ada) */}
          {(() => {
            const imgUrl = getImageUrl(berita.gambar);
            return imgUrl ? (
              <div style={{ width: '100%', maxHeight: '360px', overflow: 'hidden' }}>
                <img
                  src={imgUrl}
                  alt={berita.judul}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  onError={(e) => e.target.style.display = 'none'}
                />
              </div>
            ) : null;
          })()}

          <div style={{ padding: '2.5rem' }}>
            {/* Tanggal */}
            <div style={{ fontSize: '0.85rem', color: '#9ca3af', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              📅 {formatTanggal(berita.tanggal)}
            </div>

            {/* Judul */}
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1.3, marginBottom: '2rem', color: 'var(--color-text)' }}>
              {berita.judul}
            </h1>

            {/* Divider */}
            <div style={{ height: '3px', width: '60px', background: 'var(--color-primary)', borderRadius: '3px', marginBottom: '2rem' }} />

            {/* Isi berita */}
            <div style={{ color: '#374151', lineHeight: 1.85, fontSize: '1rem', whiteSpace: 'pre-line' }}>
              {berita.isi}
            </div>
          </div>
        </article>


        {/* Tombol kembali */}
        <div style={{ marginTop: '1.75rem' }}>
          <Link to="/berita">
            <button className="btn-secondary">← Kembali ke Berita</button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BeritaDetail;
