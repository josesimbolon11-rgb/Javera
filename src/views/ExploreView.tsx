import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { PlaceCard } from '../components/PlaceCard';
import { 
  Search, 
  X, 
  RotateCcw, 
  MapPin, 
  Sparkles, 
  Check, 
  ArrowUpDown, 
  Filter,
  Flame,
  Heart,
  Dices,
  ArrowRight,
  Compass,
  Star,
  Building2,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal
} from 'lucide-react';
import { 
  JAKARTA_REGIONS, 
  FACILITY_LIST, 
  DAYLIGHT_HERO_IMAGE, 
  HERO_IMAGE,
  TEBET_ECO_PARK_IMAGE 
} from '../constants/jakarta';
import { GooglePlacesDiscoveryModal } from '../components/GooglePlacesDiscoveryModal';
import { RandomExploreModal } from '../components/home/RandomExplore';
import { JakartaRegion } from '../types';

export const ExploreView: React.FC = () => {
  const { 
    places, 
    categories, 
    filterState, 
    setFilterState, 
    resetFilters,
    setCurrentPage,
    openPlaceDetail,
    currentUser,
    showToast
  } = useApp();

  const [isPlacesModalOpen, setIsPlacesModalOpen] = useState(false);
  const [isRandomModalOpen, setIsRandomModalOpen] = useState(false);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [showMoreFacilities, setShowMoreFacilities] = useState(false);

  // Pagination states
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(12);

  const filterSectionRef = useRef<HTMLDivElement>(null);

  // Reset page to 1 whenever any filter criteria changes
  useEffect(() => {
    setPage(1);
  }, [filterState, showOnlyFavorites]);

  const scrollToFilterSection = () => {
    if (filterSectionRef.current) {
      filterSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Handle Search Input in Hero
  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    scrollToFilterSection();
  };

  // Quick Explore Action: Dekat Saya
  const handleNearMeClick = () => {
    if (!navigator.geolocation) {
      setFilterState((prev) => ({ ...prev, region: 'Jakarta Pusat' }));
      showToast('Menampilkan tempat di pusat Jakarta.', 'info');
      scrollToFilterSection();
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const { latitude, longitude } = pos.coords;
        let nearestReg: JakartaRegion = 'Jakarta Pusat';
        if (latitude < -6.23) nearestReg = 'Jakarta Selatan';
        else if (latitude > -6.15) nearestReg = 'Jakarta Utara';
        else if (longitude < 106.80) nearestReg = 'Jakarta Barat';
        else if (longitude > 106.88) nearestReg = 'Jakarta Timur';

        setFilterState((prev) => ({ ...prev, region: nearestReg }));
        setShowOnlyFavorites(false);
        showToast(`Lokasi terdeteksi! Menampilkan tempat di ${nearestReg}`, 'success');
        scrollToFilterSection();
      },
      () => {
        setIsLocating(false);
        setFilterState((prev) => ({ ...prev, region: 'Jakarta Pusat' }));
        showToast('Izin lokasi tidak aktif. Menampilkan Jakarta Pusat.', 'info');
        scrollToFilterSection();
      },
      { timeout: 7000 }
    );
  };

  // Quick Explore Action: Tempat Populer
  const handlePopularClick = () => {
    setShowOnlyFavorites(false);
    setFilterState((prev) => ({ ...prev, sortBy: 'popular' }));
    showToast('Menampilkan tempat paling populer!', 'info');
    scrollToFilterSection();
  };

  // Quick Explore Action: Explore Hari Ini
  const handleExploreTodayClick = () => {
    setShowOnlyFavorites(false);
    setFilterState((prev) => ({ ...prev, sortBy: 'rating' }));
    showToast('Menampilkan rekomendasi kurasi hari ini!', 'info');
    scrollToFilterSection();
  };

  // Quick Explore Action: Favorit Saya
  const handleFavoritesClick = () => {
    const nextState = !showOnlyFavorites;
    setShowOnlyFavorites(nextState);
    if (nextState) {
      const favCount = currentUser?.favorites?.length || 0;
      if (favCount === 0) {
        showToast('Belum ada tempat favorit. Klik ikon hati pada tempat yang kamu sukai!', 'info');
      } else {
        showToast(`Menampilkan ${favCount} tempat favoritmu`, 'success');
      }
    } else {
      showToast('Menampilkan semua tempat kembali', 'info');
    }
    scrollToFilterSection();
  };

  // Calculated Real Dynamic Statistics
  const stats = useMemo(() => {
    const totalPlaces = places.length;
    const totalCategories = categories.length;
    const avgRating = (places.reduce((acc, p) => acc + p.rating, 0) / (totalPlaces || 1)).toFixed(1);
    const popularCount = places.filter(p => p.rating >= 4.8).length;

    return {
      totalPlaces,
      totalCategories,
      avgRating,
      popularCount
    };
  }, [places, categories]);

  // Filter & Sort Logic
  const filteredPlaces = useMemo(() => {
    return places.filter((place) => {
      // Hide drafts from public view unless admin
      if (place.publicationStatus === 'draft' && currentUser?.role !== 'admin') {
        return false;
      }

      // Favorite filter
      if (showOnlyFavorites) {
        const userFavs = currentUser?.favorites || [];
        if (!userFavs.includes(place.id)) return false;
      }

      // Search query
      if (filterState.searchQuery.trim()) {
        const query = filterState.searchQuery.toLowerCase();
        const matchName = place.name.toLowerCase().includes(query);
        const matchDesc = place.description.toLowerCase().includes(query);
        const matchAddr = place.address.toLowerCase().includes(query);
        const matchHighlights = place.highlights.some(h => h.toLowerCase().includes(query));
        if (!matchName && !matchDesc && !matchAddr && !matchHighlights) {
          return false;
        }
      }

      // Region filter
      if (filterState.region && filterState.region !== 'Semua Wilayah') {
        if (place.region !== filterState.region) return false;
      }

      // Category filter
      if (filterState.category && filterState.category !== 'all') {
        if (place.category !== filterState.category) return false;
      }

      // Price Category filter
      if (filterState.priceCategory && filterState.priceCategory !== 'all') {
        if (place.priceCategory !== filterState.priceCategory) return false;
      }

      // Facilities filter (must include all selected)
      if (filterState.facilities.length > 0) {
        const hasAllFacilities = filterState.facilities.every((f) =>
          place.facilities.some((pf) => pf.toLowerCase().includes(f.toLowerCase()))
        );
        if (!hasAllFacilities) return false;
      }

      return true;
    }).sort((a, b) => {
      if (filterState.sortBy === 'rating') {
        return b.rating - a.rating;
      }
      if (filterState.sortBy === 'popular') {
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      }
      if (filterState.sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (filterState.sortBy === 'price') {
        const priceWeight: Record<string, number> = { gratis: 0, terjangkau: 1, berbayar: 2 };
        return (priceWeight[a.priceCategory] || 0) - (priceWeight[b.priceCategory] || 0);
      }
      return 0;
    });
  }, [places, filterState, showOnlyFavorites, currentUser]);

  // Paginated places slice
  const totalPages = Math.max(1, Math.ceil(filteredPlaces.length / (pageSize === 999 ? filteredPlaces.length || 1 : pageSize)));
  
  const paginatedPlaces = useMemo(() => {
    if (pageSize === 999) return filteredPlaces;
    const start = (page - 1) * pageSize;
    return filteredPlaces.slice(start, start + pageSize);
  }, [filteredPlaces, page, pageSize]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    scrollToFilterSection();
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filterState.searchQuery.trim()) count++;
    if (filterState.region !== 'Semua Wilayah') count++;
    if (filterState.category !== 'all') count++;
    if (filterState.priceCategory !== 'all') count++;
    if (showOnlyFavorites) count++;
    count += filterState.facilities.length;
    return count;
  }, [filterState, showOnlyFavorites]);

  const handleFacilityToggle = (facility: string) => {
    setFilterState((prev) => {
      const exists = prev.facilities.includes(facility);
      const newFacilities = exists
        ? prev.facilities.filter((f) => f !== facility)
        : [...prev.facilities, facility];
      return { ...prev, facilities: newFacilities };
    });
  };

  const handleResetAll = () => {
    setShowOnlyFavorites(false);
    resetFilters();
  };

  return (
    <div className="space-y-10 sm:space-y-12 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* ========================================================================= */}
      {/* 1. HERO BANNER EXPLORE JAKARTA                                            */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F0F9FF] via-[#EBF6FD] to-[#E6F7F0] rounded-3xl border border-sky-200/70 shadow-sm mt-2">
        {/* Daylight Monas & Jakarta Greenery Backdrop */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src={DAYLIGHT_HERO_IMAGE}
            alt="Pemandangan Jakarta dan Monas"
            onError={(e) => {
              e.currentTarget.src = HERO_IMAGE;
            }}
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F6FAFD]/95 via-[#F6FAFD]/85 to-[#EBF7F4]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#F6FAFD]/85 via-transparent to-transparent" />
        </div>

        {/* Hero Content Grid */}
        <div className="relative z-10 px-6 sm:px-10 lg:px-14 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Headlines & Search Bar */}
            <div className="lg:col-span-7 space-y-5">
              {/* Concept Tagline */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-emerald-200 text-[#0F766E] text-xs font-bold shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Explore Jakarta, Your Way</span>
              </div>

              {/* Main Heading & Subtitle */}
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0B2545] leading-tight">
                  Jelajahi Destinasi{' '}
                  <span className="text-[#15803D]">Jakarta</span>
                </h1>
                <p className="text-sm sm:text-base text-slate-600 mt-2.5 max-w-xl font-normal leading-relaxed">
                  Temukan taman kota, ruang belajar, kuliner, wisata budaya, dan spot rekreasi terbaik di setiap sudut Jakarta.
                </p>
              </div>

              {/* Large Search Bar */}
              <form onSubmit={handleHeroSearchSubmit} className="pt-1">
                <div className="bg-white p-2 rounded-2xl shadow-lg shadow-sky-900/5 border border-slate-200/90 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="relative flex-1 flex items-center pl-3">
                    <Search className="w-5 h-5 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={filterState.searchQuery}
                      onChange={(e) => setFilterState((prev) => ({ ...prev, searchQuery: e.target.value }))}
                      placeholder="Cari tempat, aktivitas, atau lokasi..."
                      className="w-full py-2.5 px-3 bg-transparent text-sm text-[#0B2545] placeholder-slate-400 focus:outline-none font-medium"
                    />
                    {filterState.searchQuery && (
                      <button
                        type="button"
                        onClick={() => setFilterState((prev) => ({ ...prev, searchQuery: '' }))}
                        className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                        aria-label="Hapus kata kunci"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="py-3 px-6 bg-[#15803D] hover:bg-[#166534] active:scale-98 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <span>Mulai Menjelajah</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* Popular keyword tags */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-1">
                <span className="font-semibold text-[#0B2545]">Pencarian Populer:</span>
                {['Tebet Eco Park', 'Perpusnas', 'M Bloc', 'Monas', 'Pos Bloc'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setFilterState((prev) => ({ ...prev, searchQuery: tag }));
                      scrollToFilterSection();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/90 hover:bg-emerald-50 border border-slate-200/90 hover:border-emerald-300 text-slate-700 hover:text-[#15803D] font-medium transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Visual Showcase */}
            <div className="lg:col-span-5 hidden lg:block">
              <div className="relative rounded-3xl overflow-hidden shadow-xl shadow-sky-900/10 border border-white bg-white group">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={TEBET_ECO_PARK_IMAGE}
                    alt="Tebet Eco Park Jakarta"
                    onError={(e) => {
                      e.currentTarget.src = '/images/tebet_eco_park.jpg';
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#062C2B]/90 via-[#062C2B]/25 to-transparent pointer-events-none" />
                  
                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#0B2545] bg-white/95 px-3 py-1 rounded-full shadow-xs flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#15803D]" />
                      <span>Ruang Publik Ikonik</span>
                    </span>
                    <span className="text-[11px] font-semibold text-white bg-[#0284C7]/90 px-2.5 py-1 rounded-full backdrop-blur-xs">
                      Jakarta Selatan
                    </span>
                  </div>

                  {/* Bottom Information */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="text-xl font-bold text-white tracking-tight">
                      Tebet Eco Park
                    </h3>
                    <p className="text-xs text-slate-100/90 mt-1 line-clamp-2 leading-relaxed">
                      Kawasan hijau 7,3 hektar dengan jembatan melengkung oranye (Infinity Link Bridge) peraih penghargaan arsitektur dunia.
                    </p>
                    <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs text-slate-100">
                      <div className="flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="text-amber-300 font-bold tabular-nums">4.8</span>
                        <span className="text-slate-200 tabular-nums">(540+ ulasan)</span>
                      </div>
                      <span className="text-emerald-300 font-semibold">Buka 06:00 - 18:00</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. QUICK EXPLORE ("Explore Cepat")                                       */}
      {/* ========================================================================= */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
              Explore Cepat
            </h2>
            <p className="text-[11px] text-slate-500">Pilih shortcut instan untuk memfilter destinasi sesuai suasana hatimu.</p>
          </div>
        </div>

        {/* Horizontal Scrollable Shortcuts on Mobile */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2 pt-1">
          {/* 1. Dekat Saya */}
          <button
            onClick={handleNearMeClick}
            disabled={isLocating}
            className="px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 bg-white text-slate-700 hover:text-blue-600 hover:bg-blue-50/50 border border-slate-200/90 hover:border-blue-300 shadow-xs cursor-pointer group"
          >
            <MapPin className={`w-4 h-4 text-rose-500 group-hover:scale-110 transition-transform ${isLocating ? 'animate-bounce' : ''}`} />
            <span>{isLocating ? 'Mendeteksi...' : 'Dekat Saya'}</span>
          </button>

          {/* 2. Tempat Populer */}
          <button
            onClick={handlePopularClick}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 border shadow-xs cursor-pointer ${
              filterState.sortBy === 'popular'
                ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                : 'bg-white text-slate-700 hover:text-amber-600 hover:bg-amber-50/50 border-slate-200/90 hover:border-amber-300'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>Tempat Populer</span>
          </button>

          {/* 3. Explore Hari Ini */}
          <button
            onClick={handleExploreTodayClick}
            className="px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 bg-white text-slate-700 hover:text-emerald-600 hover:bg-emerald-50/50 border border-slate-200/90 hover:border-emerald-300 shadow-xs cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <span>Explore Hari Ini</span>
          </button>

          {/* 4. Surprise Me! */}
          <button
            onClick={() => setIsRandomModalOpen(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm hover:from-blue-700 hover:to-indigo-700 active:scale-98 cursor-pointer"
          >
            <Dices className="w-4 h-4 text-amber-300" />
            <span>Surprise Me!</span>
          </button>

          {/* 5. Favorit Saya */}
          <button
            onClick={handleFavoritesClick}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 border shadow-xs cursor-pointer ${
              showOnlyFavorites
                ? 'bg-rose-500 text-white border-rose-600 shadow-sm'
                : 'bg-white text-slate-700 hover:text-rose-600 hover:bg-rose-50/50 border-slate-200/90 hover:border-rose-300'
            }`}
          >
            <Heart className={`w-4 h-4 ${showOnlyFavorites ? 'text-white fill-white' : 'text-rose-500'}`} />
            <span>Favorit Saya</span>
            {currentUser?.favorites && currentUser.favorites.length > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${showOnlyFavorites ? 'bg-white text-rose-600' : 'bg-rose-100 text-rose-700'}`}>
                {currentUser.favorites.length}
              </span>
            )}
          </button>

          {/* Reset Action */}
          {activeFilterCount > 0 && (
            <button
              onClick={handleResetAll}
              className="px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-slate-100 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. HIGHLIGHT ANGKA (STATISTIK NYATA AKTIF)                                */}
      {/* ========================================================================= */}
      <section>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {/* Stat 1: Total Tempat */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-blue-300 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
                {stats.totalPlaces}+
              </div>
              <div className="text-xs text-slate-500 font-medium">Tempat untuk Dijelajahi</div>
            </div>
          </div>

          {/* Stat 2: Total Kategori */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-emerald-300 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
                {stats.totalCategories}
              </div>
              <div className="text-xs text-slate-500 font-medium">Kategori Lengkap</div>
            </div>
          </div>

          {/* Stat 3: Total Wilayah Jakarta */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-purple-300 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
                5
              </div>
              <div className="text-xs text-slate-500 font-medium">Wilayah DKI Jakarta</div>
            </div>
          </div>

          {/* Stat 4: Average Satisfaction */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-amber-300 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
                {stats.avgRating}★
              </div>
              <div className="text-xs text-slate-500 font-medium">Rata-rata Rating Tempat</div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. AREA FILTER & PENCARIAN (Container Card Modern Sejajar Horizontal)     */}
      {/* ========================================================================= */}
      <div ref={filterSectionRef} className="space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Card Header: Modern Title & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider">
                <Filter className="w-3.5 h-3.5" />
                <span>Pencarian Terarah</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
                Temukan Tempat yang Kamu Cari
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Gunakan filter untuk menemukan tempat yang sesuai dengan kebutuhanmu.
              </p>
            </div>

            {/* Quick Map Switch & Reset Actions */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              {activeFilterCount > 0 && (
                <button
                  onClick={handleResetAll}
                  className="px-3.5 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filter ({activeFilterCount})</span>
                </button>
              )}
              <button
                onClick={() => setCurrentPage('map')}
                className="px-4 py-2 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Lihat di Peta Interaktif</span>
              </button>
            </div>
          </div>

          {/* Baris 1: Search Bar & Sorter Dropdown (Sejajar) */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={filterState.searchQuery}
                onChange={(e) => setFilterState((prev) => ({ ...prev, searchQuery: e.target.value }))}
                placeholder="Cari berdasarkan nama tempat, jalan, atau fasilitas..."
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50 hover:bg-white border border-slate-200 rounded-xl shadow-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400 transition-colors"
              />
              {filterState.searchQuery && (
                <button
                  onClick={() => setFilterState((prev) => ({ ...prev, searchQuery: '' }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  aria-label="Hapus kata kunci"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sorting Dropdown */}
            <div className="sm:w-56 shrink-0">
              <select
                value={filterState.sortBy}
                onChange={(e) => setFilterState((prev) => ({ ...prev, sortBy: e.target.value as any }))}
                aria-label="Urutkan Tempat"
                className="w-full py-2.5 px-3 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer transition-colors"
              >
                <option value="rating">Urutkan: Rating Tertinggi</option>
                <option value="popular">Urutkan: Paling Populer</option>
                <option value="name">Urutkan: Nama (A-Z)</option>
                <option value="price">Urutkan: Harga Terendah</option>
              </select>
            </div>
          </div>

          {/* Baris 2: Wilayah Jakarta (Sejajar Horizontal) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>Wilayah Jakarta:</span>
              </span>
              {filterState.region !== 'Semua Wilayah' && (
                <button
                  onClick={() => setFilterState((prev) => ({ ...prev, region: 'Semua Wilayah' }))}
                  className="text-blue-600 hover:underline font-semibold cursor-pointer"
                >
                  Semua Wilayah
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs">
              {JAKARTA_REGIONS.map((reg) => {
                const isSelected = filterState.region === reg;
                return (
                  <button
                    key={reg}
                    onClick={() => setFilterState((prev) => ({ ...prev, region: reg as any }))}
                    className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200/90 hover:bg-white'
                    }`}
                  >
                    <span>{reg}</span>
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Baris 3: Kategori Tempat (Sejajar Horizontal) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-blue-600" />
                <span>Kategori Tempat ({categories.length}):</span>
              </span>
              {filterState.category !== 'all' && (
                <button 
                  onClick={() => setFilterState((prev) => ({ ...prev, category: 'all' }))}
                  className="text-blue-600 hover:underline font-semibold cursor-pointer"
                >
                  Lihat Semua
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs">
              <button
                onClick={() => setFilterState((prev) => ({ ...prev, category: 'all' }))}
                className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  filterState.category === 'all'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-white'
                }`}
              >
                Semua Kategori
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setFilterState((prev) => ({ ...prev, category: cat.id }))}
                  className={`px-3.5 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    filterState.category === cat.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-white'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Baris 4: Biaya & Fasilitas (Sejajar Horizontal) */}
          <div className="pt-2 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
            {/* Rentang Biaya */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="font-bold text-slate-700 whitespace-nowrap">Biaya:</span>
              {[
                { id: 'all', label: 'Semua Harga' },
                { id: 'gratis', label: 'Gratis 100%' },
                { id: 'terjangkau', label: 'Terjangkau (< Rp 25k)' },
              ].map((priceOption) => {
                const isSelected = filterState.priceCategory === priceOption.id;
                return (
                  <button
                    key={priceOption.id}
                    onClick={() => setFilterState((prev) => ({ ...prev, priceCategory: priceOption.id }))}
                    className={`px-3 py-1.5 rounded-xl font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-white'
                    }`}
                  >
                    <span>{priceOption.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Toggle Fasilitas Populer */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowMoreFacilities(!showMoreFacilities)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                <span>Filter Fasilitas {filterState.facilities.length > 0 && `(${filterState.facilities.length})`}</span>
                <span className="text-[10px] text-slate-400">{showMoreFacilities ? '▲' : '▼'}</span>
              </button>
            </div>
          </div>

          {/* Panel Fasilitas Expandable */}
          {showMoreFacilities && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 pb-1">
                <span>Pilih Fasilitas yang Harus Tersedia:</span>
                {filterState.facilities.length > 0 && (
                  <button
                    onClick={() => setFilterState((prev) => ({ ...prev, facilities: [] }))}
                    className="text-rose-600 hover:underline cursor-pointer"
                  >
                    Hapus Pilihan Fasilitas
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {FACILITY_LIST.map((facility) => {
                  const checked = filterState.facilities.includes(facility);
                  return (
                    <button
                      key={facility}
                      type="button"
                      onClick={() => handleFacilityToggle(facility)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                        checked
                          ? 'bg-blue-600 text-white font-semibold shadow-xs'
                          : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <span>{facility}</span>
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Live Google Maps Discovery Action Banner */}
          <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-4 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-white shrink-0">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold">Sinkronisasi Real-Time Google Maps</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-300 text-slate-900">
                    Places API (New)
                  </span>
                </div>
                <p className="text-[11px] text-blue-100 mt-0.5">
                  Ambil foto asli pengunjung, jam operasional nyata, ulasan hidup, dan koordinat resmi dari Google Maps.
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsPlacesModalOpen(true)}
              className="px-4 py-2 bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap self-end sm:self-auto cursor-pointer"
            >
              <span>Cari di Google Maps</span>
              <ArrowUpDown className="w-3.5 h-3.5 rotate-90" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 5. DAFTAR TEMPAT (Grid Sejajar Penuh yang Rapi & Seimbang)                */}
        {/* ========================================================================= */}
        <div className="space-y-6">
          {/* Results Summary & Page Size Controls (Sejajar) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 text-xs text-slate-500 gap-3">
            <div>
              <span>Menampilkan </span>
              <strong className="text-slate-900 font-bold tabular-nums">
                {filteredPlaces.length === 0
                  ? 0
                  : pageSize === 999
                  ? `Semua ${filteredPlaces.length}`
                  : `${(page - 1) * pageSize + 1} - ${Math.min(page * pageSize, filteredPlaces.length)}`}
              </strong>
              <span> dari <strong className="text-slate-900">{filteredPlaces.length}</strong> tempat</span>
              {filterState.region !== 'Semua Wilayah' && (
                <span> di <strong className="text-slate-900">{filterState.region}</strong></span>
              )}
              {showOnlyFavorites && (
                <span className="ml-1 text-rose-600 font-semibold">(Hanya Favorit)</span>
              )}
            </div>

            {/* Items Per Page Controls */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="text-[11px] font-medium text-slate-400">Tampilkan:</span>
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/80 text-[11px]">
                {[12, 24, 36, 999].map((size) => (
                  <button
                    key={size}
                    onClick={() => {
                      setPageSize(size);
                      setPage(1);
                    }}
                    className={`px-2 py-0.5 rounded-md font-bold transition-all cursor-pointer ${
                      pageSize === size
                        ? 'bg-white text-blue-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {size === 999 ? 'Semua' : size}
                  </button>
                ))}
              </div>

              {activeFilterCount > 0 && (
                <button
                  onClick={handleResetAll}
                  className="ml-2 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
            </div>
          </div>

          {/* Cards Grid: 4 Kolom di Desktop, 2 di Tablet, 1 di Mobile (100% Sejajar Penuh) */}
          {paginatedPlaces.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {paginatedPlaces.map((place) => (
                  <PlaceCard key={place.id} place={place} />
                ))}
              </div>

              {/* Pagination Controls Bar */}
              {pageSize !== 999 && totalPages > 1 && (
                <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-slate-500 font-medium">
                    Halaman <strong className="text-slate-900">{page}</strong> dari <strong className="text-slate-900">{totalPages}</strong>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Previous Page */}
                    <button
                      onClick={() => handlePageChange(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      aria-label="Halaman sebelumnya"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    {/* Numbered Page Buttons */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                      .reduce<(number | string)[]>((acc, p, idx, arr) => {
                        if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) {
                          acc.push('...');
                        }
                        acc.push(p);
                        return acc;
                      }, [])
                      .map((p, idx) => {
                        if (p === '...') {
                          return (
                            <span key={`dots-${idx}`} className="px-2 text-xs text-slate-400 font-bold">
                              ...
                            </span>
                          );
                        }
                        const isCurrent = p === page;
                        return (
                          <button
                            key={`page-${p}`}
                            onClick={() => handlePageChange(p as number)}
                            className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              isCurrent
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                            }`}
                          >
                            {p}
                          </button>
                        );
                      })}

                    {/* Next Page */}
                    <button
                      onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                      className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      aria-label="Halaman berikutnya"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Quick Load More Button */}
                  {page < totalPages && (
                    <button
                      onClick={() => {
                        setPageSize((prev) => prev + 12);
                      }}
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
                    >
                      + Muat 12 Tempat Lagi
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Tidak ada tempat yang sesuai filter
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {showOnlyFavorites
                  ? 'Kamu belum memiliki tempat favorit yang cocok dengan filter aktif saat ini.'
                  : 'Coba ubah kata kunci pencarian, pilih wilayah lain, atau reset filter untuk melihat semua tempat publik di Jakarta.'}
              </p>
              <button
                onClick={handleResetAll}
                className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Semua Filter</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Surprise Me / Random Explore Modal */}
      <RandomExploreModal
        places={places}
        isOpen={isRandomModalOpen}
        onClose={() => setIsRandomModalOpen(false)}
        onSelectPlace={(id) => openPlaceDetail(id)}
      />

      {/* Live Google Places API Discovery Modal */}
      <GooglePlacesDiscoveryModal 
        isOpen={isPlacesModalOpen} 
        onClose={() => setIsPlacesModalOpen(false)} 
      />
    </div>
  );
};
