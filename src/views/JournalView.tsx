import React, { useState, useMemo } from 'react';
import {
  Search,
  Clock,
  Calendar,
  MapPin,
  ArrowRight,
  Compass,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import {
  JOURNAL_CATEGORIES,
  JOURNAL_ARTICLES,
  JournalCategoryId,
} from '../data/journalData';
import { useApp } from '../context/AppContext';

const INITIAL_VISIBLE_COUNT = 6;
const LOAD_MORE_STEP = 4;

export const JournalView: React.FC = () => {
  const { setCurrentPage, openJournalDetail } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<'all' | JournalCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  const featuredPrimary = useMemo(
    () => JOURNAL_ARTICLES.find((a) => a.featuredRank === 1) || JOURNAL_ARTICLES[0],
    []
  );

  const featuredCompanions = useMemo(
    () =>
      JOURNAL_ARTICLES.filter(
        (a) => a.id !== featuredPrimary.id && (a.isFeatured || (a.featuredRank && a.featuredRank <= 4))
      ).slice(0, 3),
    [featuredPrimary.id]
  );

  const activeCategoryMeta = useMemo(
    () => JOURNAL_CATEGORIES.find((cat) => cat.id === selectedCategory) || null,
    [selectedCategory]
  );

  const filteredStories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return JOURNAL_ARTICLES.filter((article) => {
      const matchesCategory =
        selectedCategory === 'all' || article.categoryId === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        article.title.toLowerCase().includes(query) ||
        article.categoryLabel.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        article.region.toLowerCase().includes(query)
      );
    });
  }, [selectedCategory, searchQuery]);

  const visibleStories = useMemo(
    () => filteredStories.slice(0, visibleCount),
    [filteredStories, visibleCount]
  );

  const hasMoreStories = visibleCount < filteredStories.length;

  const handleSelectCategory = (catId: 'all' | JournalCategoryId) => {
    setSelectedCategory(catId);
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  };

  const scrollToExploreStories = () => {
    const el = document.getElementById('explore-all-stories');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-16 lg:space-y-20 pb-12">
      {/* ========================================================================= */}
      {/* 1. EDITORIAL HERO SECTION                                                 */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EEF6FB] via-[#F6FAFD] to-[#F6FAFD] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Editorial Copy Left */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#0F766E]">
                <BookOpen className="w-3.5 h-3.5 text-[#15803D]" />
                <span>JAVERA JOURNAL — STORIES OF JAKARTA</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-semibold text-[#0B2545] tracking-tight leading-[1.08]">
                Discover the Stories Behind Every Corner of{' '}
                <span className="italic text-[#15803D]">Jakarta.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Jelajahi cerita, budaya, tempat tersembunyi, dan berbagai pengalaman menarik yang membuat Jakarta selalu punya sesuatu untuk ditemukan.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={scrollToExploreStories}
                  className="px-6 py-3.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-700/20 transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Explore Stories</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage('explore');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#0B2545] border border-slate-200 hover:border-[#0F766E] text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#0F766E]" />
                  <span>Discover Jakarta</span>
                </button>
              </div>

              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                <span>
                  <strong className="font-bold text-[#0B2545] font-mono">{JOURNAL_ARTICLES.length}</strong>{' '}
                  Cerita Kurasi
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  <strong className="font-bold text-[#0B2545] font-mono">{JOURNAL_CATEGORIES.length}</strong>{' '}
                  Rubrik Editorial
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>5 Wilayah DKI Jakarta</span>
              </div>
            </div>

            {/* Editorial Visual Collage Right */}
            <div className="lg:col-span-6">
              <div className="relative rounded-[28px] overflow-hidden bg-white border border-slate-200/80 shadow-[0_24px_56px_rgba(11,37,69,0.10)] p-3 sm:p-4">
                <div className="relative aspect-[4/3] sm:aspect-[16/11] rounded-2xl overflow-hidden bg-slate-100">
                  <img
                    src="/images/hero_jakarta_daylight.jpg"
                    alt="Pemandangan kota Jakarta dan Monas di pagi hari cerah"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = '/images/journal_kota_tua.jpg';
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2545]/55 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-4 text-white">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-200">
                        Edisi Majalah Digital
                      </p>
                      <p className="font-editorial text-lg sm:text-xl font-semibold leading-snug mt-0.5">
                        Potret Jakarta dari Sudut Budaya, Rasa, dan Ruang Hijau
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. FEATURED STORIES — "Stories Worth Discovering"                         */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#15803D]">
              Pilihan Editor
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B2545] tracking-tight mt-1">
              Stories Worth Discovering
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md">
            Kisah pilihan tentang warisan kota, sudut tenang di tengah kesibukan, dan jejak rasa Jakarta.
          </p>
        </div>

        {/* Asymmetric Editorial Layout: 7-col Lead + 5-col Stacked Companion Stories */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-stretch">
          {/* Primary Lead Story */}
          <article
            onClick={() => openJournalDetail(featuredPrimary.slug)}
            className="lg:col-span-7 group bg-white rounded-3xl border border-slate-200/80 hover:border-[#0F766E]/60 overflow-hidden shadow-xs hover:shadow-[0_18px_44px_rgba(11,37,69,0.08)] transition-all duration-300 flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={featuredPrimary.imageUrl}
                  alt={featuredPrimary.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = featuredPrimary.fallbackImageUrl;
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2545]/40 via-transparent to-transparent opacity-70" />
                <span className="absolute bottom-4 left-4 px-3 py-1 rounded-lg bg-white/95 text-[10px] font-bold uppercase tracking-wider text-[#0B2545] shadow-xs">
                  Sorotan Utama
                </span>
              </div>

              <div className="p-6 sm:p-8 space-y-3.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                  <span className="font-bold uppercase tracking-wider text-[#15803D]">
                    {featuredPrimary.categoryLabel}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {featuredPrimary.publishedAt}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-[#0F766E]" />
                    {featuredPrimary.readTime}
                  </span>
                </div>

                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B2545] group-hover:text-[#0F766E] transition-colors leading-[1.2]">
                  {featuredPrimary.title}
                </h3>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed line-clamp-3">
                  {featuredPrimary.excerpt}
                </p>
              </div>
            </div>

            <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500 inline-flex items-center gap-1.5 font-medium">
                <MapPin className="w-3.5 h-3.5 text-[#0284C7]" />
                {featuredPrimary.region}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openJournalDetail(featuredPrimary.slug);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <span>Read the Story</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </article>

          {/* Companion Editorial Stories Stack */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            {featuredCompanions.map((story) => (
              <article
                key={story.id}
                onClick={() => openJournalDetail(story.slug)}
                className="group flex-1 bg-white rounded-2xl border border-slate-200/80 hover:border-[#0F766E]/60 p-4 sm:p-5 shadow-2xs hover:shadow-lg transition-all duration-300 flex gap-4 sm:gap-5 items-center cursor-pointer"
              >
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <img
                    src={story.imageUrl}
                    alt={story.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = story.fallbackImageUrl;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                    <span className="font-bold uppercase tracking-wider text-[#0F766E]">
                      {story.categoryLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-mono">{story.readTime}</span>
                  </div>

                  <h3 className="font-editorial text-base sm:text-lg font-semibold text-[#0B2545] group-hover:text-[#15803D] transition-colors leading-snug line-clamp-2">
                    {story.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {story.excerpt}
                  </p>

                  <div className="pt-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">{story.publishedAt}</span>
                    <span className="font-bold text-[#15803D] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      <span>Read the Story</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. EXPLORE ALL STORIES (Search + Category Filter + Grid + Load More)      */}
      {/* ========================================================================= */}
      <section
        id="explore-all-stories"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 scroll-mt-24"
      >
        <div className="bg-white rounded-[28px] border border-slate-200/80 p-6 sm:p-8 lg:p-10 shadow-[0_8px_30px_rgba(11,37,69,0.04)] space-y-7">
          {/* Header & Search */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#0284C7]">
                Arsip Majalah Jakarta
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B2545] tracking-tight">
                Explore All Stories
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                {activeCategoryMeta
                  ? activeCategoryMeta.description
                  : 'Temukan seluruh cerita perjalanan, budaya, kuliner, dan ruang terbuka Jakarta.'}
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Cari judul atau kategori cerita..."
                aria-label="Cari artikel Javera Journal"
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#F8FBFF] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#15803D] text-slate-800 placeholder-slate-400"
              />
            </div>
          </div>

          {/* Interactive Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter rubrik Javera Journal"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-slate-100"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => handleSelectCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#0B2545] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              Semua Cerita ({JOURNAL_ARTICLES.length})
            </button>

            {JOURNAL_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category.id;
              const count = JOURNAL_ARTICLES.filter((a) => a.categoryId === category.id).length;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectCategory(category.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#15803D] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-[#15803D]'
                  }`}
                >
                  {category.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Articles Grid */}
          {visibleStories.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {visibleStories.map((article) => (
                  <article
                    key={article.id}
                    onClick={() => openJournalDetail(article.slug)}
                    className="group bg-[#FBFDFF] rounded-2xl border border-slate-200/80 hover:border-[#0F766E]/60 overflow-hidden shadow-2xs hover:shadow-[0_14px_34px_rgba(11,37,69,0.07)] transition-all duration-300 flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                        <img
                          src={article.imageUrl}
                          alt={article.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = article.fallbackImageUrl;
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                      </div>

                      <div className="p-5 sm:p-6 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                          <span className="font-bold uppercase tracking-wider text-[#0F766E]">
                            {article.categoryLabel}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="font-mono inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {article.readTime}
                          </span>
                        </div>

                        <h3 className="font-editorial text-xl font-semibold text-[#0B2545] group-hover:text-[#15803D] transition-colors leading-snug line-clamp-2">
                          {article.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                          {article.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 pb-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-400">{article.publishedAt}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openJournalDetail(article.slug);
                        }}
                        className="font-bold text-[#15803D] hover:text-[#0B2545] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <span>Read the Story</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {/* Load More & Count Status */}
              <div className="pt-4 flex flex-col items-center gap-3">
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  Menampilkan {visibleStories.length} dari {filteredStories.length} cerita
                </p>

                {hasMoreStories && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                    className="px-6 py-3 rounded-xl bg-[#0B2545] hover:bg-[#15803D] text-white text-xs font-bold shadow-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Muat Cerita Lainnya</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="py-14 text-center space-y-4">
              <p className="font-editorial text-xl text-[#0B2545]">
                Belum ada cerita yang cocok dengan pencarian Anda.
              </p>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                Coba kata kunci lain seperti Kota Tua, Tebet, Soto Betawi, atau tampilkan semua rubrik.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setVisibleCount(INITIAL_VISIBLE_COUNT);
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0B2545] inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Tampilkan Semua Cerita</span>
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default JournalView;
