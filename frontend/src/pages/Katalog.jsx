// pages/Katalog.jsx
// Halaman katalog produk dengan filter kategori interaktif (tanpa reload halaman)

import { useState, useEffect } from 'react';
import { produkAPI, kategoriAPI, profilAPI } from '../services/api';
import ProductCard from '../components/ProductCard';

const Katalog = () => {
  const [semuaProduk, setSemuaProduk] = useState([]);
  const [produkFiltered, setProdukFiltered] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [filterAktif, setFilterAktif] = useState('semua');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [nomorWA, setNomorWA] = useState(''); // Nomor WhatsApp dari profil UMKM

  // Ambil semua produk dan kategori saat komponen pertama kali dimuat
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [produkRes, kategoriRes, profilRes] = await Promise.all([
          produkAPI.getAll(),
          kategoriAPI.getAll(),
          profilAPI.get(),
        ]);
        setSemuaProduk(produkRes.data.data || []);
        setProdukFiltered(produkRes.data.data || []);
        setKategori(kategoriRes.data.data || []);

        // Ambil & bersihkan nomor WhatsApp dari profil
        const kontakRaw = profilRes.data.data?.kontak || '';
        const cleaned = kontakRaw.replace(/[\s\-.()\[\]]/g, '');
        const waNum = cleaned.startsWith('0')
          ? '62' + cleaned.slice(1)
          : cleaned.startsWith('+')
          ? cleaned.slice(1)
          : cleaned;
        setNomorWA(waNum);
      } catch (err) {
        setError('Gagal memuat data. Pastikan server backend berjalan.');
        console.error('Error fetch katalog:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter produk setiap kali filterAktif atau searchQuery berubah
  // Ini adalah interaksi JavaScript tanpa reload halaman!
  useEffect(() => {
    let hasil = semuaProduk;

    // Filter berdasarkan kategori
    if (filterAktif !== 'semua') {
      hasil = hasil.filter((p) => p.kategori_id === parseInt(filterAktif));
    }

    // Filter berdasarkan pencarian (nama produk)
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      hasil = hasil.filter((p) =>
        p.nama.toLowerCase().includes(query) ||
        (p.deskripsi && p.deskripsi.toLowerCase().includes(query))
      );
    }

    setProdukFiltered(hasil);
  }, [filterAktif, searchQuery, semuaProduk]);

  // Handler klik tombol filter kategori
  const handleFilterKategori = (kategoriId) => {
    setFilterAktif(kategoriId);
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h1 className="section-title">Katalog Produk</h1>
          <p className="section-subtitle">
            Temukan beragam produk UMKM khas Lampung yang berkualitas
          </p>
        </div>

        {/* Search Bar */}
        <div style={{ maxWidth: '520px', margin: '0 auto 2rem' }}>
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)',
              color: '#9ca3af', pointerEvents: 'none'
            }}>🔍</span>
            <input
              type="text"
              className="form-input"
              placeholder="Cari produk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '2.75rem' }}
              id="search-produk"
            />
          </div>
        </div>

        {/* Filter Kategori */}
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '2rem', justifyContent: 'center' }}>
          {/* Tombol "Semua" */}
          <button
            onClick={() => handleFilterKategori('semua')}
            style={{
              padding: '0.45rem 1.1rem',
              borderRadius: '999px',
              border: '2px solid',
              borderColor: filterAktif === 'semua' ? 'var(--color-primary)' : '#e5e7eb',
              background: filterAktif === 'semua' ? 'var(--color-primary)' : 'white',
              color: filterAktif === 'semua' ? 'white' : '#374151',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            Semua ({semuaProduk.length})
          </button>

          {/* Tombol per kategori */}
          {kategori.map((kat) => {
            const jumlah = semuaProduk.filter((p) => p.kategori_id === kat.id).length;
            const isActive = filterAktif === String(kat.id);
            return (
              <button
                key={kat.id}
                onClick={() => handleFilterKategori(String(kat.id))}
                style={{
                  padding: '0.45rem 1.1rem',
                  borderRadius: '999px',
                  border: '2px solid',
                  borderColor: isActive ? 'var(--color-primary)' : '#e5e7eb',
                  background: isActive ? 'var(--color-primary)' : 'white',
                  color: isActive ? 'white' : '#374151',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {kat.nama_kategori} ({jumlah})
              </button>
            );
          })}
        </div>

        {/* Info jumlah hasil */}
        {!isLoading && !error && (
          <div style={{ color: '#6b7280', fontSize: '0.88rem', marginBottom: '1.25rem', textAlign: 'center' }}>
            Menampilkan <strong>{produkFiltered.length}</strong> produk
            {filterAktif !== 'semua' && ` dalam kategori "${kategori.find(k => String(k.id) === filterAktif)?.nama_kategori}"`}
            {searchQuery && ` untuk pencarian "${searchQuery}"`}
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '10px', padding: '1rem 1.25rem', color: '#dc2626', marginBottom: '1.5rem' }}>
            ⚠️ {error}
          </div>
        )}

        {/* Loading */}
        {isLoading && <div className="spinner" />}

        {/* Grid Produk */}
        {!isLoading && !error && (
          produkFiltered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#6b7280' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
              <p style={{ fontWeight: 600 }}>Tidak ada produk ditemukan.</p>
              <p style={{ fontSize: '0.9rem' }}>Coba filter atau pencarian yang berbeda.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '1.25rem' }}>
              {produkFiltered.map((produk) => (
                <ProductCard key={produk.id} produk={produk} nomorWA={nomorWA} />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default Katalog;
