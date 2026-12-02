import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Sun,
  Train,
  Compass,
} from 'lucide-react';
import { JOURNAL_ARTICLES } from '../data/journalData';
import { useApp } from '../context/AppContext';

export const JournalDetailView: React.FC = () => {
  const {
    selectedJournalSlug,
    setCurrentPage,
    openJournalDetail,
    setFilterState,
  } = useApp();

  const article = useMemo(() => {
    if (!selectedJournalSlug) return JOURNAL_ARTICLES[0];
    return (
      JOURNAL_ARTICLES.find((a) => a.slug === selectedJournalSlug) || JOURNAL_ARTICLES[0]
    );
  }, [selectedJournalSlug]);

  const relatedStories = useMemo(() => {
    const sameCategory = JOURNAL_ARTICLES.filter(
      (a) => a.id !== article.id && a.categoryId === article.categoryId
    );
    const others = JOURNAL_ARTICLES.filter(
      (a) => a.id !== article.id && a.categoryId !== article.categoryId
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [article.id, article.categoryId]);

  const handleBackToJournal = () => {
    setCurrentPage('journal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExplorePlaceInDirectory = () => {
    setFilterState((prev) => ({
      ...prev,
      searchQuery: article.relatedSearchQuery,
      region: 'Semua Wilayah',
      category: 'all',
    }));
    setCurrentPage('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article className="pb-16">
      {/* Top Editorial Return Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBackToJournal}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#0B2545] hover:text-[#15803D] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Journal</span>
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-bold uppercase tracking-wider text-[#0F766E]">
              {article.categoryLabel}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-mono">{article.readTime}</span>
          </div>
        </div>
      </div>

      {/* Article Header */}
      <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-8 text-center space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500">
          <span className="uppercase tracking-[0.18em] font-bold text-[#15803D]">
            {article.categoryLabel}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {article.publishedAt}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Clock className="w-3.5 h-3.5 text-[#0F766E]" />
            {article.readTime}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#0284C7]" />
            {article.region}
          </span>
        </div>

        <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[46px] font-semibold text-[#0B2545] leading-[1.14] tracking-tight">
          {article.title}
        </h1>

        <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {article.subtitle}
        </p>

        <div className="pt-1 text-xs text-slate-500">
          Ditulis oleh <span className="font-bold text-[#0B2545]">{article.author}</span> ·{' '}
          <span>Javera Journal</span>
        </div>
      </header>

      {/* Main Hero Photograph */}
      <figure className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-14 space-y-3">
        <div className="aspect-[16/9] rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-[0_18px_48px_rgba(11,37,69,0.08)]">
          <img
            src={article.imageUrl}
            alt={article.title}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = article.fallbackImageUrl;
            }}
            className="w-full h-full object-cover"
          />
        </div>
        <figcaption className="text-xs text-slate-500 text-center italic">
          {article.imageCaption}
        </figcaption>
      </figure>

      {/* Editorial Body Column */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-8">
          {article.sections.map((section, sectionIdx) => (
            <section key={sectionIdx} className="space-y-4">
              {section.heading && (
                <h2 className="font-editorial text-2xl sm:text-[26px] font-semibold text-[#0B2545] pt-2 leading-snug">
                  {section.heading}
                </h2>
              )}

              {section.paragraphs.map((paragraph, pIdx) => {
                const isOpeningParagraph = sectionIdx === 0 && pIdx === 0;
                return (
                  <p
                    key={pIdx}
                    className={`text-[16px] sm:text-[17px] text-slate-700 leading-[1.85] ${
                      isOpeningParagraph
                        ? 'first-letter:font-editorial first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3.5 first-letter:leading-[0.88] first-letter:text-[#0B2545]'
                        : ''
                    }`}
                  >
                    {paragraph}
                  </p>
                );
              })}

              {/* Insert Pull Quote neatly after first section */}
              {sectionIdx === 0 && (
                <blockquote className="my-8 py-7 border-y border-slate-200 text-center px-4 sm:px-8">
                  <p className="font-editorial italic text-xl sm:text-2xl text-[#0B2545] leading-relaxed">
                    “{article.pullQuote}”
                  </p>
                </blockquote>
              )}

              {/* Optional Secondary Photograph after second section */}
              {sectionIdx === 1 && article.secondaryImageUrl && (
                <figure className="my-8 space-y-2.5">
                  <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80">
                    <img
                      src={article.secondaryImageUrl}
                      alt={article.secondaryImageCaption || article.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = article.fallbackImageUrl;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {article.secondaryImageCaption && (
                    <figcaption className="text-xs text-slate-500 text-center italic">
                      {article.secondaryImageCaption}
                    </figcaption>
                  )}
                </figure>
              )}
            </section>
          ))}
        </div>

        {/* Practical Visit Notes Card */}
        <div className="rounded-2xl bg-white border border-slate-200/90 shadow-2xs p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                Panduan Singkat
              </span>
              <h3 className="font-editorial text-xl font-semibold text-[#0B2545]">
                Catatan Kunjungan Javera
              </h3>
            </div>

            <button
              type="button"
              onClick={handleExplorePlaceInDirectory}
              className="px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Jelajahi di Direktori</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
            <div className="space-y-1.5">
              <div className="font-bold text-[#0B2545] inline-flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Waktu Ideal</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{article.practicalNotes.bestTime}</p>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-[#0B2545] inline-flex items-center gap-1.5">
                <Train className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>Akses Transportasi</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{article.practicalNotes.transit}</p>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-[#0B2545] inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#0F766E]" />
                <span>Titik Sorotan</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                {article.practicalNotes.highlightSpot}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Return Button */}
        <div className="pt-4 flex justify-center">
          <button
            type="button"
            onClick={handleBackToJournal}
            className="px-6 py-3 rounded-xl bg-[#0B2545] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Journal</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MORE STORIES TO EXPLORE                                                   */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-slate-200/80 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#0F766E]">
              Lanjutkan Membaca
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B2545] mt-1">
              More Stories to Explore
            </h2>
          </div>

          <button
            type="button"
            onClick={handleBackToJournal}
            className="text-xs font-bold text-[#15803D] hover:text-[#0B2545] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <span>Lihat Semua Cerita</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {relatedStories.map((story) => (
            <article
              key={story.id}
              onClick={() => openJournalDetail(story.slug)}
              className="group bg-white rounded-2xl border border-slate-200/80 hover:border-[#0F766E]/60 overflow-hidden shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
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
                <div className="p-5 space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-bold uppercase tracking-wider text-[#0F766E]">
                      {story.categoryLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-mono">{story.readTime}</span>
                  </div>
                  <h3 className="font-editorial text-lg font-semibold text-[#0B2545] group-hover:text-[#15803D] transition-colors leading-snug line-clamp-2">
                    {story.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {story.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">{story.publishedAt}</span>
                <span className="font-bold text-[#15803D] inline-flex items-center gap-1">
                  <span>Read the Story</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </article>
  );
};

export default JournalDetailView;
