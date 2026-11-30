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
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    dbReady,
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminSetupMode, setAdminSetupMode] = useState(false);
  const [setupToken, setSetupToken] = useState('');

  useEffect(() => {
    if (isAuthModalOpen) {
      setErrorMsg('');
      setShowPassword(false);
      setIsSubmitting(false);
      setAdminSetupMode(false);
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
    if (!isAuthModalOpen || !dbReady || authModalMode !== 'login') return;
    if (email.trim().toLowerCase() !== 'admin@javera.id') return;

    let active = true;
    javeraApi
      .getAdminStatus()
      .then((status) => {
        if (!active) return;
        if (status.setupLocked) {
          setAdminSetupMode(false);
          setErrorMsg(
            'Login admin@javera.id belum diaktifkan di server. Tambahkan ADMIN_PASSCODE (atau ADMIN_SETUP_TOKEN) pada menu Secrets AI Studio, klik Apply Changes, lalu coba masuk kembali.'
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
  }, [isAuthModalOpen, dbReady, authModalMode, email]);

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
              : 'Login admin@javera.id ditolak (403) karena ADMIN_PASSCODE atau ADMIN_SETUP_TOKEN belum diaktifkan di Secrets server (atau Apply Changes belum dijalankan).'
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
      if (!name.trim() || !cleanEmail) {
        setErrorMsg('Nama lengkap dan alamat email wajib diisi.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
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
    setErrorMsg('');
    if (type === 'admin') {
      setEmail('admin@javera.id');
      setPassword('');
    } else {
      setEmail('josesimbolon11@gmail.com');
      setPassword('');
    }
  };

  const handleQuickCitizenDemo = () => {
    closeAuthModal();
    switchRole('user');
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
                {adminSetupMode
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
                openAuthModal('login');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                authModalMode === 'login'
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
                openAuthModal('register');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                authModalMode === 'register'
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
          {errorMsg && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-medium">
              {errorMsg}
            </div>
          )}

          {authModalMode === 'register' && !adminSetupMode && (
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
                placeholder="josesimbolon11@gmail.com atau admin@javera.id"
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 font-medium disabled:opacity-75"
              />
            </div>
          </div>

          {adminSetupMode && (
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

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {adminSetupMode ? 'Buat Kata Sandi Admin Baru *' : 'Kata Sandi *'}
            </label>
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

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>
              {isSubmitting
                ? 'Memproses...'
                : adminSetupMode
                ? 'Simpan Kata Sandi & Masuk Admin'
                : authModalMode === 'login'
                ? 'Masuk ke Akun'
                : 'Daftar & Masuk'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Akun Uji Coba & Akses Cepat */}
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
                    onClick={handleQuickCitizenDemo}
                    className="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap"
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
                  {!dbReady && (
                    <button
                      type="button"
                      onClick={() => {
                        closeAuthModal();
                        switchRole('admin');
                      }}
                      className="flex-1 py-1.5 px-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Pratinjau
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
