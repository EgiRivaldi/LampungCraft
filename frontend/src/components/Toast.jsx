// components/Toast.jsx
// Komponen notifikasi (toast) yang muncul di pojok kanan atas
// Digunakan setelah aksi berhasil/gagal (tambah, edit, hapus, login)

import { useEffect, useState } from 'react';

// Komponen satu buah toast
const ToastItem = ({ toast, onRemove }) => {
  // Tentukan ikon dan style berdasarkan tipe toast
  const styles = {
    success: { icon: '✅', className: 'toast toast-success' },
    error:   { icon: '❌', className: 'toast toast-error' },
    info:    { icon: 'ℹ️', className: 'toast toast-info' },
  };

  const { icon, className } = styles[toast.type] || styles.info;

  // Auto-hilang setelah 3.5 detik
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  return (
    <div className={className} role="alert">
      <span>{icon}</span>
      <span>{toast.message}</span>
      <button
        onClick={() => onRemove(toast.id)}
        style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', opacity: 0.6 }}
        aria-label="Tutup notifikasi"
      >
        ×
      </button>
    </div>
  );
};

// Komponen container yang menampung semua toast aktif
const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  );
};

// Custom hook untuk mengelola state toast
// Penggunaan: const { toasts, showToast, removeToast } = useToast();
export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now(); // ID unik berdasarkan timestamp
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return { toasts, showToast, removeToast };
};

export default ToastContainer;
