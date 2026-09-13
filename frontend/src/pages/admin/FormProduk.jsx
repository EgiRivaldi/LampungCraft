// pages/admin/FormProduk.jsx
// Form untuk tambah produk baru dan edit produk yang sudah ada
// Mendeteksi mode (tambah/edit) dari parameter URL

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { produkAPI, kategoriAPI, getImageUrl } from '../../services/api';
import ToastContainer, { useToast } from '../../components/Toast';

const FormProduk = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Jika ada ID, berarti mode edit; jika tidak, mode tambah
  const isEditMode = !!id;

  const { toasts, showToast, removeToast } = useToast();

  // State form
  const [formData, setFormData] = useState({
    nama: '',
    kategori_id: '',
    deskripsi: '',
    harga: '',
    stok: '0',
    no_wa: '',   // Nomor WhatsApp penjual produk ini
  });

  // State 3 Foto:
  // Foto 1: Utama (tampil di katalog & kartu)
  const [file1, setFile1] = useState(null);
  const [preview1, setPreview1] = useState(null);
  const [existing1, setExisting1] = useState(null);
  const [hapus1, setHapus1] = useState(false);
  const file1Ref = useRef(null);

  // Foto 2: Tumpukan setelah produk dibuka
  const [file2, setFile2] = useState(null);
  const [preview2, setPreview2] = useState(null);
  const [existing2, setExisting2] = useState(null);
  const [hapus2, setHapus2] = useState(false);
  const file2Ref = useRef(null);

  // Foto 3: Tumpukan setelah produk dibuka
  const [file3, setFile3] = useState(null);
  const [preview3, setPreview3] = useState(null);
  const [existing3, setExisting3] = useState(null);
  const [hapus3, setHapus3] = useState(false);
  const file3Ref = useRef(null);

  const [errors, setErrors] = useState({});
  const [kategori, setKategori] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // Ambil data kategori dan (jika mode edit) data produk yang akan diedit
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setIsFetching(true);
        const kategoriRes = await kategoriAPI.getAll();
        setKategori(kategoriRes.data.data || []);

        // Jika mode edit, isi form dengan data produk yang sudah ada
        if (isEditMode) {
          const produkRes = await produkAPI.getById(id);
          const produk = produkRes.data.data;
          setFormData({
            nama: produk.nama || '',
            kategori_id: String(produk.kategori_id) || '',
            deskripsi: produk.deskripsi || '',
            harga: String(produk.harga) || '',
            stok: String(produk.stok) || '0',
            no_wa: produk.no_wa || '',
          });

          // Foto 1 (Utama)
          if (produk.gambar) {
            setExisting1(getImageUrl(produk.gambar));
            setPreview1(getImageUrl(produk.gambar));
          }
          // Foto 2 (Tumpukan 2)
          if (produk.gambar_2) {
            setExisting2(getImageUrl(produk.gambar_2));
            setPreview2(getImageUrl(produk.gambar_2));
          }
          // Foto 3 (Tumpukan 3)
          if (produk.gambar_3) {
            setExisting3(getImageUrl(produk.gambar_3));
            setPreview3(getImageUrl(produk.gambar_3));
          }
        }
      } catch (err) {
        showToast('Gagal memuat data.', 'error');
        console.error('Error fetch initial data FormProduk:', err);
      } finally {
        setIsFetching(false);
      }
    };
    fetchInitialData();
  }, [id, isEditMode]);

  // Handler perubahan input teks
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Helper validasi file
  const validateFile = (file, slotKey) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      setErrors((prev) => ({ ...prev, [slotKey]: 'Hanya file JPG dan PNG yang diizinkan.' }));
      return false;
    }
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      setErrors((prev) => ({ ...prev, [slotKey]: 'Ukuran file maksimal 2MB.' }));
      return false;
    }
    setErrors((prev) => ({ ...prev, [slotKey]: '' }));
    return true;
  };

  // Handler Foto 1
  const handleFile1Change = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!validateFile(file, 'gambar')) return;
    setFile1(file);
    setHapus1(false);
    const reader = new FileReader();
    reader.onloadend = () => setPreview1(reader.result);
    reader.readAsDataURL(file);
  };
  const handleRemove1 = () => {
    setFile1(null);
    setPreview1(null);
    setHapus1(true);
    if (file1Ref.current) file1Ref.current.value = '';
  };

  // Handler Foto 2
  const handleFile2Change = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!validateFile(file, 'gambar_2')) return;
    setFile2(file);
    setHapus2(false);
    const reader = new FileReader();
    reader.onloadend = () => setPreview2(reader.result);
    reader.readAsDataURL(file);
  };
  const handleRemove2 = () => {
    setFile2(null);
    setPreview2(null);
    setHapus2(true);
    if (file2Ref.current) file2Ref.current.value = '';
  };

  // Handler Foto 3
  const handleFile3Change = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!validateFile(file, 'gambar_3')) return;
    setFile3(file);
    setHapus3(false);
    const reader = new FileReader();
    reader.onloadend = () => setPreview3(reader.result);
    reader.readAsDataURL(file);
  };
  const handleRemove3 = () => {
    setFile3(null);
    setPreview3(null);
    setHapus3(true);
    if (file3Ref.current) file3Ref.current.value = '';
  };

  // Validasi form sebelum submit
  const validate = () => {
    const newErrors = {};
    if (!formData.nama.trim()) newErrors.nama = 'Nama produk wajib diisi.';
    if (!formData.kategori_id) newErrors.kategori_id = 'Kategori wajib dipilih.';
    if (!formData.harga) {
      newErrors.harga = 'Harga wajib diisi.';
    } else if (isNaN(formData.harga) || parseFloat(formData.harga) <= 0) {
      newErrors.harga = 'Harga harus berupa angka positif.';
    }
    if (formData.stok !== '' && (isNaN(formData.stok) || parseInt(formData.stok) < 0)) {
      newErrors.stok = 'Stok harus berupa angka (minimal 0).';
    }
    return newErrors;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setIsLoading(true);

      const data = new FormData();
      data.append('nama', formData.nama.trim());
      data.append('kategori_id', formData.kategori_id);
      data.append('deskripsi', formData.deskripsi.trim());
      data.append('harga', formData.harga);
      data.append('stok', formData.stok || '0');
      data.append('no_wa', formData.no_wa.trim());

      // Foto 1
      if (file1) {
        data.append('gambar', file1);
      } else if (hapus1) {
        data.append('hapus_gambar', 'true');
      }

      // Foto 2
      if (file2) {
        data.append('gambar_2', file2);
      } else if (hapus2) {
        data.append('hapus_gambar_2', 'true');
      }

      // Foto 3
      if (file3) {
        data.append('gambar_3', file3);
      } else if (hapus3) {
        data.append('hapus_gambar_3', 'true');
      }

      if (isEditMode) {
        await produkAPI.update(id, data);
        showToast('Produk berhasil diperbarui!', 'success');
      } else {
        await produkAPI.create(data);
        showToast('Produk berhasil ditambahkan!', 'success');
      }

      setTimeout(() => navigate('/admin/produk'), 1500);
    } catch (err) {
      const message = err.response?.data?.message || 'Gagal menyimpan data produk.';
      showToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) return <div className="container page-wrapper"><div className="spinner" /></div>;

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="container" style={{ maxWidth: '760px' }}>
        {/* Breadcrumb */}
        <nav style={{ marginBottom: '1.5rem', fontSize: '0.85rem', color: '#6b7280' }}>
          <Link to="/admin/dashboard" style={{ color: '#6b7280', textDecoration: 'none' }}>Dashboard</Link>
          {' / '}
          <Link to="/admin/produk" style={{ color: '#6b7280', textDecoration: 'none' }}>Kelola Produk</Link>
          {' / '}
          <span style={{ color: 'var(--color-primary)' }}>{isEditMode ? 'Edit Produk' : 'Tambah Produk'}</span>
        </nav>

        {/* Header */}
        <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '1.75rem' }}>
          {isEditMode ? '✏️ Edit Produk' : '➕ Tambah Produk Baru'}
        </h1>

        <form onSubmit={handleSubmit} noValidate encType="multipart/form-data">
          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'grid', gap: '1.25rem' }}>

              {/* Nama Produk */}
              <div>
                <label htmlFor="nama" className="form-label">
                  Nama Produk <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  id="nama"
                  type="text"
                  name="nama"
                  className="form-input"
                  placeholder="Contoh: Kopi Robusta Lampung Premium"
                  value={formData.nama}
                  onChange={handleChange}
                  disabled={isLoading}
                />
                {errors.nama && <p className="form-error">{errors.nama}</p>}
              </div>

              {/* Kategori & Harga dalam satu baris */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {/* Kategori */}
                <div>
                  <label htmlFor="kategori_id" className="form-label">
                    Kategori <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <select
                    id="kategori_id"
                    name="kategori_id"
                    className="form-input"
                    value={formData.kategori_id}
                    onChange={handleChange}
                    disabled={isLoading}
                  >
                    <option value="">-- Pilih Kategori --</option>
                    {kategori.map((kat) => (
                      <option key={kat.id} value={kat.id}>
                        {kat.nama_kategori}
                      </option>
                    ))}
                  </select>
                  {errors.kategori_id && <p className="form-error">{errors.kategori_id}</p>}
                </div>

                {/* Harga */}
                <div>
                  <label htmlFor="harga" className="form-label">
                    Harga (Rp) <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    id="harga"
                    type="number"
                    name="harga"
                    className="form-input"
                    placeholder="Contoh: 75000"
                    value={formData.harga}
                    onChange={handleChange}
                    min="1"
                    disabled={isLoading}
                  />
                  {errors.harga && <p className="form-error">{errors.harga}</p>}
                </div>
              </div>

              {/* Stok */}
              <div>
                <label htmlFor="stok" className="form-label">Stok</label>
                <input
                  id="stok"
                  type="number"
                  name="stok"
                  className="form-input"
                  placeholder="Jumlah stok tersedia"
                  value={formData.stok}
                  onChange={handleChange}
                  min="0"
                  disabled={isLoading}
                  style={{ maxWidth: '220px' }}
                />
                {errors.stok && <p className="form-error">{errors.stok}</p>}
              </div>

              {/* Deskripsi */}
              <div>
                <label htmlFor="deskripsi" className="form-label">Deskripsi Produk</label>
                <textarea
                  id="deskripsi"
                  name="deskripsi"
                  className="form-input"
                  placeholder="Tuliskan deskripsi detail produk..."
                  value={formData.deskripsi}
                  onChange={handleChange}
                  rows={4}
                  disabled={isLoading}
                  style={{ resize: 'vertical' }}
                />
              </div>

              {/* Nomor WhatsApp Penjual */}
              <div>
                <label htmlFor="no_wa" className="form-label">
                  📱 Nomor WhatsApp Penjual
                  <span style={{ fontWeight: 400, color: '#6b7280', marginLeft: '0.4rem' }}>(opsional)</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{
                    position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)',
                    color: '#25D366', fontSize: '1.1rem', pointerEvents: 'none',
                  }}>💬</span>
                  <input
                    id="no_wa"
                    type="text"
                    name="no_wa"
                    className="form-input"
                    placeholder="Contoh: 08123456789 atau +628123456789"
                    value={formData.no_wa}
                    onChange={handleChange}
                    disabled={isLoading}
                    style={{ paddingLeft: '2.5rem' }}
                  />
                </div>
                <p style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '0.35rem' }}>
                  Nomor ini muncul sebagai tombol <strong style={{ color: '#25D366' }}>"Hubungi via WhatsApp"</strong> di halaman produk. Format: 08xxx atau +628xxx.
                </p>
              </div>

              {/* Bagian Upload 3 Foto Produk */}
              <div>
                <div style={{ marginBottom: '0.75rem' }}>
                  <label className="form-label" style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                    📸 Foto Produk (3 Foto)
                  </label>
                  <p style={{ fontSize: '0.82rem', color: '#6b7280', margin: 0 }}>
                    <strong>Foto 1</strong> untuk tampilan utama di katalog. <strong>Foto 2 & 3</strong> akan ditumpuk secara estetik saat produk dibuka. (Maksimal 2MB per foto, format JPG/PNG).
                  </p>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1.25rem',
                  marginTop: '0.5rem'
                }}>
                  {/* Slot 1: Foto Utama */}
                  <div style={{
                    border: '2px dashed #e2e8f0',
                    borderRadius: '12px',
                    padding: '1rem',
                    background: '#fcfaf8',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    position: 'relative'
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      left: '8px',
                      background: 'var(--color-primary)',
                      color: 'white',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '12px'
                    }}>
                      ⭐ FOTO 1 (UTAMA)
                    </div>

                    <div style={{ marginTop: '1.5rem', marginBottom: '0.75rem', width: '100%', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {preview1 ? (
                        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                          <img
                            src={preview1}
                            alt="Foto Utama"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                          />
                          <button
                            type="button"
                            onClick={handleRemove1}
                            title="Hapus foto 1"
                            style={{
                              position: 'absolute', top: '-6px', right: '-6px',
                              width: '24px', height: '24px', borderRadius: '50%',
                              background: '#dc2626', color: 'white', border: 'none',
                              cursor: 'pointer', fontSize: '0.85rem', display: 'flex',
                              alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <div style={{
                          width: '100%', height: '100%', borderRadius: '8px',
                          border: '1px dashed #cbd5e1', display: 'flex', flexDirection: 'column',
                          alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.8rem', gap: '0.3rem'
                        }}>
                          <span style={{ fontSize: '1.8rem' }}>🖼️</span>
                          <span>Tampak Utama Katalog</span>
                        </div>
                      )}
                    </div>

                    <label style={{
                      display: 'inline-block',
                      background: 'white',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      padding: '0.4rem 0.8rem',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: '#334155',
                      cursor: 'pointer',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}>
                      📁 {preview1 ? 'Ganti Foto 1' : 'Pilih Foto 1'}
                      <input
                        ref={file1Ref}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png"
                        onChange={handleFile1Change}
                        disabled={isLoading}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {errors.gambar && <p className="form-error" style={{ fontSize: '0.75rem', marginTop: '0.3rem' }}>{errors.gambar}</p>}
                  </div>

                  {/* Slot 2: Foto Tambahan 1 (Tumpukan) */}
                  <div style={{
                    border: '2px dashed #e2e8f0',
                    borderRadius: '12px',
                    padding: '1rem',
                    background: '#fcfaf8',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    position: 'relative'
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      left: '8px',
                      background: '#475569',
                      color: 'white',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '12px'
                    }}>
                      📚 FOTO 2 (TUMPUKAN)
                    </div>

                    <div style={{ marginTop: '1.5rem', marginBottom: '0.75rem', width: '100%', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {preview2 ? (
                        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                          <img
                            src={preview2}
                            alt="Foto 2"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                          />
                          <button
                            type="button"
                            onClick={handleRemove2}
                            title="Hapus foto 2"
                            style={{
                              position: 'absolute', top: '-6px', right: '-6px',
                              width: '24px', height: '24px', borderRadius: '50%',
                              background: '#dc2626', color: 'white', border: 'none',
                              cursor: 'pointer', fontSize: '0.85rem', display: 'flex',
                              alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <div style={{
                          width: '100%', height: '100%', borderRadius: '8px',
                          border: '1px dashed #cbd5e1', display: 'flex', flexDirection: 'column',
                          alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.8rem', gap: '0.3rem'
                        }}>
                          <span style={{ fontSize: '1.8rem' }}>🗂️</span>
                          <span>Tumpukan Detail 1</span>
                        </div>
                      )}
                    </div>

                    <label style={{
                      display: 'inline-block',
                      background: 'white',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      padding: '0.4rem 0.8rem',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: '#334155',
                      cursor: 'pointer',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}>
                      📁 {preview2 ? 'Ganti Foto 2' : 'Pilih Foto 2'}
                      <input
                        ref={file2Ref}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png"
                        onChange={handleFile2Change}
                        disabled={isLoading}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {errors.gambar_2 && <p className="form-error" style={{ fontSize: '0.75rem', marginTop: '0.3rem' }}>{errors.gambar_2}</p>}
                  </div>

                  {/* Slot 3: Foto Tambahan 2 (Tumpukan) */}
                  <div style={{
                    border: '2px dashed #e2e8f0',
                    borderRadius: '12px',
                    padding: '1rem',
                    background: '#fcfaf8',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    position: 'relative'
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      left: '8px',
                      background: '#475569',
                      color: 'white',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '12px'
                    }}>
                      📚 FOTO 3 (TUMPUKAN)
                    </div>

                    <div style={{ marginTop: '1.5rem', marginBottom: '0.75rem', width: '100%', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {preview3 ? (
                        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                          <img
                            src={preview3}
                            alt="Foto 3"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                          />
                          <button
                            type="button"
                            onClick={handleRemove3}
                            title="Hapus foto 3"
                            style={{
                              position: 'absolute', top: '-6px', right: '-6px',
                              width: '24px', height: '24px', borderRadius: '50%',
                              background: '#dc2626', color: 'white', border: 'none',
                              cursor: 'pointer', fontSize: '0.85rem', display: 'flex',
                              alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <div style={{
                          width: '100%', height: '100%', borderRadius: '8px',
                          border: '1px dashed #cbd5e1', display: 'flex', flexDirection: 'column',
                          alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.8rem', gap: '0.3rem'
                        }}>
                          <span style={{ fontSize: '1.8rem' }}>🗂️</span>
                          <span>Tumpukan Detail 2</span>
                        </div>
                      )}
                    </div>

                    <label style={{
                      display: 'inline-block',
                      background: 'white',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      padding: '0.4rem 0.8rem',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: '#334155',
                      cursor: 'pointer',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}>
                      📁 {preview3 ? 'Ganti Foto 3' : 'Pilih Foto 3'}
                      <input
                        ref={file3Ref}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png"
                        onChange={handleFile3Change}
                        disabled={isLoading}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {errors.gambar_3 && <p className="form-error" style={{ fontSize: '0.75rem', marginTop: '0.3rem' }}>{errors.gambar_3}</p>}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
            <Link to="/admin/produk">
              <button type="button" className="btn-secondary" disabled={isLoading}>
                Batal
              </button>
            </Link>
            <button type="submit" className="btn-primary" disabled={isLoading}>
              {isLoading
                ? '⏳ Menyimpan...'
                : isEditMode ? '💾 Simpan Perubahan' : '➕ Tambah Produk'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormProduk;
