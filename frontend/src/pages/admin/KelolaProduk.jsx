// pages/admin/KelolaProduk.jsx
// Halaman pengelolaan produk: tabel semua produk + tombol tambah, edit, hapus
// Dilengkapi modal konfirmasi hapus dan toast notifikasi

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { produkAPI, getImageUrl } from '../../services/api';
import Modal from '../../components/Modal';
import ToastContainer, { useToast } from '../../components/Toast';

const KelolaProduk = () => {
  const [produk, setProduk] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // State modal hapus
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, produkId: null, produkNama: '' });
  const [isDeleting, setIsDeleting] = useState(false);

  // State modal kelola / tambah stok cepat
  const [stokModal, setStokModal] = useState({
    isOpen: false,
    produkId: null,
    produkNama: '',
    gambar: '',
    stokLama: 0,
    stokBaru: 0,
  });
  const [isUpdatingStok, setIsUpdatingStok] = useState(false);

  const { toasts, showToast, removeToast } = useToast();

  // Fungsi fetch semua produk
  const fetchProduk = async () => {
    try {
      setIsLoading(true);
      const res = await produkAPI.getAll();
      setProduk(res.data.data || []);
    } catch (err) {
      setError('Gagal memuat data produk.');
      console.error('Error fetch produk:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProduk();
  }, []);

  // Buka modal konfirmasi hapus
  const handleDeleteClick = (produkItem) => {
    setDeleteModal({ isOpen: true, produkId: produkItem.id, produkNama: produkItem.nama });
  };

  // Eksekusi hapus setelah dikonfirmasi
  const handleDeleteConfirm = async () => {
    try {
      setIsDeleting(true);
      await produkAPI.delete(deleteModal.produkId);
      showToast(`Produk "${deleteModal.produkNama}" berhasil dihapus!`, 'success');
      // Refresh daftar produk setelah hapus
      await fetchProduk();
    } catch (err) {
      const message = err.response?.data?.message || 'Gagal menghapus produk.';
      showToast(message, 'error');
    } finally {
      setIsDeleting(false);
      setDeleteModal({ isOpen: false, produkId: null, produkNama: '' });
    }
  };

  // Buka modal kelola / tambah stok
  const handleOpenStokModal = (item) => {
    setStokModal({
      isOpen: true,
      produkId: item.id,
      produkNama: item.nama,
      gambar: item.gambar,
      stokLama: item.stok || 0,
      stokBaru: item.stok || 0,
    });
  };

  // Tombol tambah cepat (+5, +10, +25, dsb)
  const quickAdjustStok = (delta) => {
    setStokModal((prev) => ({
      ...prev,
      stokBaru: Math.max(0, parseInt(prev.stokBaru || 0) + delta),
    }));
  };

  // Simpan perubahan stok ke backend
  const handleSaveStok = async (e) => {
    e.preventDefault();
    const val = parseInt(stokModal.stokBaru);
    if (isNaN(val) || val < 0) {
      showToast('Jumlah stok harus berupa angka minimal 0.', 'error');
      return;
    }

    try {
      setIsUpdatingStok(true);
      await produkAPI.updateStok(stokModal.produkId, val);

      // Perbarui state produk di tabel secara instan
      setProduk((prev) =>
        prev.map((p) => (p.id === stokModal.produkId ? { ...p, stok: val } : p))
      );

      showToast(`Stok "${stokModal.produkNama}" berhasil diperbarui menjadi ${val}!`, 'success');
      setStokModal({ isOpen: false, produkId: null, produkNama: '', gambar: '', stokLama: 0, stokBaru: 0 });
    } catch (err) {
      console.error('Error update stok:', err);
      const message = err.response?.data?.message || 'Gagal memperbarui stok produk.';
      showToast(message, 'error');
    } finally {
      setIsUpdatingStok(false);
    }
  };

  const formatHarga = (harga) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
  }).format(harga);

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* Modal Konfirmasi Hapus */}
      <Modal
        isOpen={deleteModal.isOpen}
        title="Hapus Produk?"
        message={`Apakah kamu yakin ingin menghapus produk "${deleteModal.produkNama}"? Aksi ini tidak dapat dibatalkan.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ isOpen: false, produkId: null, produkNama: '' })}
        confirmText="Ya, Hapus"
        isLoading={isDeleting}
      />

      {/* Modal Kelola Stok Cepat */}
      {stokModal.isOpen && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem',
          backdropFilter: 'blur(3px)',
        }}>
          <div className="card" style={{
            width: '100%',
            maxWidth: '430px',
            padding: '1.75rem',
            boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
            borderRadius: '16px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                📦 Kelola Stok Produk
              </h2>
              <button
                type="button"
                onClick={() => setStokModal({ isOpen: false, produkId: null, produkNama: '', gambar: '', stokLama: 0, stokBaru: 0 })}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.25rem',
                  cursor: 'pointer',
                  color: '#9ca3af',
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            </div>

            {/* Info Produk */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              padding: '0.85rem',
              background: '#f9fafb',
              borderRadius: '10px',
              marginBottom: '1.25rem',
              border: '1px solid #f3f4f6',
            }}>
              {stokModal.gambar ? (
                <img
                  src={getImageUrl(stokModal.gambar)}
                  alt={stokModal.produkNama}
                  style={{ width: '46px', height: '46px', borderRadius: '8px', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ width: '46px', height: '46px', borderRadius: '8px', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  🛍️
                </div>
              )}
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#1f2937' }}>
                  {stokModal.produkNama}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.15rem' }}>
                  Stok saat ini: <strong style={{ color: stokModal.stokLama > 0 ? '#16a34a' : '#dc2626' }}>{stokModal.stokLama} unit</strong>
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveStok}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ fontWeight: 700 }}>
                  Jumlah Stok Baru *
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => quickAdjustStok(-1)}
                    disabled={isUpdatingStok || parseInt(stokModal.stokBaru || 0) <= 0}
                    style={{
                      width: '42px', height: '42px',
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      background: '#f9fafb',
                      fontSize: '1.2rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={stokModal.stokBaru}
                    onChange={(e) => setStokModal((prev) => ({ ...prev, stokBaru: e.target.value }))}
                    className="form-input"
                    disabled={isUpdatingStok}
                    style={{ textAlign: 'center', fontSize: '1.25rem', fontWeight: 800, flex: 1 }}
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => quickAdjustStok(1)}
                    disabled={isUpdatingStok}
                    style={{
                      width: '42px', height: '42px',
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      background: '#f9fafb',
                      fontSize: '1.2rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Tombol Tambah Cepat Shortcut */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.5rem', fontWeight: 600 }}>
                  ⚡ Tambah Cepat:
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {[5, 10, 25, 50, 100].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => quickAdjustStok(qty)}
                      disabled={isUpdatingStok}
                      style={{
                        padding: '0.3rem 0.65rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        borderRadius: '6px',
                        border: '1px solid #fed7aa',
                        background: '#fff7ed',
                        color: '#c2410c',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#ea580c';
                        e.currentTarget.style.color = '#fff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = '#fff7ed';
                        e.currentTarget.style.color = '#c2410c';
                      }}
                    >
                      +{qty}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setStokModal((prev) => ({ ...prev, stokBaru: 0 }))}
                    disabled={isUpdatingStok}
                    style={{
                      padding: '0.3rem 0.65rem',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      borderRadius: '6px',
                      border: '1px solid #fecaca',
                      background: '#fef2f2',
                      color: '#dc2626',
                      cursor: 'pointer',
                    }}
                  >
                    Set Habis (0)
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setStokModal({ isOpen: false, produkId: null, produkNama: '', gambar: '', stokLama: 0, stokBaru: 0 })}
                  disabled={isUpdatingStok}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={isUpdatingStok}
                >
                  {isUpdatingStok ? 'Menyimpan...' : '💾 Simpan Stok'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.2rem' }}>
              Kelola Produk 🛍️
            </h1>
            <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
              {produk.length} produk terdaftar
            </p>
          </div>
          <Link to="/admin/produk/tambah">
            <button className="btn-primary">➕ Tambah Produk</button>
          </Link>
        </div>

        {/* Breadcrumb */}
        <nav style={{ marginBottom: '1.5rem', fontSize: '0.85rem', color: '#6b7280' }}>
          <Link to="/admin/dashboard" style={{ color: '#6b7280', textDecoration: 'none' }}>Dashboard</Link>
          {' / '}
          <span style={{ color: 'var(--color-primary)' }}>Kelola Produk</span>
        </nav>

        {/* Error */}
        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '10px', padding: '1rem 1.25rem', color: '#dc2626', marginBottom: '1.5rem' }}>
            ⚠️ {error}
          </div>
        )}

        {/* Tabel Produk */}
        <div className="card">
          {isLoading ? (
            <div className="spinner" />
          ) : produk.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#6b7280' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
              <p style={{ fontWeight: 600 }}>Belum ada produk.</p>
              <Link to="/admin/produk/tambah">
                <button className="btn-primary" style={{ marginTop: '1rem' }}>➕ Tambah Produk Pertama</button>
              </Link>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '50px' }}>No</th>
                    <th style={{ width: '60px' }}>Foto</th>
                    <th>Nama Produk</th>
                    <th>Kategori</th>
                    <th>Harga</th>
                    <th style={{ width: '140px', textAlign: 'center' }}>Stok</th>
                    <th style={{ width: '160px', textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {produk.map((item, index) => {
                    const imageUrl = getImageUrl(item.gambar);
                    return (
                      <tr key={item.id}>
                        <td style={{ color: '#9ca3af', fontWeight: 600 }}>{index + 1}</td>
                        <td>
                          {imageUrl ? (
                            <img src={imageUrl} alt={item.nama}
                              style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }} />
                          ) : (
                            <div style={{
                              width: '48px', height: '48px', borderRadius: '8px',
                              background: '#f3e8e0', display: 'flex', alignItems: 'center',
                              justifyContent: 'center', fontSize: '1.25rem'
                            }}>🛍️</div>
                          )}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{item.nama}</div>
                          <div style={{ fontSize: '0.78rem', color: '#9ca3af', marginTop: '0.2rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.deskripsi || '-'}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-primary">{item.nama_kategori || '-'}</span>
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>
                          {formatHarga(item.harga)}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                            <span
                              className={`badge ${item.stok > 0 ? 'badge-green' : ''}`}
                              style={{
                                background: item.stok === 0 ? '#fee2e2' : undefined,
                                color: item.stok === 0 ? '#dc2626' : undefined,
                                minWidth: '32px',
                                textAlign: 'center',
                                fontWeight: 700,
                              }}
                            >
                              {item.stok}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleOpenStokModal(item)}
                              title="Ubah atau Tambah Stok Cepat"
                              style={{
                                background: '#fff7ed',
                                border: '1px solid #fed7aa',
                                color: '#c2410c',
                                borderRadius: '6px',
                                padding: '3px 8px',
                                fontSize: '0.74rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                transition: 'all 0.15s',
                                whiteSpace: 'nowrap',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = '#ea580c';
                                e.currentTarget.style.color = '#fff';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = '#fff7ed';
                                e.currentTarget.style.color = '#c2410c';
                              }}
                            >
                              ✏️ Stok
                            </button>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
                            <Link to={`/admin/produk/edit/${item.id}`}>
                              <button className="btn-edit">✏️ Edit</button>
                            </Link>
                            <button
                              className="btn-delete"
                              onClick={() => handleDeleteClick(item)}
                            >
                              🗑️ Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KelolaProduk;
