import React, { useState, useMemo } from 'react';
import { BookOpen, Clock, Calendar, MapPin, ArrowRight } from 'lucide-react';
import {
  JOURNAL_CATEGORIES,
  JOURNAL_ARTICLES,
  JournalCategoryId,
} from '../../data/journalData';
import { useApp } from '../../context/AppContext';

export const JaveraJournal: React.FC = () => {
  const { setCurrentPage, openJournalDetail } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'all' | JournalCategoryId>('all');

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'all') {
      return JOURNAL_ARTICLES.slice(0, 6);
    }
    return JOURNAL_ARTICLES.filter((article) => article.categoryId === selectedCategory);
  }, [selectedCategory]);

  const leadArticle = useMemo(() => {
    if (filteredArticles.length === 0) return null;
    if (selectedCategory === 'all') {
      return filteredArticles.find((a) => a.featuredRank === 1) || filteredArticles[0];
    }
    return filteredArticles[0];
  }, [filteredArticles, selectedCategory]);

  const secondaryArticles = useMemo(() => {
    if (!leadArticle) return [];
    return filteredArticles.filter((a) => a.id !== leadArticle.id);
  }, [filteredArticles, leadArticle]);

  return (
    <section
      id="javera-journal"
      aria-labelledby="javera-journal-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="bg-white rounded-[28px] sm:rounded-[34px] border border-slate-200/80 shadow-[0_10px_40px_rgba(11,37,69,0.04)] overflow-hidden">
        {/* Editorial Masthead Header */}
        <div className="px-6 sm:px-10 lg:px-12 pt-8 sm:pt-11 pb-7 border-b border-slate-200/80 bg-gradient-to-b from-[#F8FBFF] to-white">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#0F766E]">
                <BookOpen className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Javera Journal · Stories of Jakarta</span>
              </div>

              <h2
                id="javera-journal-heading"
                className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#0B2545] tracking-tight leading-[1.12]"
              >
                Cerita di Balik Setiap Sudut Jakarta
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Kumpulan esai visual, jejak sejarah kota, ragam kuliner legendaris, hingga ruang hijau tempat warga beristirahat sejenak.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCurrentPage('journal');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-5 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors self-start lg:self-auto cursor-pointer shrink-0"
            >
              <span>Buka Majalah Javera Journal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Interactive Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter kategori artikel Javera Journal"
            className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#0B2545] text-white shadow-sm'
                  : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              Semua Cerita
            </button>

            {JOURNAL_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#15803D] text-white shadow-sm'
                      : 'bg-slate-100/90 text-slate-600 hover:bg-emerald-50 hover:text-[#15803D]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial Content Canvas */}
        <div className="p-6 sm:p-10 lg:p-12 space-y-10 sm:space-y-12">
          {/* Featured Lead Story Spread */}
          {leadArticle && (
            <article
              onClick={() => openJournalDetail(leadArticle.slug)}
              className="group grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center rounded-3xl bg-[#F8FBFF] border border-slate-200/80 hover:border-[#0F766E]/50 p-4 sm:p-6 transition-all duration-300 hover:shadow-[0_16px_44px_rgba(11,37,69,0.08)] cursor-pointer"
            >
              <div className="lg:col-span-7 relative aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100">
                <img
                  src={leadArticle.imageUrl}
                  alt={leadArticle.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = leadArticle.fallbackImageUrl;
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2545]/35 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                <span className="absolute bottom-3.5 left-3.5 px-3 py-1 rounded-lg bg-white/95 text-[10px] font-bold uppercase tracking-wider text-[#0B2545] shadow-xs">
                  Sorotan Utama
                </span>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between space-y-4 sm:px-2">
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold tracking-wide text-slate-500">
                    <span className="text-[#15803D] font-bold uppercase tracking-wider">
                      {leadArticle.categoryLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-slate-600">
                      <Clock className="w-3 h-3 text-[#0F766E]" />
                      {leadArticle.readTime}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {leadArticle.publishedAt}
                    </span>
                  </div>

                  <h3 className="font-editorial text-2xl sm:text-[28px] lg:text-[31px] font-semibold text-[#0B2545] group-hover:text-[#0F766E] transition-colors leading-[1.2] tracking-tight">
                    {leadArticle.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {leadArticle.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-slate-500 inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0284C7]" />
                    {leadArticle.region}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openJournalDetail(leadArticle.slug);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold shadow-sm transition-all cursor-pointer shrink-0"
                  >
                    <span>Read the Story</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </article>
          )}

          {/* Secondary Story Grid */}
          {secondaryArticles.length > 0 && (
            <div
              className={
                secondaryArticles.length === 5
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 sm:gap-7'
                  : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7'
              }
            >
              {secondaryArticles.map((article, idx) => {
                const spanClass =
                  secondaryArticles.length === 5
                    ? idx < 2
                      ? 'lg:col-span-3'
                      : 'lg:col-span-2'
                    : '';

                return (
                  <article
                    key={article.id}
                    onClick={() => openJournalDetail(article.slug)}
                    className={`group flex flex-col justify-between bg-white rounded-2xl border border-slate-200/80 hover:border-[#0F766E]/50 overflow-hidden transition-all duration-300 hover:shadow-[0_14px_34px_rgba(11,37,69,0.07)] cursor-pointer ${spanClass}`}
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
                          <span className="font-mono text-slate-500 inline-flex items-center gap-1">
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
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default JaveraJournal;
