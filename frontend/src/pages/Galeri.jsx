// pages/Galeri.jsx
// Halaman galeri — menampilkan dua tab:
// 1. Foto Galeri UMKM (dari tabel galeri)
// 2. Grid gambar semua produk (dari tabel produk)

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { produkAPI, galeriAPI, getImageUrl } from '../services/api';

const Galeri = () => {
  const [galeri, setGaleri] = useState([]);
  const [produk, setProduk] = useState([]);
  const [activeTab, setActiveTab] = useState('galeri'); // 'galeri' | 'produk'
  const [selectedImage, setSelectedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [galeriRes, produkRes] = await Promise.all([
          galeriAPI.getAll(),
          produkAPI.getAll()
        ]);
        setGaleri(galeriRes.data.data || []);
        // Hanya tampilkan produk yang punya gambar
        const produkDenganGambar = (produkRes.data.data || []).filter(p => p.gambar);
        setProduk(produkDenganGambar);
      } catch (err) {
        setError('Gagal memuat data galeri.');
        console.error('Error fetch galeri:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const openLightbox = (item, type) => setSelectedImage({ ...item, _type: type });
  const closeLightbox = () => setSelectedImage(null);

  // ---- Render grid item ----
  const renderGridItem = (item, type) => {
    const imageUrl = getImageUrl(item.gambar);
    const label = type === 'galeri' ? item.judul : item.nama;
    const sublabel = type === 'galeri' ? item.keterangan : item.nama_kategori;

    return (
      <div
        key={`${type}-${item.id}`}
        onClick={() => openLightbox(item, type)}
        style={{
          borderRadius: '12px', overflow: 'hidden', cursor: 'pointer',
          aspectRatio: '1', position: 'relative',
          boxShadow: 'var(--shadow-card)',
          transition: 'transform 0.25s ease, box-shadow 0.25s ease',
          background: '#f3e8e0'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.03)';
          e.currentTarget.style.boxShadow = 'var(--shadow-card-hover)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        }}
      >
        {imageUrl && (
          <img
            src={imageUrl}
            alt={label}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            loading="lazy"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        )}
        {/* Overlay label */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.72), transparent)',
          color: 'white', padding: '1rem 0.75rem 0.6rem',
          fontSize: '0.85rem', fontWeight: 600, lineHeight: 1.3,
        }}>
          {label}
          {sublabel && (
            <div style={{ fontSize: '0.72rem', opacity: 0.8, fontWeight: 400 }}>{sublabel}</div>
          )}
        </div>
      </div>
    );
  };

  const currentItems = activeTab === 'galeri' ? galeri : produk;

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 className="section-title">Galeri Foto</h1>
          <p className="section-subtitle">Koleksi foto kegiatan dan produk unggulan UMKM Lampung</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '2px solid #f3f4f6', paddingBottom: '0' }}>
          {[
            { key: 'galeri', label: `🖼️ Foto Galeri (${galeri.length})` },
            { key: 'produk', label: `🛍️ Foto Produk (${produk.length})` }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '0.6rem 1.25rem',
                fontWeight: 600, fontSize: '0.9rem',
                border: 'none', cursor: 'pointer',
                borderBottom: activeTab === tab.key ? '2px solid var(--color-primary)' : '2px solid transparent',
                color: activeTab === tab.key ? 'var(--color-primary)' : '#6b7280',
                background: 'transparent',
                marginBottom: '-2px',
                transition: 'color 0.2s'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Error & Loading */}
        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '10px', padding: '1rem 1.25rem', color: '#dc2626', marginBottom: '1.5rem' }}>
            ⚠️ {error}
          </div>
        )}
        {isLoading && <div className="spinner" />}

        {/* Grid */}
        {!isLoading && !error && (
          currentItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#6b7280' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🖼️</div>
              <p>
                {activeTab === 'galeri'
                  ? 'Belum ada foto galeri. Admin dapat menambahkan melalui panel admin.'
                  : 'Belum ada produk dengan gambar.'}
              </p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '1rem',
            }}>
              {currentItems.map((item) => renderGridItem(item, activeTab))}
            </div>
          )
        )}

        {/* Lightbox Modal */}
        {selectedImage && (() => {
          const imgUrl = getImageUrl(selectedImage.gambar);
          const isGaleri = selectedImage._type === 'galeri';
          const title = isGaleri ? selectedImage.judul : selectedImage.nama;
          const sub = isGaleri ? selectedImage.keterangan : selectedImage.nama_kategori;
          return (
            <div
              className="modal-overlay"
              onClick={closeLightbox}
              style={{ background: 'rgba(0,0,0,0.87)' }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  background: 'white', borderRadius: '16px', overflow: 'hidden',
                  maxWidth: '640px', width: '100%', maxHeight: '90vh',
                }}
              >
                {/* Gambar */}
                <div style={{ aspectRatio: '4/3', overflow: 'hidden', background: '#f3e8e0' }}>
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div className="img-placeholder" style={{ height: '100%', fontSize: '5rem' }}>🖼️</div>
                  )}
                </div>
                {/* Info */}
                <div style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                  <div>
                    <h3 style={{ margin: 0, fontWeight: 700 }}>{title}</h3>
                    {sub && (
                      <p style={{ margin: '0.3rem 0 0', fontSize: '0.88rem', color: '#6b7280' }}>{sub}</p>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', flexShrink: 0 }}>
                    {!isGaleri && (
                      <Link to={`/produk/${selectedImage.id}`}>
                        <button className="btn-primary" onClick={closeLightbox} style={{ fontSize: '0.85rem' }}>
                          Lihat Detail
                        </button>
                      </Link>
                    )}
                    <button className="btn-secondary" onClick={closeLightbox} style={{ fontSize: '0.85rem' }}>
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};

export default Galeri;
