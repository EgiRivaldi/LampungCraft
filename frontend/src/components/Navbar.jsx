// components/Navbar.jsx
// Navigasi utama website — dengan sliding indicator animasi lembut

import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Daftar menu navigasi publik
const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/profil', label: 'Profil' },
  { to: '/katalog', label: 'Katalog' },
  { to: '/galeri', label: 'Galeri' },
  { to: '/berita', label: 'Berita' },
];

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Refs untuk setiap nav link — digunakan untuk menghitung posisi indicator
  const navRefs = useRef({});
  const navContainerRef = useRef(null);

  // State posisi indicator (left + width dari elemen yang aktif)
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 });

  // Hitung ulang posisi indicator setiap kali route berubah
  const updateIndicator = useCallback(() => {
    // Cari nav item yang aktif sesuai path saat ini
    const currentPath = location.pathname;
    let activeKey = null;

    // Cek exact match dulu (/), lalu startsWith untuk yang lain
    for (const item of NAV_ITEMS) {
      if (item.end) {
        if (currentPath === item.to) { activeKey = item.to; break; }
      } else {
        if (currentPath.startsWith(item.to)) { activeKey = item.to; break; }
      }
    }

    // Tambah Dashboard jika admin login
    if (!activeKey && currentPath.startsWith('/admin')) activeKey = 'dashboard';

    if (!activeKey || !navContainerRef.current) {
      setIndicator(prev => ({ ...prev, opacity: 0 }));
      return;
    }

    const activeEl = navRefs.current[activeKey];
    const containerEl = navContainerRef.current;

    if (!activeEl || !containerEl) return;

    const containerRect = containerEl.getBoundingClientRect();
    const elRect = activeEl.getBoundingClientRect();

    setIndicator({
      left: elRect.left - containerRect.left,
      width: elRect.width,
      opacity: 1,
    });
  }, [location.pathname]);

  useEffect(() => {
    // Beri sedikit delay agar DOM ter-render
    const t = setTimeout(updateIndicator, 30);
    return () => clearTimeout(t);
  }, [updateIndicator]);

  // Re-hitung jika window resize
  useEffect(() => {
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [updateIndicator]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  // Style link — tidak pakai borderBottom lagi (digantikan sliding indicator)
  const navLinkStyle = ({ isActive }) => ({
    color: isActive ? 'var(--color-primary)' : '#374151',
    fontWeight: isActive ? '700' : '500',
    textDecoration: 'none',
    fontSize: '0.9rem',
    padding: '0.35rem 0.1rem',
    transition: 'color 0.25s ease',
    position: 'relative',
    whiteSpace: 'nowrap',
  });

  return (
    <nav style={{
      background: 'white',
      boxShadow: '0 1px 8px rgba(0,0,0,0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 500,
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <img
            src="/logo-lampungcraft.png"
            alt="Lampung Craft Logo"
            style={{
              width: '44px',
              height: '44px',
              objectFit: 'contain',
              filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.15))',
            }}
          />
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1rem', color: 'var(--color-primary)', lineHeight: 1.1 }}>
              Lampung Craft
            </div>
            <div style={{ fontSize: '0.68rem', color: '#9ca3af', lineHeight: 1 }}>Produk UMKM Lokal</div>
          </div>
        </Link>

        {/* Desktop Navigation — sliding indicator */}
        <div
          ref={navContainerRef}
          className="nav-desktop"
          style={{ display: 'flex', gap: '1.75rem', alignItems: 'center', position: 'relative' }}
        >
          {/* ── Sliding Indicator ── */}
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: '-20px',           // Di bawah nav items (sejajar dengan bawah navbar)
              left: indicator.left,
              width: indicator.width,
              height: '3px',
              borderRadius: '3px 3px 0 0',
              background: 'var(--color-primary)',
              opacity: indicator.opacity,
              // Animasi gelombang lembut: cubic-bezier yang bouncy
              transition: 'left 0.38s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease',
              pointerEvents: 'none',
              boxShadow: '0 0 8px rgba(200, 64, 26, 0.45)',
            }}
          />

          {/* Nav Links */}
          {NAV_ITEMS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              ref={(el) => { navRefs.current[to] = el; }}
              style={navLinkStyle}
            >
              {label}
            </NavLink>
          ))}

          {/* Tombol Admin */}
          {isAuthenticated ? (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <NavLink
                to="/admin/dashboard"
                ref={(el) => { navRefs.current['dashboard'] = el; }}
                style={navLinkStyle}
              >
                🔧 Dashboard
              </NavLink>
              <button
                onClick={handleLogout}
                style={{
                  background: '#fee2e2', color: '#dc2626', border: 'none',
                  padding: '0.4rem 0.9rem', borderRadius: '8px',
                  fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#fecaca'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#fee2e2'}
              >
                Logout
              </button>
            </div>
          ) : (
            <NavLink to="/login" style={{ textDecoration: 'none' }}>
              <button
                style={{
                  fontSize: '0.68rem',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  fontWeight: 500,
                  transition: 'all 0.2s ease',
                  lineHeight: 1.2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)';
                  e.currentTarget.style.borderColor = 'var(--color-primary)';
                  e.currentTarget.style.background = '#fff5f2';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#94a3b8';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.background = '#f8fafc';
                }}
                title="Akses Admin"
              >
                <span>🔒</span>
                <span>Login Admin</span>
              </button>
            </NavLink>
          )}
        </div>

        {/* Mobile Hamburger Button — hanya tampil di layar kecil */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="nav-hamburger"
          style={{
            background: 'none', border: '1px solid #e5e7eb', borderRadius: '8px',
            padding: '0.4rem 0.6rem', cursor: 'pointer', fontSize: '1.2rem',
          }}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Menu — slide down */}
      <div style={{
        background: 'white',
        borderTop: '1px solid #f3f4f6',
        overflow: 'hidden',
        maxHeight: isMenuOpen ? '400px' : '0px',
        transition: 'max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
      }}>
        <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {NAV_ITEMS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setIsMenuOpen(false)}
              style={({ isActive }) => ({
                color: isActive ? 'var(--color-primary)' : '#374151',
                fontWeight: isActive ? '700' : '500',
                textDecoration: 'none',
                fontSize: '0.95rem',
                padding: '0.4rem 0.6rem',
                borderRadius: '8px',
                background: isActive ? 'var(--color-primary-light)' : 'transparent',
                transition: 'all 0.2s ease',
              })}
            >
              {label}
            </NavLink>
          ))}

          {isAuthenticated ? (
            <>
              <NavLink to="/admin/dashboard" onClick={() => setIsMenuOpen(false)}
                style={{ color: '#374151', fontWeight: 500, textDecoration: 'none', fontSize: '0.95rem', padding: '0.4rem 0.6rem' }}>
                🔧 Dashboard Admin
              </NavLink>
              <button onClick={handleLogout} className="btn-danger" style={{ width: '100%' }}>
                Logout
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              onClick={() => setIsMenuOpen(false)}
              style={{
                fontSize: '0.72rem',
                color: '#94a3b8',
                textAlign: 'center',
                textDecoration: 'none',
                padding: '0.4rem',
                marginTop: '0.5rem',
                borderTop: '1px dashed #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px'
              }}
            >
              <span>🔒</span>
              <span>Login Admin</span>
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
