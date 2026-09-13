import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { produkAPI, kategoriAPI, profilAPI, getImageUrl } from '../services/api';
import ProductCard from '../components/ProductCard';

// 3 kalimat yang akan diketik bergantian di hero
const TYPEWRITER_TEXTS = [
  'Temukan produk terbaik dari para pengrajin UMKM khas Lampung.',
  'Kain tapis, kopi robusta, hingga oleh-oleh tradisional dalam satu platform.',
  'Mendukung UMKM lokal — bangga pakai produk buatan Lampung!',
];

// Hook typewriter: mengetik teks, berhenti, menghapus, lalu pindah ke teks berikutnya
const useTypewriter = (texts, typingSpeed = 48, deletingSpeed = 28, pauseMs = 1800) => {
  const [displayed, setDisplayed] = useState('');
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const currentText = texts[textIndex];

    const tick = () => {
      if (!isDeleting) {
        // Mengetik satu karakter
        if (charIndex < currentText.length) {
          setDisplayed(currentText.slice(0, charIndex + 1));
          setCharIndex((c) => c + 1);
          timeoutRef.current = setTimeout(tick, typingSpeed);
        } else {
          // Selesai mengetik — jeda sebelum hapus
          timeoutRef.current = setTimeout(() => setIsDeleting(true), pauseMs);
        }
      } else {
        // Menghapus satu karakter
        if (charIndex > 0) {
          setDisplayed(currentText.slice(0, charIndex - 1));
          setCharIndex((c) => c - 1);
          timeoutRef.current = setTimeout(tick, deletingSpeed);
        } else {
          // Selesai menghapus — pindah ke teks berikutnya
          setIsDeleting(false);
          setTextIndex((i) => (i + 1) % texts.length);
        }
      }
    };

    timeoutRef.current = setTimeout(tick, isDeleting ? deletingSpeed : typingSpeed);
    return () => clearTimeout(timeoutRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charIndex, isDeleting, textIndex]);

  return displayed;
};

const Beranda = () => {
  const [produkTerbaru, setProdukTerbaru] = useState([]);
  const [stats, setStats] = useState({ totalProduk: 0, totalKategori: 0 });
  const [profil, setProfil] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nomorWA, setNomorWA] = useState(''); // Nomor WA fallback dari profil

  // Teks yang sedang diketik oleh hook typewriter
  const typedText = useTypewriter(TYPEWRITER_TEXTS);

  // Ambil data produk terbaru dan statistik saat komponen dimuat
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [produkRes, kategoriRes, statsRes, profilRes] = await Promise.all([
          produkAPI.getLatest(10),
          kategoriAPI.getAll(),
          produkAPI.getStats(),
          profilAPI.get(),
        ]);

        const profilData = profilRes.data.data;
        setProfil(profilData);
        setProdukTerbaru(produkRes.data.data || []);
        setStats({
          totalProduk: statsRes.data.data.totalProduk || 0,
          totalKategori: kategoriRes.data.data.length || 0,
        });

        const kontakRaw = profilData?.kontak || '';
        const cleaned = kontakRaw.replace(/[\s\-.()[\]]/g, '');
        const waNum = cleaned.startsWith('0') ? '62' + cleaned.slice(1)
          : cleaned.startsWith('+') ? cleaned.slice(1) : cleaned;
        setNomorWA(waNum);
      } catch (err) {
        setError('Gagal memuat data. Pastikan server backend sedang berjalan.');
        console.error('Error fetch beranda:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      {/* ===== HERO SECTION ===== */}
      <section style={{
        color: 'white',
        padding: '5rem 0',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '480px',
        display: 'flex',
        alignItems: 'center',
      }}>
        {/* Background image Lampung */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(/hero-lampung.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center 40%',
          backgroundRepeat: 'no-repeat',
        }} />
        {/* Overlay gelap supaya teks tetap terbaca */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg, rgba(160,40,10,0.78) 0%, rgba(60,20,5,0.65) 100%)',
        }} />

        <div className="container hero-lanyard-section" style={{ position: 'relative', zIndex: 1 }}>
          {/* Kolom Kiri: Teks & Tombol CTA */}
          <div style={{ maxWidth: '640px' }}>
            <div className="hero-glow-text">
              <img src="/logo-lampungcraft.png" alt="" style={{ width: '22px', height: '22px', objectFit: 'contain', verticalAlign: 'middle' }} />
              <span>Produk UMKM Khas Lampung</span>
            </div>
            <h1 style={{
              fontSize: 'clamp(2.2rem, 5.2vw, 3.4rem)',
              marginBottom: '1rem',
              lineHeight: 1.15,
              fontWeight: 800,
              letterSpacing: '-0.02em',
            }}>
              Satu Website,<br />
              <span style={{ color: '#fbbf24' }}>Semua Produk UMKM Lokal</span>
            </h1>
            {/* Sub-judul dengan efek typewriter */}
            <p style={{
              fontSize: '1.12rem',
              opacity: 0.95,
              maxWidth: '580px',
              margin: '0 0 1.85rem 0',
              lineHeight: 1.65,
              minHeight: '3.5em',       /* Cegah layout geser saat teks berubah */
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              textAlign: 'left',
            }}>
              <span>
                {typedText}
                {/* Kursor berkedip */}
                <span style={{
                  display: 'inline-block',
                  width: '2px',
                  height: '1.1em',
                  background: '#fbbf24',
                  marginLeft: '4px',
                  verticalAlign: 'middle',
                  borderRadius: '1px',
                  animation: 'cursorBlink 0.8s steps(1) infinite',
                }} />
              </span>
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-start', flexWrap: 'wrap' }}>
              <Link to="/katalog">
                <button className="btn-hero-primary">
                  🛍️ Lihat Katalog
                </button>
              </Link>
              <Link to="/profil">
                <button className="btn-hero-secondary">
                  Tentang Kami
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STATISTIK SECTION ===== */}
      <section style={{ background: 'white', padding: '1.5rem 0', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            
            {/* Total Produk Tersedia */}
            <Link to="/katalog" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{
                background: '#ffffff',
                borderRadius: '12px',
                padding: '0.75rem 1rem',
                border: '1px solid rgba(0,0,0,0.06)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                cursor: 'pointer',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(200,64,26,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
              }}
              >
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #fff7ed, #ffedd5)',
                  color: '#ea580c',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  border: '1px solid rgba(234,88,12,0.15)',
                }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <path d="M16 10a4 4 0 0 1-8 0"/>
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-primary)', fontFamily: 'var(--font-heading)', lineHeight: 1.15 }}>
                    {isLoading ? '...' : stats.totalProduk}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 500 }}>Produk Tersedia</div>
                </div>
              </div>
            </Link>

            {/* Total Kategori */}
            <Link to="/katalog" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{
                background: '#ffffff',
                borderRadius: '12px',
                padding: '0.75rem 1rem',
                border: '1px solid rgba(0,0,0,0.06)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                cursor: 'pointer',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(22,163,74,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
              }}
              >
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                  color: '#16a34a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  border: '1px solid rgba(22,163,74,0.15)',
                }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1.5"/>
                    <rect x="14" y="3" width="7" height="7" rx="1.5"/>
                    <rect x="14" y="14" width="7" height="7" rx="1.5"/>
                    <rect x="3" y="14" width="7" height="7" rx="1.5"/>
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#15803d', fontFamily: 'var(--font-heading)', lineHeight: 1.15 }}>
                    {isLoading ? '...' : stats.totalKategori}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 500 }}>Kategori Produk</div>
                </div>
              </div>
            </Link>

            {/* Tahun Berdiri */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              padding: '0.75rem 1rem',
              border: '1px solid rgba(0,0,0,0.06)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(124,58,237,0.12)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
            }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #faf5ff, #f3e8ff)',
                color: '#7c3aed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                border: '1px solid rgba(124,58,237,0.15)',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                  <circle cx="12" cy="15" r="1.5" fill="currentColor"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#7c3aed', fontFamily: 'var(--font-heading)', lineHeight: 1.15 }}>
                  {isLoading ? '...' : (profil?.tahun_berdiri || 2026)}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 500 }}>Tahun Berdiri</div>
              </div>
            </div>

            {/* Lokasi & Pembuatan */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              padding: '0.75rem 1rem',
              border: '1px solid rgba(0,0,0,0.06)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(225,29,72,0.12)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
            }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #fff1f2, #ffe4e6)',
                color: '#e11d48',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                border: '1px solid rgba(225,29,72,0.15)',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#e11d48', fontFamily: 'var(--font-heading)', lineHeight: 1.15 }}>
                  Lampung
                </div>
                <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 500 }}>Pembuatan 2026 di Lampung</div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===== PRODUK TERBARU ===== */}
      <section className="page-wrapper">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
            <div>
              <h2 className="section-title">Produk Terbaru</h2>
              <p className="section-subtitle" style={{ marginBottom: 0 }}>
                Produk-produk UMKM yang baru ditambahkan
              </p>
            </div>
            <Link to="/katalog" style={{ textDecoration: 'none', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.9rem' }}>
              Lihat Semua →
            </Link>
          </div>

          {/* Error state */}
          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '10px',
              padding: '1rem 1.25rem', color: '#dc2626', marginBottom: '1.5rem'
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Loading state */}
          {isLoading && <div className="spinner" />}

          {/* Grid produk */}
          {!isLoading && !error && (
            <>
              {produkTerbaru.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
                  Belum ada produk. Tambahkan produk melalui panel admin.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '1.25rem', alignItems: 'stretch' }}>
                  {produkTerbaru.map((produk) => (
                    <ProductCard
                      key={produk.id}
                      produk={produk}
                      nomorWA={produk.no_wa || nomorWA}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>


      {/* ===== CTA SECTION ===== */}
      <section style={{ background: '#f9fafb', padding: '4rem 0', borderTop: '1px solid #f3f4f6' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Tertarik dengan Produk Kami?
          </h2>
          <p style={{ color: '#6b7280', marginBottom: '1.75rem' }}>
            Jelajahi seluruh koleksi produk UMKM Lampung di halaman katalog kami.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/katalog"><button className="btn-primary">Jelajahi Katalog</button></Link>
            <Link to="/berita"><button className="btn-secondary">Baca Berita</button></Link>
          </div>
        </div>
      </section>

      {/* ===== CTA SELLER SECTION ===== */}
      <section style={{
        background: 'linear-gradient(135deg, rgba(200,64,26,0.08) 0%, rgba(234,88,12,0.12) 100%)',
        padding: '4rem 0',
        borderTop: '1px solid rgba(200,64,26,0.12)',
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem', color: '#1f2937' }}>
            Tertarik Menjual Produk UMKM Lampung?
          </h2>
          <p style={{ color: '#6b4a3b', marginBottom: '2rem', maxWidth: '480px', margin: '0 auto 2rem' }}>
            Daftarkan produk UMKM kamu dan jangkau lebih banyak pembeli bersama Lampung Craft.
          </p>
          <a
            href="https://wa.me/6282178842318?text=Halo%20Lampung%20Craft%2C%20saya%20tertarik%20untuk%20menjual%20produk%20UMKM%20saya."
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none' }}
          >
            <button style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              background: '#25D366',
              color: '#ffffff',
              border: 'none',
              padding: '0.85rem 2rem',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(37,211,102,0.35)',
              transition: 'all 0.25s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#1fba58';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 28px rgba(37,211,102,0.45)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#25D366';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(37,211,102,0.35)';
            }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Hubungi via WhatsApp
            </button>
          </a>
        </div>
      </section>
    </div>
  );
};

export default Beranda;
