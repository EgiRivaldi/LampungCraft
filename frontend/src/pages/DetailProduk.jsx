// pages/DetailProduk.jsx
// Halaman detail satu produk berdasarkan ID di URL
// Update: Foto bertumpuk (fan stack) 4:3, tombol WA hanya di sini

import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { produkAPI, profilAPI, getImageUrl } from '../services/api';

// ── Komponen: 3 foto bertumpuk (fan/stack) ──────────────────────────────────
const PhotoStack = ({ imageUrl, imageUrl2, imageUrl3, nama }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // 3 foto: Foto 1 (Utama), Foto 2 & Foto 3 (Tumpukan)
  const frames = [
    {
      label: 'Foto Utama',
      src: imageUrl,
      filter: 'none'
    },
    {
      label: imageUrl2 ? 'Foto 2' : 'Detail Motif',
      src: imageUrl2 || imageUrl,
      filter: imageUrl2 ? 'none' : 'saturate(1.25) brightness(1.05)'
    },
    {
      label: imageUrl3 ? 'Foto 3' : 'Suasana',
      src: imageUrl3 || imageUrl,
      filter: imageUrl3 ? 'none' : 'sepia(0.2) contrast(1.05)'
    },
  ];

  // Posisi masing-masing kartu saat idle dan saat hover (agar tumpukan terlihat jelas dan estetik)
  const getCardStyle = (idx) => {
    const diff = idx - activeIdx;
    if (diff === 0) {
      // Kartu aktif: di depan
      return {
        transform: isHovered
          ? 'translateX(0) translateY(-6px) rotate(0deg) scale(1.01)'
          : 'translateX(0) translateY(0) rotate(0deg) scale(1)',
        zIndex: 10,
        opacity: 1,
        boxShadow: isHovered
          ? '0 24px 50px rgba(0,0,0,0.26)'
          : '0 16px 40px rgba(0,0,0,0.2)',
        filter: frames[idx].filter,
        border: '3px solid #ffffff',
      };
    } else if (diff === 1 || diff === -2) {
      // Kartu kanan: di belakang miring ke kanan, terlihat jelas
      return {
        transform: isHovered
          ? 'translateX(48px) translateY(10px) rotate(7deg) scale(0.94)'
          : 'translateX(36px) translateY(6px) rotate(5deg) scale(0.94)',
        zIndex: 6,
        opacity: 0.92,
        boxShadow: '0 12px 30px rgba(0,0,0,0.2)',
        filter: frames[idx].filter,
        border: '3px solid #ffffff',
      };
    } else {
      // Kartu kiri: di belakang miring ke kiri, terlihat jelas
      return {
        transform: isHovered
          ? 'translateX(-48px) translateY(10px) rotate(-7deg) scale(0.94)'
          : 'translateX(-36px) translateY(6px) rotate(-5deg) scale(0.94)',
        zIndex: 5,
        opacity: 0.92,
        boxShadow: '0 12px 30px rgba(0,0,0,0.2)',
        filter: frames[idx].filter,
        border: '3px solid #ffffff',
      };
    }
  };

  const handleCardClick = (idx) => {
    if (idx !== activeIdx) setActiveIdx(idx);
  };

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', padding: '0.5rem' }}>
      {/* Stack foto dengan ruang samping agar tumpukan terlihat jelas */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          position: 'relative',
          width: 'calc(100% - 48px)',
          margin: '0 auto',
          paddingBottom: '75%',
          marginBottom: '3rem',
        }}
      >
        {frames.map((frame, idx) => (
          <div
            key={idx}
            onClick={() => handleCardClick(idx)}
            style={{
              position: 'absolute',
              top: 0, left: 0,
              width: '100%', height: '100%',
              borderRadius: '16px',
              overflow: 'hidden',
              cursor: idx !== activeIdx ? 'pointer' : 'default',
              transition: 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.35s ease, box-shadow 0.35s ease',
              ...getCardStyle(idx),
            }}
          >
            {frame.src ? (
              <img
                src={frame.src}
                alt={`${nama} — ${frame.label}`}
                style={{
                  width: '100%', height: '100%',
                  objectFit: 'cover',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
                draggable={false}
              />
            ) : (
              <div style={{
                width: '100%', height: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: '#fdf2ee', fontSize: '4rem',
              }}>🛍️</div>
            )}

            {/* Label frame */}
            {idx === activeIdx && (
              <div style={{
                position: 'absolute', bottom: '12px', left: '12px',
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(6px)',
                color: '#fff',
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '3px 10px',
                borderRadius: '20px',
                letterSpacing: '0.03em',
              }}>
                {frame.label}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Dot indicator */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '-2rem' }}>
        {frames.map((frame, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIdx(idx)}
            title={frame.label}
            style={{
              width: idx === activeIdx ? '28px' : '10px',
              height: '10px',
              borderRadius: '20px',
              background: idx === activeIdx ? 'var(--color-primary)' : '#d1c5bf',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              transition: 'width 0.3s cubic-bezier(0.34,1.56,0.64,1), background 0.3s ease',
            }}
          />
        ))}
      </div>

      {/* Hint teks */}
      <p style={{ textAlign: 'center', fontSize: '0.78rem', color: '#9ca3af', marginTop: '0.6rem' }}>
        Klik foto di belakang untuk beralih tampilan
      </p>
    </div>
  );
};


// ── Halaman Detail Produk ────────────────────────────────────────────────────
const DetailProduk = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [produk, setProduk] = useState(null);
  const [nomorWA, setNomorWA] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const produkRes = await produkAPI.getById(id);
        const p = produkRes.data.data;
        setProduk(p);

        // Prioritas: no_wa dari produk → fallback: kontak profil UMKM
        let rawNomor = p.no_wa || '';
        if (!rawNomor) {
          try {
            const profilRes = await profilAPI.get();
            rawNomor = profilRes.data.data?.kontak || '';
          } catch (_) { /* abaikan */ }
        }

        // Normalisasi ke format wa.me (62xxx)
        const cleaned = rawNomor.replace(/[\s\-.()[\]]/g, '');
        const waNumber = cleaned.startsWith('0')
          ? '62' + cleaned.slice(1)
          : cleaned.startsWith('+')
          ? cleaned.slice(1)
          : cleaned;
        setNomorWA(waNumber);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Produk tidak ditemukan.');
        } else {
          setError('Gagal memuat detail produk.');
        }
        console.error('Error fetch detail produk:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const formatHarga = (harga) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
  }).format(harga);

  const handleHubungiWA = () => {
    if (!nomorWA) {
      alert('Nomor WhatsApp penjual belum diatur. Silakan hubungi admin.');
      return;
    }
    const pesan = encodeURIComponent(
      `Halo! Saya tertarik dengan produk *${produk.nama}* (${formatHarga(produk.harga)}) dari Lampung Craft. Apakah masih tersedia?`
    );
    window.open(`https://wa.me/${nomorWA}?text=${pesan}`, '_blank');
  };

  if (isLoading) return <div className="container page-wrapper"><div className="spinner" /></div>;

  if (error) return (
    <div className="container page-wrapper" style={{ textAlign: 'center', paddingTop: '4rem' }}>
      <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>😕</div>
      <h2 style={{ fontWeight: 700 }}>{error}</h2>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
        <button className="btn-secondary" onClick={() => navigate(-1)}>← Kembali</button>
        <Link to="/katalog"><button className="btn-primary">Ke Katalog</button></Link>
      </div>
    </div>
  );

  const imageUrl = getImageUrl(produk?.gambar);

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Breadcrumb */}
        <nav style={{ marginBottom: '1.75rem', fontSize: '0.88rem', color: '#6b7280' }}>
          <Link to="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Beranda</Link>
          {' / '}
          <Link to="/katalog" style={{ color: '#6b7280', textDecoration: 'none' }}>Katalog</Link>
          {' / '}
          <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{produk.nama}</span>
        </nav>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'start' }}>

          {/* ── Kolom Kiri: Stack Foto ── */}
          <div>
            <PhotoStack
              imageUrl={imageUrl}
              imageUrl2={produk.gambar_2 ? getImageUrl(produk.gambar_2) : null}
              imageUrl3={produk.gambar_3 ? getImageUrl(produk.gambar_3) : null}
              nama={produk.nama}
            />
          </div>

          {/* ── Kolom Kanan: Informasi Produk ── */}
          <div>
            {/* Badge Kategori */}
            {produk.nama_kategori && (
              <span className="badge badge-primary" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>
                {produk.nama_kategori}
              </span>
            )}

            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: '0.5rem', lineHeight: 1.25 }}>
              {produk.nama}
            </h1>

            {/* Harga */}
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)', margin: '1rem 0' }}>
              {formatHarga(produk.harga)}
            </div>

            {/* Tabel Detail */}
            <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <tbody>
                  <tr>
                    <td style={{ padding: '0.5rem 0', color: '#6b7280', fontWeight: 600, width: '40%' }}>Kategori</td>
                    <td style={{ padding: '0.5rem 0', fontWeight: 500 }}>{produk.nama_kategori || '-'}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.5rem 0', color: '#6b7280', fontWeight: 600 }}>Stok</td>
                    <td style={{ padding: '0.5rem 0' }}>
                      <span className={`badge ${produk.stok > 0 ? 'badge-green' : ''}`}
                        style={produk.stok === 0 ? { background: '#fee2e2', color: '#dc2626' } : {}}>
                        {produk.stok > 0 ? `${produk.stok} unit tersedia` : 'Stok habis'}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.5rem 0', color: '#6b7280', fontWeight: 600 }}>Penjual</td>
                    <td style={{ padding: '0.5rem 0', fontWeight: 500 }}>Lampung Craft</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* ── Tombol Aksi ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              {/* Tombol WhatsApp — HANYA di halaman detail */}
              <button
                onClick={handleHubungiWA}
                disabled={produk.stok === 0}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem',
                  background: produk.stok === 0 ? '#d1d5db' : '#25D366',
                  color: 'white',
                  padding: '0.85rem 1.5rem',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '1rem',
                  border: 'none',
                  cursor: produk.stok === 0 ? 'not-allowed' : 'pointer',
                  transition: 'background 0.2s ease, transform 0.15s ease',
                  boxShadow: produk.stok > 0 ? '0 4px 14px rgba(37,211,102,0.35)' : 'none',
                }}
                onMouseEnter={(e) => { if (produk.stok > 0) { e.currentTarget.style.background = '#1ebe5d'; e.currentTarget.style.transform = 'scale(1.02)'; } }}
                onMouseLeave={(e) => { if (produk.stok > 0) { e.currentTarget.style.background = '#25D366'; e.currentTarget.style.transform = 'scale(1)'; } }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.117.553 4.1 1.519 5.824L.057 23.1a.75.75 0 0 0 .904.924l5.397-1.44A11.95 11.95 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22a9.95 9.95 0 0 1-5.168-1.448l-.364-.216-3.797 1.013 1.035-3.694-.238-.38A9.944 9.944 0 0 1 2 12C2 6.486 6.486 2 12 2s10 4.486 10 10-4.486 10-10 10z"/>
                </svg>
                {produk.stok === 0 ? 'Stok Habis' : 'Hubungi via WhatsApp'}
              </button>

              <Link to="/katalog" style={{ display: 'block' }}>
                <button className="btn-secondary" style={{ width: '100%' }}>← Kembali ke Katalog</button>
              </Link>
            </div>

            {/* Info kontak */}
            {nomorWA ? (
              <div style={{
                background: '#f0fdf4',
                border: '1px solid #86efac',
                borderRadius: '10px',
                padding: '0.85rem 1rem',
                fontSize: '0.85rem',
                color: '#374151',
                display: 'flex',
                gap: '0.6rem',
                alignItems: 'center',
              }}>
                <span style={{ fontSize: '1.1rem' }}>📲</span>
                <span>
                  Penjual dapat dihubungi di{' '}
                  <a
                    href={`https://wa.me/${nomorWA}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#15803d', fontWeight: 700, textDecoration: 'none' }}
                  >
                    +{nomorWA}
                  </a>
                </span>
              </div>
            ) : (
              <div style={{
                background: '#fafafa',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                padding: '0.85rem 1rem',
                fontSize: '0.82rem',
                color: '#9ca3af',
              }}>
                📵 Nomor WhatsApp belum diatur. Admin dapat mengaturnya di menu Profil.
              </div>
            )}
          </div>
        </div>

        {/* Deskripsi Produk */}
        {produk.deskripsi && (
          <div className="card" style={{ padding: '1.75rem', marginTop: '2rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>
              📝 Deskripsi Produk
            </h2>
            <p style={{ color: '#4b5563', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
              {produk.deskripsi}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailProduk;
