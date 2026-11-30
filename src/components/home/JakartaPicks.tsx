import React from 'react';
import { Place } from '../../types';
import { PlaceCard } from '../PlaceCard';
import { Star, Award, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface JakartaPicksProps {
  places: Place[];
}

export const JakartaPicks: React.FC<JakartaPicksProps> = ({ places }) => {
  const { setCurrentPage } = useApp();
  const topPicks = places.filter(p => p.rating >= 4.7).slice(0, 4);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold uppercase tracking-wider mb-1">
            <Award className="w-4 h-4 text-emerald-500" />
            <span>Jakarta Curated Picks</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Destinasi Favorit Warga Jakarta
          </h2>
        </div>
        <button
          onClick={() => setCurrentPage('explore')}
          className="text-xs font-bold text-emerald-600 hover:text-emerald-800 flex items-center gap-1 group cursor-pointer"
        >
          <span>Jelajahi Lebih Banyak</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {topPicks.map((place) => (
          <PlaceCard key={place.id} place={place} />
        ))}
      </div>
    </section>
  );
};

export default JakartaPicks;
