import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { JaveraLogo } from './JaveraLogo';
import {
  User as UserIcon,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Bell,
  Ticket,
  ChevronDown,
  LogIn,
  UserPlus,
  Search,
  MapPin,
  ArrowRight,
  Compass,
} from 'lucide-react';

interface NavbarProps {
  mobileMenuOpen?: boolean;
  setMobileMenuOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Navbar: React.FC<NavbarProps> = ({
  mobileMenuOpen: externalMobileMenuOpen,
  setMobileMenuOpen: externalSetMobileMenuOpen,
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
    categories,
    setCategoryFilter,
    setFilterState,
    filterState,
  } = useApp();

  const [internalMobileMenuOpen, setInternalMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickSearchText, setQuickSearchText] = useState('');

  const mobileMenuOpen =
    externalMobileMenuOpen !== undefined ? externalMobileMenuOpen : internalMobileMenuOpen;
  const setMobileMenuOpen = externalSetMobileMenuOpen || setInternalMobileMenuOpen;

  const userDropdownRef = useRef<HTMLDivElement>(null);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const searchPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (userDropdownRef.current && !userDropdownRef.current.contains(target)) {
        setUserDropdownOpen(false);
      }
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(target)) {
        setCategoryDropdownOpen(false);
      }
      if (searchPopoverRef.current && !searchPopoverRef.current.contains(target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (page: typeof currentPage) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setCategoryDropdownOpen(false);
    setSearchOpen(false);
    setIsNotificationOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilterState((prev) => ({
      ...prev,
      searchQuery: quickSearchText.trim(),
    }));
    setSearchOpen(false);
    setMobileMenuOpen(false);
    setCurrentPage('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategoryFromNav = (catId: string) => {
    setCategoryDropdownOpen(false);
    setMobileMenuOpen(false);
    if (catId === 'all') {
      setFilterState((prev) => ({ ...prev, category: 'all' }));
      setCurrentPage('explore');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setCategoryFilter(catId);
  };

  const userBookingsCount = currentUser
    ? bookings.filter((b) => b.userId === currentUser.id).length
    : 0;

  const pendingAdminCount = bookings.filter(
    (b) => b.status === 'belum_dibooking' || b.status === 'menunggu_konfirmasi'
  ).length;

  const isDestinasiActive = currentPage === 'explore' && filterState.category === 'all';
  const isKategoriActive = currentPage === 'explore' && filterState.category !== 'all';
  const isJournalActive = currentPage === 'journal' || currentPage === 'journal-detail';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_12px_rgba(15,23,42,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-xl py-1"
          aria-label="Beranda Javera"
        >
          <JaveraLogo size="md" />
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5" aria-label="Navigasi Utama">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`px-2.5 xl:px-3 py-2 text-[13px] transition-colors cursor-pointer relative whitespace-nowrap shrink-0 ${
              currentPage === 'home'
                ? 'font-bold text-[#0F766E]'
                : 'font-medium text-slate-600 hover:text-[#0F766E]'
            }`}
          >
            <span>Beranda</span>
            {currentPage === 'home' && (
              <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-[#16A34A]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setFilterState((prev) => ({ ...prev, category: 'all' }));
              handleNavClick('explore');
            }}
            className={`px-2.5 xl:px-3 py-2 text-[13px] transition-colors cursor-pointer relative whitespace-nowrap shrink-0 ${
              isDestinasiActive
                ? 'font-bold text-[#0F766E]'
                : 'font-medium text-slate-600 hover:text-[#0F766E]'
            }`}
          >
            <span>Destinasi</span>
            {isDestinasiActive && (
              <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-[#16A34A]" />
            )}
          </button>

          {/* Kategori Dropdown */}
          <div className="relative" ref={categoryDropdownRef}>
            <button
              type="button"
              onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
              aria-expanded={categoryDropdownOpen}
              className={`px-2.5 xl:px-3 py-2 text-[13px] transition-colors cursor-pointer relative inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                isKategoriActive || categoryDropdownOpen
                  ? 'font-bold text-[#0F766E]'
                  : 'font-medium text-slate-600 hover:text-[#0F766E]'
              }`}
            >
              <span>Kategori</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  categoryDropdownOpen ? 'rotate-180' : ''
                }`}
              />
              {isKategoriActive && (
                <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-[#16A34A]" />
              )}
            </button>

            {categoryDropdownOpen && (
              <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Jelajah Kategori Jakarta
                </div>
                <div className="max-h-72 overflow-y-auto space-y-0.5">
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryFromNav('all')}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700 flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Compass className="w-3.5 h-3.5 text-[#0284C7]" />
                      <span>Semua Kategori</span>
                    </span>
                    <ArrowRight className="w-3 h-3 opacity-60" />
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategoryFromNav(cat.id)}
                      className={`w-full px-3 py-2 rounded-xl text-left text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${
                        filterState.category === cat.id && currentPage === 'explore'
                          ? 'bg-emerald-50 text-emerald-800 font-bold'
                          : 'text-slate-700 hover:bg-emerald-50/70 hover:text-emerald-800'
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <ArrowRight className="w-3 h-3 opacity-40 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <a
            href="/journal"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('journal');
            }}
            className={`px-2.5 xl:px-3 py-2 text-[13px] transition-colors cursor-pointer relative whitespace-nowrap shrink-0 ${
              isJournalActive
                ? 'font-bold text-[#0F766E]'
                : 'font-medium text-slate-600 hover:text-[#0F766E]'
            }`}
          >
            <span>Journal</span>
            {isJournalActive && (
              <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-[#16A34A]" />
            )}
          </a>

          <button
            type="button"
            onClick={() => handleNavClick('map')}
            className={`px-2.5 xl:px-3 py-2 text-[13px] transition-colors cursor-pointer relative whitespace-nowrap shrink-0 ${
              currentPage === 'map'
                ? 'font-bold text-[#0F766E]'
                : 'font-medium text-slate-600 hover:text-[#0F766E]'
            }`}
          >
            <span>Peta Kota</span>
            {currentPage === 'map' && (
              <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-[#16A34A]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('booking')}
            className={`px-2.5 xl:px-3 py-2 text-[13px] transition-colors cursor-pointer relative whitespace-nowrap shrink-0 ${
              currentPage === 'booking'
                ? 'font-bold text-[#0F766E]'
                : 'font-medium text-slate-600 hover:text-[#0F766E]'
            }`}
          >
            <span>Reservasi</span>
            {currentPage === 'booking' && (
              <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-[#16A34A]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('my-bookings')}
            className={`px-2.5 xl:px-3 py-2 text-[13px] transition-colors cursor-pointer relative inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              currentPage === 'my-bookings'
                ? 'font-bold text-[#0F766E]'
                : 'font-medium text-slate-600 hover:text-[#0F766E]'
            }`}
          >
            <span>Booking Saya</span>
            {userBookingsCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800 tabular-nums">
                {userBookingsCount}
              </span>
            )}
            {currentPage === 'my-bookings' && (
              <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-[#16A34A]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('about')}
            className={`px-2.5 xl:px-3 py-2 text-[13px] transition-colors cursor-pointer relative whitespace-nowrap shrink-0 ${
              currentPage === 'about'
                ? 'font-bold text-[#0F766E]'
                : 'font-medium text-slate-600 hover:text-[#0F766E]'
            }`}
          >
            <span>Tentang</span>
            {currentPage === 'about' && (
              <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-[#16A34A]" />
            )}
          </button>

          {/* Private Admin Navigation Button: strictly rendered only when authenticated as admin */}
          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => handleNavClick('admin')}
              className="ml-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 bg-[#062C2B] text-white hover:bg-[#0A3D3A] whitespace-nowrap shrink-0 shadow-xs"
              title="Buka Dashboard Admin Javera"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Panel Admin</span>
              {pendingAdminCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-400 text-amber-950 font-mono tabular-nums">
                  {pendingAdminCount}
                </span>
              )}
            </button>
          )}
        </nav>

        {/* Right Side Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Quick Search Popover Trigger */}
          <div className="relative" ref={searchPopoverRef}>
            <button
              type="button"
              onClick={() => {
                setSearchOpen(!searchOpen);
                setCategoryDropdownOpen(false);
                setUserDropdownOpen(false);
              }}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                searchOpen
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200/90 hover:border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
              title="Cari tempat di Jakarta"
              aria-label="Cari tempat di Jakarta"
            >
              <Search className="w-4 h-4" />
            </button>

            {searchOpen && (
              <form
                onSubmit={handleQuickSearchSubmit}
                className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-2.5 z-50 flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-150"
              >
                <div className="relative flex-1 flex items-center">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5" />
                  <input
                    type="text"
                    autoFocus
                    value={quickSearchText}
                    onChange={(e) => setQuickSearchText(e.target.value)}
                    placeholder="Cari Monas, Tebet Eco Park..."
                    className="w-full pl-8 pr-2 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  Cari
                </button>
              </form>
            )}
          </div>

          {/* Notifications Modal Trigger */}
          <button
            type="button"
            onClick={() => {
              setUserDropdownOpen(false);
              setSearchOpen(false);
              setIsNotificationOpen(!isNotificationOpen);
            }}
            className={`relative w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              isNotificationOpen
                ? 'border-sky-400 bg-sky-50 text-sky-700'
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

          {/* User Account Controls or Masuk / Daftar Buttons */}
          {currentUser ? (
            <div className="relative" ref={userDropdownRef}>
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl border border-slate-200/90 hover:border-emerald-300 bg-white hover:bg-emerald-50/40 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#0F766E] to-[#0284C7] text-white flex items-center justify-center text-xs font-bold">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-slate-800 line-clamp-1 max-w-[96px]">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] text-slate-400 -mt-0.5">
                    {currentUser.role === 'admin' ? 'Administrator' : 'Member'}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 bg-[#F6FAFD]">
                    <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                    {currentUser.role === 'admin' && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Administrator
                      </span>
                    )}
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => handleNavClick('profile')}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2.5 cursor-pointer"
                    >
                      <UserIcon className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Profil Saya</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('my-bookings')}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-between cursor-pointer"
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

                    {currentUser.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleNavClick('admin')}
                        className="w-full px-4 py-2 text-left text-xs font-bold text-[#062C2B] bg-emerald-50/70 hover:bg-emerald-100/70 flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
                          <span>Panel Admin</span>
                        </div>
                        {pendingAdminCount > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-400 text-amber-950 font-mono tabular-nums">
                            {pendingAdminCount}
                          </span>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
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
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:border-[#0F766E] bg-white hover:bg-emerald-50/50 text-slate-700 hover:text-[#0F766E] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold shadow-sm shadow-emerald-700/20 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                Daftar
              </button>
            </div>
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
        <div className="lg:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-3 duration-200">
          {/* Mobile quick search */}
          <form onSubmit={handleQuickSearchSubmit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickSearchText}
                onChange={(e) => setQuickSearchText(e.target.value)}
                placeholder="Cari tempat wisata di Jakarta..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold cursor-pointer"
            >
              Cari
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'home' as const, label: 'Beranda' },
              { id: 'explore' as const, label: 'Destinasi' },
              { id: 'journal' as const, label: 'Journal' },
              { id: 'map' as const, label: 'Peta Kota' },
              { id: 'booking' as const, label: 'Reservasi' },
              { id: 'my-bookings' as const, label: 'Booking Saya' },
              { id: 'about' as const, label: 'Tentang' },
            ].map((link) => {
              const isActive =
                link.id === 'journal'
                  ? isJournalActive
                  : currentPage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`p-2.5 rounded-xl text-xs font-bold text-left transition-colors flex items-center justify-between cursor-pointer ${
                    isActive
                      ? 'bg-[#15803D] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.id === 'my-bookings' && userBookingsCount > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                        isActive ? 'bg-white text-[#15803D]' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {userBookingsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Mobile Quick Categories */}
          <div className="pt-2 border-t border-slate-100">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Kategori Populer
            </p>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {categories.slice(0, 6).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategoryFromNav(cat.id)}
                  className="px-3 py-1.5 rounded-xl bg-sky-50 text-sky-800 border border-sky-100 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Account Controls */}
          <div className="pt-2 border-t border-slate-200/80 space-y-2">
            {currentUser ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('profile')}
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>Profil Saya</span>
                </button>
                {currentUser.role === 'admin' ? (
                  <button
                    type="button"
                    onClick={() => handleNavClick('admin')}
                    className="p-2.5 rounded-xl bg-[#062C2B] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Panel Admin</span>
                    {pendingAdminCount > 0 && (
                      <span className="bg-amber-400 text-amber-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono">
                        {pendingAdminCount}
                      </span>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logoutUser();
                    }}
                    className="p-2.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Masuk</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('register');
                  }}
                  className="p-2.5 rounded-xl bg-[#15803D] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Daftar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;