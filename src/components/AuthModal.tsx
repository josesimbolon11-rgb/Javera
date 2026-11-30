import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ApiError, javeraApi } from '../lib/api';
import {
  X,
  Lock,
  Mail,
  User,
  Briefcase,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  LogIn,
  KeyRound,
  HelpCircle,
} from 'lucide-react';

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
    switchRole,
    currentUser,
  } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [occupation, setOccupation] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminSetupMode, setAdminSetupMode] = useState(false);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [setupToken, setSetupToken] = useState('');

  useEffect(() => {
    if (isAuthModalOpen) {
      setErrorMsg('');
      setInfoMsg('');
      setShowPassword(false);
      setIsSubmitting(false);
      setAdminSetupMode(false);
      setForgotPasswordMode(false);
      setSetupToken('');
      if (authModalPresetEmail) {
        setEmail(authModalPresetEmail);
        setPassword('');
      }
    } else {
      setSetupToken('');
      setPassword('');
    }
  }, [isAuthModalOpen, authModalMode, authModalPresetEmail]);

  useEffect(() => {
    if (!isAuthModalOpen || !dbReady || authModalMode !== 'login' || forgotPasswordMode) return;
    if (email.trim().toLowerCase() !== 'admin@javera.id') return;

    let active = true;
    javeraApi
      .getAdminStatus()
      .then((status) => {
        if (!active) return;
        if (status.setupLocked) {
          setAdminSetupMode(false);
          setErrorMsg(
            'Login admin@javera.id belum diaktifkan di server. Tambahkan ADMIN_PASSCODE (atau ADMIN_SETUP_TOKEN) pada menu Secrets AI Studio, lalu restart server.'
          );
        } else if (!status.envConfigured && status.setupTokenConfigured && !status.adminClaimed) {
          setAdminSetupMode(true);
          setErrorMsg(
            'Kata sandi admin@javera.id belum pernah dibuat. Masukkan ADMIN_SETUP_TOKEN dan buat kata sandi admin baru (min. 6 karakter).'
          );
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [isAuthModalOpen, dbReady, authModalMode, forgotPasswordMode, email]);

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
          'Koneksi ke Neon PostgreSQL belum aktif. Periksa DATABASE_URL di konfigurasi Secrets server.'
      );
      return;
    }

    if (forgotPasswordMode) {
      const cleanEmail = email.trim();
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setErrorMsg('Silakan masukkan alamat Gmail atau email yang valid.');
        return;
      }
      setIsSubmitting(true);
      try {
        const res = await javeraApi.forgotPassword(cleanEmail);
        setInfoMsg(res.message);
      } catch (err) {
        setErrorMsg(
          err instanceof ApiError ? err.message : 'Gagal memproses permintaan lupa kata sandi.'
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (adminSetupMode) {
      if (!setupToken.trim()) {
        setErrorMsg('Token setup admin (ADMIN_SETUP_TOKEN) wajib diisi.');
        return;
      }
      if (!password.trim() || password.trim().length < 6) {
        setErrorMsg('Kata sandi admin baru minimal 6 karakter.');
        return;
      }
      setIsSubmitting(true);
      try {
        await setupAdminPassword(password.trim(), setupToken.trim());
        setSetupToken('');
        setPassword('');
      } catch (err) {
        setErrorMsg(
          err instanceof ApiError ? err.message : 'Gagal membuat kata sandi admin.'
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (authModalMode === 'login') {
      const cleanEmail = email.trim();
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setErrorMsg('Silakan masukkan alamat Gmail atau email yang valid.');
        return;
      }
      if (!password.trim() || password.trim().length < 4) {
        setErrorMsg('Masukkan kata sandi minimal 4 karakter.');
        return;
      }

      setIsSubmitting(true);
      try {
        await loginUser(cleanEmail, password.trim());
      } catch (err) {
        if (err instanceof ApiError && err.code === 'ADMIN_SETUP_REQUIRED') {
          setAdminSetupMode(true);
          setErrorMsg(
            'Kata sandi admin@javera.id belum pernah diatur. Silakan buat kata sandi admin (min. 6 karakter) di bawah ini.'
          );
        } else if (
          err instanceof ApiError &&
          err.status === 403 &&
          cleanEmail.toLowerCase() === 'admin@javera.id'
        ) {
          setErrorMsg(
            err.code === 'ADMIN_SETUP_LOCKED' || err.message.includes('ADMIN_PASSCODE')
              ? err.message
              : 'Login admin@javera.id ditolak (403) karena ADMIN_PASSCODE atau ADMIN_SETUP_TOKEN belum diaktifkan di Secrets server.'
          );
        } else {
          setErrorMsg(
            err instanceof ApiError ? err.message : 'Email atau kata sandi salah.'
          );
        }
      } finally {
        setIsSubmitting(false);
      }
    } else {
      const cleanEmail = email.trim();
      if (!name.trim() || name.trim().length < 2) {
        setErrorMsg('Nama lengkap minimal 2 karakter.');
        return;
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setErrorMsg('Format alamat email/Gmail tidak valid.');
        return;
      }
      if (!password.trim() || password.trim().length < 4) {
        setErrorMsg('Kata sandi minimal 4 karakter.');
        return;
      }

      setIsSubmitting(true);
      try {
        await registerUser(name.trim(), cleanEmail, password.trim(), occupation.trim());
      } catch (err) {
        setErrorMsg(
          err instanceof ApiError ? err.message : 'Gagal mendaftarkan akun.'
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleFillAccount = (type: 'user' | 'admin') => {
    openAuthModal('login');
    setAdminSetupMode(false);
    setForgotPasswordMode(false);
    setErrorMsg('');
    setInfoMsg('');
    if (type === 'admin') {
      setEmail('admin@javera.id');
      setPassword('');
    } else {
      setEmail('josesimbolon11@gmail.com');
      setPassword('');
    }
  };

  const handleQuickCitizenDemo = async () => {
    closeAuthModal();
    await switchRole('user');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={closeAuthModal}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <LogIn className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {forgotPasswordMode
                  ? 'Pemulihan Kata Sandi'
                  : adminSetupMode
                  ? 'Atur Kata Sandi Admin Pertama Kali'
                  : authModalMode === 'login'
                  ? 'Masuk ke Akun JAVERA'
                  : 'Daftar Akun Baru'}
              </h3>
              <p className="text-xs text-slate-500">
                {currentUser
                  ? `Aktif sekarang: ${currentUser.name} (${currentUser.email})`
                  : 'Masuk sebagai Pengguna atau Admin JAVERA'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Tutup jendela login"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Segmented Control */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setAdminSetupMode(false);
                setForgotPasswordMode(false);
                setErrorMsg('');
                setInfoMsg('');
                openAuthModal('login');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                authModalMode === 'login' && !forgotPasswordMode
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Masuk (Login)
            </button>
            <button
              type="button"
              onClick={() => {
                setAdminSetupMode(false);
                setForgotPasswordMode(false);
                setErrorMsg('');
                setInfoMsg('');
                openAuthModal('register');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                authModalMode === 'register' && !forgotPasswordMode
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Buat Akun Baru
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {!dbReady && (
            <div className="p-3 text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-xl font-medium">
              {dbError || 'Database Neon PostgreSQL belum aktif. Login membutuhkan koneksi database.'}
            </div>
          )}

          {errorMsg && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-medium">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="p-3 text-xs bg-blue-50 border border-blue-200 text-blue-800 rounded-xl font-medium leading-relaxed">
              {infoMsg}
            </div>
          )}

          {authModalMode === 'register' && !adminSetupMode && !forgotPasswordMode && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nama Lengkap *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Josee Simbolon"
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Profesi / Aktivitas (Opsional)
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    placeholder="Mahasiswa / Karyawan / Pelajar"
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Alamat Gmail / Email *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                disabled={adminSetupMode}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="emailanda@gmail.com atau admin@javera.id"
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 font-medium disabled:opacity-75"
              />
            </div>
          </div>

          {adminSetupMode && !forgotPasswordMode && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Token Setup Admin (ADMIN_SETUP_TOKEN) *
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  autoComplete="off"
                  value={setupToken}
                  onChange={(e) => setSetupToken(e.target.value)}
                  placeholder="Masukkan token setup dari Secrets server..."
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 font-medium"
                />
              </div>
            </div>
          )}

          {!forgotPasswordMode && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  {adminSetupMode ? 'Buat Kata Sandi Admin Baru *' : 'Kata Sandi *'}
                </label>
                {authModalMode === 'login' && !adminSetupMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotPasswordMode(true);
                      setErrorMsg('');
                      setInfoMsg('');
                    }}
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <HelpCircle className="w-3 h-3" />
                    <span>Lupa kata sandi?</span>
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    adminSetupMode
                      ? 'Minimal 6 karakter...'
                      : 'Masukkan kata sandi...'
                  }
                  className="w-full pl-9 pr-10 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {forgotPasswordMode && (
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setForgotPasswordMode(false);
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                ← Kembali ke Login
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !dbReady}
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>
              {isSubmitting
                ? 'Memproses...'
                : forgotPasswordMode
                ? 'Kirim Permintaan Pemulihan'
                : adminSetupMode
                ? 'Simpan Kata Sandi & Masuk Admin'
                : authModalMode === 'login'
                ? 'Masuk ke Akun'
                : 'Daftar & Masuk'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Akses Cepat & Pengelola (hanya menggunakan backend DB asli) */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                <span>Akses Cepat & Pengelola</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-2">
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-950">
                    <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Pengguna Demo</span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-600 truncate mt-0.5">
                    josesimbolon11@gmail.com
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleFillAccount('user')}
                    className="flex-1 py-1.5 px-2 bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Isi Email
                  </button>
                  <button
                    type="button"
                    disabled={!dbReady}
                    onClick={handleQuickCitizenDemo}
                    className="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Masuk 1-Klik
                  </button>
                </div>
              </div>

              <div className="p-3 bg-purple-50/50 border border-purple-200 rounded-xl space-y-2">
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-xs text-purple-950">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                    <span>Admin Javera</span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-600 truncate mt-0.5">
                    admin@javera.id
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleFillAccount('admin')}
                    className="flex-1 py-1.5 px-2 bg-white hover:bg-purple-50 border border-purple-200 text-purple-800 rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Isi Email Admin
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
