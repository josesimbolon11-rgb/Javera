import React from 'react';
import { Place } from '../../types';
import { PlaceCard } from '../PlaceCard';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface JakartaPicksProps {
  places: Place[];
}

export const JakartaPicks: React.FC<JakartaPicksProps> = ({ places }) => {
  const { setCurrentPage } = useApp();
  const topPicks = places.filter((p) => p.rating >= 4.7).slice(0, 4);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold text-[#0284C7] uppercase tracking-wider">
            Pilihan Favorit
          </span>
          <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#0B2545] tracking-tight mt-0.5">
            Destinasi Favorit Warga Jakarta
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setCurrentPage('explore')}
          className="text-xs font-bold text-[#0F766E] hover:text-[#15803D] inline-flex items-center gap-1.5 group cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <span>Jelajahi Lebih Banyak</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {topPicks.map((place) => (
          <PlaceCard key={place.id} place={place} />
        ))}
      </div>
    </section>
  );
};

export default JakartaPicks;
