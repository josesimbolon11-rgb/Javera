import React from 'react';
import { Place } from '../../types';
import { BookOpen, Sparkles, MapPin, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface JakartaPunyaCeritaProps {
  places: Place[];
}

export const JakartaPunyaCerita: React.FC<JakartaPunyaCeritaProps> = ({ places }) => {
  const { openPlaceDetail, setCurrentPage } = useApp();
  const heritagePlaces = places.filter(p => p.category === 'budaya' || p.category === 'ibadah').slice(0, 3);

  return (
    <section className="bg-gradient-to-r from-amber-50/60 via-orange-50/40 to-yellow-50/50 p-6 sm:p-8 rounded-3xl border border-amber-200/70 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="flex items-center gap-1.5 text-xs font-bold text-amber-800 uppercase tracking-wider">
            <BookOpen className="w-4 h-4 text-amber-600" />
            <span>Kilas Warisan & Narasi Kota</span>
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Jakarta Punya Cerita
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Menelusuri jejak peradaban, arsitektur bersejarah, dan ruang hidup lintas generasi.
          </p>
        </div>
        <button
          onClick={() => setCurrentPage('explore')}
          className="text-xs font-bold text-amber-900 hover:text-amber-950 flex items-center gap-1 cursor-pointer"
        >
          <span>Semua Cerita</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {heritagePlaces.map((place) => (
          <div
            key={place.id}
            onClick={() => openPlaceDetail(place.id)}
            className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-200/80 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="relative h-40 rounded-xl overflow-hidden bg-slate-100">
                <img
                  src={place.imageUrl}
                  alt={place.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/60 backdrop-blur-xs text-white text-[10px] font-semibold rounded-md">
                  📍 {place.region}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-sm group-hover:text-amber-800 transition-colors line-clamp-1">
                  {place.name}
                </h4>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {place.description}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between text-xs text-amber-800 font-bold">
              <span>Baca Kisah & Kunjungi</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default JakartaPunyaCerita;
