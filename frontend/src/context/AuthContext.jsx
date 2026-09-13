// context/AuthContext.jsx
// Menyimpan state autentikasi admin secara global
// Agar semua komponen bisa tahu apakah admin sedang login atau tidak

import { createContext, useContext, useState } from 'react';

// Buat context
const AuthContext = createContext(null);

// Provider: Membungkus seluruh aplikasi agar context bisa diakses di mana saja
export const AuthProvider = ({ children }) => {
  // Inisialisasi state dari localStorage (agar login tetap aktif setelah refresh)
  const [admin, setAdmin] = useState(() => {
    const stored = localStorage.getItem('admin');
    return stored ? JSON.parse(stored) : null;
  });

  // Fungsi login: simpan token dan data admin ke state dan localStorage
  const login = (token, adminData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('admin', JSON.stringify(adminData));
    setAdmin(adminData);
  };

  // Fungsi logout: hapus semua data dari state dan localStorage
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    setAdmin(null);
  };

  // isAuthenticated: shortcut untuk cek apakah admin sudah login
  const isAuthenticated = !!admin;

  return (
    <AuthContext.Provider value={{ admin, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook agar mudah digunakan di komponen mana pun
// Contoh penggunaan: const { admin, isAuthenticated, logout } = useAuth();
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
};

export default AuthContext;
