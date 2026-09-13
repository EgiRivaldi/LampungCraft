// pages/admin/KelolaGaleri.jsx
// Halaman admin untuk CRUD galeri foto UMKM Lampung Craft

import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { galeriAPI, getImageUrl } from '../../services/api';
import Modal from '../../components/Modal';
import ToastContainer, { useToast } from '../../components/Toast';

const emptyForm = { judul: '', keterangan: '', gambar: null };

const KelolaGaleri = () => {
  const [galeri, setGaleri] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const fileRef = useRef();

  // Delete state
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, judul: '' });
  const [isDeleting, setIsDeleting] = useState(false);

  const { toasts, showToast, removeToast } = useToast();

  const fetchGaleri = async () => {
    try {
      setIsLoading(true);
      const res = await galeriAPI.getAll();
      setGaleri(res.data.data || []);
    } catch (err) {
      console.error('Error fetch galeri:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchGaleri(); }, []);

  const openTambah = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setPreview(null);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({ judul: item.judul, keterangan: item.keterangan || '', gambar: null });
    setPreview(getImageUrl(item.gambar));
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingItem(null);
    setForm(emptyForm);
    setPreview(null);
    setFormError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setForm(p => ({ ...p, gambar: file }));
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.judul.trim()) { setFormError('Judul foto wajib diisi.'); return; }
    if (!editingItem && !form.gambar) { setFormError('Gambar wajib diupload.'); return; }

    try {
      setIsSubmitting(true);
      const fd = new FormData();
      fd.append('judul', form.judul.trim());
      fd.append('keterangan', form.keterangan);
      if (form.gambar) fd.append('gambar', form.gambar);

      if (editingItem) {
        await galeriAPI.update(editingItem.id, fd);
        showToast('Foto berhasil diperbarui!', 'success');
      } else {
        await galeriAPI.create(fd);
        showToast('Foto berhasil ditambahkan!', 'success');
      }
      closeForm();
      await fetchGaleri();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan foto.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (item) => setDeleteModal({ isOpen: true, id: item.id, judul: item.judul });

  const handleDeleteConfirm = async () => {
    try {
      setIsDeleting(true);
      await galeriAPI.delete(deleteModal.id);
      showToast(`Foto "${deleteModal.judul}" berhasil dihapus!`, 'success');
      await fetchGaleri();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus foto.', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteModal({ isOpen: false, id: null, judul: '' });
    }
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <Modal
        isOpen={deleteModal.isOpen}
        title="Hapus Foto?"
        message={`Apakah kamu yakin ingin menghapus foto "${deleteModal.judul}"? Aksi ini tidak dapat dibatalkan.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ isOpen: false, id: null, judul: '' })}
        confirmText="Ya, Hapus"
        isLoading={isDeleting}
      />

      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.2rem' }}>Kelola Galeri 🖼️</h1>
            <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>{galeri.length} foto terdaftar</p>
          </div>
          <button className="btn-primary" onClick={openTambah}>➕ Tambah Foto</button>
        </div>

        {/* Breadcrumb */}
        <nav style={{ marginBottom: '1.5rem', fontSize: '0.85rem', color: '#6b7280' }}>
          <Link to="/admin/dashboard" style={{ color: '#6b7280', textDecoration: 'none' }}>Dashboard</Link>
          {' / '}
          <span style={{ color: 'var(--color-primary)' }}>Kelola Galeri</span>
        </nav>

        {/* Form Modal */}
        {showForm && (
          <div className="modal-overlay" onClick={closeForm}>
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'white', borderRadius: '16px', padding: '2rem',
                width: '100%', maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto'
              }}
            >
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.5rem' }}>
                {editingItem ? '✏️ Edit Foto Galeri' : '➕ Tambah Foto Baru'}
              </h2>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label className="form-label">Judul Foto *</label>
                  <input
                    type="text" className="form-input"
                    placeholder="Nama atau judul foto..."
                    value={form.judul}
                    onChange={(e) => { setForm(p => ({ ...p, judul: e.target.value })); setFormError(''); }}
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="form-label">Keterangan (opsional)</label>
                  <textarea
                    className="form-input"
                    placeholder="Deskripsi singkat foto..."
                    value={form.keterangan}
                    onChange={(e) => setForm(p => ({ ...p, keterangan: e.target.value }))}
                    disabled={isSubmitting}
                    rows={3} style={{ resize: 'vertical' }}
                  />
                </div>
                <div>
                  <label className="form-label">
                    Gambar {editingItem ? '(kosongkan jika tidak ingin ganti)' : '*'}
                  </label>
                  <input
                    ref={fileRef} type="file" accept="image/jpeg,image/jpg,image/png"
                    onChange={handleFileChange} disabled={isSubmitting}
                    style={{ display: 'block', marginBottom: '0.75rem' }}
                  />
                  {preview && (
                    <img src={preview} alt="preview"
                      style={{ width: '100%', maxHeight: '220px', objectFit: 'cover', borderRadius: '10px' }}
                      onError={(e) => e.target.style.display = 'none'}
                    />
                  )}
                </div>
                {formError && <p className="form-error">{formError}</p>}
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button type="button" className="btn-secondary" onClick={closeForm} disabled={isSubmitting}>
                    Batal
                  </button>
                  <button type="submit" className="btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? '⏳ Menyimpan...' : editingItem ? '💾 Perbarui' : '➕ Tambah'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Grid Galeri */}
        <div className="card">
          {isLoading ? (
            <div className="spinner" />
          ) : galeri.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#6b7280' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🖼️</div>
              <p style={{ fontWeight: 600 }}>Belum ada foto galeri.</p>
              <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={openTambah}>
                ➕ Upload Foto Pertama
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '50px' }}>No</th>
                    <th style={{ width: '80px' }}>Foto</th>
                    <th>Judul</th>
                    <th>Keterangan</th>
                    <th style={{ width: '160px', textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {galeri.map((item, index) => {
                    const imgUrl = getImageUrl(item.gambar);
                    return (
                      <tr key={item.id}>
                        <td style={{ color: '#9ca3af', fontWeight: 600 }}>{index + 1}</td>
                        <td>
                          <img src={imgUrl} alt={item.judul}
                            style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }}
                            onError={(e) => { e.target.style.background = '#f3e8e0'; e.target.src = ''; }}
                          />
                        </td>
                        <td style={{ fontWeight: 600 }}>{item.judul}</td>
                        <td style={{ fontSize: '0.85rem', color: '#6b7280', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.keterangan || '-'}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
                            <button className="btn-edit" onClick={() => openEdit(item)}>✏️ Edit</button>
                            <button className="btn-delete" onClick={() => handleDeleteClick(item)}>🗑️ Hapus</button>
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

export default KelolaGaleri;
