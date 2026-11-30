import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PlaceCard } from '../components/PlaceCard';
import { 
  User, 
  Heart, 
  History, 
  MessageSquare, 
  LogOut, 
  ShieldCheck, 
  Star, 
  MapPin, 
  Trash2,
  ExternalLink,
  Briefcase,
  Bell,
  Ticket
} from 'lucide-react';

export const ProfileView: React.FC = () => {
  const { 
    currentUser, 
    places, 
    reviews, 
    logoutUser, 
    openAuthModal, 
    openPlaceDetail, 
    toggleFavorite,
    notifications,
    unreadNotificationsCount,
    setIsNotificationOpen,
    bookings,
    setCurrentPage,
    changeUserPassword,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'favorites' | 'history' | 'reviews' | 'bookings'>('favorites');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Silakan Masuk untuk Mengakses Profil
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Masuk untuk melihat daftar tempat favorit yang telah kamu simpan, riwayat pencarian, serta ulasan yang pernah kamu berikan.
        </p>
        <button
          onClick={() => openAuthModal('login')}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors"
        >
          Masuk ke Akun
        </button>
      </div>
    );
  }

  // Favorited places
  const favoritePlaces = places.filter((p) => currentUser.favorites.includes(p.id));

  // Recently viewed places
  const historyPlaces = (currentUser.history || [])
    .map((id) => places.find((p) => p.id === id))
    .filter((p): p is typeof places[0] => Boolean(p));

  // User's reviews
  const userReviews = reviews.filter((r) => r.userId === currentUser.id);

  // User's bookings
  const userBookings = bookings.filter((b) => b.userId === currentUser.id || b.userEmail === currentUser.email);
  const activeBookingsCount = userBookings.filter((b) =>
    ['belum_dibooking', 'sedang_diproses', 'sudah_dibooking', 'menunggu_konfirmasi', 'dikonfirmasi'].includes(b.status)
  ).length;

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw.trim().length < 6) {
      showToast('Kata sandi baru minimal 6 karakter.', 'warning');
      return;
    }
    setPwSaving(true);
    try {
      await changeUserPassword(currentPw, newPw.trim());
      setCurrentPw('');
      setNewPw('');
      setShowPasswordForm(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui kata sandi.', 'error');
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      {/* User Information Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 md:gap-6">
        <div className="flex items-center gap-3.5 sm:gap-4 w-full md:w-auto">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xl sm:text-2xl font-bold shadow-md shrink-0">
            {currentUser.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">
                {currentUser.name}
              </h1>
              {currentUser.role === 'admin' ? (
                <span className="px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-bold bg-blue-100 text-blue-800 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Admin
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-medium bg-slate-100 text-slate-700">
                  Warga Terverifikasi
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">{currentUser.email}</p>
            {currentUser.occupation && (
              <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5 font-medium truncate">
                <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{currentUser.occupation}</span>
              </p>
            )}
          </div>
        </div>

        {/* Action button */}
        <div className="w-full md:w-auto pt-3 border-t border-slate-100 md:border-0 md:pt-0 flex items-center justify-end gap-2.5 flex-wrap">
          {currentUser.role !== 'admin' && (
            <button
              type="button"
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              Ubah Sandi
            </button>
          )}
          <button
            onClick={() => setIsNotificationOpen(true)}
            className="px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100/80 border border-blue-200/80 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5 text-blue-600" />
            <span>Notifikasi</span>
            {unreadNotificationsCount > 0 && (
              <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono ml-0.5">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
          <button
            onClick={logoutUser}
            className="px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </div>

      {showPasswordForm && currentUser.role !== 'admin' && (
        <form
          onSubmit={handlePasswordChange}
          className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 max-w-lg"
        >
          <h3 className="text-sm font-bold text-slate-900">Ubah Kata Sandi Akun</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="password"
              required
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              placeholder="Kata sandi saat ini"
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              placeholder="Kata sandi baru (min. 6)"
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={pwSaving}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
            >
              {pwSaving ? 'Menyimpan...' : 'Simpan Sandi Baru'}
            </button>
            <button
              type="button"
              onClick={() => setShowPasswordForm(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Profile Metric Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
        <div 
          onClick={() => setActiveTab('bookings')}
          className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'bookings' 
              ? 'bg-emerald-50/70 border-emerald-400 shadow-xs' 
              : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/20'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-bold text-slate-700 truncate">Booking Saya</span>
            <Ticket className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums flex items-center justify-between">
            <span>{userBookings.length}</span>
            {activeBookingsCount > 0 && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-full font-mono">
                {activeBookingsCount} Aktif
              </span>
            )}
          </div>
        </div>

        <div 
          onClick={() => setActiveTab('favorites')}
          className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'favorites' 
              ? 'bg-blue-50/70 border-blue-300 shadow-xs' 
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">Favorit</span>
            <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-500 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
            {currentUser.favorites.length}
          </div>
        </div>

        <div 
          onClick={() => setActiveTab('history')}
          className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'history' 
              ? 'bg-blue-50/70 border-blue-300 shadow-xs' 
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">Riwayat</span>
            <History className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
            {historyPlaces.length}
          </div>
        </div>

        <div 
          onClick={() => setActiveTab('reviews')}
          className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'reviews' 
              ? 'bg-blue-50/70 border-blue-300 shadow-xs' 
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">Ulasan</span>
            <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
            {userReviews.length}
          </div>
        </div>
      </div>

      {/* Tab Panels */}
      <div className="space-y-6">
        {/* Tab 1: Tempat Favorit */}
        {activeTab === 'favorites' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Daftar Tempat Favorit Saya ({favoritePlaces.length})
              </h3>
            </div>

            {favoritePlaces.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoritePlaces.map((place) => (
                  <PlaceCard key={place.id} place={place} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                <Heart className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">Belum ada tempat favorit</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Jelajahi direktori dan klik tombol hati pada tempat yang ingin kamu simpan.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Riwayat Dilihat */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Riwayat Tempat Terakhir Dilihat ({historyPlaces.length})
              </h3>
            </div>

            {historyPlaces.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {historyPlaces.map((place) => (
                  <PlaceCard key={place.id} place={place} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                <History className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">Belum ada riwayat tempat</p>
                <p className="text-xs text-slate-500">
                  Tempat yang kamu buka detailnya akan otomatis tersimpan di sini.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Ulasan Saya */}
        {activeTab === 'reviews' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Ulasan yang Pernah Diberikan ({userReviews.length})
              </h3>
            </div>

            {userReviews.length > 0 ? (
              <div className="space-y-3">
                {userReviews.map((rev) => {
                  const place = places.find((p) => p.id === rev.placeId);
                  return (
                    <div 
                      key={rev.id}
                      className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <button
                            onClick={() => place && openPlaceDetail(place.id)}
                            className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors flex items-center gap-1.5"
                          >
                            <span>{place ? place.name : 'Tempat Publik'}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                          </button>
                          <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                            <span>{rev.date}</span>
                            {rev.visitType && (
                              <>
                                <span>•</span>
                                <span className="text-blue-600 font-medium">{rev.visitType}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-amber-500">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                        "{rev.comment}"
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">Belum pernah menulis ulasan</p>
                <p className="text-xs text-slate-500">
                  Bagikan pengalamanmu di halaman detail tempat untuk membantu warga lainnya.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Booking Saya */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Riwayat & Status Reservasi Saya ({userBookings.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pantau tiket, waktu kunjungan, dan status persetujuan dari pengelola tempat.
                </p>
              </div>
              <button
                onClick={() => setCurrentPage('my-bookings')}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>Buka Layanan Booking Lengkap</span>
              </button>
            </div>

            {userBookings.length > 0 ? (
              <div className="space-y-3">
                {userBookings.map((bkg) => (
                  <div 
                    key={bkg.id}
                    className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-emerald-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                        <Ticket className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {bkg.bookingCode}
                          </span>
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {bkg.placeName}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                          <span>📅 {bkg.visitDate}</span>
                          <span>⏰ {bkg.timeSlot}</span>
                          <span>👥 {bkg.visitorCount} Pengunjung</span>
                          <span className="font-semibold text-slate-700">
                            {bkg.totalPrice === 0 ? 'Gratis' : `Rp ${bkg.totalPrice.toLocaleString('id-ID')}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap shrink-0">
                      {(bkg.status === 'sudah_dibooking' || bkg.status === 'dikonfirmasi') && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          ✅ Sudah Dibooking
                        </span>
                      )}
                      {bkg.status === 'sedang_diproses' && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200">
                          🔄 Sedang Diproses
                        </span>
                      )}
                      {(bkg.status === 'belum_dibooking' || bkg.status === 'menunggu_konfirmasi') && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          ⏳ Belum Dibooking
                        </span>
                      )}
                      {bkg.status === 'ditolak' && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          ❌ Ditolak
                        </span>
                      )}
                      {bkg.status === 'dibatalkan' && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          ⚠️ Dibatalkan
                        </span>
                      )}
                      {bkg.status === 'selesai' && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          ✔️ Selesai
                        </span>
                      )}
                      <button
                        onClick={() => setCurrentPage('my-bookings')}
                        className="px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      >
                        Detail Tiket →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                <Ticket className="w-10 h-10 text-emerald-400 mx-auto" />
                <p className="text-sm font-bold text-slate-800">Belum Ada Pemesanan</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Kamu belum melakukan reservasi kunjungan tempat di Javera. Temukan tempat favoritmu dan atur jadwal kunjungan sekarang!
                </p>
                <button
                  onClick={() => setCurrentPage('booking')}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Jelajahi Tempat Reservasi
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
