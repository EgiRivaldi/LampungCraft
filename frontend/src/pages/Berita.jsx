// pages/Berita.jsx
// Halaman daftar berita dan kegiatan UMKM
// Update: tampilkan gambar berita jika ada

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { beritaAPI, getImageUrl } from '../services/api';

// Helper untuk memformat tanggal Indonesia
const formatTanggal = (tanggalStr) => {
  if (!tanggalStr) return '-';
  const tanggal = new Date(tanggalStr);
  return tanggal.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

const Berita = () => {
  const [berita, setBerita] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBerita = async () => {
      try {
        setIsLoading(true);
        const res = await beritaAPI.getAll();
        setBerita(res.data.data || []);
      } catch (err) {
        setError('Gagal memuat data berita.');
        console.error('Error fetch berita:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBerita();
  }, []);

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h1 className="section-title">Berita &amp; Kegiatan</h1>
          <p className="section-subtitle">
            Informasi terbaru seputar kegiatan dan perkembangan UMKM Lampung
          </p>
        </div>

        {/* Error & Loading */}
        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '10px', padding: '1rem 1.25rem', color: '#dc2626', marginBottom: '1.5rem' }}>
            ⚠️ {error}
          </div>
        )}
        {isLoading && <div className="spinner" />}

        {/* List Berita */}
        {!isLoading && !error && (
          berita.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#6b7280' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📰</div>
              <p>Belum ada berita tersedia.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {berita.map((item, index) => {
                const imgUrl = getImageUrl(item.gambar);
                return (
                  <Link
                    key={item.id}
                    to={`/berita/${item.id}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <article className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      {/* Gambar atau placeholder */}
                      <div style={{ aspectRatio: '16/9', overflow: 'hidden', position: 'relative', background: '#f3e8e0', flexShrink: 0 }}>
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={item.judul}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                          />
                        ) : null}
                        <div style={{
                          width: '100%', height: '100%',
                          display: imgUrl ? 'none' : 'flex',
                          alignItems: 'center', justifyContent: 'center',
                          fontSize: '3.5rem',
                          background: index === 0
                            ? 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))'
                            : 'linear-gradient(135deg, #f3e8e0, #f9e8de)'
                        }}>
                          📰
                        </div>
                      </div>

                      {/* Konten */}
                      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                        {/* Tanggal */}
                        <div style={{ fontSize: '0.78rem', color: '#9ca3af', marginBottom: '0.5rem' }}>
                          📅 {formatTanggal(item.tanggal)}
                        </div>

                        {/* Judul */}
                        <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.6rem', lineHeight: 1.4, flex: 1 }}>
                          {item.judul}
                        </h2>

                        {/* Cuplikan isi */}
                        {item.isi && (
                          <p style={{
                            color: '#6b7280', fontSize: '0.875rem', lineHeight: 1.65, margin: '0 0 0.75rem',
                            display: '-webkit-box', WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical', overflow: 'hidden',
                          }}>
                            {item.isi}
                          </p>
                        )}

                        {/* Link */}
                        <div style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.85rem', marginTop: 'auto' }}>
                          Baca selengkapnya →
                        </div>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default Berita;
