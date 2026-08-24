import React, { useState } from 'react';
import axios from 'axios';
import { Mail, Lock, User, RefreshCw, Key, ShieldCheck, ArrowRight, Eye, EyeOff } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8181/api';

export default function AuthScreens({ onAuthSuccess }) {
  // Screens: 'login', 'register', 'verify_otp', 'forgot_password', 'reset_password'
  const [screen, setScreen] = useState('login');
  
  // Loader & Error State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');

  // Form Fields State
  const [loginInput, setLoginInput] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Register Fields State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // OTP Fields State
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  
  // Forgot/Reset Fields State
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtpCode, setResetOtpCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');

  const displayError = (msg) => {
    setError(msg);
    setNotification('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayNotification = (msg) => {
    setNotification(msg);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Normal Login Submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginInput || !password) return displayError('Harap isi semua kolom.');

    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_BASE_URL}/login`, {
        login: loginInput,
        password: password
      });
      const data = response.data;
      displayNotification('Login sukses!');
      onAuthSuccess(data.access_token, data.user);
    } catch (err) {
      console.error(err);
      const res = err.response;
      if (res && res.status === 403 && res.data.needs_otp) {
        displayNotification(res.data.message);
        setOtpEmail(res.data.email);
        setScreen('verify_otp');
      } else {
        displayError(res?.data?.message || 'Gagal login. Periksa kembali username/password Anda.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Registration Submit with Gmail verification
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regName || !regEmail || !regUsername || !regPassword) {
      return displayError('Harap isi semua kolom.');
    }

    // Gmail-only check
    const emailLower = regEmail.toLowerCase().trim();
    if (!emailLower.endsWith('@gmail.com')) {
      return displayError('Pendaftaran hanya diperbolehkan menggunakan email Gmail (@gmail.com).');
    }

    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_BASE_URL}/register`, {
        name: regName,
        email: emailLower,
        username: regUsername,
        password: regPassword
      });
      displayNotification(response.data.message);
      setOtpEmail(emailLower);
      setScreen('verify_otp');
    } catch (err) {
      console.error(err);
      displayError(err.response?.data?.message || 'Registrasi gagal. Coba email/username lain.');
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    if (!otpCode || otpCode.length !== 6) return displayError('Kode OTP harus 6 digit.');

    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_BASE_URL}/verify-otp`, {
        email: otpEmail,
        otp_code: otpCode
      });
      displayNotification(response.data.message);
      setScreen('login');
      setPassword('');
      setLoginInput(otpEmail);
    } catch (err) {
      console.error(err);
      displayError(err.response?.data?.message || 'Verifikasi gagal. Silakan periksa kembali kode OTP Anda.');
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password Request
  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetEmail) return displayError('Masukkan alamat email Anda.');

    // Gmail-only check on password reset to be safe
    if (!resetEmail.toLowerCase().trim().endsWith('@gmail.com')) {
      return displayError('Silakan masukkan email Gmail (@gmail.com) terdaftar.');
    }

    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_BASE_URL}/forgot-password`, {
        email: resetEmail
      });
      displayNotification(response.data.message);
      setScreen('reset_password');
    } catch (err) {
      console.error(err);
      displayError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  // Reset Password using code
  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetOtpCode || !resetNewPassword) return displayError('Harap isi semua kolom.');

    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_BASE_URL}/reset-password`, {
        email: resetEmail,
        reset_otp_code: resetOtpCode,
        password: resetNewPassword
      });
      displayNotification(response.data.message);
      setScreen('login');
      setPassword('');
      setLoginInput(resetEmail);
    } catch (err) {
      console.error(err);
      displayError(err.response?.data?.message || 'Reset password gagal. Periksa kembali kode OTP Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-16 bg-[#0b0f19] dark:bg-[#0b0f19] text-[#1e293b] dark:text-gray-200 transition-colors duration-300">
      <div className="glass-panel w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-slate-200/50 dark:border-white/10 p-8 relative">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-rose-500/5 rounded-full blur-3xl pointer-events-none"></div>

        {/* Title / Logo Header */}
        <div className="text-center mb-8 relative z-10">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-slate-800 dark:text-white leading-none">
            VN&C
          </h2>
          <div className="h-[3.5px] w-12 bg-rose-500 rounded-full mx-auto mt-3"></div>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-gray-500 mt-2 select-none">
            Lacak Cerdas, Kelola Bijak
          </p>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-3 font-sans">
            {screen === 'login' && 'Masuk untuk mengelola keuangan Anda'}
            {screen === 'register' && 'Buat akun dengan Gmail (@gmail.com) Anda'}
            {screen === 'verify_otp' && 'Verifikasi pendaftaran Anda'}
            {screen === 'forgot_password' && 'Kembalikan akses akun Anda'}
            {screen === 'reset_password' && 'Buat password baru akun Anda'}
          </p>
        </div>

        {/* Banners */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <span>{error}</span>
          </div>
        )}
        {notification && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <span>{notification}</span>
          </div>
        )}

        {/* --- SCREEN: LOGIN --- */}
        {screen === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-5 relative z-10">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">Username atau Email</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="Email Gmail atau Username"
                  className="glass-input w-full pl-11 pr-4 py-3 rounded-xl text-sm text-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Password</label>
                <button
                  type="button"
                  onClick={() => setScreen('forgot_password')}
                  className="text-xs font-semibold text-primary-500 dark:text-primary-400 hover:underline cursor-pointer"
                >
                  Lupa Password?
                </button>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                  <Lock size={18} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="glass-input w-full pl-11 pr-11 py-3 rounded-xl text-sm text-slate-800 dark:text-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500 hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <RefreshCw className="animate-spin" size={16} /> : <ArrowRight size={16} />}
              <span>Masuk Aplikasi</span>
            </button>

            <p className="text-center text-xs text-slate-500 dark:text-gray-400 mt-6">
              Belum punya akun?{' '}
              <button
                type="button"
                onClick={() => setScreen('register')}
                className="font-semibold text-primary-500 dark:text-primary-400 hover:underline cursor-pointer"
              >
                Daftar Sekarang
              </button>
            </p>
          </form>
        )}

        {/* --- SCREEN: REGISTER --- */}
        {screen === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4 relative z-10">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Nama Lengkap</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Nama Lengkap"
                  className="glass-input w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Username</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="Username"
                  className="glass-input w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Email Gmail (@gmail.com)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="email@gmail.com"
                  className="glass-input w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="glass-input w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <RefreshCw className="animate-spin" size={16} /> : null}
              <span>Daftar Akun</span>
            </button>

            <p className="text-center text-xs text-slate-500 dark:text-gray-400 mt-4">
              Sudah punya akun?{' '}
              <button
                type="button"
                onClick={() => setScreen('login')}
                className="font-semibold text-primary-500 dark:text-primary-400 hover:underline cursor-pointer"
              >
                Login
              </button>
            </p>
          </form>
        )}

        {/* --- SCREEN: VERIFY OTP --- */}
        {screen === 'verify_otp' && (
          <form onSubmit={handleVerifyOtpSubmit} className="space-y-5 relative z-10">
            <div className="text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary-500/10 border border-primary-500/25 flex items-center justify-center text-primary-400 mb-4 animate-bounce">
                <ShieldCheck size={24} />
              </div>
              <p className="text-xs text-slate-600 dark:text-gray-300">
                Kami telah mengirimkan 6-digit kode OTP ke alamat email:{' '}
                <strong className="text-slate-800 dark:text-white">{otpEmail}</strong>.
              </p>
              <p className="text-[10px] text-gray-500 mt-1">
                (Periksa file <code className="bg-slate-200 dark:bg-white/10 px-1 py-0.5 rounded text-rose-400">backend/storage/logs/laravel.log</code> untuk kode OTP Anda)
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2 text-center">Kode OTP Aktivasi</label>
              <input
                type="text"
                maxLength="6"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="glass-input w-full py-3 rounded-xl text-lg font-bold text-center tracking-[0.5em] text-slate-800 dark:text-white"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all duration-200"
            >
              {loading ? <RefreshCw className="animate-spin" size={16} /> : null}
              <span>Verifikasi OTP</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('register')}
              className="w-full py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/5 font-semibold text-sm cursor-pointer transition-all duration-200"
            >
              Kembali Daftar
            </button>
          </form>
        )}

        {/* --- SCREEN: FORGOT PASSWORD REQUEST --- */}
        {screen === 'forgot_password' && (
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-5 relative z-10">
            <div className="text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary-500/10 border border-primary-500/25 flex items-center justify-center text-primary-400 mb-3">
                <Key size={24} />
              </div>
              <p className="text-xs text-slate-600 dark:text-gray-300">
                Masukkan email akun Gmail terdaftar Anda. Kami akan mengirimkan 6-digit kode OTP untuk menyetel ulang password Anda.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">Email Gmail Terdaftar</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="glass-input w-full pl-11 pr-4 py-3 rounded-xl text-sm text-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all duration-200"
            >
              {loading ? <RefreshCw className="animate-spin" size={16} /> : null}
              <span>Kirim OTP Reset</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('login')}
              className="w-full py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/5 font-semibold text-sm cursor-pointer transition-all duration-200"
            >
              Batal
            </button>
          </form>
        )}

        {/* --- SCREEN: RESET PASSWORD SUBMIT --- */}
        {screen === 'reset_password' && (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-4 relative z-10">
            <div className="text-center">
              <p className="text-xs text-slate-600 dark:text-gray-300">
                Kode OTP reset password telah dikirimkan ke <strong className="text-slate-800 dark:text-white">{resetEmail}</strong>.
              </p>
              <p className="text-[10px] text-gray-500 mt-1">
                (Periksa file <code className="bg-slate-200 dark:bg-white/10 px-1 py-0.5 rounded text-rose-400">backend/storage/logs/laravel.log</code> untuk kode OTP reset)
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2 text-center">Kode OTP Reset</label>
              <input
                type="text"
                maxLength="6"
                value={resetOtpCode}
                onChange={(e) => setResetOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="glass-input w-full py-2.5 rounded-xl text-lg font-bold text-center tracking-[0.5em] text-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">Password Baru</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500">
                  <Lock size={18} />
                </span>
                <input
                  type="password"
                  value={resetNewPassword}
                  onChange={(e) => setResetNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="glass-input w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all duration-200"
            >
              {loading ? <RefreshCw className="animate-spin" size={16} /> : null}
              <span>Setel Ulang Password</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('login')}
              className="w-full py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/5 font-semibold text-sm cursor-pointer transition-all"
            >
              Kembali Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
