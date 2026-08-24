import React, { useState, useRef } from 'react';
import axios from 'axios';
import { User, Lock, Mail, Image, Save, Trash2, ShieldAlert, RefreshCw, Key } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8181/api';

export default function ProfileSettings({ user, token, onUserUpdate, onLogout }) {
  const fileInputRef = useRef(null);

  // States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Profile Edit fields
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const displaySuccess = (msg) => {
    setSuccess(msg);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayError = (msg) => {
    setError(msg);
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Update name & username
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!name || !username) return displayError('Nama dan Username tidak boleh kosong.');

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await axios.post(`${API_BASE_URL}/user/update`, {
        name,
        username
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      displaySuccess(response.data.message);
      onUserUpdate(response.data.user);
    } catch (err) {
      console.error(err);
      displayError(err.response?.data?.message || 'Gagal memperbarui profil.');
    } finally {
      setLoading(false);
    }
  };

  // Upload avatar photo
  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await axios.post(`${API_BASE_URL}/user/upload-photo`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      displaySuccess(response.data.message);
      onUserUpdate(response.data.user);
    } catch (err) {
      console.error(err);
      displayError(err.response?.data?.message || 'Gagal mengunggah foto profil.');
    } finally {
      setLoading(false);
    }
  };

  // Update password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return displayError('Harap isi semua kolom password.');

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await axios.post(`${API_BASE_URL}/user/update-password`, {
        current_password: currentPassword,
        new_password: newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      displaySuccess(response.data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      console.error(err);
      displayError(err.response?.data?.message || 'Gagal memperbarui password.');
    } finally {
      setLoading(false);
    }
  };

  // Trigger Forgot Password code request
  const handleTriggerForgotPassword = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await axios.post(`${API_BASE_URL}/forgot-password`, {
        email: user.email
      });
      displaySuccess('Kode OTP reset password telah dikirimkan ke email Anda. Silakan log out untuk mereset password di halaman login.');
    } catch (err) {
      console.error(err);
      displayError('Gagal mengirimkan kode OTP reset password.');
    } finally {
      setLoading(false);
    }
  };

  // Delete Account
  const handleDeleteAccount = async () => {
    const confirmation = window.confirm(
      'PERINGATAN KRITIS: Menghapus akun Anda akan menghapus semua riwayat transaksi, catatan, dan wishlist Anda dari server secara permanen.\n\nApakah Anda benar-benar yakin ingin melanjutkan?'
    );
    if (!confirmation) return;

    const finalConfirmation = window.prompt(
      'Ketik "HAPUS AKUN SAYA" untuk mengonfirmasi tindakan ini:'
    );
    if (finalConfirmation !== 'HAPUS AKUN SAYA') {
      alert('Konfirmasi salah. Penghapusan akun dibatalkan.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await axios.delete(`${API_BASE_URL}/user`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data.message);
      onLogout(); // log out user
    } catch (err) {
      console.error(err);
      displayError('Gagal menghapus akun.');
      setLoading(false);
    }
  };

  // Fallback avatar helper
  const getAvatarChar = () => {
    return user.name ? user.name.slice(0, 2).toUpperCase() : 'US';
  };

  return (
    <div className="max-w-4xl mx-auto mb-16 space-y-8 animate-fade-in text-[#1e293b] dark:text-gray-200">
      
      {/* Alert banners */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-semibold">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
          {success}
        </div>
      )}

      {/* Main Profile Panel */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-white/10 shadow-xl flex flex-col md:flex-row gap-8 items-center">
        
        {/* Photo Upload Section */}
        <div className="relative group shrink-0">
          <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-primary-500 bg-primary-500/10 flex items-center justify-center font-bold text-3xl text-primary-500 dark:text-primary-300 shadow-lg relative">
            {user.avatar ? (
              <img src={user.avatar.startsWith('http') ? user.avatar : `http://localhost:8181${user.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span>{getAvatarChar()}</span>
            )}

            {/* Hover overlay */}
            <button
              onClick={() => fileInputRef.current.click()}
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-bold cursor-pointer"
            >
              <Image size={20} className="mb-1" />
              <span>Ganti Foto</span>
            </button>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handlePhotoUpload}
            accept="image/*"
            className="hidden"
          />
          <p className="text-center text-[10px] text-gray-500 mt-2">Format: JPG, PNG, GIF</p>
        </div>

        {/* Edit Info Form */}
        <form onSubmit={handleProfileSubmit} className="flex-grow w-full space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">Nama Lengkap</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">Username</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="glass-input w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">Email (Tidak Dapat Diubah)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                <Mail size={16} />
              </span>
              <input
                type="email"
                value={user.email}
                disabled
                className="glass-input w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-gray-500 bg-slate-100/50 dark:bg-white/5 cursor-not-allowed"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm cursor-pointer shadow-lg shadow-primary-500/20 transition-all ml-auto"
          >
            {loading ? <RefreshCw className="animate-spin" size={14} /> : <Save size={14} />}
            <span>Simpan Info</span>
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Change Password Panel */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-white/10 shadow-xl">
          <h3 className="font-serif text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <Lock size={18} className="text-primary-500" />
            <span>Perbarui Password</span>
          </h3>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">Password Saat Ini</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="glass-input w-full px-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">Password Baru</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="glass-input w-full px-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white"
                required
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={handleTriggerForgotPassword}
                className="text-xs font-semibold text-primary-500 dark:text-primary-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Key size={12} />
                <span>Forgot password?</span>
              </button>

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-xs shadow-lg shadow-primary-500/20 cursor-pointer transition-all"
              >
                Ganti Password
              </button>
            </div>
          </form>
        </div>

        {/* Security / Account Deletion Panel */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-white/10 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="font-serif text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <ShieldAlert size={18} className="text-rose-500" />
              <span>Zona Bahaya</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 leading-relaxed mb-4">
              Menghapus akun Anda akan menghapus seluruh data transaksi, impian (wishlist), dan catatan pribadi Anda dari database kami secara permanen. Tindakan ini tidak dapat dibatalkan.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDeleteAccount}
            className="w-full py-3 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <Trash2 size={14} />
            <span>Hapus Akun & Seluruh Data</span>
          </button>
        </div>

      </div>
    </div>
  );
}
