// pages/admin/KelolaBerita.jsx
// Halaman pengelolaan berita: CRUD dengan form modal + upload gambar

import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { beritaAPI, getImageUrl } from '../../services/api';
import Modal from '../../components/Modal';
import ToastContainer, { useToast } from '../../components/Toast';

const emptyForm = { judul: '', isi: '', tanggal: '', gambar: null };

const KelolaBerita = () => {
  const [berita, setBerita] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // State form
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null = tambah baru
  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const fileRef = useRef();

  // State hapus
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, judul: '' });
  const [isDeleting, setIsDeleting] = useState(false);

  const { toasts, showToast, removeToast } = useToast();

  const fetchBerita = async () => {
    try {
      setIsLoading(true);
      const res = await beritaAPI.getAll();
      setBerita(res.data.data || []);
    } catch (err) {
      console.error('Error fetch berita:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchBerita(); }, []);

  const openTambah = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setPreview(null);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({ judul: item.judul, isi: item.isi || '', tanggal: item.tanggal?.split('T')[0] || '', gambar: null });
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
    setForm((prev) => ({ ...prev, gambar: file }));
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.judul.trim()) { setFormError('Judul berita wajib diisi.'); return; }

    try {
      setIsSubmitting(true);
      const fd = new FormData();
      fd.append('judul', form.judul.trim());
      fd.append('isi', form.isi);
      fd.append('tanggal', form.tanggal);
      if (form.gambar) fd.append('gambar', form.gambar);

      if (editingItem) {
        await beritaAPI.update(editingItem.id, fd);
        showToast('Berita berhasil diperbarui!', 'success');
      } else {
        await beritaAPI.create(fd);
        showToast('Berita berhasil ditambahkan!', 'success');
      }
      closeForm();
      await fetchBerita();
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal menyimpan berita.';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (item) => setDeleteModal({ isOpen: true, id: item.id, judul: item.judul });

  const handleDeleteConfirm = async () => {
    try {
      setIsDeleting(true);
      await beritaAPI.delete(deleteModal.id);
      showToast(`Berita "${deleteModal.judul}" berhasil dihapus!`, 'success');
      await fetchBerita();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus berita.', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteModal({ isOpen: false, id: null, judul: '' });
    }
  };

  const formatTanggal = (tgl) => {
    if (!tgl) return '-';
    return new Date(tgl).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <Modal
        isOpen={deleteModal.isOpen}
        title="Hapus Berita?"
        message={`Apakah kamu yakin ingin menghapus berita "${deleteModal.judul}"? Aksi ini tidak dapat dibatalkan.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ isOpen: false, id: null, judul: '' })}
        confirmText="Ya, Hapus"
        isLoading={isDeleting}
      />

      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.2rem' }}>Kelola Berita 📰</h1>
            <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>{berita.length} berita terdaftar</p>
          </div>
          <button className="btn-primary" onClick={openTambah}>➕ Tambah Berita</button>
        </div>

        {/* Breadcrumb */}
        <nav style={{ marginBottom: '1.5rem', fontSize: '0.85rem', color: '#6b7280' }}>
          <Link to="/admin/dashboard" style={{ color: '#6b7280', textDecoration: 'none' }}>Dashboard</Link>
          {' / '}
          <span style={{ color: 'var(--color-primary)' }}>Kelola Berita</span>
        </nav>

        {/* Form Modal */}
        {showForm && (
          <div className="modal-overlay" onClick={closeForm}>
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'white', borderRadius: '16px', padding: '2rem',
                width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto'
              }}
            >
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.5rem' }}>
                {editingItem ? '✏️ Edit Berita' : '➕ Tambah Berita Baru'}
              </h2>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label className="form-label">Judul Berita *</label>
                  <input
                    type="text" className="form-input"
                    placeholder="Masukkan judul berita..."
                    value={form.judul}
                    onChange={(e) => { setForm(p => ({ ...p, judul: e.target.value })); setFormError(''); }}
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="form-label">Tanggal</label>
                  <input
                    type="date" className="form-input"
                    value={form.tanggal}
                    onChange={(e) => setForm(p => ({ ...p, tanggal: e.target.value }))}
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="form-label">Isi Berita</label>
                  <textarea
                    className="form-input"
                    placeholder="Tulis isi berita..."
                    value={form.isi}
                    onChange={(e) => setForm(p => ({ ...p, isi: e.target.value }))}
                    disabled={isSubmitting}
                    rows={6}
                    style={{ resize: 'vertical' }}
                  />
                </div>
                <div>
                  <label className="form-label">Gambar {editingItem ? '(kosongkan jika tidak ingin ganti)' : '(opsional)'}</label>
                  <input
                    ref={fileRef} type="file" accept="image/jpeg,image/jpg,image/png"
                    onChange={handleFileChange} disabled={isSubmitting}
                    style={{ display: 'block', marginBottom: '0.75rem' }}
                  />
                  {preview && (
                    <img src={preview} alt="preview"
                      style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '10px' }}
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

        {/* Tabel */}
        <div className="card">
          {isLoading ? (
            <div className="spinner" />
          ) : berita.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#6b7280' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📰</div>
              <p style={{ fontWeight: 600 }}>Belum ada berita.</p>
              <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={openTambah}>
                ➕ Tambah Berita Pertama
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '50px' }}>No</th>
                    <th style={{ width: '70px' }}>Foto</th>
                    <th>Judul</th>
                    <th style={{ width: '140px' }}>Tanggal</th>
                    <th style={{ width: '160px', textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {berita.map((item, index) => {
                    const imgUrl = getImageUrl(item.gambar);
                    return (
                      <tr key={item.id}>
                        <td style={{ color: '#9ca3af', fontWeight: 600 }}>{index + 1}</td>
                        <td>
                          {imgUrl ? (
                            <img src={imgUrl} alt={item.judul}
                              style={{ width: '52px', height: '52px', borderRadius: '8px', objectFit: 'cover' }}
                              onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                            />
                          ) : null}
                          <div style={{
                            width: '52px', height: '52px', borderRadius: '8px',
                            background: '#fef3c7', display: imgUrl ? 'none' : 'flex',
                            alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem'
                          }}>📰</div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{item.judul}</div>
                          {item.isi && (
                            <div style={{ fontSize: '0.78rem', color: '#9ca3af', marginTop: '0.2rem', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {item.isi}
                            </div>
                          )}
                        </td>
                        <td style={{ fontSize: '0.85rem', color: '#6b7280' }}>{formatTanggal(item.tanggal)}</td>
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

export default KelolaBerita;
