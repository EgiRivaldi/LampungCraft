// pages/admin/KelolaIDCard.jsx
// Halaman admin untuk mengelola foto, judul, dan produk pada Hanging ID Card di Hero Beranda

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { profilAPI, produkAPI, getImageUrl } from '../../services/api';
import ToastContainer, { useToast } from '../../components/Toast';

const KelolaIDCard = () => {
  const [profilId, setProfilId] = useState('');
  const [produkList, setProdukList] = useState([]);
  const [selectedProdukId, setSelectedProdukId] = useState('');
  
  // State form
  const [form, setForm] = useState({
    idcard_judul: '',
    idcard_harga: '',
    idcard_link: '',
    idcard_gambar_existing: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [profilRes, produkRes] = await Promise.all([
          profilAPI.get(),
          produkAPI.getAll(),
        ]);

        const p = profilRes.data.data;
        const prods = produkRes.data.data || [];
        setProdukList(prods);
        setProfilId(p.id);

        // Populate initial values
        setForm({
          idcard_judul: p.idcard_judul || '',
          idcard_harga: p.idcard_harga || '',
          idcard_link: p.idcard_link || '',
          idcard_gambar_existing: p.idcard_gambar || '',
        });

        if (p.idcard_produk_id) {
          setSelectedProdukId(String(p.idcard_produk_id));
        }

        if (p.idcard_gambar) {
          setImagePreview(getImageUrl(p.idcard_gambar));
        } else if (prods.length > 0 && prods[0].gambar) {
          setImagePreview(getImageUrl(prods[0].gambar));
        }
      } catch (err) {
        console.error('Error load ID Card data:', err);
        showToast('Gagal memuat data ID Card.', 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handler saat memilih produk dari dropdown
  const handleSelectProduk = (e) => {
    const pId = e.target.value;
    setSelectedProdukId(pId);

    if (!pId) return;

    const prod = produkList.find((item) => String(item.id) === pId);
    if (prod) {
      setForm((prev) => ({
        ...prev,
        idcard_judul: prod.nama,
        idcard_harga: new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 0,
        }).format(prod.harga),
        idcard_link: `/produk/${prod.id}`,
        idcard_gambar_existing: prod.gambar || prev.idcard_gambar_existing,
      }));

      setImageFile(null);
      if (prod.gambar) {
        setImagePreview(getImageUrl(prod.gambar));
      }
    }
  };

  // Handler input teks
  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (formError) setFormError('');
  };

  // Handler ganti gambar manual
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setFormError('Format file harus JPG atau PNG.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFormError('Ukuran gambar maksimal 2MB.');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setFormError('');
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append('idcard_judul', form.idcard_judul.trim());
      formData.append('idcard_harga', form.idcard_harga.trim());
      formData.append('idcard_link', form.idcard_link.trim());
      formData.append('idcard_produk_id', selectedProdukId || '');

      if (imageFile) {
        formData.append('gambar', imageFile);
      } else if (form.idcard_gambar_existing) {
        formData.append('idcard_gambar_existing', form.idcard_gambar_existing);
      }

      await profilAPI.updateIdCard(profilId, formData);
      showToast('Gambar & Data ID Card Hero berhasil diperbarui!', 'success');
    } catch (err) {
      console.error('Error saving ID Card:', err);
      const msg = err.response?.data?.message || 'Gagal menyimpan ID Card.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="container" style={{ maxWidth: '980px' }}>
        {/* Breadcrumb */}
        <nav style={{ marginBottom: '1.5rem', fontSize: '0.85rem', color: '#6b7280' }}>
          <Link to="/admin/dashboard" style={{ color: '#6b7280', textDecoration: 'none' }}>Dashboard</Link>
          {' / '}
          <span style={{ color: 'var(--color-primary)' }}>Kelola ID Card Hero</span>
        </nav>

        {/* Judul Halaman */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.35rem' }}>
            🏷️ Kelola ID Card Hero (Best Seller)
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
            Atur gambar, nama produk, dan harga yang tampil pada kartu ID gantung di halaman utama (Beranda).
          </p>
        </div>

        {isLoading ? (
          <div className="spinner" />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2.5rem', alignItems: 'start' }}>
            {/* ── Formulir Pengaturan ── */}
            <form onSubmit={handleSubmit}>
              <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                
                {/* Opsi 1: Pilih Cepat dari Produk yang Ada */}
                <div>
                  <label className="form-label" style={{ fontWeight: 700 }}>
                    ⚡ Pilih Cepat dari Produk yang Ada (Otomatis Terisi)
                  </label>
                  <select
                    className="form-input"
                    value={selectedProdukId}
                    onChange={handleSelectProduk}
                    disabled={isSubmitting}
                  >
                    <option value="">-- Pilih Produk untuk Ditampilkan --</option>
                    {produkList.map((prod) => (
                      <option key={prod.id} value={prod.id}>
                        {prod.nama} ({new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(prod.harga)})
                      </option>
                    ))}
                  </select>
                  <p style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '0.35rem' }}>
                    Memilih produk akan otomatis menyalin foto, nama, harga, dan link produk ke ID card.
                  </p>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #f3f4f6', margin: '0.25rem 0' }} />

                {/* Opsi 2: Upload Gambar Manual */}
                <div>
                  <label className="form-label" style={{ fontWeight: 700 }}>
                    🖼️ Ganti / Unggah Foto Gambar ID Card
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleImageChange}
                    disabled={isSubmitting}
                    style={{ fontSize: '0.9rem' }}
                  />
                  <p style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '0.35rem' }}>
                    Format: JPG / PNG (Maks 2MB). Rekomendasi rasio gambar <strong>4:3</strong>.
                  </p>
                </div>

                {/* Judul Produk di ID Card */}
                <div>
                  <label className="form-label">Judul Produk pada Kartu *</label>
                  <input
                    name="idcard_judul"
                    type="text"
                    className="form-input"
                    placeholder="Contoh: Kopi Robusta Lampung Premium"
                    value={form.idcard_judul}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                {/* Harga Produk */}
                <div>
                  <label className="form-label">Harga Produk</label>
                  <input
                    name="idcard_harga"
                    type="text"
                    className="form-input"
                    placeholder="Contoh: Rp 75.000"
                    value={form.idcard_harga}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>

                {/* Link Tujuan saat ID Card diklik */}
                <div>
                  <label className="form-label">Link Navigasi Tujuan</label>
                  <input
                    name="idcard_link"
                    type="text"
                    className="form-input"
                    placeholder="Contoh: /produk/1 atau /katalog"
                    value={form.idcard_link}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>

                {formError && <p className="form-error">{formError}</p>}

                {/* Tombol Simpan */}
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
                  <Link to="/admin/dashboard">
                    <button type="button" className="btn-secondary" disabled={isSubmitting}>Batal</button>
                  </Link>
                  <button type="submit" className="btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? '⏳ Menyimpan...' : '💾 Simpan Perubahan'}
                  </button>
                </div>
              </div>
            </form>

            {/* ── Live Preview ID Card ── */}
            <div>
              <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <span className="badge badge-primary" style={{ fontSize: '0.8rem' }}>
                  👁️ Pratinjau Langsung (Live Preview)
                </span>
                <p style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '0.3rem' }}>
                  Arahkan kursor ke kartu di bawah untuk mencoba animasinya!
                </p>
              </div>

              <div style={{
                background: 'linear-gradient(135deg, rgba(160,40,10,0.85) 0%, rgba(60,20,5,0.75) 100%)',
                borderRadius: '20px',
                padding: '6rem 1.5rem 2.5rem',
                display: 'flex',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                overflow: 'hidden',
                position: 'relative',
              }}>
                <div className="lanyard-wrapper" style={{ width: '250px' }}>
                  {/* Tali Lanyard */}
                  <div className="lanyard-strap" />
                  
                  {/* Klip Logam */}
                  <div className="lanyard-clip">
                    <div className="lanyard-clip-ring" />
                  </div>

                  {/* Body Kartu */}
                  <div className="id-card-body">
                    <div className="id-card-punch-hole" />
                    
                    <div className="id-card-photo-box">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Preview ID Card"
                          className="id-card-photo"
                        />
                      ) : (
                        <div className="id-card-placeholder">🛍️</div>
                      )}
                    </div>

                    <div className="id-card-content">
                      <div className="id-card-badge-bestseller">
                        ⭐ BEST SELLER
                      </div>
                      <div className="id-card-title">
                        {form.idcard_judul || 'Nama Produk Unggulan'}
                      </div>
                      <div className="id-card-price">
                        {form.idcard_harga || 'Rp 0'}
                      </div>
                      <div className="id-card-hint">
                        <span>✨</span>
                        <span>Klik untuk Detail</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default KelolaIDCard;
