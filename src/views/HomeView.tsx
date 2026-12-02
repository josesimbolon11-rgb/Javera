import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { PlaceCard } from '../components/PlaceCard';
import {
  Search,
  MapPin,
  ArrowRight,
  Map as MapIcon,
  Trees,
  BookOpen,
  Palette,
  Landmark,
  Church,
  Gamepad2,
  Utensils,
  ShoppingBag,
  Laptop,
  Compass,
  Dices,
  Clock,
  Users,
  Ticket,
  Train,
  Coffee,
  Building2,
  GraduationCap,
} from 'lucide-react';
import {
  DAYLIGHT_HERO_IMAGE,
  HERO_IMAGE,
  JAKARTA_REGIONS,
} from '../constants/jakarta';
import { RandomExploreModal } from '../components/home/RandomExplore';
import { ExploreHariIni } from '../components/home/ExploreHariIni';
import { JakartaPicks } from '../components/home/JakartaPicks';
import { JakartaDalamSatuHari } from '../components/home/JakartaDalamSatuHari';
import { JakartaPunyaCerita } from '../components/home/JakartaPunyaCerita';
import { JaveraJournal } from '../components/home/JaveraJournal';

const REGION_EXPLORE_CARDS = [
  {
    region: 'Jakarta Pusat',
    tagline: 'Ikon Nasional & Cagar Budaya',
    highlight: 'Monas, Perpusnas RI, Lapangan Banteng',
    accent: 'from-sky-50 to-emerald-50/60',
    tagColor: 'text-[#0284C7]',
  },
  {
    region: 'Jakarta Selatan',
    tagline: 'Taman Kota & Hub Kreatif',
    highlight: 'Tebet Eco Park, M Bloc Space, Kemang',
    accent: 'from-emerald-50 to-teal-50/70',
    tagColor: 'text-[#15803D]',
  },
  {
    region: 'Jakarta Barat',
    tagline: 'Warisan Kota Tua & Kuliner',
    highlight: 'Kota Tua, Museum Fatahillah, Petak Sembilan',
    accent: 'from-sky-50/80 to-blue-50/60',
    tagColor: 'text-[#0284C7]',
  },
  {
    region: 'Jakarta Timur',
    tagline: 'Rekreasi Keluarga & Taman Luas',
    highlight: 'TMII, Taman Bambu, Ruang Hijau Komunal',
    accent: 'from-emerald-50/80 to-sky-50/50',
    tagColor: 'text-[#0F766E]',
  },
  {
    region: 'Jakarta Utara',
    tagline: 'Pesisir Bahari & Wisata Laut',
    highlight: 'Ancol, Pantai Indah Kapuk, Pelabuhan Sunda Kelapa',
    accent: 'from-cyan-50/80 to-sky-50/70',
    tagColor: 'text-[#0284C7]',
  },
] as const;

export const HomeView: React.FC = () => {
  const {
    places,
    categories,
    setCurrentPage,
    openPlaceDetail,
    openBookingModal,
    setFilterState,
    setCategoryFilter,
    setRegionFilter,
  } = useApp();

  const [heroSearch, setHeroSearch] = useState('');
  const [heroRegion, setHeroRegion] = useState('Semua Wilayah');
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('all');
  const [isRandomModalOpen, setIsRandomModalOpen] = useState(false);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilterState((prev) => ({
      ...prev,
      searchQuery: heroSearch,
      region: heroRegion,
    }));
    setCurrentPage('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Popular places
  const popularPlaces = useMemo(() => {
    return places.filter((p) => p.isPopular || p.rating >= 4.8).slice(0, 4);
  }, [places]);

  // Tabbed places for "Jelajahi Berdasarkan Kategori"
  const categoryPlaces = useMemo(() => {
    return activeCategoryTab === 'all'
      ? places.slice(0, 6)
      : places.filter((p) => p.category === activeCategoryTab).slice(0, 6);
  }, [places, activeCategoryTab]);

  // Featured reservable places
  const featuredReservablePlaces = useMemo(() => {
    return places.filter((p) => p.bookingConfig?.isBookingAvailable).slice(0, 3);
  }, [places]);

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case 'taman':
        return <Trees className="w-5 h-5 text-[#15803D]" />;
      case 'perpustakaan':
        return <BookOpen className="w-5 h-5 text-[#0284C7]" />;
      case 'belajar':
        return <Laptop className="w-5 h-5 text-[#0F766E]" />;
      case 'kreatif':
        return <Palette className="w-5 h-5 text-[#0284C7]" />;
      case 'ibadah':
        return <Church className="w-5 h-5 text-[#0F766E]" />;
      case 'hiburan':
        return <Gamepad2 className="w-5 h-5 text-[#0284C7]" />;
      case 'kuliner':
        return <Utensils className="w-5 h-5 text-[#15803D]" />;
      case 'belanja':
        return <ShoppingBag className="w-5 h-5 text-[#0284C7]" />;
      case 'budaya':
        return <Landmark className="w-5 h-5 text-[#0F766E]" />;
      default:
        return <Compass className="w-5 h-5 text-[#0F766E]" />;
    }
  };

  return (
    <div className="space-y-16 lg:space-y-20 pb-8">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION (Bright Daylight Jakarta & Monas Aesthetic)              */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#E6F4FD] via-[#F2F9FE] to-[#F6FAFD] border-b border-sky-100/80">
        {/* Background Monas & Jakarta Daylight Panorama */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-8 sm:pb-12">
          <div className="relative rounded-[28px] sm:rounded-[36px] overflow-hidden bg-white border border-sky-100 shadow-[0_20px_50px_rgba(2,132,199,0.10)] min-h-[420px] sm:min-h-[470px] flex flex-col justify-center">
            {/* Background Illustration Layer */}
            <div className="absolute inset-0 z-0 pointer-events-none">
              <img
                src={DAYLIGHT_HERO_IMAGE}
                alt="Pemandangan Monas dan Gedung Jakarta di siang hari cerah"
                onError={(e) => {
                  e.currentTarget.src = HERO_IMAGE;
                }}
                className="w-full h-full object-cover object-right-bottom sm:object-center"
              />
              {/* Soft air-light gradient on left so dark navy headline always maintains high contrast */}
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 sm:via-white/80 to-white/10 lg:to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-white/85 via-transparent to-transparent sm:hidden" />

              {/* Decorative sweeping green-blue wave at bottom right */}
              <svg
                viewBox="0 0 1440 120"
                preserveAspectRatio="none"
                className="absolute bottom-0 left-0 right-0 w-full h-14 sm:h-20"
                aria-hidden="true"
              >
                <path
                  d="M0,76 C360,120 720,20 1080,68 C1260,92 1380,60 1440,42 L1440,120 L0,120 Z"
                  fill="url(#javeraHeroWave)"
                  opacity="0.92"
                />
                <defs>
                  <linearGradient id="javeraHeroWave" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#16A34A" />
                    <stop offset="55%" stopColor="#0F766E" />
                    <stop offset="100%" stopColor="#0284C7" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* Foreground Headline + Search */}
            <div className="relative z-10 px-6 sm:px-10 lg:px-14 pt-10 sm:pt-14 pb-20 sm:pb-24 max-w-2xl space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0F766E] tracking-wide">
                <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                <span>Explore Jakarta, Explore More</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#0B2545] tracking-tight leading-[1.12]">
                Setiap Langkah, Selalu{' '}
                <span className="text-[#15803D]">Ada Hal Baru.</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
                Biarkan rasa ingin tahumu membawamu ke tempat-tempat istimewa. Jelajahi Jakarta dan temukan pengalaman yang tak terlupakan.
              </p>

              {/* Main Rounded Search Bar */}
              <form
                onSubmit={handleHeroSearchSubmit}
                className="bg-white p-2 rounded-2xl sm:rounded-full shadow-[0_12px_32px_rgba(15,23,42,0.10)] border border-slate-200/80 flex flex-col sm:flex-row sm:items-center gap-2 max-w-xl"
              >
                <div className="relative flex-1 flex items-center pl-3">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Cari tempat wisata di Jakarta..."
                    className="w-full px-3 py-2 text-xs sm:text-sm text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none font-medium"
                  />
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 border-t sm:border-t-0 sm:border-l border-slate-100 pt-2 sm:pt-0 sm:pl-2">
                  <select
                    value={heroRegion}
                    onChange={(e) => setHeroRegion(e.target.value)}
                    aria-label="Pilih Wilayah Jakarta"
                    className="py-2 px-2.5 text-xs font-semibold text-slate-600 bg-transparent focus:outline-none cursor-pointer"
                  >
                    {JAKARTA_REGIONS.map((reg) => (
                      <option key={reg} value={reg}>
                        {reg === 'Semua Wilayah' ? 'Semua Wilayah' : reg}
                      </option>
                    ))}
                  </select>

                  <button
                    type="submit"
                    aria-label="Cari tempat di Jakarta"
                    className="w-10 h-10 rounded-full bg-[#15803D] hover:bg-[#166534] text-white flex items-center justify-center shadow-md shadow-emerald-700/25 transition-all cursor-pointer shrink-0 active:scale-95"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* Secondary quick actions */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsRandomModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white border border-slate-200/80 text-xs font-bold text-slate-700 hover:text-[#0F766E] shadow-xs transition-colors cursor-pointer"
                >
                  <Dices className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Acak Tempat</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage('map');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white border border-slate-200/80 text-xs font-bold text-slate-700 hover:text-[#0284C7] shadow-xs transition-colors cursor-pointer"
                >
                  <MapIcon className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Buka Peta Jakarta</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. REKOMENDASI TEMPAT                                                     */}
      {/* ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ExploreHariIni places={places} />
      </div>

      {/* ========================================================================= */}
      {/* 3. EKSPLORASI BERDASARKAN WILAYAH JAKARTA (5 Wilayah DKI)                */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#0284C7] uppercase tracking-wider">
              5 Wilayah Administrasi
            </span>
            <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#0B2545] tracking-tight mt-0.5">
              Eksplorasi Berdasarkan Wilayah Jakarta
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Pilih wilayah tujuan untuk langsung melihat destinasi unggulan di area tersebut.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCurrentPage('map');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-xs font-bold text-[#0284C7] hover:text-[#0F766E] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <span>Lihat Peta Sebaran</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {REGION_EXPLORE_CARDS.map((card) => {
            const count = places.filter((p) => p.region === card.region).length;
            return (
              <button
                key={card.region}
                type="button"
                onClick={() => setRegionFilter(card.region)}
                className={`group text-left bg-gradient-to-br ${card.accent} bg-white rounded-2xl border border-slate-200/80 hover:border-[#0F766E] p-5 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between cursor-pointer`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center">
                      <MapPin className={`w-4 h-4 ${card.tagColor}`} />
                    </div>
                    <span className="text-xs font-bold text-slate-600 font-mono tabular-nums">
                      {count} tempat
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#0B2545] group-hover:text-[#0F766E] transition-colors">
                      {card.region}
                    </h3>
                    <p className={`text-[11px] font-semibold mt-0.5 ${card.tagColor}`}>
                      {card.tagline}
                    </p>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                      {card.highlight}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-[#0F766E]">
                  <span>Jelajahi Area</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. TEMPAT POPULER DI JAKARTA                                              */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#15803D] uppercase tracking-wider">
              Rating Terbaik
            </span>
            <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#0B2545] tracking-tight mt-0.5">
              Tempat Populer di Jakarta
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setFilterState((prev) => ({ ...prev, sortBy: 'popular' }));
              setCurrentPage('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-xs font-bold text-[#0F766E] hover:text-[#15803D] inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            <span>Lihat Tempat Populer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {popularPlaces.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. KATEGORI TEMPAT                                                        */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#0F766E] uppercase tracking-wider">
              Kategori Direktori
            </span>
            <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#0B2545] tracking-tight mt-0.5">
              Jelajahi Berdasarkan Kebutuhan
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md">
            Pilih kategori favorit untuk langsung menyaring taman, tempat belajar, wisata budaya, hingga pusat kuliner.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const count = places.filter((p) => p.category === cat.id).length;
            return (
              <div
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className="group bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-[#15803D] shadow-2xs hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-50 to-sky-50 border border-emerald-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {getCategoryIcon(cat.id)}
                    </div>
                    <span className="text-xs font-semibold text-slate-500 font-mono tabular-nums">
                      {count} tempat
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0F766E] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0F766E]">
                  <span>Jelajahi Kategori</span>
                  <ArrowRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. FILTERED CATEGORY TAB EXPLORER                                         */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 lg:p-10 shadow-[0_6px_28px_rgba(15,23,42,0.04)] space-y-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#0284C7] uppercase tracking-wider">
                Direktori Instan
              </span>
              <h2 className="text-2xl font-extrabold text-[#0B2545] tracking-tight mt-0.5">
                Temukan Tempat Sesuai Kategori
              </h2>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setActiveCategoryTab('all')}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                  activeCategoryTab === 'all'
                    ? 'bg-[#15803D] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategoryTab(cat.id)}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                    activeCategoryTab === cat.id
                      ? 'bg-[#15803D] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryPlaces.map((place) => (
              <PlaceCard key={place.id} place={place} />
            ))}
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                if (activeCategoryTab !== 'all') {
                  setCategoryFilter(activeCategoryTab);
                } else {
                  setCurrentPage('explore');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="px-6 py-3 bg-[#F6FAFD] hover:bg-emerald-50 text-[#0F766E] text-xs font-bold rounded-xl border border-emerald-200 transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Buka Direktori Lengkap</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. JAVERA JOURNAL (Digital Travel Magazine)                               */}
      {/* ========================================================================= */}
      <JaveraJournal />

      {/* ========================================================================= */}
      {/* 8. DESTINASI PILIHAN WARGA JAKARTA (Jakarta Picks)                        */}
      {/* ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <JakartaPicks places={places} />
      </div>

      {/* ========================================================================= */}
      {/* 9. RESERVASI KUNJUNGAN MUDAH (Light Mint & Sky Card)                      */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#ECFDF5] via-[#F4FAFF] to-[#E6F4FD] rounded-3xl p-6 sm:p-8 lg:p-10 border border-emerald-200/70 shadow-[0_8px_30px_rgba(15,118,110,0.06)] space-y-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] uppercase tracking-wider">
                <Ticket className="w-3.5 h-3.5" />
                <span>Layanan Reservasi</span>
              </span>
              <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#0B2545] mt-0.5">
                Temukan Tempat, Atur Kunjunganmu
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Pilih jadwal kunjungan, amankan slot kapasitas ruang publik, dan kelola e-tiket digital langsung dari akun Javera.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCurrentPage('booking');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-5 py-3 bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-700/20 transition-all inline-flex items-center gap-2 shrink-0 self-start md:self-auto cursor-pointer whitespace-nowrap"
            >
              <span>Buka Direktori Reservasi</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredReservablePlaces.map((place) => {
              const config = place.bookingConfig;
              return (
                <div
                  key={place.id}
                  className="bg-white border border-slate-200/80 hover:border-emerald-300 rounded-2xl p-4 flex flex-col justify-between shadow-2xs hover:shadow-lg transition-all group"
                >
                  <div>
                    <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-3 bg-sky-50">
                      <img
                        src={place.imageUrl || DAYLIGHT_HERO_IMAGE}
                        alt={place.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#15803D] text-white shadow-xs">
                        {config?.isFree
                          ? 'Gratis'
                          : `Rp ${config?.pricePerPerson.toLocaleString('id-ID')}`}
                      </span>
                      <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/95 text-slate-800 shadow-xs">
                        {place.region}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#0F766E] transition-colors line-clamp-1">
                      {place.name}
                    </h3>
                    <p className="text-[11px] text-[#0284C7] font-semibold mt-0.5">
                      {config?.serviceType}
                    </p>

                    <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#0F766E]" />
                        {config?.availableSlots.length} Sesi
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3 text-[#0284C7]" />
                        Maks. {config?.maxCapacityPerSlot} / sesi
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openPlaceDetail(place.id)}
                      className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-colors cursor-pointer"
                    >
                      Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => openBookingModal(place.id)}
                      className="flex-1 py-2 bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs rounded-xl shadow-xs transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>Booking</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. 1-Day Itinerary & Heritage Stories */}
      <JakartaDalamSatuHari places={places} />

      <JakartaPunyaCerita places={places} />

      {/* ========================================================================= */}
      {/* 9. PANDUAN PRAKTIS & TIPS KOMUNITAS                                       */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_6px_28px_rgba(15,23,42,0.04)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[#0F766E] uppercase tracking-wider">
                Panduan Eksplorasi
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B2545] tracking-tight mt-0.5">
                Tips Menjelajah Jakarta dengan Nyaman
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setCurrentPage('about');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-xs font-bold text-[#0284C7] hover:text-[#0F766E] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Panduan Lengkap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-slate-600">
            <div className="p-4 rounded-2xl bg-[#F8FBFF] border border-sky-100">
              <div className="font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                <Train className="w-4 h-4 text-[#0284C7]" />
                <span>Transit Terpadu</span>
              </div>
              <p className="leading-relaxed">
                Gunakan kartu uang elektronik atau JakLingko untuk integrasi MRT, LRT, KRL, dan Transjakarta.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F6FCF9] border border-emerald-100">
              <div className="font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#15803D]" />
                <span>Spot Belajar Favorit</span>
              </div>
              <p className="leading-relaxed">
                Datang pagi ke Lantai 24 Perpusnas RI untuk tempat baca tenang dengan panorama Monas 360°.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F8FBFF] border border-sky-100">
              <div className="font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                <Trees className="w-4 h-4 text-[#15803D]" />
                <span>Pagi di Taman Kota</span>
              </div>
              <p className="leading-relaxed">
                Kunjungi Tebet Eco Park pukul 06.30–08.30 WIB untuk udara segar dan foto santai tanpa antrean.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F6FCF9] border border-emerald-100">
              <div className="font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                <Coffee className="w-4 h-4 text-[#0F766E]" />
                <span>Senja Ruang Kreatif</span>
              </div>
              <p className="leading-relaxed">
                Area M Bloc Space dan Pos Bloc paling ramai dikunjungi mulai pukul 16.30 WIB hingga malam.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Random Explore Modal */}
      <RandomExploreModal
        places={places}
        isOpen={isRandomModalOpen}
        onClose={() => setIsRandomModalOpen(false)}
        onSelectPlace={(id) => openPlaceDetail(id)}
      />
    </div>
  );
};
