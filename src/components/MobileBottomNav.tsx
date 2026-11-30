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
    setIsNotificationOpen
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
  const isAdminView = currentPage === 'admin';
  const isAdmin = isAdminView || (currentUser && currentUser.role === 'admin');

  return (
    <nav 
      aria-label="Navigasi Bawah Mobile" 
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {/* 1. Home */}
        <button
          onClick={() => handleNavClick('home')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[56px] ${
            currentPage === 'home' && !isMenuOpen
              ? 'text-blue-600 font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
        >
          <div className="relative">
            <Compass className={`w-5 h-5 ${currentPage === 'home' && !isMenuOpen ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            {currentPage === 'home' && !isMenuOpen && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-600" />
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Home</span>
        </button>

        {/* 2. Jelajahi */}
        <button
          onClick={() => handleNavClick('explore')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[56px] ${
            currentPage === 'explore' && !isMenuOpen
              ? 'text-blue-600 font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
        >
          <div className="relative">
            <Search className={`w-5 h-5 ${currentPage === 'explore' && !isMenuOpen ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            {currentPage === 'explore' && !isMenuOpen && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-600" />
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Jelajahi</span>
        </button>

        {/* 3. Booking */}
        <button
          onClick={() => handleNavClick('booking')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer min-w-[52px] ${
            currentPage === 'booking' && !isMenuOpen
              ? 'text-emerald-600 font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
        >
          <div className="relative">
            <Ticket className={`w-5 h-5 ${currentPage === 'booking' && !isMenuOpen ? 'stroke-[2.5] text-emerald-600' : 'stroke-[1.8]'}`} />
            {currentPage === 'booking' && !isMenuOpen && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-600" />
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Booking</span>
        </button>

        {/* 4. Peta */}
        <button
          onClick={() => handleNavClick('map')}

          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[56px] ${
            currentPage === 'map' && !isMenuOpen
              ? 'text-blue-600 font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
        >
          <div className="relative">
            <MapPin className={`w-5 h-5 ${currentPage === 'map' && !isMenuOpen ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            {currentPage === 'map' && !isMenuOpen && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-600" />
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Peta</span>
        </button>

        {/* 4. Favorit (User) / Notifikasi (Admin) */}
        {isAdmin ? (
          <button
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[56px] relative ${
              isNotificationOpen
                ? 'text-blue-600 font-bold'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
            aria-label="Lihat Notifikasi Admin"
          >
            <div className="relative">
              <Bell className={`w-5 h-5 ${isNotificationOpen ? 'stroke-[2.5] text-blue-600' : 'stroke-[1.8]'}`} />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-blue-600 text-white text-[9px] font-extrabold px-1 min-w-[14px] h-[14px] rounded-full flex items-center justify-center font-mono">
                  {unreadNotificationsCount}
                </span>
              )}
              {isNotificationOpen && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-600" />
              )}
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight">Notifikasi</span>
          </button>
        ) : (
          <button
            onClick={handleFavoritesClick}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[56px] relative ${
              currentPage === 'profile' && !isMenuOpen
                ? 'text-blue-600 font-bold'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
            aria-label="Lihat Tempat Favorit"
          >
            <div className="relative">
              <Heart className={`w-5 h-5 ${currentPage === 'profile' && !isMenuOpen ? 'stroke-[2.5] fill-blue-600 text-blue-600' : 'stroke-[1.8]'}`} />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-rose-500 text-white text-[9px] font-extrabold px-1 min-w-[14px] h-[14px] rounded-full flex items-center justify-center font-mono">
                  {favoritesCount}
                </span>
              )}
              {currentPage === 'profile' && !isMenuOpen && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-600" />
              )}
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight">Favorit</span>
          </button>
        )}

        {/* 5. Menu / Lebih Banyak */}
        <button
          onClick={onOpenMenu}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[56px] ${
            isMenuOpen
              ? 'text-blue-600 font-bold'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
          aria-label="Buka Menu Lengkap"
        >
          <div className="relative">
            <Menu className={`w-5 h-5 ${isMenuOpen ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            {isMenuOpen && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-600" />
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Menu</span>
        </button>
      </div>
    </nav>
  );
};
