// pages/admin/KelolaProfil.jsx
// Halaman admin untuk mengedit data profil UMKM Lampung Craft

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { profilAPI } from '../../services/api';
import ToastContainer, { useToast } from '../../components/Toast';

const KelolaProfil = () => {
  const [form, setForm] = useState({
    id: '',
    nama_usaha: '',
    alamat: '',
    kontak: '',
    tahun_berdiri: '',
    deskripsi: '',
    visi: '',
    misi: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    const fetchProfil = async () => {
      try {
        setIsLoading(true);
        const res = await profilAPI.get();
        const data = res.data.data;
        setForm({
          id: data.id,
          nama_usaha: data.nama_usaha || '',
          alamat: data.alamat || '',
          kontak: data.kontak || '',
          tahun_berdiri: data.tahun_berdiri || '',
          deskripsi: data.deskripsi || '',
          visi: data.visi || '',
          misi: data.misi || ''
        });
      } catch (err) {
        console.error('Error fetch profil:', err);
        showToast('Gagal memuat data profil.', 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfil();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nama_usaha.trim()) {
      setFormError('Nama usaha wajib diisi.');
      return;
    }
    try {
      setIsSubmitting(true);
      await profilAPI.update(form.id, {
        nama_usaha: form.nama_usaha.trim(),
        alamat: form.alamat,
        kontak: form.kontak,
        tahun_berdiri: form.tahun_berdiri,
        deskripsi: form.deskripsi,
        visi: form.visi,
        misi: form.misi
      });
      showToast('Profil UMKM berhasil diperbarui!', 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal menyimpan profil.';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="container" style={{ maxWidth: '760px' }}>
        {/* Breadcrumb */}
        <nav style={{ marginBottom: '1.5rem', fontSize: '0.85rem', color: '#6b7280' }}>
          <Link to="/admin/dashboard" style={{ color: '#6b7280', textDecoration: 'none' }}>Dashboard</Link>
          {' / '}
          <span style={{ color: 'var(--color-primary)' }}>Edit Profil</span>
        </nav>

        <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.4rem' }}>✏️ Edit Profil</h1>
        <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '2rem' }}>
          Sesuaikan kata-kata, narasi, visi, misi, dan informasi yang ditampilkan pada halaman <strong>Profil</strong> publik.
        </p>

        {isLoading ? (
          <div className="spinner" />
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Nama Usaha */}
              <div>
                <label className="form-label">
                  Nama Platform / Usaha <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  name="nama_usaha" type="text" className="form-input"
                  placeholder="Contoh: Lampung Craft"
                  value={form.nama_usaha} onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>

              {/* Deskripsi / Narasi Profil */}
              <div>
                <label className="form-label">
                  📝 Narasi Utama Profil (Mengenal Lebih Dekat)
                </label>
                <p style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '-0.2rem', marginBottom: '0.4rem' }}>
                  Teks ini adalah narasi utama yang tampil langsung pada bagian <strong>"Mengenal Lampung Craft Lebih Dekat"</strong> di halaman Profil publik. Pisahkan antar paragraf dengan menekan <em>Enter</em> dua kali.
                </p>
                <textarea
                  name="deskripsi" className="form-input"
                  placeholder="Tuliskan narasi lengkap pengenalan profil..."
                  value={form.deskripsi} onChange={handleChange}
                  disabled={isSubmitting}
                  rows={9} style={{ resize: 'vertical', lineHeight: '1.6' }}
                />
              </div>

              {/* Visi */}
              <div>
                <label className="form-label">
                  🎯 Visi Utama
                </label>
                <p style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '-0.2rem', marginBottom: '0.4rem' }}>
                  Teks ini tampil di kartu <strong>Visi Utama</strong> pada halaman Profil.
                </p>
                <textarea
                  name="visi" className="form-input"
                  placeholder="Tuliskan visi utama..."
                  value={form.visi} onChange={handleChange}
                  disabled={isSubmitting}
                  rows={3} style={{ resize: 'vertical' }}
                />
              </div>

              {/* Misi */}
              <div>
                <label className="form-label">
                  🚀 Misi Strategis
                </label>
                <p style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '-0.2rem', marginBottom: '0.4rem' }}>
                  Pisahkan setiap poin misi dengan tanda titik koma <code>;</code> agar tampil otomatis sebagai daftar bernomor 1, 2, 3... di halaman Profil.
                </p>
                <textarea
                  name="misi" className="form-input"
                  placeholder="Contoh: Memfasilitasi pemasaran digital; Meningkatkan mutu produk; Membangun jejaring komunitas"
                  value={form.misi} onChange={handleChange}
                  disabled={isSubmitting}
                  rows={4} style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {/* Kontak / WhatsApp */}
                <div>
                  <label className="form-label">📱 Nomor WhatsApp Resmi</label>
                  <input
                    name="kontak" type="text" className="form-input"
                    placeholder="Contoh: 081234567890"
                    value={form.kontak} onChange={handleChange}
                    disabled={isSubmitting}
                  />
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                    Nomor kontak utama di footer dan tombol WhatsApp.
                  </p>
                </div>
                {/* Tahun Berdiri */}
                <div>
                  <label className="form-label">📅 Tahun Berdiri</label>
                  <input
                    name="tahun_berdiri" type="number" className="form-input"
                    placeholder="Contoh: 2021"
                    value={form.tahun_berdiri} onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Alamat */}
              <div>
                <label className="form-label">📍 Alamat Galeri / Kantor</label>
                <input
                  name="alamat" type="text" className="form-input"
                  placeholder="Contoh: Jl. Raden Intan No. 45, Bandar Lampung"
                  value={form.alamat} onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>

              {formError && <p className="form-error">{formError}</p>}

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
        )}
      </div>
    </div>
  );
};

export default KelolaProfil;
