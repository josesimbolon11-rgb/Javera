import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ApiError, javeraApi } from '../lib/api';
import { X, ArrowRight, Eye, EyeOff } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    dbReady,
    dbError,
    isAuthModalOpen,
    authModalMode,
    authModalPresetEmail,
    closeAuthModal,
    openAuthModal,
    loginUser,
    registerUser,
    setupAdminPassword,
  } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminSetupMode, setAdminSetupMode] = useState(false);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);

  useEffect(() => {
    if (isAuthModalOpen) {
      setErrorMsg('');
      setInfoMsg('');
      setShowPassword(false);
      setIsSubmitting(false);
      setAdminSetupMode(false);
      setForgotPasswordMode(false);
      if (authModalPresetEmail) {
        setIdentifier(authModalPresetEmail);
        setEmail(authModalPresetEmail);
      } else {
        setIdentifier('');
        setEmail('');
        setUsername('');
        setName('');
      }
      setPassword('');
    } else {
      setPassword('');
    }
  }, [isAuthModalOpen, authModalMode, authModalPresetEmail]);

  useEffect(() => {
    if (!isAuthModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!dbReady) {
      setErrorMsg(
        dbError ||
          'Koneksi ke Neon PostgreSQL belum aktif. Periksa DATABASE_URL pada server.'
      );
      return;
    }

    if (forgotPasswordMode) {
      const cleanEmail = email.trim();
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setErrorMsg('Silakan masukkan alamat email yang valid.');
        return;
      }
      setIsSubmitting(true);
      try {
        const res = await javeraApi.forgotPassword(cleanEmail);
        setInfoMsg(res.message);
      } catch (err) {
        setErrorMsg(
          err instanceof ApiError ? err.message : 'Gagal memproses permintaan pemulihan password.'
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (adminSetupMode) {
      if (!password.trim() || password.trim().length < 6) {
        setErrorMsg('Password baru minimal 6 karakter.');
        return;
      }
      setIsSubmitting(true);
      try {
        await setupAdminPassword(password.trim(), identifier.trim() || undefined);
        setPassword('');
      } catch (err) {
        setErrorMsg(
          err instanceof ApiError ? err.message : 'Gagal menyimpan password baru.'
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (authModalMode === 'login') {
      const cleanIdentifier = identifier.trim();
      if (!cleanIdentifier || cleanIdentifier.length < 2) {
        setErrorMsg('Masukkan username atau email Anda.');
        return;
      }
      if (!password.trim() || password.trim().length < 4) {
        setErrorMsg('Masukkan password minimal 4 karakter.');
        return;
      }

      setIsSubmitting(true);
      try {
        await loginUser(cleanIdentifier, password.trim());
      } catch (err) {
        if (err instanceof ApiError && err.code === 'ADMIN_SETUP_REQUIRED') {
          setAdminSetupMode(true);
          setPassword('');
          setInfoMsg('Password akun pengelola belum diatur. Silakan buat password baru.');
        } else {
          setErrorMsg(
            err instanceof ApiError ? err.message : 'Username/email atau password salah.'
          );
        }
      } finally {
        setIsSubmitting(false);
      }
    } else {
      const cleanEmail = email.trim();
      const cleanUsername = username.trim();
      if (!name.trim() || name.trim().length < 2) {
        setErrorMsg('Nama lengkap minimal 2 karakter.');
        return;
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setErrorMsg('Format email tidak valid.');
        return;
      }
      if (cleanUsername && !/^[a-zA-Z0-9._-]{3,60}$/.test(cleanUsername)) {
        setErrorMsg('Username minimal 3 karakter (huruf, angka, titik, _ atau -).');
        return;
      }
      if (!password.trim() || password.trim().length < 4) {
        setErrorMsg('Password minimal 4 karakter.');
        return;
      }

      setIsSubmitting(true);
      try {
        await registerUser(
          name.trim(),
          cleanEmail,
          password.trim(),
          undefined,
          cleanUsername || undefined
        );
      } catch (err) {
        setErrorMsg(
          err instanceof ApiError ? err.message : 'Gagal mendaftarkan akun baru.'
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const titleText = forgotPasswordMode
    ? 'LUPA PASSWORD'
    : adminSetupMode
    ? 'ATUR PASSWORD'
    : authModalMode === 'login'
    ? 'LOGIN'
    : 'DAFTAR';

  const subtitleText = forgotPasswordMode
    ? 'Masukkan email akunmu untuk informasi pemulihan password.'
    : adminSetupMode
    ? 'Buat password baru untuk mengaktifkan akun.'
    : authModalMode === 'login'
    ? 'Masuk untuk memilih kegiatanmu yang paling asik!'
    : 'Daftar akun baru untuk menjelajah & reservasi tempat!';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={closeAuthModal}
    >
      <div
        className="relative w-full max-w-[420px] bg-white rounded-[28px] shadow-[0_24px_60px_-15px_rgba(37,99,235,0.22),0_12px_30px_-10px_rgba(15,23,42,0.14)] border border-slate-200/80 overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer z-10"
          aria-label="Tutup jendela login"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="px-7 sm:px-8 pt-9 pb-7">
          <div className="mb-6 pr-6">
            <h2
              id="auth-modal-title"
              className="text-3xl font-black tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-teal-500 bg-clip-text text-transparent"
            >
              {titleText}
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {subtitleText}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!dbReady && (
              <div className="p-3 text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl font-medium">
                {dbError || 'Database Neon PostgreSQL belum aktif. Login membutuhkan koneksi database.'}
              </div>
            )}

            {errorMsg && (
              <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl font-medium">
                {errorMsg}
              </div>
            )}

            {infoMsg && (
              <div className="p-3 text-xs bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl font-medium leading-relaxed">
                {infoMsg}
              </div>
            )}

            {authModalMode === 'register' && !adminSetupMode && !forgotPasswordMode && (
              <>
                <div>
                  <label className="block text-[11px] font-extrabold tracking-wider text-slate-900 uppercase mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan nama lengkap..."
                    className="w-full px-4 py-3 text-sm bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold tracking-wider text-slate-900 uppercase mb-1.5">
                    Username (Opsional)
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username..."
                    className="w-full px-4 py-3 text-sm bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold tracking-wider text-slate-900 uppercase mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Masukkan email..."
                    className="w-full px-4 py-3 text-sm bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
                  />
                </div>
              </>
            )}

            {authModalMode === 'login' && !forgotPasswordMode && !adminSetupMode && (
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-slate-900 uppercase mb-1.5">
                  Username / Email
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Masukkan username atau email..."
                  className="w-full px-4 py-3 text-sm bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
                />
              </div>
            )}

            {forgotPasswordMode && (
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-slate-900 uppercase mb-1.5">
                  Email Akun
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Masukkan email..."
                  className="w-full px-4 py-3 text-sm bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
                />
              </div>
            )}

            {!forgotPasswordMode && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-extrabold tracking-wider text-slate-900 uppercase">
                    {adminSetupMode ? 'Password Baru' : 'Password'}
                  </label>
                  {authModalMode === 'login' && !adminSetupMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setForgotPasswordMode(true);
                        setErrorMsg('');
                        setInfoMsg('');
                      }}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                    >
                      Lupa password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={authModalMode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      adminSetupMode ? 'Minimal 6 karakter...' : 'Masukkan password...'
                    }
                    className="w-full pl-4 pr-11 py-3 text-sm bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !dbReady}
              className="w-full mt-2 py-3.5 px-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-teal-500 hover:from-blue-700 hover:via-indigo-700 hover:to-teal-600 disabled:opacity-60 text-white font-extrabold tracking-wide text-sm rounded-2xl shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {isSubmitting
                  ? 'MEMPROSES...'
                  : forgotPasswordMode
                  ? 'KIRIM PERMINTAAN'
                  : adminSetupMode
                  ? 'SIMPAN & MASUK'
                  : authModalMode === 'login'
                  ? 'MASUK SEKARANG'
                  : 'DAFTAR SEKARANG'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-600">
            {forgotPasswordMode || adminSetupMode ? (
              <button
                type="button"
                onClick={() => {
                  setForgotPasswordMode(false);
                  setAdminSetupMode(false);
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
              >
                ← Kembali ke halaman Login
              </button>
            ) : authModalMode === 'login' ? (
              <p>
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setInfoMsg('');
                    openAuthModal('register');
                  }}
                  className="font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                >
                  Daftar di sini
                </button>
              </p>
            ) : (
              <p>
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setInfoMsg('');
                    openAuthModal('login');
                  }}
                  className="font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                >
                  Masuk di sini
                </button>
              </p>
            )}
          </div>
        </div>

        <div className="h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-teal-500" />
      </div>
    </div>
  );
};

