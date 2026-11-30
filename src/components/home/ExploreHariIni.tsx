import React from 'react';
import { Place } from '../../types';
import { PlaceCard } from '../PlaceCard';
import { Sparkles, Compass, Flame, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ExploreHariIniProps {
  places: Place[];
}

export const ExploreHariIni: React.FC<ExploreHariIniProps> = ({ places }) => {
  const { setCurrentPage } = useApp();
  const todayPicks = places.slice(0, 4);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">
            <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
            <span>Pilihan Hari Ini</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Eksplorasi Rekomendasi Terhangat
          </h2>
        </div>
        <button
          onClick={() => setCurrentPage('explore')}
          className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group cursor-pointer"
        >
          <span>Lihat Semua</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {todayPicks.map((place) => (
          <PlaceCard key={place.id} place={place} />
        ))}
      </div>
    </section>
  );
};

export default ExploreHariIni;
