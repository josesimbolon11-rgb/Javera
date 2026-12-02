import React from 'react';
import { useApp } from '../context/AppContext';
import { Compass, Search, MapPin, Heart, Menu, Bell, Ticket } from 'lucide-react';

interface MobileBottomNavProps {
  onOpenMenu: () => void;
  isMenuOpen: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onOpenMenu, isMenuOpen }) => {
  const {
    currentPage,
    setCurrentPage,
    currentUser,
    openAuthModal,
    unreadNotificationsCount,
    isNotificationOpen,
    setIsNotificationOpen,
  } = useApp();

  const handleNavClick = (page: typeof currentPage) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFavoritesClick = () => {
    if (!currentUser) {
      openAuthModal('login');
    } else {
      handleNavClick('profile');
    }
  };

  const favoritesCount = currentUser?.favorites.length || 0;
  const isAdmin = currentUser?.role === 'admin';

  return (
    <nav
      aria-label="Navigasi Bawah Mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]"
      style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[54px] ${
            currentPage === 'home' && !isMenuOpen
              ? 'text-[#0F766E] font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
        >
          <Compass
            className={`w-5 h-5 ${currentPage === 'home' && !isMenuOpen ? 'stroke-[2.5]' : 'stroke-[1.8]'}`}
          />
          <span className="text-[10px] mt-0.5 tracking-tight">Beranda</span>
        </button>

        <button
          type="button"
          onClick={() => handleNavClick('explore')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[54px] ${
            currentPage === 'explore' && !isMenuOpen
              ? 'text-[#0284C7] font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
        >
          <Search
            className={`w-5 h-5 ${currentPage === 'explore' && !isMenuOpen ? 'stroke-[2.5]' : 'stroke-[1.8]'}`}
          />
          <span className="text-[10px] mt-0.5 tracking-tight">Destinasi</span>
        </button>

        <button
          type="button"
          onClick={() => handleNavClick('booking')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer min-w-[54px] ${
            currentPage === 'booking' && !isMenuOpen
              ? 'text-[#15803D] font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
        >
          <Ticket
            className={`w-5 h-5 ${
              currentPage === 'booking' && !isMenuOpen ? 'stroke-[2.5] text-[#15803D]' : 'stroke-[1.8]'
            }`}
          />
          <span className="text-[10px] mt-0.5 tracking-tight">Reservasi</span>
        </button>

        <button
          type="button"
          onClick={() => handleNavClick('map')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[54px] ${
            currentPage === 'map' && !isMenuOpen
              ? 'text-[#0284C7] font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
        >
          <MapPin
            className={`w-5 h-5 ${currentPage === 'map' && !isMenuOpen ? 'stroke-[2.5]' : 'stroke-[1.8]'}`}
          />
          <span className="text-[10px] mt-0.5 tracking-tight">Peta</span>
        </button>

        {isAdmin ? (
          <button
            type="button"
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[54px] relative ${
              isNotificationOpen
                ? 'text-[#0F766E] font-bold'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
            aria-label="Notifikasi"
          >
            <div className="relative">
              <Bell className={`w-5 h-5 ${isNotificationOpen ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-rose-500 text-white text-[9px] font-extrabold px-1 min-w-[14px] h-[14px] rounded-full flex items-center justify-center font-mono">
                  {unreadNotificationsCount}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight">Notif</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFavoritesClick}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[54px] relative ${
              currentPage === 'profile' && !isMenuOpen
                ? 'text-rose-600 font-bold'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
            aria-label="Favorit"
          >
            <div className="relative">
              <Heart
                className={`w-5 h-5 ${
                  currentPage === 'profile' && !isMenuOpen ? 'stroke-[2.5] fill-rose-600 text-rose-600' : 'stroke-[1.8]'
                }`}
              />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-rose-500 text-white text-[9px] font-extrabold px-1 min-w-[14px] h-[14px] rounded-full flex items-center justify-center font-mono">
                  {favoritesCount}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight">Favorit</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenMenu}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[54px] ${
            isMenuOpen ? 'text-[#0F766E] font-bold' : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
          aria-label="Buka Menu Lengkap"
        >
          <Menu className={`w-5 h-5 ${isMenuOpen ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
          <span className="text-[10px] mt-0.5 tracking-tight">Menu</span>
        </button>
      </div>
    </nav>
  );
};
