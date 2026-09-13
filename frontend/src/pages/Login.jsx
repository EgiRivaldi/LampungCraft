// pages/Login.jsx
// Halaman login admin dengan validasi client-side

import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  // State form
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  // Jika sudah login, redirect ke dashboard
  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // Handler perubahan input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Hapus error untuk field ini saat user mulai mengetik
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setServerError('');
  };

  // Validasi client-side sebelum submit
  const validate = () => {
    const newErrors = {};
    if (!formData.username.trim()) {
      newErrors.username = 'Username wajib diisi.';
    }
    if (!formData.password) {
      newErrors.password = 'Password wajib diisi.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter.';
    }
    return newErrors;
  };

  // Submit form login
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validasi client-side
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setIsLoading(true);
      const res = await authAPI.login(formData);

      // Simpan token dan data admin via context
      login(res.data.token, res.data.admin);

      // Redirect ke dashboard admin
      navigate('/admin/dashboard');
    } catch (err) {
      const message = err.response?.data?.message || 'Terjadi kesalahan. Silakan coba lagi.';
      setServerError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background gambar Lampung */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'url(/bg-lampung.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        filter: 'brightness(0.5)',
        zIndex: 0,
      }} />
      {/* Overlay oranye gelap */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(135deg, rgba(120,30,5,0.55) 0%, rgba(200,64,26,0.4) 100%)',
        zIndex: 1,
      }} />
      <div style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 2 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '16px',
            background: 'var(--color-primary)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem', margin: '0 auto 1rem',
            boxShadow: '0 8px 24px rgba(200,64,26,0.3)',
          }}>
            🔐
          </div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.35rem', color: '#ffffff' }}>
            Login Admin
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem' }}>
            Masukkan kredensial admin untuk mengakses dashboard
          </p>
        </div>

        {/* Form Card */}
        <div className="card" style={{ padding: '2rem' }}>
          {/* Server Error */}
          {serverError && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fca5a5',
              borderRadius: '8px', padding: '0.75rem 1rem',
              color: '#dc2626', fontSize: '0.9rem', marginBottom: '1.25rem',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              ⚠️ {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Username */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <input
                id="username"
                type="text"
                name="username"
                className="form-input"
                placeholder="Masukkan username admin"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
                disabled={isLoading}
              />
              {errors.username && <p className="form-error">{errors.username}</p>}
            </div>

            {/* Password */}
            <div style={{ marginBottom: '1.75rem' }}>
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                id="password"
                type="password"
                name="password"
                className="form-input"
                placeholder="Masukkan password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                disabled={isLoading}
              />
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading}
              style={{ width: '100%', justifyContent: 'center', padding: '0.8rem' }}
            >
              {isLoading ? '⏳ Memverifikasi...' : '🔓 Masuk ke Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
