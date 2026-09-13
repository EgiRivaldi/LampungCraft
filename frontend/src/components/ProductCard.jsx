// components/ProductCard.jsx
// Komponen kartu produk — desain rapi & seragam tingginya

import { Link } from 'react-router-dom';
import { getImageUrl } from '../services/api';

const ProductCard = ({ produk, nomorWA = '' }) => {
  const imageUrl = getImageUrl(produk.gambar);

  // Format harga ke format Rupiah
  const formatHarga = (harga) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(harga);
  };

  return (
    <Link
      to={`/produk/${produk.id}`}
      style={{ display: 'block', textDecoration: 'none', color: 'inherit', height: '100%' }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '14px',
          overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
          border: '1px solid rgba(0,0,0,0.06)',
          transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-5px)';
          e.currentTarget.style.boxShadow = '0 14px 30px rgba(200,64,26,0.14)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.07)';
        }}
      >
        {/* Gambar Produk — tinggi tetap 180px */}
        <div style={{ position: 'relative', width: '100%', height: '180px', background: '#f8f0ec', overflow: 'hidden', flexShrink: 0 }}>
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={produk.nama}
              style={{
                width: '100%', height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.45s ease',
              }}
              loading="lazy"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.07)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            />
          ) : null}
          {/* Placeholder */}
          <div
            style={{
              position: 'absolute', top: 0, left: 0,
              width: '100%', height: '100%',
              display: imageUrl ? 'none' : 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              background: 'linear-gradient(135deg, #fdf2ee, #fce8e0)',
            }}
          >
            🛍️
          </div>

          {/* Badge stok habis */}
          {produk.stok === 0 && (
            <div style={{
              position: 'absolute', top: '8px', right: '8px',
              background: 'rgba(220,38,38,0.88)',
              backdropFilter: 'blur(4px)',
              color: '#fff',
              fontSize: '0.65rem',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '20px',
              letterSpacing: '0.04em',
            }}>
              HABIS
            </div>
          )}

          {/* Badge kategori — kiri bawah gambar */}
          {produk.nama_kategori && (
            <div style={{
              position: 'absolute', bottom: '8px', left: '8px',
              background: 'rgba(255,255,255,0.92)',
              backdropFilter: 'blur(6px)',
              color: 'var(--color-primary)',
              fontSize: '0.65rem',
              fontWeight: 700,
              padding: '3px 9px',
              borderRadius: '20px',
              border: '1px solid rgba(200,64,26,0.2)',
            }}>
              {produk.nama_kategori}
            </div>
          )}
        </div>

        {/* Informasi Produk */}
        <div style={{
          padding: '0.85rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
        }}>
          {/* Nama produk */}
          <h3 style={{
            fontSize: '0.9rem',
            fontWeight: 700,
            margin: '0 0 0.3rem',
            lineHeight: 1.35,
            color: '#1f2937',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: '2.4em',
          }}>
            {produk.nama}
          </h3>

          {/* Deskripsi singkat */}
          <p style={{
            color: '#9ca3af',
            fontSize: '0.75rem',
            margin: '0 0 0.5rem',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.45,
            minHeight: '2.15em',
          }}>
            {produk.deskripsi || '\u00A0'}
          </p>

          {/* Spacer dorong harga ke bawah */}
          <div style={{ flex: 1 }} />

          {/* Divider + Harga & Stok */}
          <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: '0.55rem', marginTop: '0.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ fontWeight: 800, color: 'var(--color-primary)', fontSize: '0.95rem', fontFamily: 'var(--font-heading)' }}>
                {formatHarga(produk.harga)}
              </span>
              {produk.stok > 0 && (
                <span style={{
                  background: '#f0fdf4',
                  color: '#16a34a',
                  border: '1px solid #bbf7d0',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: '20px',
                }}>
                  Stok: {produk.stok}
                </span>
              )}
            </div>

            {/* CTA */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              color: 'var(--color-primary)',
              fontSize: '0.78rem',
              fontWeight: 600,
            }}>
              <span>Lihat Detail</span>
              <span>→</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
