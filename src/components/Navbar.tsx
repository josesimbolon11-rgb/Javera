import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Compass, 
  MapPin, 
  Heart, 
  User as UserIcon, 
  ShieldCheck, 
  LogOut, 
  Menu, 
  X, 
  Info,
  Bell,
  Ticket,
  Calendar,
  ChevronDown,
  LogIn,
  UserPlus
} from 'lucide-react';

interface NavbarProps {
  mobileMenuOpen?: boolean;
  setMobileMenuOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  mobileMenuOpen: externalMobileMenuOpen, 
  setMobileMenuOpen: externalSetMobileMenuOpen 
}) => {
  const { 
    currentPage, 
    setCurrentPage, 
    currentUser, 
    logoutUser, 
    openAuthModal,
    unreadNotificationsCount,
    isNotificationOpen,
    setIsNotificationOpen,
    bookings,
    switchRole
  } = useApp();
  
  const [internalMobileMenuOpen, setInternalMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const mobileMenuOpen = externalMobileMenuOpen !== undefined ? externalMobileMenuOpen : internalMobileMenuOpen;
  const setMobileMenuOpen = externalSetMobileMenuOpen || setInternalMobileMenuOpen;

  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Close user dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (page: typeof currentPage) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setIsNotificationOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { id: 'home' as const, label: 'Beranda' },
    { id: 'explore' as const, label: 'Jelajah' },
    { id: 'map' as const, label: 'Peta Kota' },
    { id: 'booking' as const, label: 'Reservasi' },
    { id: 'my-bookings' as const, label: 'Booking Saya' },
    { id: 'about' as const, label: 'Tentang' },
  ];

  const userBookingsCount = currentUser 
    ? bookings.filter(b => b.userId === currentUser.id).length 
    : 0;

  const pendingAdminCount = bookings.filter(
    (b) => b.status === 'belum_dibooking' || b.status === 'menunggu_konfirmasi'
  ).length;

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div 
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-lg text-slate-900 tracking-tight">JAVERA</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800">JKT</span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium -mt-1 hidden sm:block">Direktori & Reservasi Jakarta</p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = currentPage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer relative ${
                  isActive 
                    ? 'text-blue-700 bg-blue-50/80 font-bold' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                <span>{link.label}</span>
                {link.id === 'my-bookings' && userBookingsCount > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800">
                    {userBookingsCount}
                  </span>
                )}
              </button>
            );
          })}

          {/* Dedicated Admin JAVERA Navigation Button */}
          <button
            onClick={() => {
              if (currentUser?.role === 'admin') {
                handleNavClick('admin');
              } else {
                switchRole('admin');
              }
            }}
            className={`ml-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 border whitespace-nowrap shrink-0 ${
              currentPage === 'admin'
                ? 'bg-purple-700 text-white border-purple-700'
                : currentUser?.role === 'admin'
                  ? 'bg-purple-100 text-purple-900 border-purple-300 hover:bg-purple-200'
                  : 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100'
            }`}
            title="Buka Panel Admin JAVERA untuk kelola booking & persetujuan"
          >
            <ShieldCheck className={`w-3.5 h-3.5 ${currentPage === 'admin' ? 'text-purple-200' : 'text-purple-600'}`} />
            <span className="font-mono">admin@javera.id</span>
            {pendingAdminCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-400 text-amber-950 font-mono tabular-nums">
                {pendingAdminCount}
              </span>
            )}
          </button>
        </nav>

        {/* Right Side Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Notifications Modal Trigger */}
          <button
            type="button"
            onClick={() => {
              setUserDropdownOpen(false);
              setIsNotificationOpen(!isNotificationOpen);
            }}
            className={`relative w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              isNotificationOpen
                ? 'border-blue-300 bg-blue-50 text-blue-700'
                : 'border-slate-200/90 hover:border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            title="Notifikasi"
            aria-label="Buka notifikasi"
            aria-expanded={isNotificationOpen}
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center font-mono tabular-nums">
                {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* User Account Button & Dropdown */}
          {currentUser ? (
            <div className="relative" ref={userDropdownRef}>
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl border border-slate-200/90 hover:border-slate-300 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-slate-800 line-clamp-1 max-w-[100px]">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] text-slate-400 -mt-0.5">
                    {currentUser.role === 'admin' ? 'Admin' : 'Pengguna'}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                    {currentUser.role === 'admin' && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
                        Administrator
                      </span>
                    )}
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => handleNavClick('profile')}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 flex items-center gap-2.5 cursor-pointer"
                    >
                      <UserIcon className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Profil Saya</span>
                    </button>

                    <button
                      onClick={() => handleNavClick('my-bookings')}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Ticket className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Booking Saya</span>
                      </div>
                      {userBookingsCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 tabular-nums">
                          {userBookingsCount}
                        </span>
                      )}
                    </button>

                    <button
                      onClick={() => handleNavClick('admin')}
                      className="w-full px-4 py-2 text-left text-xs font-bold text-purple-700 bg-purple-50/60 hover:bg-purple-100/70 flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Admin Dashboard</span>
                      </div>
                      {pendingAdminCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-400 text-amber-950 font-mono tabular-nums">
                          {pendingAdminCount}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Akses Akun Via Login / Daftar */}
                  <div className="py-1.5 border-t border-slate-100 bg-blue-50/35">
                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdownOpen(false);
                        openAuthModal('login');
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-bold text-blue-700 hover:bg-blue-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Masuk / Ganti Akun (Via Login)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdownOpen(false);
                        openAuthModal('register');
                      }}
                      className="w-full px-4 py-1.5 text-left text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 flex items-center gap-2.5 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Daftar Akun Baru</span>
                    </button>
                  </div>

                  {/* Dual Role Fast Switcher in Dropdown */}
                  <div className="p-3 bg-slate-50 border-t border-b border-slate-100">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Ganti Peran / Role Cepat:
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          switchRole('user');
                        }}
                        className={`min-w-0 px-2.5 py-2 rounded-xl text-left text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          currentUser.role !== 'admin'
                            ? 'bg-emerald-600 text-white shadow-2xs'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <UserIcon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Pengguna</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          switchRole('admin');
                        }}
                        className={`min-w-0 px-2.5 py-2 rounded-xl text-left text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          currentUser.role === 'admin'
                            ? 'bg-purple-600 text-white shadow-2xs'
                            : 'bg-white border border-slate-200 text-purple-700 hover:bg-purple-50'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">admin@javera.id</span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-1">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logoutUser();
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Masuk / Daftar</span>
            </button>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden w-9 h-9 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-3 duration-200">
          <div className="grid grid-cols-2 gap-2 pb-2">
            {navLinks.map((link) => {
              const isActive = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`p-2.5 rounded-xl text-xs font-bold text-left transition-colors flex items-center justify-between cursor-pointer ${
                    isActive 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.id === 'my-bookings' && userBookingsCount > 0 && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-white text-blue-700' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {userBookingsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Multi-role Switcher in Mobile Drawer */}
          <div className="pt-2 border-t border-slate-200/80 space-y-2">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Pilih Peran Akun:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  switchRole('user');
                }}
                className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  currentUser?.role !== 'admin'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Pengguna</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  switchRole('admin');
                }}
                className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  currentUser?.role === 'admin'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-purple-100 text-purple-900 hover:bg-purple-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                <span>admin@javera.id</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('login');
                }}
                className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Via Login</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('admin')}
                className="p-2.5 rounded-xl bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Panel Admin</span>
                {pendingAdminCount > 0 && (
                  <span className="bg-amber-400 text-amber-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono">
                    {pendingAdminCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;