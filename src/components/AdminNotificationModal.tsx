import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Bell,
  X,
  CheckCheck,
  MessageSquare,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Clock,
  CheckCircle2,
  Sparkles,
  Heart,
  Compass,
  Ticket
} from 'lucide-react';

export const AdminNotificationModal: React.FC = () => {
  const {
    isNotificationOpen,
    setIsNotificationOpen,
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    setCurrentPage,
    setAdminActiveTab,
    openNotificationTarget,
    currentUser,
    currentPage,
    places
  } = useApp();

  const isAdmin = currentPage === 'admin' || currentUser?.role === 'admin';
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'booking' | 'review' | 'place' | 'recommendation'>('all');

  useEffect(() => {
    if (!isNotificationOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsNotificationOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNotificationOpen, setIsNotificationOpen]);

  useEffect(() => {
    if (!isAdmin && (activeFilter === 'review' || activeFilter === 'place')) {
      setActiveFilter('all');
    }
  }, [isAdmin, activeFilter]);

  if (!isNotificationOpen) return null;

  const filteredNotifications = notifications.filter((notif) => {
    if (activeFilter === 'unread') return !notif.isRead;
    if (activeFilter === 'booking') return notif.type === 'booking';
    if (activeFilter === 'review') return notif.type === 'review' || notif.type === 'like';
    if (activeFilter === 'place') return notif.type === 'place';
    if (activeFilter === 'recommendation') return notif.type === 'recommendation';
    return true;
  });

  const getActionLabel = (notif: typeof notifications[0]) => {
    if (notif.linkBookingId || notif.type === 'booking') {
      return isAdmin ? 'Kelola Booking Ini' : 'Lihat Status Booking';
    }
    if (notif.linkTab === 'reviews' || notif.type === 'review') {
      return 'Buka Moderasi Review';
    }
    if (notif.linkTab === 'places' || (notif.type === 'place' && !notif.linkPlaceId)) {
      return 'Tinjau Tempat Draf';
    }
    if (notif.linkPlaceId) {
      return 'Buka Tempat Ini';
    }
    if (isAdmin) {
      return 'Buka di Pusat Notifikasi';
    }
    return 'Lihat Detail';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={() => setIsNotificationOpen(false)}
    >
      <div
        className="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="notif-modal-title"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#15803D] text-white flex items-center justify-center shadow-xs">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="notif-modal-title" className="text-sm font-bold text-[#0B2545]">
                  {isAdmin ? 'Notifikasi Sistem Admin' : 'Pemberitahuan & Aktivitas Kota'}
                </h3>
                {unreadNotificationsCount > 0 && (
                  <span className="bg-[#15803D] text-white text-[10px] font-bold px-2 py-0.5 rounded-full font-mono tabular-nums">
                    {unreadNotificationsCount} Baru
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isAdmin
                  ? 'Permintaan booking, ulasan warga, draf tempat publik, dan moderasi kota.'
                  : 'Status reservasi booking dan rekomendasi destinasi pilihan di Jakarta.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {unreadNotificationsCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsAsRead}
                className="text-xs font-semibold text-[#0F766E] hover:text-[#15803D] bg-emerald-50 hover:bg-emerald-100/80 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Tandai semua notifikasi sudah dibaca"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Tandai Dibaca</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsNotificationOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              aria-label="Tutup notifikasi"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 py-2.5 border-b border-slate-100 bg-white flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-[#062C2B] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Semua ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('unread')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === 'unread'
                ? 'bg-[#15803D] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Belum Dibaca ({unreadNotificationsCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('booking')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === 'booking'
                ? 'bg-teal-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {isAdmin ? 'Booking Masuk' : 'Booking'}
          </button>
          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={() => setActiveFilter('review')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeFilter === 'review'
                    ? 'bg-amber-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Ulasan Masuk
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('place')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeFilter === 'place'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Draf Tempat
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setActiveFilter('recommendation')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeFilter === 'recommendation'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Rekomendasi
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="overflow-y-auto flex-1 divide-y divide-slate-100 p-2 sm:p-3 space-y-1">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notif) => {
              const isBooking = notif.type === 'booking';
              const isReview = notif.type === 'review';
              const isLike = notif.type === 'like';
              const isPlace = notif.type === 'place';
              const isRec = notif.type === 'recommendation';

              return (
                <div
                  key={notif.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openNotificationTarget(notif)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openNotificationTarget(notif);
                    }
                  }}
                  className={`p-3.5 rounded-xl transition-all cursor-pointer flex gap-3.5 group focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
                    !notif.isRead
                      ? 'bg-blue-50/50 hover:bg-blue-50 border border-blue-100/70'
                      : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-xs shadow-2xs ${
                      isBooking
                        ? 'bg-teal-100 text-teal-700'
                        : isLike
                        ? 'bg-rose-100 text-rose-600'
                        : isReview
                        ? 'bg-amber-100 text-amber-700'
                        : isPlace
                        ? 'bg-emerald-100 text-emerald-700'
                        : isRec
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {isBooking ? (
                      <Ticket className="w-4 h-4" />
                    ) : isLike ? (
                      <Heart className="w-4 h-4 fill-rose-600" />
                    ) : isReview ? (
                      <MessageSquare className="w-4 h-4" />
                    ) : isPlace ? (
                      <MapPin className="w-4 h-4" />
                    ) : isRec ? (
                      <Sparkles className="w-4 h-4" />
                    ) : (
                      <ShieldCheck className="w-4 h-4" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {notif.title}
                        </span>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono shrink-0">
                        <Clock className="w-3 h-3" />
                        <span>{notif.time}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 mt-1 leading-relaxed line-clamp-2">
                      {notif.message}
                    </p>

                    <div className="mt-2.5 flex items-center gap-3">
                      <span className="text-[11px] font-bold text-blue-600 group-hover:text-blue-700 flex items-center gap-1">
                        <span>{getActionLabel(notif)}</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                      {!notif.isRead && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            markNotificationAsRead(notif.id);
                          }}
                          className="text-[11px] text-slate-400 hover:text-slate-700 font-medium cursor-pointer"
                        >
                          Tandai dibaca
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center px-4 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              </div>
              <h4 className="text-xs font-bold text-slate-900">
                Tidak ada notifikasi pada filter ini
              </h4>
              <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                {isAdmin
                  ? 'Semua pembaruan sistem dan aktivitas ulasan sudah tertangani dengan baik.'
                  : 'Kamu sudah membaca semua pemberitahuan dan rekomendasi kota terbaru.'}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-xs text-slate-500">
          {isAdmin ? (
            <>
              <div className="flex items-center gap-2 text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>Sesi {currentUser?.name || 'Admin'} Aktif</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsNotificationOpen(false);
                  setAdminActiveTab('notifications');
                  setCurrentPage('admin');
                }}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
              >
                Buka Pusat Notifikasi Admin →
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-[11px]">
                <Compass className="w-3.5 h-3.5 text-blue-600" />
                <span>{places.length} Titik Destinasi Publik Jakarta</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsNotificationOpen(false);
                  setCurrentPage('explore');
                }}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
              >
                Jelajahi Tempat Menarik →
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
