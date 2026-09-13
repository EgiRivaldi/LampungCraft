// pages/admin/KelolaKategori.jsx
// Halaman pengelolaan kategori: CRUD sederhana dengan inline form

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { kategoriAPI } from '../../services/api';
import Modal from '../../components/Modal';
import ToastContainer, { useToast } from '../../components/Toast';

const KelolaKategori = () => {
  const [kategori, setKategori] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // State untuk form tambah
  const [namaKategoriBaru, setNamaKategoriBaru] = useState('');
  const [errorTambah, setErrorTambah] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State untuk mode edit inline
  const [editingId, setEditingId] = useState(null);  // ID kategori yang sedang diedit
  const [editNama, setEditNama] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // State modal hapus
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, kategoriId: null, kategoriNama: '' });
  const [isDeleting, setIsDeleting] = useState(false);

  const { toasts, showToast, removeToast } = useToast();

  // Ambil semua kategori
  const fetchKategori = async () => {
    try {
      setIsLoading(true);
      const res = await kategoriAPI.getAll();
      setKategori(res.data.data || []);
    } catch (err) {
      console.error('Error fetch kategori:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchKategori();
  }, []);

  // Tambah kategori baru
  const handleTambah = async (e) => {
    e.preventDefault();

    if (!namaKategoriBaru.trim()) {
      setErrorTambah('Nama kategori wajib diisi.');
      return;
    }

    try {
      setIsSubmitting(true);
      await kategoriAPI.create({ nama_kategori: namaKategoriBaru.trim() });
      showToast('Kategori berhasil ditambahkan!', 'success');
      setNamaKategoriBaru('');
      setErrorTambah('');
      await fetchKategori(); // Refresh daftar
    } catch (err) {
      const message = err.response?.data?.message || 'Gagal menambahkan kategori.';
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Mulai mode edit inline
  const handleStartEdit = (kat) => {
    setEditingId(kat.id);
    setEditNama(kat.nama_kategori);
  };

  // Batal edit
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditNama('');
  };

  // Simpan perubahan kategori
  const handleSaveEdit = async (id) => {
    if (!editNama.trim()) {
      showToast('Nama kategori tidak boleh kosong.', 'error');
      return;
    }
    try {
      setIsUpdating(true);
      await kategoriAPI.update(id, { nama_kategori: editNama.trim() });
      showToast('Kategori berhasil diperbarui!', 'success');
      setEditingId(null);
      await fetchKategori();
    } catch (err) {
      const message = err.response?.data?.message || 'Gagal memperbarui kategori.';
      showToast(message, 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  // Buka modal konfirmasi hapus
  const handleDeleteClick = (kat) => {
    setDeleteModal({ isOpen: true, kategoriId: kat.id, kategoriNama: kat.nama_kategori });
  };

  // Eksekusi hapus
  const handleDeleteConfirm = async () => {
    try {
      setIsDeleting(true);
      await kategoriAPI.delete(deleteModal.kategoriId);
      showToast(`Kategori "${deleteModal.kategoriNama}" berhasil dihapus!`, 'success');
      await fetchKategori();
    } catch (err) {
      const message = err.response?.data?.message || 'Gagal menghapus kategori.';
      showToast(message, 'error');
    } finally {
      setIsDeleting(false);
      setDeleteModal({ isOpen: false, kategoriId: null, kategoriNama: '' });
    }
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <Modal
        isOpen={deleteModal.isOpen}
        title="Hapus Kategori?"
        message={`Hapus kategori "${deleteModal.kategoriNama}"? Produk dengan kategori ini akan menjadi tanpa kategori.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ isOpen: false, kategoriId: null, kategoriNama: '' })}
        confirmText="Ya, Hapus"
        isLoading={isDeleting}
      />

      <div className="container" style={{ maxWidth: '760px' }}>
        {/* Breadcrumb */}
        <nav style={{ marginBottom: '1.5rem', fontSize: '0.85rem', color: '#6b7280' }}>
          <Link to="/admin/dashboard" style={{ color: '#6b7280', textDecoration: 'none' }}>Dashboard</Link>
          {' / '}
          <span style={{ color: 'var(--color-primary)' }}>Kelola Kategori</span>
        </nav>

        <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '1.75rem' }}>
          Kelola Kategori 📦
        </h1>

        {/* Form Tambah Kategori */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.75rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
            ➕ Tambah Kategori Baru
          </h2>
          <form onSubmit={handleTambah} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <input
                id="nama-kategori-baru"
                type="text"
                className="form-input"
                placeholder="Nama kategori baru..."
                value={namaKategoriBaru}
                onChange={(e) => {
                  setNamaKategoriBaru(e.target.value);
                  if (errorTambah) setErrorTambah('');
                }}
                disabled={isSubmitting}
              />
              {errorTambah && <p className="form-error">{errorTambah}</p>}
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={isSubmitting}
              style={{ flexShrink: 0 }}
            >
              {isSubmitting ? '⏳' : '➕ Tambah'}
            </button>
          </form>
        </div>

        {/* Daftar Kategori */}
        <div className="card">
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>
              Daftar Kategori ({kategori.length})
            </h2>
          </div>

          {isLoading ? (
            <div className="spinner" />
          ) : kategori.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
              Belum ada kategori. Tambahkan kategori pertama di atas.
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '50px' }}>No</th>
                  <th>Nama Kategori</th>
                  <th style={{ width: '200px', textAlign: 'center' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {kategori.map((kat, index) => (
                  <tr key={kat.id}>
                    <td style={{ color: '#9ca3af', fontWeight: 600 }}>{index + 1}</td>
                    <td>
                      {/* Mode edit inline: tampilkan input jika sedang diedit */}
                      {editingId === kat.id ? (
                        <input
                          type="text"
                          className="form-input"
                          value={editNama}
                          onChange={(e) => setEditNama(e.target.value)}
                          disabled={isUpdating}
                          autoFocus
                          style={{ maxWidth: '300px', padding: '0.4rem 0.7rem' }}
                        />
                      ) : (
                        <span style={{ fontWeight: 600 }}>{kat.nama_kategori}</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      {editingId === kat.id ? (
                        // Tombol simpan & batal (mode edit)
                        <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
                          <button
                            className="btn-edit"
                            onClick={() => handleSaveEdit(kat.id)}
                            disabled={isUpdating}
                          >
                            {isUpdating ? '⏳' : '💾 Simpan'}
                          </button>
                          <button
                            className="btn-secondary"
                            onClick={handleCancelEdit}
                            style={{ fontSize: '0.8rem', padding: '0.4rem 0.9rem' }}
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        // Tombol edit & hapus (mode normal)
                        <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
                          <button className="btn-edit" onClick={() => handleStartEdit(kat)}>
                            ✏️ Edit
                          </button>
                          <button className="btn-delete" onClick={() => handleDeleteClick(kat)}>
                            🗑️ Hapus
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default KelolaKategori;
