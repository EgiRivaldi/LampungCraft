// components/Footer.jsx
// Footer website yang tampil di semua halaman

import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer style={{ background: '#1f2937', color: '#d1d5db', marginTop: 'auto' }}>
      <div className="container" style={{ padding: '3rem 1.25rem 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>

          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <img
                src="/logo-lampungcraft.png"
                alt="Lampung Craft Logo"
                style={{ width: '40px', height: '40px', objectFit: 'contain', filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.5))' }}
              />
              <span style={{ color: 'white', fontFamily: 'var(--font-heading)', fontWeight: 800 }}>
                Lampung Craft
              </span>
            </div>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '0.85rem' }}>
              Platform digital untuk memperkenalkan dan memasarkan produk UMKM khas Lampung kepada khalayak luas.
            </p>

            {/* Ingin Menjual Produk WhatsApp Link */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '10px',
              padding: '0.75rem 0.9rem',
              marginTop: '0.85rem',
            }}>
              <div style={{ fontSize: '0.82rem', color: '#e5e7eb', marginBottom: '0.35rem', fontWeight: 600 }}>
                📢 Ingin Menjual Produk?
              </div>
              <div style={{ fontSize: '0.82rem', color: '#9ca3af' }}>
                Silakan{' '}
                <a
                  href="https://wa.me/6282178842318?text=Halo%20Lampung%20Craft%2C%20saya%20tertarik%20untuk%20menjual%20dan%20mendaftarkan%20produk%20UMKM%20saya."
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: '#25d366',
                    fontWeight: 700,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                >
                  hubungi Lampung Craft ↗
                </a>
              </div>
            </div>
          </div>

          {/* Navigasi */}
          <div>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: '0.85rem', fontSize: '0.95rem' }}>
              Navigasi
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                { to: '/', label: 'Beranda' },
                { to: '/profil', label: 'Profil' },
                { to: '/katalog', label: 'Katalog Produk' },
                { to: '/galeri', label: 'Galeri' },
                { to: '/berita', label: 'Berita & Kegiatan' },
              ].map(({ to, label }) => (
                <Link key={to} to={to} style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.88rem', transition: 'color 0.2s' }}
                  onMouseEnter={(e) => e.target.style.color = 'white'}
                  onMouseLeave={(e) => e.target.style.color = '#9ca3af'}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Kontak */}
          <div>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: '0.85rem', fontSize: '0.95rem' }}>
              Kontak
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <span>📍</span>
                <span>Jl. Soekarno Hatta No. 10, Rajabasa, Bandar Lampung 35144 (Politeknik Negeri Lampung)</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span>📞</span>
                <span>(0721) 703995 / +62 812-7456-8900</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span>📧</span>
                <span>lampungcraft@polinela.ac.id</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid #374151',
          paddingTop: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
          fontSize: '0.82rem',
          color: '#6b7280',
        }}>
          <span>© {currentYear} Lampung Craft — Politeknik Negeri Lampung. All rights reserved.</span>
          <span>Satu website, semua produk UMKM lokal.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
