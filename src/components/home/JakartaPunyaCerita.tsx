import React from 'react';
import { Place } from '../../types';
import { BookOpen, ArrowRight, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface JakartaPunyaCeritaProps {
  places: Place[];
}

export const JakartaPunyaCerita: React.FC<JakartaPunyaCeritaProps> = ({ places }) => {
  const { openPlaceDetail, setCategoryFilter } = useApp();
  const heritagePlaces = places
    .filter((p) => p.category === 'budaya' || p.category === 'ibadah')
    .slice(0, 3);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white p-6 sm:p-8 lg:p-10 rounded-3xl border border-slate-200/80 shadow-[0_6px_28px_rgba(15,23,42,0.04)] space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Kilas Warisan Kota</span>
            </span>
            <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#0B2545] tracking-tight mt-0.5">
              Jakarta Punya Cerita
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Menelusuri jejak sejarah, cagar budaya, dan arsitektur ikonik ibu kota.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCategoryFilter('budaya')}
            className="text-xs font-bold text-[#0F766E] hover:text-[#15803D] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <span>Semua Wisata Budaya</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {heritagePlaces.map((place) => (
            <div
              key={place.id}
              onClick={() => openPlaceDetail(place.id)}
              className="bg-[#F8FBFF] hover:bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 hover:border-sky-300 shadow-2xs hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-sky-50">
                  <img
                    src={place.imageUrl}
                    alt={place.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 bg-white/95 backdrop-blur-xs text-slate-800 text-[11px] font-semibold rounded-lg inline-flex items-center gap-1 shadow-xs">
                    <MapPin className="w-3 h-3 text-[#0284C7]" />
                    <span>{place.region}</span>
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-[#0F766E] transition-colors line-clamp-1">
                    {place.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {place.description}
                  </p>
                </div>
              </div>

              <div className="pt-3.5 border-t border-slate-200/70 mt-4 flex items-center justify-between text-xs text-[#0284C7] font-bold">
                <span>Baca Kisah &amp; Kunjungi</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default JakartaPunyaCerita;
