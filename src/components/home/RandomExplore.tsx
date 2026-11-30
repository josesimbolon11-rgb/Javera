import React, { useState, useEffect } from 'react';
import { Place } from '../../types';
import { useApp } from '../../context/AppContext';
import { Dices, Sparkles, MapPin, Star, ArrowRight, X, RefreshCw } from 'lucide-react';

interface RandomExploreProps {
  places: Place[];
  isOpen: boolean;
  onClose: () => void;
  onSelectPlace: (placeId: string) => void;
}

export const RandomExploreModal: React.FC<RandomExploreProps> = ({
  places,
  isOpen,
  onClose,
  onSelectPlace,
}) => {
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const { categories } = useApp();

  const rollRandomPlace = () => {
    if (!places.length) return;
    setIsShuffling(true);

    let count = 0;
    const interval = setInterval(() => {
      const randIdx = Math.floor(Math.random() * places.length);
      setSelectedPlace(places[randIdx]);
      count++;
      if (count >= 6) {
        clearInterval(interval);
        setIsShuffling(false);
      }
    }, 80);
  };

  useEffect(() => {
    if (isOpen && !selectedPlace && places.length > 0) {
      rollRandomPlace();
    }
  }, [isOpen, places]);

  if (!isOpen) return null;

  const currentCategory = selectedPlace 
    ? categories.find(c => c.id === selectedPlace.category) 
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-indigo-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Dices className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                Rekomendasi Acak
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
              </h3>
              <p className="text-xs text-slate-500">Bingung mau ke mana? Biarkan takdir memilihkan!</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto">
          {selectedPlace ? (
            <div className="space-y-4">
              <div className="relative h-56 rounded-2xl overflow-hidden bg-slate-100 shadow-inner group">
                <img
                  src={selectedPlace.imageUrl}
                  alt={selectedPlace.name}
                  className={`w-full h-full object-cover transition-all duration-300 ${
                    isShuffling ? 'scale-105 blur-xs filter' : 'scale-100 blur-0'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
                
                <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                  {currentCategory && (
                    <span className="px-2.5 py-1 bg-white/90 backdrop-blur-xs text-slate-800 text-[11px] font-bold rounded-lg shadow-xs">
                      {currentCategory.icon} {currentCategory.name}
                    </span>
                  )}
                  <span className="px-2.5 py-1 bg-black/50 backdrop-blur-xs text-white text-[11px] font-semibold rounded-lg">
                    📍 {selectedPlace.region}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <div className="flex items-center gap-1 text-amber-400 text-xs font-bold mb-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{selectedPlace.rating.toFixed(1)}</span>
                    <span className="text-white/70 font-normal">({selectedPlace.reviewCount} ulasan)</span>
                  </div>
                  <h4 className="text-lg font-bold leading-tight drop-shadow-xs">
                    {selectedPlace.name}
                  </h4>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-2">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{selectedPlace.address}</span>
                </div>
                <p className="line-clamp-2 text-slate-600 italic">
                  "{selectedPlace.description}"
                </p>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-sm">
              Tidak ada data tempat yang dapat dipilih.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={rollRandomPlace}
            disabled={isShuffling || !places.length}
            className="px-4 py-2.5 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-slate-700 text-xs font-bold flex items-center gap-2 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isShuffling ? 'animate-spin' : ''}`} />
            <span>Acak Lagi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (selectedPlace) {
                onSelectPlace(selectedPlace.id);
                onClose();
              }
            }}
            disabled={!selectedPlace || isShuffling}
            className="flex-1 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            <span>Lihat Detail Tempat</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RandomExploreModal;