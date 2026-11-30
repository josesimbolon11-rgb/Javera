import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { PlaceCard } from '../components/PlaceCard';
import { 
  Search, 
  MapPin, 
  ArrowRight, 
  Compass, 
  Sparkles, 
  Map as MapIcon, 
  GraduationCap, 
  Activity, 
  Users, 
  Laptop,
  CheckCircle2,
  Trees,
  BookOpen,
  Palette,
  Landmark,
  Church,
  Gamepad2,
  Utensils,
  ShoppingBag,
  Dices,
  Star,
  Leaf,
  Clock,
  Flame,
  Heart,
  Camera,
  Navigation,
  Train,
  Coffee,
  Calendar,
  CloudSun,
  ShieldCheck,
  Building2,
  ChevronRight,
  TrendingUp,
  X,
  Ticket
} from 'lucide-react';
import { 
  JAKARTA_REGIONS, 
  HERO_IMAGE,
  TEBET_ECO_PARK_IMAGE,
  PERPUSNAS_IMAGE,
  MBLOC_IMAGE 
} from '../constants/jakarta';
import { RandomExploreModal } from '../components/home/RandomExplore';
import { ExploreHariIni } from '../components/home/ExploreHariIni';
import { JakartaPicks } from '../components/home/JakartaPicks';
import { JakartaDalamSatuHari } from '../components/home/JakartaDalamSatuHari';
import { JakartaPunyaCerita } from '../components/home/JakartaPunyaCerita';

export const HomeView: React.FC = () => {
  const { 
    places, 
    categories, 
    setCurrentPage, 
    openPlaceDetail,
    openBookingModal,
    setFilterState, 
    setCategoryFilter, 
    setRegionFilter 
  } = useApp();

  const [heroSearch, setHeroSearch] = useState('');
  const [heroRegion, setHeroRegion] = useState('Semua Wilayah');
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('all');
  const [isRandomModalOpen, setIsRandomModalOpen] = useState(false);
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);

  // Time-aware greeting
  const [greeting, setGreeting] = useState({ text: 'Selamat Beraktivitas', timeStr: '', period: 'siang' });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hour = now.getHours();
      let greetText = 'Selamat Datang';
      let period = 'siang';

      if (hour >= 4 && hour < 11) {
        greetText = 'Selamat Pagi';
        period = 'pagi';
      } else if (hour >= 11 && hour < 15) {
        greetText = 'Selamat Siang';
        period = 'siang';
      } else if (hour >= 15 && hour < 18) {
        greetText = 'Selamat Sore';
        period = 'sore';
      } else {
        greetText = 'Selamat Malam';
        period = 'malam';
      }

      const timeFormatted = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
      setGreeting({ text: greetText, timeStr: timeFormatted, period });
    };

    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  const heroFeaturedPlaces = [
    {
      id: 'taman-11',
      title: 'Tebet Eco Park',
      tagline: 'Oase Hijau & Infinity Link Bridge',
      region: 'Jakarta Selatan',
      category: 'Taman Kota',
      rating: 4.9,
      reviews: '540+ ulasan',
      image: TEBET_ECO_PARK_IMAGE,
      quote: 'Kawasan hijau 7,3 hektar peraih penghargaan arsitektur dunia dengan jembatan melengkung oranye yang menghubungkan dua sisi taman.',
      label: 'Ruang Hijau Ikonik',
      badgeColor: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40'
    },
    {
      id: 'perpustakaan-1',
      title: 'Perpustakaan Nasional RI',
      tagline: 'Menara Buku Tertinggi & Panorama Monas 360°',
      region: 'Jakarta Pusat',
      category: 'Perpustakaan',
      rating: 4.9,
      reviews: '620+ ulasan',
      image: PERPUSNAS_IMAGE,
      quote: '24 lantai perbendaharaan literatur dengan pemandangan langsung ke Monas, dilengkapi wifi super cepat dan sofa baca yang nyaman.',
      label: 'Pusat Literasi Dunia',
      badgeColor: 'bg-sky-500/25 text-sky-200 border-sky-400/40'
    },
    {
      id: 'kreatif-1',
      title: 'M Bloc Space',
      tagline: 'Jantung Budaya Pop & Musik Urban Kekinian',
      region: 'Jakarta Selatan',
      category: 'Ruang Kreatif',
      rating: 4.8,
      reviews: '490+ ulasan',
      image: MBLOC_IMAGE,
      quote: 'Revitalisasi bekas kompleks percetakan uang Peruri menjadi arena musik indie, pameran seni kontemporer, dan kuliner lokal kekinian.',
      label: 'Hub Kreatif Populer',
      badgeColor: 'bg-teal-500/25 text-teal-200 border-teal-400/40'
    }
  ];

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilterState((prev) => ({
      ...prev,
      searchQuery: heroSearch,
      region: heroRegion,
    }));
    setCurrentPage('explore');
  };

  // Popular places (top ratings or designated popular)
  const popularPlaces = useMemo(() => {
    return places
      .filter((p) => p.isPopular || p.rating >= 4.8)
      .slice(0, 4);
  }, [places]);

  // Tabbed places for "Jelajahi Berdasarkan Kategori"
  const categoryPlaces = useMemo(() => {
    return activeCategoryTab === 'all'
      ? places.slice(0, 6)
      : places.filter((p) => p.category === activeCategoryTab).slice(0, 6);
  }, [places, activeCategoryTab]);

  // Featured reservable places for Booking section
  const featuredReservablePlaces = useMemo(() => {
    return places.filter((p) => p.bookingConfig?.isBookingAvailable).slice(0, 3);
  }, [places]);

  // Curated moods for atmosphere quick picker with Green & Blue Harmony
  const moodCapsules = [
    {
      id: 'healing',
      title: 'Piknik & Ruang Hijau',
      subtitle: 'Taman rimbun & danau teduh',
      icon: <Trees className="w-5 h-5 text-emerald-600" />,
      bgGradient: 'from-emerald-50 via-teal-50/40 to-transparent hover:border-emerald-500',
      action: () => {
        setCategoryFilter('taman');
      }
    },
    {
      id: 'study',
      title: 'Fokus Nugas & WFH',
      subtitle: 'Wifi cepat, hening & stopkontak',
      icon: <BookOpen className="w-5 h-5 text-sky-600" />,
      bgGradient: 'from-sky-50 via-blue-50/40 to-transparent hover:border-sky-500',
      action: () => {
        setCategoryFilter('perpustakaan');
      }
    },
    {
      id: 'creative',
      title: 'Eksplorasi Seni & Indie',
      subtitle: 'Galeri pameran & ruang temu',
      icon: <Palette className="w-5 h-5 text-teal-600" />,
      bgGradient: 'from-teal-50 via-emerald-50/40 to-transparent hover:border-teal-500',
      action: () => {
        setCategoryFilter('kreatif');
      }
    },
    {
      id: 'kuliner',
      title: 'Jelajah Kuliner Warga',
      subtitle: 'Street food & kafe legendaris',
      icon: <Utensils className="w-5 h-5 text-emerald-600" />,
      bgGradient: 'from-emerald-50/70 via-blue-50/30 to-transparent hover:border-emerald-500',
      action: () => {
        setCategoryFilter('kuliner');
      }
    },
    {
      id: 'heritage',
      title: 'Nostalgia & Cagar Budaya',
      subtitle: 'Gedung tua & sejarah Batavia',
      icon: <Landmark className="w-5 h-5 text-blue-600" />,
      bgGradient: 'from-blue-50 via-teal-50/40 to-transparent hover:border-blue-500',
      action: () => {
        setCategoryFilter('budaya');
      }
    },
    {
      id: 'sport',
      title: 'Jogging & Olahraga',
      subtitle: 'Lintasan lari & gelanggang publik',
      icon: <Activity className="w-5 h-5 text-teal-600" />,
      bgGradient: 'from-teal-50/80 via-sky-50/40 to-transparent hover:border-teal-500',
      action: () => {
        setCategoryFilter('olahraga');
      }
    }
  ];

  // Helper category theme with fresh Green & Blue harmony
  const getCategoryTheme = (id: string) => {
    switch (id) {
      case 'taman':
        return {
          icon: <Trees className="w-5 h-5 text-emerald-600" />,
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          hoverBg: 'hover:border-emerald-400 hover:shadow-emerald-500/10',
          accent: 'text-emerald-600'
        };
      case 'perpustakaan':
        return {
          icon: <BookOpen className="w-5 h-5 text-sky-600" />,
          bg: 'bg-sky-50 text-sky-700 border-sky-200',
          hoverBg: 'hover:border-sky-400 hover:shadow-sky-500/10',
          accent: 'text-sky-600'
        };
      case 'belajar':
        return {
          icon: <Laptop className="w-5 h-5 text-blue-600" />,
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          hoverBg: 'hover:border-blue-400 hover:shadow-blue-500/10',
          accent: 'text-blue-600'
        };
      case 'kreatif':
        return {
          icon: <Palette className="w-5 h-5 text-teal-600" />,
          bg: 'bg-teal-50 text-teal-700 border-teal-200',
          hoverBg: 'hover:border-teal-400 hover:shadow-teal-500/10',
          accent: 'text-teal-600'
        };
      case 'olahraga':
        return {
          icon: <Activity className="w-5 h-5 text-emerald-600" />,
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          hoverBg: 'hover:border-emerald-400 hover:shadow-emerald-500/10',
          accent: 'text-emerald-600'
        };
      case 'ibadah':
        return {
          icon: <Church className="w-5 h-5 text-teal-700" />,
          bg: 'bg-teal-50 text-teal-700 border-teal-200',
          hoverBg: 'hover:border-teal-400 hover:shadow-teal-500/10',
          accent: 'text-teal-700'
        };
      case 'hiburan':
        return {
          icon: <Gamepad2 className="w-5 h-5 text-sky-600" />,
          bg: 'bg-sky-50 text-sky-700 border-sky-200',
          hoverBg: 'hover:border-sky-400 hover:shadow-sky-500/10',
          accent: 'text-sky-600'
        };
      case 'kuliner':
        return {
          icon: <Utensils className="w-5 h-5 text-emerald-700" />,
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          hoverBg: 'hover:border-emerald-400 hover:shadow-emerald-500/10',
          accent: 'text-emerald-700'
        };
      case 'belanja':
        return {
          icon: <ShoppingBag className="w-5 h-5 text-blue-600" />,
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          hoverBg: 'hover:border-blue-400 hover:shadow-blue-500/10',
          accent: 'text-blue-600'
        };
      case 'budaya':
        return {
          icon: <Landmark className="w-5 h-5 text-teal-700" />,
          bg: 'bg-teal-50 text-teal-700 border-teal-200',
          hoverBg: 'hover:border-teal-400 hover:shadow-teal-500/10',
          accent: 'text-teal-700'
        };
      default:
        return {
          icon: <Compass className="w-5 h-5 text-teal-600" />,
          bg: 'bg-teal-50 text-teal-700 border-teal-200',
          hoverBg: 'hover:border-teal-400 hover:shadow-teal-500/10',
          accent: 'text-teal-600'
        };
    }
  };

  return (
    <div className="space-y-16 lg:space-y-24">
      {/* Hero Section (Fresh Green & Blue Harmony - No Black!) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-teal-800 to-blue-900 text-white rounded-3xl border border-teal-600/40 shadow-2xl mx-3 sm:mx-6 lg:mx-8">
        {/* Background Cinematic Texture with Green-Blue Radiant Atmosphere */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src={HERO_IMAGE}
            alt="Skyline Jakarta"
            className="w-full h-full object-cover object-center opacity-20 scale-105 filter saturate-150"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/85 via-teal-900/80 to-blue-950/75" />
          <div className="absolute inset-0 bg-gradient-to-t from-teal-950/80 via-transparent to-emerald-900/40" />
          
          {/* Radiant Glow Spheres in Emerald and Sky-Blue */}
          <div className="absolute top-1/4 left-1/6 w-96 h-96 bg-emerald-400/30 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sky-400/25 rounded-full blur-3xl" />
          <div className="absolute top-1/2 right-1/3 w-72 h-72 bg-teal-300/20 rounded-full blur-3xl" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 px-5 sm:px-10 lg:px-14 py-10 sm:py-16 lg:py-20">
          {/* Live Jakarta Time & Atmosphere Badge (Emerald & Blue) */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-white text-xs font-medium backdrop-blur-md shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
              </span>
              <span className="font-bold text-white">{greeting.text}, Jakarta!</span>
              <span className="text-teal-200">•</span>
              <span className="text-teal-100 font-mono text-[11px]">{greeting.timeStr}</span>
              <span className="text-teal-200">•</span>
              <span className="text-emerald-200 flex items-center gap-1 font-semibold">
                <CloudSun className="w-3.5 h-3.5 text-amber-300" />
                <span>30°C</span>
              </span>
            </div>

            <div className="hidden sm:inline-flex items-center gap-2 text-xs text-teal-100 bg-white/10 px-3.5 py-1.5 rounded-full border border-white/15 backdrop-blur-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>Direktori Ruang Publik Resmi & Terverifikasi</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: Headlines & Search */}
            <div className="lg:col-span-7 space-y-6">
              {/* Main Heading with Green-Blue Luminous Accent */}
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase text-teal-200">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300 animate-spin" style={{ animationDuration: '6s' }} />
                  <span>Urban Discovery Jakarta Platform</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.12]">
                  Setiap Sudut Jakarta Punya Cerita.{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-sky-200">
                    Temukan Ruangmu.
                  </span>
                </h1>
                
                <p className="text-sm sm:text-base text-teal-100/95 leading-relaxed max-w-xl font-normal">
                  Dari teduhnya kanopi pepohonan kota, heningnya lantai perpustakaan megah berpanorama Monas, hingga ruang seni kontemporer tempat ide bersemi — jelajahi 180+ ruang publik pilihan untuk belajar, bersantai, dan menghidupkan harimu.
                </p>
              </div>

              {/* High-End Search Bar Container (Fresh Clean White with Teal Accents) */}
              <form 
                onSubmit={handleHeroSearchSubmit}
                className="bg-white p-2 rounded-2xl shadow-2xl border border-teal-200/60 flex flex-col sm:flex-row gap-2 max-w-2xl transition-all focus-within:ring-2 focus-within:ring-emerald-400"
              >
                {/* Search Text Input */}
                <div className="relative flex-1 flex items-center pl-2">
                  <Search className="w-4 h-4 text-teal-600 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Cari perpustakaan tenang, taman asri, amfiteater..."
                    className="w-full pl-3 pr-8 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none font-medium"
                  />
                  {heroSearch && (
                    <button 
                      type="button" 
                      onClick={() => setHeroSearch('')}
                      className="absolute right-2 text-slate-400 hover:text-slate-600 p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Wilayah Dropdown */}
                <div className="relative border-t sm:border-t-0 sm:border-l border-slate-200 pl-0 sm:pl-2 flex items-center">
                  <MapPin className="hidden sm:block w-4 h-4 text-teal-600 ml-2 shrink-0" />
                  <select
                    value={heroRegion}
                    onChange={(e) => setHeroRegion(e.target.value)}
                    aria-label="Pilih Wilayah Jakarta"
                    className="w-full sm:w-44 py-2.5 px-3 text-xs font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
                  >
                    {JAKARTA_REGIONS.map((reg) => (
                      <option key={reg} value={reg} className="text-slate-900 bg-white">{reg}</option>
                    ))}
                  </select>
                </div>

                {/* Action Buttons in Emerald & Teal-Blue */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="submit"
                    className="flex-1 sm:flex-initial py-2.5 px-5 bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-700/30 transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer active:scale-95"
                  >
                    <span>Jelajahi</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsRandomModalOpen(true)}
                    className="flex-1 sm:flex-initial py-2.5 px-3.5 bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-400 hover:to-blue-400 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer active:scale-95"
                    title="Acak Tempat Rekomendasi (Surprise Me)"
                  >
                    <Dices className="w-4 h-4 text-teal-100" />
                    <span>Acak Tempat</span>
                  </button>
                </div>
              </form>

              {/* Trending Discovery Chips with Emerald/Teal Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                <span className="font-semibold text-teal-200 flex items-center gap-1 shrink-0">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Trending:</span>
                </span>
                {[
                  { label: "🌿 Tebet Eco Park", query: "Tebet Eco Park" },
                  { label: "📚 Perpusnas RI", query: "Perpustakaan Nasional" },
                  { label: "🎨 M Bloc Space", query: "M Bloc" },
                  { label: "☕ Kuliner Sabang", query: "Jalan Sabang" },
                  { label: "🏛️ Kota Tua", query: "Kota Tua" }
                ].map((tag) => (
                  <button
                    key={tag.label}
                    type="button"
                    onClick={() => {
                      setFilterState((prev) => ({ ...prev, searchQuery: tag.query, category: 'all' as any }));
                      setCurrentPage('explore');
                    }}
                    className="px-3 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 hover:border-emerald-300/50 transition-all text-xs font-medium cursor-pointer shadow-xs active:scale-95"
                  >
                    {tag.label}
                  </button>
                ))}
              </div>

              {/* 4 Key City Pulse Metrics (Lush Teal-Blue Tint) */}
              <div className="pt-4 border-t border-teal-500/30 grid grid-cols-2 sm:grid-cols-4 gap-3 text-teal-100">
                <div className="bg-white/10 hover:bg-white/15 transition-colors rounded-2xl p-3 border border-white/15 backdrop-blur-sm">
                  <div className="text-xl font-black text-white tabular-nums">
                    {places.filter((p) => p.publicationStatus !== 'draft').length}
                  </div>
                  <div className="text-[11px] text-teal-200 mt-0.5 font-medium">Ruang Publik Terdata</div>
                </div>
                <div className="bg-white/10 hover:bg-white/15 transition-colors rounded-2xl p-3 border border-white/15 backdrop-blur-sm">
                  <div className="text-xl font-black text-white tabular-nums">5 Wilayah</div>
                  <div className="text-[11px] text-teal-200 mt-0.5 font-medium">DKI Jakarta Lengkap</div>
                </div>
                <div className="bg-white/10 hover:bg-white/15 transition-colors rounded-2xl p-3 border border-white/15 backdrop-blur-sm">
                  <div className="text-xl font-black text-emerald-300 tabular-nums">
                    {places.length > 0
                      ? `${(places.reduce((acc, p) => acc + (p.rating || 0), 0) / places.length).toFixed(1)} ★`
                      : '0.0 ★'}
                  </div>
                  <div className="text-[11px] text-teal-200 mt-0.5 font-medium">Rating Warga Nyata</div>
                </div>
                <div className="bg-white/10 hover:bg-white/15 transition-colors rounded-2xl p-3 border border-white/15 backdrop-blur-sm">
                  <div className="text-xl font-black text-sky-300 tabular-nums">100%</div>
                  <div className="text-[11px] text-teal-200 mt-0.5 font-medium">Terbuka Untuk Umum</div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Featured Showcase (Spacious & Clean Floating Card) */}
            <div className="lg:col-span-5">
              <div className="space-y-3">
                {/* Active Showcase Card */}
                {(() => {
                  const slide = heroFeaturedPlaces[activeHeroSlide];
                  return (
                    <div 
                      onClick={() => openPlaceDetail(slide.id)}
                      className="group relative rounded-3xl overflow-hidden shadow-2xl border border-teal-400/40 bg-teal-950/80 cursor-pointer transition-all duration-300 hover:shadow-teal-500/30 hover:border-emerald-300/80 h-[440px] sm:h-[480px] flex flex-col justify-between"
                    >
                      {/* Full-Cover Background Image */}
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        onError={(e) => {
                          const fallback = slide.id === 'taman-11' 
                            ? '/images/tebet_eco_park.jpg' 
                            : slide.id === 'perpustakaan-1'
                            ? '/images/perpusnas_reading_room.jpg'
                            : '/images/mbloc_creative_space.jpg';
                          if (e.currentTarget.src !== fallback) {
                            e.currentTarget.src = fallback;
                          }
                        }}
                      />
                      
                      {/* Gentle Vignette Gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-slate-950/20 pointer-events-none" />
                      
                      {/* Top Badges Header */}
                      <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-2">
                        <span className={`text-[11px] font-bold px-3 py-1.5 rounded-xl backdrop-blur-md border flex items-center gap-1.5 shadow-md ${slide.badgeColor}`}>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{slide.label}</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-1.5 rounded-xl backdrop-blur-md border border-white/20 shadow-md">
                            {slide.region}
                          </span>
                        </div>
                      </div>

                      {/* Bottom Floating Glass Information Card */}
                      <div className="relative z-10 m-3 sm:m-4 p-4 sm:p-5 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-white/20 text-white shadow-xl transition-all duration-300 group-hover:border-emerald-400/50">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-1 flex items-center gap-1.5">
                          <Leaf className="w-3 h-3 text-emerald-400" />
                          <span>{slide.tagline}</span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight group-hover:text-teal-200 transition-colors">
                          {slide.title}
                        </h3>
                        <p className="text-xs text-teal-100/90 mt-1.5 line-clamp-2 leading-relaxed">
                          {slide.quote}
                        </p>

                        <div className="mt-3.5 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-teal-100">
                          <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-lg border border-white/10">
                            <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                            <span className="text-amber-200 font-bold">{slide.rating.toFixed(1)}</span>
                            <span className="text-teal-200 text-[11px]">({slide.reviews})</span>
                          </div>
                          <span className="text-emerald-300 group-hover:text-emerald-200 font-bold flex items-center gap-1.5 text-xs">
                            <span>Buka Info Detail</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Tab Switchers: 3 Iconic Spots with Green & Blue Indicator */}
                <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                  {heroFeaturedPlaces.map((item, idx) => {
                    const isActive = activeHeroSlide === idx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveHeroSlide(idx)}
                        className={`p-2.5 sm:p-3 rounded-2xl text-left transition-all cursor-pointer border ${
                          isActive
                            ? 'bg-white/30 border-emerald-300 text-white shadow-lg ring-1 ring-emerald-300/60 scale-[1.02]'
                            : 'bg-white/10 border-white/15 text-teal-200 hover:text-white hover:bg-white/20'
                        }`}
                      >
                        <div className="text-[10px] uppercase tracking-wider font-extrabold text-teal-200 flex items-center gap-1">
                          {idx === 0 ? "🌿 Taman" : idx === 1 ? "📚 Perpus" : "🎨 Kreatif"}
                        </div>
                        <div className="text-xs font-bold truncate mt-1 text-white">
                          {item.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* "Mau Kemana Hari Ini?" - Mood & Activity Quick Matcher */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5 text-emerald-600" />
            <span>Suasana & Mood</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Mau Kemana Hari Ini?
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih suasana yang kamu cari, kami filterkan ruang publik yang paling cocok untuk rencanamu.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {moodCapsules.map((m) => (
            <button
              key={m.id}
              onClick={m.action}
              className={`p-4 rounded-2xl bg-white border border-slate-200 hover:shadow-md transition-all duration-200 text-left flex flex-col justify-between group cursor-pointer bg-gradient-to-b ${m.bgGradient}`}
            >
              <div className="w-10 h-10 rounded-xl bg-white shadow-xs border border-teal-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                {m.icon}
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors leading-tight">
                  {m.title}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                  {m.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 1. Explore Hari Ini (Daily Fresh Recommendations) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ExploreHariIni places={places} />
      </div>

      {/* Section Kategori Tempat (Aesthetic Green & Blue Hub Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Kategori Direktori</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
              Jelajahi Berdasarkan Kebutuhan
            </h2>
          </div>
          <p className="text-xs text-slate-500 max-w-md">
            Pilih kategori untuk memfilter ruang publik yang cocok untuk belajar, berolahraga, bersosialisasi, atau rekreasi santai.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const count = places.filter((p) => p.category === cat.id).length;
            const theme = getCategoryTheme(cat.id);
            return (
              <div
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`group bg-white p-5 rounded-2xl border border-slate-200 ${theme.hoverBg} hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-teal-50/60 border border-teal-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {theme.icon}
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 tabular-nums">
                      {count} tempat
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-500">
                  <span className="group-hover:text-teal-700 transition-colors font-semibold">Jelajahi Kategori</span>
                  <ArrowRight className="w-4 h-4 text-teal-600 opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Jakarta Picks (Activity Based Collections) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <JakartaPicks places={places} />
      </div>

      {/* Section Tempat Populer */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Rekomendasi Warga</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
              Tempat Paling Populer di Jakarta
            </h2>
          </div>
          <button
            onClick={() => {
              setFilterState((prev) => ({ ...prev, sortBy: 'popular' }));
              setCurrentPage('explore');
            }}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>Lihat Semua Tempat Populer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularPlaces.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      </section>

      {/* Interactive Map Callout Banner (Vibrant Green & Blue Harmony - No Black) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-teal-800 to-blue-800 text-white p-8 sm:p-12 shadow-2xl border border-teal-500/40">
          {/* Subtle Decorative Grid Texture */}
          <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#a7f3d0_1px,transparent_1px)] [background-size:16px_16px]" />
          
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-xl text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-teal-100 text-xs font-semibold backdrop-blur-sm">
                <MapIcon className="w-3.5 h-3.5 text-emerald-300" />
                <span>Peta Interaktif Jakarta</span>
                <span className="text-teal-300">•</span>
                <span className="text-emerald-200">Google Maps & OpenStreetMap</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Ingin Menjelajah Berdasarkan Lokasi Terdekat?
              </h2>
              <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed">
                Buka peta digital interaktif Jakarta. Lihat pin warna-warni untuk setiap kategori, gunakan fitur radius lokasi Anda, dan temukan rute tercepat ke taman, perpustakaan, atau tempat nugas terdekat.
              </p>

              {/* Quick map highlights */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-teal-100 pt-1">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Google Maps SDK</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Pin Tematik Berwarna</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Petunjuk Arah Rute</span>
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
              <button
                onClick={() => setCurrentPage('map')}
                className="w-full sm:w-auto px-7 py-4 bg-white hover:bg-emerald-50 text-teal-800 hover:text-teal-900 font-bold text-xs rounded-xl shadow-xl shadow-teal-900/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <MapIcon className="w-4 h-4 text-emerald-600" />
                <span>Buka Peta Interaktif</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Fitur Baru: Booking Tempat  —  Atur Kunjunganmu */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <div className="bg-gradient-to-br from-blue-900 via-teal-900 to-emerald-900 rounded-3xl p-6 sm:p-8 lg:p-10 text-white shadow-xl border border-teal-500/30 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold mb-2">
                  <Ticket className="w-3.5 h-3.5" />
                  <span>Fitur Baru Javera</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Temukan Tempat, Atur Kunjunganmu
                </h2>
                <p className="text-xs sm:text-sm text-teal-100/90 mt-1.5 max-w-2xl leading-relaxed">
                  Jelajahi berbagai tempat menarik di Jakarta dan rencanakan kunjunganmu dengan lebih mudah bersama Javera. Pilih jadwal, amankan slot kapasitas, dan dapatkan konfirmasi langsung.
                </p>
              </div>

              <button
                onClick={() => setCurrentPage('booking')}
                className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-950/40 transition-all flex items-center gap-2 shrink-0 self-start md:self-auto cursor-pointer"
              >
                <span>Buka Direktori Booking</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Grid of Reservable Venues */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {featuredReservablePlaces.map((place) => {
                const config = place.bookingConfig;
                return (
                  <div
                    key={place.id}
                    className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex flex-col justify-between hover:bg-white/15 hover:border-emerald-400/40 transition-all group"
                  >
                    <div>
                      <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-3">
                        <img
                          src={place.imageUrl || HERO_IMAGE}
                          alt={place.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-2.5 left-2.5">
                          <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-500 text-white shadow-xs">
                            {config?.isFree ? 'Gratis' : `Rp ${config?.pricePerPerson.toLocaleString('id-ID')}`}
                          </span>
                        </div>
                        <div className="absolute top-2.5 right-2.5">
                          <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-black/40 text-white backdrop-blur-xs">
                            {place.region}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-sm font-bold text-white group-hover:text-emerald-200 transition-colors line-clamp-1">
                        {place.name}
                      </h3>
                      <p className="text-[11px] text-teal-200 font-medium mt-0.5">
                        {config?.serviceType}
                      </p>

                      <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-teal-100">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-teal-300" /> {config?.availableSlots.length} Sesi Kunjungan</span>
                        <span className="flex items-center gap-1"><Users className="w-3 h-3 text-teal-300" /> Maks. {config?.maxCapacityPerSlot} / sesi</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2">
                      <button
                        onClick={() => openPlaceDetail(place.id)}
                        className="flex-1 py-2 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer text-center"
                      >
                        Detail
                      </button>
                      <button
                        onClick={() => openBookingModal(place.id)}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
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
        </div>
      </section>

      {/* Section "Jelajahi Berdasarkan Kategori" with Filter Segmented Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="bg-gradient-to-b from-teal-50/50 via-slate-50 to-emerald-50/30 rounded-3xl border border-teal-100 p-6 sm:p-8 lg:p-10 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">Koleksi Terpilih</span>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
                Jelajahi Berdasarkan Kategori
              </h2>
            </div>

            {/* Segmented Category Buttons (Green & Blue Gradient Active Pill) */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <button
                onClick={() => setActiveCategoryTab('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  activeCategoryTab === 'all'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:text-teal-800 border border-slate-200'
                }`}
              >
                Semua
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategoryTab(cat.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    activeCategoryTab === cat.id
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                      : 'bg-white text-slate-600 hover:text-teal-800 border border-slate-200'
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

          <div className="text-center mt-10">
            <button
              onClick={() => {
                if (activeCategoryTab !== 'all') {
                  setCategoryFilter(activeCategoryTab);
                } else {
                  setCurrentPage('explore');
                }
              }}
              className="px-6 py-3 bg-white hover:bg-emerald-50 text-teal-800 text-xs font-bold rounded-xl border border-teal-200 shadow-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Buka Direktori Lengkap di Halaman Jelajahi</span>
              <ArrowRight className="w-4 h-4 text-emerald-600" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Jakarta dalam 1 Hari (1-Day Travel Itinerary) */}
      <JakartaDalamSatuHari places={places} />

      {/* 5. Jakarta Punya Cerita (Storytelling) */}
      <JakartaPunyaCerita places={places} />

      {/* Target Pengguna Curated Guides */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">Panduan Komunitas</span>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Dibuat untuk Kebutuhan Nyata Warga
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Baik kamu mahasiswa yang butuh wifi stabil untuk skripsi, pecinta lari pagi, atau pendatang baru di Jakarta.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Pelajar & Mahasiswa</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Temukan perpustakaan ber-AC dingin, wifi edukasi cepat, dan stopkontak melimpah tanpa perlu bayar sewa cafe mahal.
              </p>
            </div>
            <button
              onClick={() => setCategoryFilter('perpustakaan')}
              className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center justify-between cursor-pointer"
            >
              <span>Cari Perpustakaan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Pecinta Olahraga & Lari</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Lintasan lari karet sintetis, kolam renang umum berstandar FINA, dan arena panjat tebing dengan biaya sangat terjangkau.
              </p>
            </div>
            <button
              onClick={() => setCategoryFilter('olahraga')}
              className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center justify-between cursor-pointer"
            >
              <span>Cari Gelanggang Olahraga</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
                <Palette className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Pegiat Seni & Ruang Kreatif</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Gedung cagar budaya yang direvitalisasi menjadi amfiteater, studio musik, pameran UMKM lokal, dan makerspace 3D printing.
              </p>
            </div>
            <button
              onClick={() => setCategoryFilter('kreatif')}
              className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center justify-between cursor-pointer"
            >
              <span>Cari Ruang Kreatif</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <Trees className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Pendatang & Rekreasi Santai</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Taman rindang berumur puluhan tahun, hutan kota tepi danau, serta panduan transit MRT dan Transjakarta tanpa takut tersesat.
              </p>
            </div>
            <button
              onClick={() => setCategoryFilter('taman')}
              className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center justify-between cursor-pointer"
            >
              <span>Cari Taman Kota</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Tips Eksplorasi Warga Jakarta (Green & Blue Fresh Styling) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-emerald-50/80 via-teal-50/70 to-blue-50/80 rounded-3xl p-6 sm:p-8 border border-teal-200/60 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-7 h-7 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-center text-xs font-bold"><Sparkles className="w-4 h-4 text-white" /></span>
            <h3 className="text-base font-bold text-slate-900">Tips Menjelajah Jakarta Seperti Warga Lokal</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-slate-600">
            <div className="bg-white p-3.5 rounded-xl border border-teal-100 shadow-xs">
              <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                <Train className="w-3.5 h-3.5 text-teal-600" />
                <span>Transit Terpadu</span>
              </div>
              <span>Gunakan kartu JakLingko atau kartu uang elektronik untuk integrasi MRT, LRT, dan bus Transjakarta.</span>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-teal-100 shadow-xs">
              <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span>Golden Hour Perpusnas</span>
              </div>
              <span>Datang sebelum jam 10.00 pagi ke Lantai 24 Perpusnas untuk mendapat tempat baca dengan pemandangan Monas 360°.</span>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-teal-100 shadow-xs">
              <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                <Trees className="w-3.5 h-3.5 text-emerald-600" />
                <span>Pagi di Tebet Eco Park</span>
              </div>
              <span>Kunjungi Tebet Eco Park pukul 06.30 - 08.30 WIB untuk menikmati udara segar dan foto di Infinity Link Bridge tanpa antrean.</span>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-teal-100 shadow-xs">
              <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                <Coffee className="w-3.5 h-3.5 text-teal-600" />
                <span>Senja di Ruang Kreatif</span>
              </div>
              <span>Kawasan M Bloc dan Pos Bloc memiliki suasana terbaik mulai pukul 16.30 WIB saat lampu-lampu taman mulai menyala.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Surprise Me / Random Explore Modal */}
      <RandomExploreModal
        places={places}
        isOpen={isRandomModalOpen}
        onClose={() => setIsRandomModalOpen(false)}
        onSelectPlace={(id) => openPlaceDetail(id)}
      />
    </div>
  );
};
