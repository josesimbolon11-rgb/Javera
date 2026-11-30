import React, { useState } from 'react';
import { Place } from '../types';
import { useApp } from '../context/AppContext';
import { Star, Heart, ArrowUpRight, MapPin, Clock, Compass, Sparkles, Calendar } from 'lucide-react';

interface PlaceCardProps {
  place: Place;
  compact?: boolean;
}

export const PlaceCard: React.FC<PlaceCardProps> = ({ place, compact = false }) => {
  const { 
    isFavorite, 
    toggleFavorite, 
    openPlaceDetail, 
    openBookingModal,
    categories 
  } = useApp();
  
  const isFav = isFavorite(place.id);
  const [imageError, setImageError] = useState(false);

  const handleCardClick = () => {
    openPlaceDetail(place.id);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(place.id);
  };

  const handleBookingClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    openBookingModal(place.id);
  };

  const currentCategory = categories.find(c => c.id === place.category);
  const fallbackImage = place.category === 'taman' 
    ? '/images/tebet_eco_park.jpg' 
    : place.category === 'perpustakaan'
    ? '/images/perpusnas_reading_room.jpg'
    : place.category === 'kreatif'
    ? '/images/mbloc_creative_space.jpg'
    : '/images/hero_jakarta_skyline.jpg';

  if (compact) {
    return (
      <div 
        onClick={handleCardClick}
        className="group bg-white rounded-2xl border border-slate-200/80 hover:border-blue-400/80 shadow-2xs hover:shadow-md transition-all duration-300 overflow-hidden cursor-pointer flex flex-col h-full"
      >
        <div className="relative h-40 overflow-hidden bg-slate-100">
          <img
            src={imageError ? fallbackImage : place.imageUrl}
            alt={place.name}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleFavoriteClick}
              aria-label={isFav ? "Hapus dari favorit" : "Tambah ke favorit"}
              className={`w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-md transition-all ${
                isFav 
                  ? 'bg-rose-500 text-white shadow-xs' 
                  : 'bg-black/35 hover:bg-black/50 text-white'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-white' : ''}`} />
            </button>
          </div>

          <div className="absolute bottom-2 left-2.5 flex items-center gap-1 bg-black/60 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-md">
            <span>📍 {place.region}</span>
          </div>
        </div>

        <div className="p-3.5 flex flex-col flex-1 justify-between gap-2">
          <div>
            <div className="flex items-center gap-1 text-amber-500 text-[11px] font-bold mb-1">
              <Star className="w-3 h-3 fill-amber-400" />
              <span>{place.rating.toFixed(1)}</span>
              <span className="text-slate-400 font-normal">({place.reviewCount})</span>
            </div>
            <h4 className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors line-clamp-1">
              {place.name}
            </h4>
            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
              <span>{place.address}</span>
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <span className="font-bold text-emerald-600 text-[11px]">
              {place.priceLabel || (place.priceCategory === 'gratis' ? 'Gratis' : 'Berbayar')}
            </span>
            <span className="text-[11px] font-semibold text-blue-600 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              Lihat <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={handleCardClick}
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400/80 shadow-2xs hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer flex flex-col h-full"
    >
      {/* Image Banner */}
      <div className="relative h-48 sm:h-52 overflow-hidden bg-slate-100">
        <img
          src={imageError ? fallbackImage : place.imageUrl}
          alt={place.name}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 flex-wrap">
            {currentCategory && (
              <span className="px-2.5 py-1 bg-white/95 backdrop-blur-xs text-slate-800 text-xs font-bold rounded-lg shadow-xs flex items-center gap-1">
                <span>{currentCategory.icon}</span>
                <span>{currentCategory.name}</span>
              </span>
            )}
            <span className="px-2.5 py-1 bg-black/50 backdrop-blur-xs text-white text-xs font-medium rounded-lg">
              📍 {place.region}
            </span>
          </div>

          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={isFav ? "Hapus dari favorit" : "Tambah ke favorit"}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow-xs cursor-pointer ${
              isFav 
                ? 'bg-rose-500 text-white hover:bg-rose-600' 
                : 'bg-black/35 hover:bg-black/50 text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Bottom Badges on Image */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
          <div className="flex items-center gap-1 bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-lg text-xs font-bold text-amber-300">
            <Star className="w-3.5 h-3.5 fill-amber-300" />
            <span>{place.rating.toFixed(1)}</span>
            <span className="text-white/70 font-normal text-[11px]">({place.reviewCount})</span>
          </div>

          <div className="bg-emerald-600/90 backdrop-blur-xs px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-xs">
            {place.priceLabel || (place.priceCategory === 'gratis' ? 'Gratis' : 'Berbayar')}
          </div>
        </div>
      </div>

      {/* Body Info */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-2">
          <h3 className="font-bold text-slate-900 text-base sm:text-lg group-hover:text-blue-600 transition-colors line-clamp-1">
            {place.name}
          </h3>

          <p className="text-xs text-slate-500 flex items-start gap-1.5 line-clamp-2 leading-relaxed">
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
            <span>{place.address}</span>
          </p>

          {/* Highlights / Facilities */}
          {place.facilities && place.facilities.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              {place.facilities.slice(0, 3).map((fac, idx) => (
                <span 
                  key={idx} 
                  className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                >
                  {fac}
                </span>
              ))}
              {place.facilities.length > 3 && (
                <span className="text-[10px] text-slate-400">
                  +{place.facilities.length - 3} lainnya
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
          {place.bookingConfig?.isBookingAvailable && (
            <button
              type="button"
              onClick={handleBookingClick}
              className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Reservasi</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCardClick}
            className={`py-2 px-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer ${
              place.bookingConfig?.isBookingAvailable ? 'shrink-0' : 'w-full'
            }`}
          >
            <span>Detail</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;