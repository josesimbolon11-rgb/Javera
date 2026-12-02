import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CategoryId, JakartaRegion, Place } from '../types';
import { 
  Search, 
  MapPin, 
  Calendar, 
  Clock, 
  Ticket, 
  ArrowRight, 
  Sparkles, 
  Compass, 
  Filter, 
  CheckCircle2, 
  ChevronRight, 
  Layers, 
  Navigation,
  Info,
  DollarSign,
  Users,
  X
} from 'lucide-react';
import { DAYLIGHT_HERO_IMAGE, JAKARTA_REGIONS } from '../constants/jakarta';

export const BookingView: React.FC = () => {
  const { 
    places, 
    categories, 
    openPlaceDetail, 
    openBookingModal, 
    setCurrentPage 
  } = useApp();

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('Semua Wilayah');
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const tmrw = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(tmrw);
  });
  const [onlyReservable, setOnlyReservable] = useState(true);

  // Today min date (Asia/Jakarta)
  const todayStr = useMemo(() => {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  }, []);

  // Filtered places
  const filteredPlaces = useMemo(() => {
    return places.filter((place) => {
      // Reservable filter
      if (onlyReservable && !place.bookingConfig?.isBookingAvailable) {
        return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && place.category !== selectedCategory) {
        return false;
      }

      // Region filter
      if (selectedRegion !== 'Semua Wilayah' && place.region !== selectedRegion) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = place.name.toLowerCase().includes(q);
        const matchAddress = place.address.toLowerCase().includes(q);
        const matchSub = (place.subCategory || '').toLowerCase().includes(q);
        if (!matchName && !matchAddress && !matchSub) return false;
      }

      return true;
    });
  }, [places, onlyReservable, selectedCategory, selectedRegion, searchQuery]);

  // Statistics count
  const reservableCount = useMemo(() => {
    return places.filter((p) => p.bookingConfig?.isBookingAvailable).length;
  }, [places]);

  const handleOpenMaps = (place: Place) => {
    const query = encodeURIComponent(`${place.name}, ${place.address}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#F6FAFD] space-y-8 pb-16">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION (Gradasi Biru-Hijau Lembut + Foto Destinasi Jakarta)       */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0284C7] via-[#0F766E] to-[#15803D] text-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        {/* Atmospheric ambient lighting & background pattern */}
        <div 
          className="absolute inset-0 opacity-20 mix-blend-overlay bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url(${DAYLIGHT_HERO_IMAGE})` }}
        />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto space-y-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-bold tracking-wide">
            <Ticket className="w-3.5 h-3.5 text-emerald-300" />
            <span>Layanan Reservasi & Kunjungan Resmi Javera</span>
          </div>

          {/* Heading & Subheading */}
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">
              Temukan Tempat, Atur Kunjunganmu
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-emerald-50/90 max-w-2xl mx-auto font-normal leading-relaxed">
              Isi formulir data diri, pilih tempat & daerah Jakarta tujuanmu, lalu lanjutkan konfirmasi gratis untuk lokasi dekat atau pilih metode pembayaran untuk lokasi jauh.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="px-6 py-3 rounded-xl bg-white text-teal-800 hover:bg-emerald-50 font-extrabold text-xs sm:text-sm shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <Ticket className="w-4 h-4 text-emerald-600" />
                <span>Isi Formulir Booking Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search & Booking Filter Box (Glassmorphic) */}
          <div className="bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-3xl shadow-2xl border border-white/50 text-slate-800 max-w-4xl mx-auto text-left space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* 1. Nama Tempat */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-blue-600" />
                  <span>Cari Nama Tempat</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Contoh: Perpusnas, Tebet..."
                    className="w-full pl-3 pr-8 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium text-slate-900"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* 2. Kategori */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-teal-600" />
                  <span>Kategori Tempat</span>
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium text-slate-900"
                >
                  <option value="all">Semua Kategori ({categories.length})</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* 3. Wilayah Jakarta */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Wilayah Jakarta</span>
                </label>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium text-slate-900"
                >
                  {JAKARTA_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              {/* 4. Tanggal Kunjungan */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>Pilihan Tanggal</span>
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium text-slate-900"
                />
              </div>
            </div>

            {/* Filter Toggle & Quick Stats */}
            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyReservable}
                  onChange={(e) => setOnlyReservable(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
                />
                <span className="font-semibold text-slate-800">
                  Hanya tampilkan tempat yang mendukung booking ({reservableCount} destinasi)
                </span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedRegion('Semua Wilayah');
                  setOnlyReservable(true);
                }}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 underline cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. DAFTAR TEMPAT BOOKING TERSEDIA                                         */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Results Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                Daftar Destinasi & Ruang Publik
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                {filteredPlaces.length} Tempat Ditemukan
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              {onlyReservable ? 'Tempat Terbuka Untuk Reservasi' : 'Seluruh Tempat di Jakarta'}
            </h2>
          </div>

          {/* Quick link to Booking Form & My Bookings */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => openBookingModal()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Ticket className="w-4 h-4" />
              <span>Buka Formulir Booking</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentPage('my-bookings');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-bold transition-colors cursor-pointer"
            >
              <span>Lihat Booking Saya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Places Grid */}
        {filteredPlaces.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">Tidak ada tempat yang sesuai kriteria</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Coba ubah kata kunci pencarian, ganti filter kategori, atau matikan filter &ldquo;Hanya tempat yang mendukung booking&rdquo;.
              </p>
            </div>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedRegion('Semua Wilayah');
                setOnlyReservable(false);
              }}
              className="px-4 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
            >
              Tampilkan Semua Tempat
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPlaces.map((place) => {
              const supportsBooking = Boolean(place.bookingConfig?.isBookingAvailable);
              const config = place.bookingConfig;
              const isFree = config?.isFree || place.priceCategory === 'gratis';

              return (
                <div
                  key={place.id}
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all duration-200 overflow-hidden flex flex-col group"
                >
                  {/* Photo Container */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                    <img
                      src={place.imageUrl}
                      alt={place.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Booking availability badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      {supportsBooking ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-600 text-white shadow-md">
                          <CheckCircle2 className="w-3 h-3 text-emerald-200" />
                          <span>Reservasi Tersedia</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-900/75 text-white backdrop-blur-xs">
                          <span>Kunjungan Bebas</span>
                        </span>
                      )}
                    </div>

                    {/* Category pill */}
                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/95 text-slate-800 shadow-sm uppercase tracking-wider backdrop-blur-xs">
                        {place.category}
                      </span>
                    </div>

                    {/* Price banner */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-semibold text-white drop-shadow-md">
                      <span className="bg-slate-900/80 backdrop-blur-xs px-2.5 py-1 rounded-lg">
                        {isFree ? 'Gratis Masuk' : (config ? `Rp ${config.pricePerPerson.toLocaleString('id-ID')} / org` : place.priceLabel)}
                      </span>
                      <span className="bg-slate-900/80 backdrop-blur-xs px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-emerald-400" />
                        {place.region}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 
                        onClick={() => openPlaceDetail(place.id)}
                        className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1 cursor-pointer"
                        title={place.name}
                      >
                        {place.name}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {place.description}
                      </p>

                      {/* Practical Details */}
                      <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{place.operatingHours.today}</span>
                        </div>
                        {supportsBooking && config && (
                          <div className="flex items-center gap-2 text-emerald-700 font-medium">
                            <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="truncate">Sesi: {config.availableSlots[0]} ({config.maxCapacityPerSlot} kuota/sesi)</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{place.address}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                      <button
                        onClick={() => openPlaceDetail(place.id)}
                        className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>Lihat Detail</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openBookingModal(place.id)}
                        className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>{supportsBooking ? 'Booking' : 'Isi Formulir'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
