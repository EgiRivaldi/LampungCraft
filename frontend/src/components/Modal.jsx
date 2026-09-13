// components/Modal.jsx
// Modal konfirmasi yang digunakan sebelum menghapus data
// Dapat digunakan untuk konfirmasi aksi apapun

const Modal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Hapus', isLoading = false }) => {
  // Jika modal tidak terbuka, tidak render apapun
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-box">
        {/* Icon peringatan */}
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '50%',
            background: '#fef2f2', display: 'flex', alignItems: 'center',
            justifyContent: 'center', margin: '0 auto 0.75rem',
            fontSize: '1.75rem'
          }}>
            ⚠️
          </div>
          <h3 id="modal-title" style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>
            {title}
          </h3>
        </div>

        {/* Pesan konfirmasi */}
        <p style={{ color: '#6b7280', textAlign: 'center', marginBottom: '1.75rem', fontSize: '0.95rem' }}>
          {message}
        </p>

        {/* Tombol aksi */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <button
            className="btn-secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            Batal
          </button>
          <button
            className="btn-danger"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Memproses...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
