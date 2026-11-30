import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BookingRecord, BookingStatus } from '../types';
import {
  Ticket,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  AlertCircle,
  Clock3,
  XCircle,
  ChevronRight,
  Printer,
  QrCode,
  Search,
  FileText,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Compass,
  RefreshCw,
  Wallet,
  Building2,
  X,
} from 'lucide-react';

interface BookingVenueThumbProps {
  src?: string;
  alt: string;
  category: string;
}

const BookingVenueThumb: React.FC<BookingVenueThumbProps> = ({ src, alt, category }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  if (!src || imgFailed) {
    return (
      <div className="w-24 h-[76px] sm:w-28 sm:h-[84px] rounded-xl bg-gradient-to-br from-slate-100 via-blue-50 to-teal-50 border border-slate-200/80 flex flex-col items-center justify-center gap-1 shrink-0 text-teal-700 px-2 text-center">
        <Building2 className="w-5 h-5 text-teal-600/80" />
        <span className="text-[10px] font-semibold capitalize truncate max-w-full">
          {category}
        </span>
      </div>
    );
  }

  return (
    <div className="w-24 h-[76px] sm:w-28 sm:h-[84px] rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};

const formatShortDate = (dateStr: string): string => {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const MyBookingsView: React.FC = () => {
  const {
    bookings,
    places,
    currentUser,
    cancelBooking,
    openAuthModal,
    openPlaceDetail,
    openBookingModal,
    setCurrentPage,
    selectedBookingId,
    setSelectedBookingId,
    switchRole,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'all' | 'belum_dibooking' | 'sedang_diproses' | 'sudah_dibooking' | 'riwayat'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDetailBooking, setActiveDetailBooking] = useState<BookingRecord | null>(() => {
    if (selectedBookingId) {
      return bookings.find((b) => b.id === selectedBookingId) || null;
    }
    return null;
  });

  // Cancel dialog state
  const [bookingToCancel, setBookingToCancel] = useState<BookingRecord | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    if (selectedBookingId) {
      const target = bookings.find((b) => b.id === selectedBookingId);
      if (target) {
        setActiveDetailBooking(target);
      }
      setSelectedBookingId(null);
    }
  }, [selectedBookingId, bookings, setSelectedBookingId]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (bookingToCancel) setBookingToCancel(null);
        else if (activeDetailBooking) setActiveDetailBooking(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [bookingToCancel, activeDetailBooking]);

  const placeImageLookup = useMemo(() => {
    const map = new Map<string, string>();
    places.forEach((p) => {
      if (p.imageUrl) map.set(p.id, p.imageUrl);
    });
    return map;
  }, [places]);

  // If user is not logged in, prompt to log in
  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
          <Ticket className="w-8 h-8" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
          Silakan Masuk untuk Mengakses Booking Saya
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
          Masuk ke akun Javera untuk memantau status reservasi tempat, melihat e-tiket kunjungan, serta mengelola jadwal kedatangan Anda.
        </p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
          >
            Masuk ke Akun
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage('booking')}
            className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Jelajahi Tempat Booking
          </button>
        </div>
      </div>
    );
  }

  // Filter bookings for current logged-in user only
  const userBookings = useMemo(() => {
    return bookings.filter((b) => b.userId === currentUser.id || b.userEmail === currentUser.email);
  }, [bookings, currentUser]);

  // Counters for tabs
  const belumCount = useMemo(() => {
    return userBookings.filter(
      (b) => b.status === 'belum_dibooking' || b.status === 'menunggu_konfirmasi'
    ).length;
  }, [userBookings]);

  const prosesCount = useMemo(() => {
    return userBookings.filter((b) => b.status === 'sedang_diproses').length;
  }, [userBookings]);

  const sudahCount = useMemo(() => {
    return userBookings.filter(
      (b) => b.status === 'sudah_dibooking' || b.status === 'dikonfirmasi'
    ).length;
  }, [userBookings]);

  const riwayatCount = useMemo(() => {
    return userBookings.filter((b) => ['selesai', 'ditolak', 'dibatalkan'].includes(b.status))
      .length;
  }, [userBookings]);

  // Tab filtering
  const filteredBookings = useMemo(() => {
    return userBookings.filter((b) => {
      if (
        activeTab === 'belum_dibooking' &&
        b.status !== 'belum_dibooking' &&
        b.status !== 'menunggu_konfirmasi'
      )
        return false;
      if (activeTab === 'sedang_diproses' && b.status !== 'sedang_diproses') return false;
      if (
        activeTab === 'sudah_dibooking' &&
        b.status !== 'sudah_dibooking' &&
        b.status !== 'dikonfirmasi'
      )
        return false;
      if (activeTab === 'riwayat' && !['selesai', 'ditolak', 'dibatalkan'].includes(b.status))
        return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = b.bookingCode.toLowerCase().includes(q);
        const matchPlace = b.placeName.toLowerCase().includes(q);
        const matchRegion = b.placeRegion.toLowerCase().includes(q);
        if (!matchCode && !matchPlace && !matchRegion) return false;
      }

      return true;
    });
  }, [userBookings, activeTab, searchQuery]);

  // Semantic status label
  const renderStatusIndicator = (status: BookingStatus) => {
    switch (status) {
      case 'belum_dibooking':
      case 'menunggu_konfirmasi':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 whitespace-nowrap shrink-0">
            <Clock3 className="w-3.5 h-3.5 text-amber-600" />
            <span>Belum Dibooking</span>
          </span>
        );
      case 'sedang_diproses':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 whitespace-nowrap shrink-0">
            <RefreshCw className="w-3.5 h-3.5 text-sky-600 animate-spin-reverse" />
            <span>Sedang Diproses</span>
          </span>
        );
      case 'sudah_dibooking':
      case 'dikonfirmasi':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Sudah Dibooking</span>
          </span>
        );
      case 'ditolak':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 whitespace-nowrap shrink-0">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            <span>Ditolak Admin</span>
          </span>
        );
      case 'dibatalkan':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-700 whitespace-nowrap shrink-0">
            <AlertCircle className="w-3.5 h-3.5 text-orange-600" />
            <span>Dibatalkan</span>
          </span>
        );
      case 'selesai':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 whitespace-nowrap shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
            <span>Selesai</span>
          </span>
        );
      default:
        return null;
    }
  };

  const handleConfirmCancel = () => {
    if (bookingToCancel) {
      cancelBooking(bookingToCancel.id, cancelReason.trim() || 'Dibatalkan oleh pemesan');
      if (activeDetailBooking?.id === bookingToCancel.id) {
        setActiveDetailBooking({
          ...activeDetailBooking,
          status: 'dibatalkan',
        });
      }
      setBookingToCancel(null);
      setCancelReason('');
    }
  };

  const handleOpenGoogleMaps = (booking: BookingRecord) => {
    const query = encodeURIComponent(`${booking.placeName}, ${booking.placeAddress}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Ticket className="w-4 h-4 text-emerald-400" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Booking Saya
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
            Pantau status formulir reservasi, rincian biaya, dan e-tiket kunjungan Anda di Jakarta.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openBookingModal()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Isi Formulir Booking Baru</span>
        </button>
      </div>

      {/* Helper Banner for Switching to Admin */}
      {(belumCount > 0 || prosesCount > 0) && (
        <div className="bg-slate-50 border border-slate-200 px-5 py-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="text-xs">
              <p className="font-bold text-slate-900">
                {belumCount + prosesCount} booking menunggu verifikasi admin
              </p>
              <p className="text-slate-500 mt-0.5">
                Ingin memproses atau menyetujui permohonan ini? Buka panel{' '}
                <span className="font-mono font-semibold text-slate-700">admin@javera.id</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchRole('admin')}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Beralih ke admin@javera.id</span>
          </button>
        </div>
      )}

      {/* Tabs & Search Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
          {[
            { id: 'all' as const, label: `Semua (${userBookings.length})` },
            { id: 'belum_dibooking' as const, label: `Belum Dibooking (${belumCount})` },
            { id: 'sedang_diproses' as const, label: `Diproses (${prosesCount})` },
            { id: 'sudah_dibooking' as const, label: `Sudah Dibooking (${sudahCount})` },
            { id: 'riwayat' as const, label: `Riwayat (${riwayatCount})` },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode booking atau nama tempat..."
            className="w-full pl-8 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Hapus pencarian"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Bookings List Cards */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Ticket className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              Belum ada booking pada kategori ini
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Anda belum memiliki permintaan reservasi pada filter ini. Temukan tempat favorit di Jakarta dan isi formulir kunjunganmu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCurrentPage('booking')}
            className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
          >
            Jelajahi Tempat & Booking
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((bkg) => {
            const canCancel = [
              'belum_dibooking',
              'menunggu_konfirmasi',
              'sedang_diproses',
              'sudah_dibooking',
              'dikonfirmasi',
            ].includes(bkg.status);

            const resolvedImage = placeImageLookup.get(bkg.placeId) || bkg.placeImageUrl;

            const verificationTone =
              bkg.status === 'sudah_dibooking' || bkg.status === 'dikonfirmasi'
                ? 'bg-emerald-50/55 text-emerald-900'
                : bkg.status === 'sedang_diproses'
                ? 'bg-sky-50/55 text-sky-900'
                : bkg.status === 'belum_dibooking' || bkg.status === 'menunggu_konfirmasi'
                ? 'bg-amber-50/55 text-amber-900'
                : bkg.status === 'ditolak'
                ? 'bg-rose-50/65 text-rose-900'
                : 'bg-slate-50 text-slate-700';

            return (
              <article
                key={bkg.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300/80 transition-all overflow-hidden"
              >
                {/* 1. Header Strip: Clean Unboxed Code + Metadata | Status */}
                <div className="px-5 sm:px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-bold text-slate-900 tracking-tight tabular-nums">
                      {bkg.bookingCode}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="tabular-nums">Dibuat {formatShortDate(bkg.createdAt)}</span>
                    {bkg.originRegion && bkg.distanceKm !== undefined && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 hidden sm:inline">
                          ·
                        </span>
                        <span className="hidden sm:inline text-slate-600 tabular-nums">
                          {bkg.originRegion} → {bkg.placeRegion} ({bkg.distanceKm} km)
                        </span>
                      </>
                    )}
                  </div>

                  <div>{renderStatusIndicator(bkg.status)}</div>
                </div>

                {/* 2. Main Structured 3-Zone Card Body */}
                <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-6">
                  {/* Zone 1: Thumbnail + Destination Details */}
                  <div className="flex-1 min-w-0 flex items-start sm:items-center gap-4">
                    <BookingVenueThumb
                      src={resolvedImage}
                      alt={bkg.placeName}
                      category={bkg.placeCategory}
                    />

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                        <span className="capitalize">{bkg.placeCategory}</span>
                        <span aria-hidden="true" className="text-teal-300">
                          ·
                        </span>
                        <span>{bkg.placeRegion}</span>
                      </div>

                      <h3
                        onClick={() => openPlaceDetail(bkg.placeId)}
                        className="text-sm sm:text-base font-bold text-slate-900 hover:text-blue-700 transition-colors leading-snug line-clamp-2 cursor-pointer"
                        title={bkg.placeName}
                      >
                        {bkg.placeName}
                      </h3>

                      <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{bkg.placeAddress}</span>
                      </p>
                    </div>
                  </div>

                  {/* Zone 2: Schedule, Visitors & Payment Method */}
                  <div className="lg:w-[290px] shrink-0 lg:pl-6 lg:border-l border-slate-100 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 text-slate-800 font-semibold tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{formatShortDate(bkg.visitDate)}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="truncate font-medium text-slate-600">{bkg.timeSlot}</span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-600">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate tabular-nums">
                        {bkg.visitorCount} Pengunjung · {bkg.selectedService}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-600">
                      <Wallet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {bkg.paymentMethod ||
                          (bkg.isFree ? 'Gratis (Lokasi Dekat)' : 'Pembayaran Terverifikasi')}
                      </span>
                    </div>
                  </div>

                  {/* Zone 3: Total Cost + Single-Line Action Controls */}
                  <div className="lg:w-[220px] shrink-0 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="lg:text-right">
                      <span className="text-[11px] font-medium text-slate-400 block">
                        Total Biaya
                      </span>
                      <span
                        className={`text-base font-extrabold font-mono tabular-nums ${
                          bkg.isFree ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {bkg.isFree ? 'Gratis' : `Rp ${bkg.totalPrice.toLocaleString('id-ID')}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => {
                            setBookingToCancel(bkg);
                            setCancelReason('');
                          }}
                          className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Batalkan
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveDetailBooking(bkg)}
                        className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-blue-700 rounded-xl transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>Lihat Tiket</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3. Flush Bottom Admin Verification Strip (No nested boxes) */}
                <div
                  className={`px-5 sm:px-6 py-3 border-t border-slate-100 flex items-start sm:items-center gap-2.5 text-xs ${verificationTone}`}
                >
                  <div className="shrink-0 mt-0.5 sm:mt-0">
                    {(bkg.status === 'sudah_dibooking' || bkg.status === 'dikonfirmasi') && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                    {bkg.status === 'sedang_diproses' && (
                      <RefreshCw className="w-4 h-4 text-sky-600 animate-spin-reverse" />
                    )}
                    {(bkg.status === 'belum_dibooking' ||
                      bkg.status === 'menunggu_konfirmasi') && (
                      <Clock3 className="w-4 h-4 text-amber-600" />
                    )}
                    {bkg.status === 'ditolak' && <XCircle className="w-4 h-4 text-rose-600" />}
                    {bkg.status === 'dibatalkan' && (
                      <AlertCircle className="w-4 h-4 text-orange-600" />
                    )}
                    {bkg.status === 'selesai' && (
                      <ShieldCheck className="w-4 h-4 text-slate-500" />
                    )}
                  </div>

                  <p className="leading-relaxed">
                    <span className="font-bold">
                      {(bkg.status === 'sudah_dibooking' || bkg.status === 'dikonfirmasi') &&
                        'Disetujui Admin Javera:'}
                      {bkg.status === 'sedang_diproses' && 'Sedang Diverifikasi Admin:'}
                      {(bkg.status === 'belum_dibooking' ||
                        bkg.status === 'menunggu_konfirmasi') &&
                        'Menunggu Konfirmasi Admin:'}
                      {bkg.status === 'ditolak' && 'Permohonan Ditolak:'}
                      {bkg.status === 'dibatalkan' && 'Reservasi Dibatalkan:'}
                      {bkg.status === 'selesai' && 'Kunjungan Selesai:'}
                    </span>{' '}
                    <span className="opacity-90">
                      {(bkg.status === 'sudah_dibooking' || bkg.status === 'dikonfirmasi') &&
                        'E-Tiket Anda aktif dan siap ditunjukkan di lokasi.'}
                      {bkg.status === 'sedang_diproses' &&
                        'Admin sedang memeriksa formulir dan ketersediaan kuota tempat.'}
                      {(bkg.status === 'belum_dibooking' ||
                        bkg.status === 'menunggu_konfirmasi') &&
                        'Formulir telah diterima sistem dan menunggu antrean konfirmasi admin.'}
                      {bkg.status === 'ditolak' &&
                        (bkg.rejectionReason ||
                          'Mohon maaf, slot pada tanggal yang dipilih belum tersedia.')}
                      {bkg.status === 'dibatalkan' &&
                        (bkg.rejectionReason || 'Permintaan reservasi ini telah dibatalkan.')}
                      {bkg.status === 'selesai' &&
                        'Terima kasih telah berkunjung menggunakan layanan Javera.'}
                    </span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: DETAIL BOOKING & E-TIKET DIGITAL                                 */}
      {/* ========================================================================= */}
      {activeDetailBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
          onClick={() => setActiveDetailBooking(null)}
        >
          <div
            className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {/* Ticket Header */}
            <div className="p-5 sm:p-6 bg-gradient-to-r from-blue-700 via-teal-700 to-emerald-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center text-white border border-white/20">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider block">
                    E-Tiket Kunjungan Resmi Javera
                  </span>
                  <h3 className="text-base font-extrabold text-white leading-snug">
                    {activeDetailBooking.placeName}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveDetailBooking(null)}
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                aria-label="Tutup tiket"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ticket Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* Status Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div>
                  <span className="text-[11px] text-slate-500 font-medium block">
                    Kode Booking Digital
                  </span>
                  <span className="text-lg font-black text-blue-700 font-mono tracking-wider tabular-nums">
                    {activeDetailBooking.bookingCode}
                  </span>
                </div>
                <div>{renderStatusIndicator(activeDetailBooking.status)}</div>
              </div>

              {/* QR Mockup & Barcode Graphic */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center justify-center gap-3 text-center">
                <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs">
                  <QrCode className="w-24 h-24 text-slate-900" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-800 tracking-wider font-mono">
                    {activeDetailBooking.bookingCode}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Tunjukkan kode QR ini kepada petugas atau pengelola kawasan saat tiba.
                  </p>
                </div>
              </div>

              {/* Details List */}
              <div className="space-y-3 text-xs">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span>Informasi Pemesanan</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <div>
                    <span className="text-slate-500 block">Nama Pemesan:</span>
                    <span className="font-semibold text-slate-900">
                      {activeDetailBooking.userName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Kontak / WhatsApp:</span>
                    <span className="font-semibold text-slate-900 font-mono tabular-nums">
                      {activeDetailBooking.userPhone}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Umur & Jenis Kelamin:</span>
                    <span className="font-semibold text-slate-900">
                      {activeDetailBooking.userAge ? `${activeDetailBooking.userAge} Tahun` : '-'} ·{' '}
                      {activeDetailBooking.userGender || '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Alamat Gmail:</span>
                    <span className="font-semibold text-slate-900 break-all">
                      {activeDetailBooking.userEmail}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Layanan Dipesan:</span>
                    <span className="font-semibold text-slate-900">
                      {activeDetailBooking.selectedService}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Tanggal Kunjungan:</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatShortDate(activeDetailBooking.visitDate)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Sesi / Jam:</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {activeDetailBooking.timeSlot}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Jumlah Pengunjung:</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {activeDetailBooking.visitorCount} Orang
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Jarak & Metode Bayar:</span>
                    <span className="font-semibold text-slate-900">
                      {activeDetailBooking.distanceKm !== undefined
                        ? `${activeDetailBooking.distanceKm} km · `
                        : ''}
                      {activeDetailBooking.paymentMethod ||
                        (activeDetailBooking.isFree ? 'Gratis (Lokasi Dekat)' : 'QRIS / Transfer')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Total Biaya:</span>
                    <span className="font-bold text-emerald-700 font-mono tabular-nums">
                      {activeDetailBooking.isFree
                        ? 'Gratis'
                        : `Rp ${activeDetailBooking.totalPrice.toLocaleString('id-ID')}`}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 block">Rute & Alamat Tempat:</span>
                    <span className="font-semibold text-slate-900">
                      {activeDetailBooking.originRegion
                        ? `${activeDetailBooking.originRegion} → `
                        : ''}
                      {activeDetailBooking.placeAddress} ({activeDetailBooking.placeRegion})
                    </span>
                  </div>
                </div>

                {/* Alasan Memilih Tempat */}
                <div className="p-3.5 bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-200/80 rounded-2xl space-y-1">
                  <div className="flex items-center gap-1.5 text-teal-800 font-bold text-[11px]">
                    <Compass className="w-3.5 h-3.5 text-teal-600" />
                    <span>Alasan Memilih Tempat Ini:</span>
                  </div>
                  <p className="text-slate-800 font-medium italic text-xs leading-relaxed">
                    &ldquo;
                    {activeDetailBooking.bookingReason || 'Kunjungan umum ke ruang publik kota.'}
                    &rdquo;
                  </p>
                </div>

                {activeDetailBooking.notes && (
                  <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-slate-700 text-xs">
                    <strong>Catatan Pemesan:</strong> {activeDetailBooking.notes}
                  </div>
                )}
              </div>

              {/* Status Audit Trail / Timeline */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  <span>Riwayat Perubahan Status</span>
                </h4>

                <div className="space-y-2">
                  {(activeDetailBooking.statusHistory || []).map((hist, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900">
                            {hist.status.replace('_', ' ').toUpperCase()}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                            {new Date(hist.timestamp).toLocaleString('id-ID')}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600">
                          Oleh: <strong>{hist.updatedBy}</strong>
                        </p>
                        {hist.note && (
                          <p className="text-[11px] text-slate-500 italic">
                            &ldquo;{hist.note}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleOpenGoogleMaps(activeDetailBooking)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Buka Petunjuk Arah</span>
                </button>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak Tiket</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDetailBooking(null)}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: CONFIRM CANCEL BOOKING                                           */}
      {/* ========================================================================= */}
      {bookingToCancel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={() => setBookingToCancel(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4 animate-in fade-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Konfirmasi Pembatalan Booking?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Anda akan membatalkan pemesanan <strong>{bookingToCancel.bookingCode}</strong> di{' '}
                <strong>{bookingToCancel.placeName}</strong> untuk tanggal{' '}
                {formatShortDate(bookingToCancel.visitDate)}.
              </p>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-700">
                Alasan Pembatalan (Opsional):
              </label>
              <textarea
                rows={2}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Contoh: Berhalangan hadir, perubahan rencana..."
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-slate-900"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setBookingToCancel(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-sm"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
