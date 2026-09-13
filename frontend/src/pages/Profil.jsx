// pages/Profil.jsx
// Halaman Profil UMKM — Pengertian & Filosofi Mendalam tentang Lampung Craft
// Diperbarui: Mengganti tabel informasi profil dengan narasi pengertian yang komprehensif dan terstruktur

import { useState, useEffect } from 'react';
import { profilAPI } from '../services/api';

const Profil = () => {
  const [profil, setProfil] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const profilRes = await profilAPI.get();
        setProfil(profilRes.data.data);
      } catch (err) {
        setError('Gagal memuat data profil.');
        console.error('Error fetch profil:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) return <div className="container page-wrapper"><div className="spinner" /></div>;
  if (error) return (
    <div className="container page-wrapper">
      <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '10px', padding: '1rem 1.25rem', color: '#dc2626' }}>
        ⚠️ {error}
      </div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '1050px' }}>
        {/* ── Header Halaman ── */}
        <div style={{ textAlign: 'center', marginBottom: '2.75rem' }}>
          <span className="badge badge-primary" style={{ marginBottom: '0.75rem', display: 'inline-block', fontSize: '0.85rem' }}>
            🌟 Tentang Kami
          </span>
          <h1 className="section-title" style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>
            Apa Itu Lampung Craft?
          </h1>
          <p className="section-subtitle" style={{ maxWidth: '680px', margin: '0 auto' }}>
            Platform digital yang menghadirkan karya terbaik pengrajin dan produk unggulan UMKM khas Lampung langsung ke tangan Anda
          </p>
        </div>

        {/* ── Section 1: Mengenal Lampung Craft (Panjang & Mengalir) ── */}
        <div
          className="card"
          style={{
            padding: '2.5rem',
            marginBottom: '2.25rem',
            background: 'linear-gradient(180deg, #ffffff 0%, #fffcfb 100%)',
            border: '1px solid rgba(200,64,26,0.12)',
            boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
            borderRadius: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--color-primary), #e0542d)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '1.25rem',
              boxShadow: '0 4px 12px rgba(200,64,26,0.25)'
            }}>
              <img src="/logo-lampungcraft.png" alt="Logo" style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0, color: '#1f2937' }}>
                Mengenal Lampung Craft Lebih Dekat
              </h2>
              <span style={{ fontSize: '0.85rem', color: '#8c766b' }}>
                Ruang Kolaborasi Kriya, Komoditas & Karya Asli Daerah
              </span>
            </div>
          </div>

          <div style={{ color: '#374151', fontSize: '1rem', lineHeight: '1.9', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {profil?.deskripsi ? (
              profil.deskripsi
                .split('\n\n')
                .filter((p) => p.trim() !== '')
                .map((para, idx) => (
                  <p key={idx} style={{ margin: 0, whiteSpace: 'pre-line' }}>
                    {para}
                  </p>
                ))
            ) : (
              <p style={{ margin: 0 }}>
                <strong>{profil?.nama_usaha || 'Lampung Craft'}</strong> merupakan sebuah platform ekosistem digital dan inisiatif pemberdayaan Usaha Mikro, Kecil, dan Menengah (UMKM) yang didedikasikan secara khusus untuk menghimpun, mengurasi, dan mempromosikan aneka ragam karya kerajinan tangan, wastra tradisional, produk agrikultur bernilai tinggi, serta kuliner olahan khas dari seluruh penjuru Provinsi Lampung.
              </p>
            )}
          </div>
        </div>

        {/* ── Section 2: Tiga Pilar Keunggulan & Komitmen ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.25rem' }}>
          
          <div className="card" style={{ padding: '1.75rem', borderRadius: '14px', borderTop: '4px solid #c8401a' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🧵</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: '#1f2937' }}>
              Pelestarian Wastra & Kriya
            </h3>
            <p style={{ color: '#6b7280', fontSize: '0.9rem', lineHeight: '1.65', margin: 0 }}>
              Menjaga keberlangsungan seni tenun Tapis, sulam usus, dan kerajinan kayu orisinil agar tetap lestari di tengah derasnya arus modernisasi industri tekstil massal.
            </p>
          </div>

          <div className="card" style={{ padding: '1.75rem', borderRadius: '14px', borderTop: '4px solid #16a34a' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🌱</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: '#1f2937' }}>
              Komoditas Bumi Berkelanjutan
            </h3>
            <p style={{ color: '#6b7280', fontSize: '0.9rem', lineHeight: '1.65', margin: 0 }}>
              Mendukung langsung petani kopi robusta, pekebun lada, dan produsen pangan olahan lokal melalui pengolahan pasca-panen berstandar mutu terjamin.
            </p>
          </div>

          <div className="card" style={{ padding: '1.75rem', borderRadius: '14px', borderTop: '4px solid #2563eb' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📱</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: '#1f2937' }}>
              Digitalisasi & Kemitraan Adil
            </h3>
            <p style={{ color: '#6b7280', fontSize: '0.9rem', lineHeight: '1.65', margin: 0 }}>
              Membuka kanal komunikasi langsung antara calon pembeli dengan pengrajin melalui integrasi pesan instan WhatsApp secara transparan dan tanpa biaya perantara berlebih.
            </p>
          </div>

        </div>

        {/* ── Section 3: Nilai & Semangat Budaya Khas Lampung ── */}
        <div
          className="card"
          style={{
            padding: '2rem 2.25rem',
            marginBottom: '2.25rem',
            background: '#faf5f0',
            border: '1px solid #eddcd0',
            borderRadius: '16px',
          }}
        >
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.85rem', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            💎 Nilai & Semangat Budaya: "Piil Pesenggiri"
          </h3>
          <p style={{ color: '#4b5563', lineHeight: '1.8', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
            Setiap karya dan produk di Lampung Craft berakar kuat pada nilai-nilai luhur budaya masyarakat Lampung (<em>Piil Pesenggiri</em>), yang menjadi pedoman dedikasi dan kualitas kami:
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div style={{ background: '#ffffff', padding: '1rem', borderRadius: '10px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
              <div style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.25rem' }}>🤝 Nemui Nyimah</div>
              <p style={{ margin: 0, fontSize: '0.83rem', color: '#6b7280', lineHeight: 1.5 }}>
                Sikap ramah tamah, santun, dan terbuka dalam menyambut setiap pengunjung serta pelanggan.
              </p>
            </div>

            <div style={{ background: '#ffffff', padding: '1rem', borderRadius: '10px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
              <div style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.25rem' }}>🌐 Nengah Nyappur</div>
              <p style={{ margin: 0, fontSize: '0.83rem', color: '#6b7280', lineHeight: 1.5 }}>
                Keluwesan dalam bergaul, berjejaring, dan beradaptasi dengan perkembangan teknologi digital.
              </p>
            </div>

            <div style={{ background: '#ffffff', padding: '1rem', borderRadius: '10px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
              <div style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.25rem' }}>🪵 Sakai Sambayan</div>
              <p style={{ margin: 0, fontSize: '0.83rem', color: '#6b7280', lineHeight: 1.5 }}>
                Semangat gotong royong, saling menopang dan menguatkan antar sesama pengrajin UMKM.
              </p>
            </div>

            <div style={{ background: '#ffffff', padding: '1rem', borderRadius: '10px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
              <div style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.25rem' }}>🏆 Juluk Adek</div>
              <p style={{ margin: 0, fontSize: '0.83rem', color: '#6b7280', lineHeight: 1.5 }}>
                Menjaga nama baik, kehormatan, integritas, dan kualitas terbaik pada setiap produk yang dipasarkan.
              </p>
            </div>
          </div>
        </div>

        {/* ── Section 4: Visi & Misi ── */}
        {profil && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.75rem' }}>
            {/* Visi */}
            <div className="card" style={{ padding: '1.75rem', borderRadius: '14px' }}>
              <h3 style={{ fontWeight: 800, marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)', fontSize: '1.15rem' }}>
                🎯 Visi Utama
              </h3>
              <p style={{ color: '#4b5563', lineHeight: 1.8, fontSize: '0.95rem', margin: 0 }}>
                {profil.visi || 'Menjadi platform ekosistem UMKM digital terdepan di Sumatera yang memberdayakan pengrajin dan pelaku usaha lokal untuk bersaing di pasar nasional dan internasional.'}
              </p>
            </div>

            {/* Misi */}
            <div className="card" style={{ padding: '1.75rem', borderRadius: '14px' }}>
              <h3 style={{ fontWeight: 800, marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-secondary)', fontSize: '1.15rem' }}>
                🚀 Misi Strategis
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {(profil.misi || 'Memfasilitasi pemasaran digital produk UMKM Lampung; Meningkatkan kapasitas dan kualitas produksi; Membangun ekosistem bisnis yang saling mendukung; Melestarikan nilai budaya Lampung').split(';').map((item, index) => (
                  <div key={index} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <div style={{
                      width: '22px', height: '22px', borderRadius: '50%',
                      background: 'var(--color-secondary)', color: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.75rem', fontWeight: 700, flexShrink: 0, marginTop: '2px'
                    }}>
                      {index + 1}
                    </div>
                    <span style={{ color: '#374151', fontSize: '0.9rem', lineHeight: 1.55 }}>
                      {item.trim()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Profil;
