import React, { useState } from 'react';
import { Place } from '../types';
import { useApp } from '../context/AppContext';
import {
  Star,
  Heart,
  ArrowRight,
  MapPin,
  Calendar,
  Trees,
  Landmark,
  Utensils,
  ShoppingBag,
  BookOpen,
  Laptop,
  Palette,
  Church,
  Gamepad2,
  Compass,
} from 'lucide-react';

interface PlaceCardProps {
  place: Place;
  compact?: boolean;
}

const getCategoryVisual = (categoryId: string) => {
  switch (categoryId) {
    case 'taman':
      return { icon: Trees, tone: 'text-emerald-700' };
    case 'budaya':
      return { icon: Landmark, tone: 'text-sky-700' };
    case 'kuliner':
      return { icon: Utensils, tone: 'text-emerald-700' };
    case 'belanja':
      return { icon: ShoppingBag, tone: 'text-blue-700' };
    case 'perpustakaan':
      return { icon: BookOpen, tone: 'text-sky-700' };
    case 'belajar':
      return { icon: Laptop, tone: 'text-blue-700' };
    case 'kreatif':
      return { icon: Palette, tone: 'text-teal-700' };
    case 'ibadah':
      return { icon: Church, tone: 'text-teal-700' };
    case 'hiburan':
      return { icon: Gamepad2, tone: 'text-sky-700' };
    default:
      return { icon: Compass, tone: 'text-emerald-700' };
  }
};

export const PlaceCard: React.FC<PlaceCardProps> = ({ place, compact = false }) => {
  const { isFavorite, toggleFavorite, openPlaceDetail, openBookingModal, categories } = useApp();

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

  const currentCategory = categories.find((c) => c.id === place.category);
  const CategoryVisual = getCategoryVisual(place.category);
  const CatIcon = CategoryVisual.icon;

  const fallbackImage =
    place.category === 'taman'
      ? '/images/tebet_eco_park.jpg'
      : place.category === 'perpustakaan'
      ? '/images/perpusnas_reading_room.jpg'
      : place.category === 'kreatif'
      ? '/images/mbloc_creative_space.jpg'
      : '/images/hero_jakarta_daylight.jpg';

  const displayReviews =
    place.reviewCount >= 1000
      ? `${(place.reviewCount / 1000).toFixed(place.reviewCount % 1000 === 0 ? 0 : 1)}k`
      : String(place.reviewCount);

  if (compact) {
    return (
      <article
        onClick={handleCardClick}
        className="group bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,118,110,0.10)] transition-all duration-300 overflow-hidden cursor-pointer flex flex-col h-full"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-sky-50">
          <img
            src={imageError ? fallbackImage : place.imageUrl}
            alt={place.name}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {currentCategory && (
            <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm shadow-xs text-[11px] font-bold text-slate-800">
              <CatIcon className={`w-3.5 h-3.5 ${CategoryVisual.tone}`} />
              <span>{currentCategory.name}</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={isFav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer ${
              isFav
                ? 'bg-rose-500 text-white shadow-xs'
                : 'bg-white/90 hover:bg-white text-slate-600 hover:text-rose-500 shadow-xs'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-white' : ''}`} />
          </button>
        </div>

        <div className="p-4 flex flex-col flex-1 justify-between gap-3">
          <div>
            <h4 className="font-bold text-slate-900 text-sm group-hover:text-[#0F766E] transition-colors line-clamp-1">
              {place.name}
            </h4>
            <div className="flex items-center gap-1.5 text-xs mt-1.5 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
              <span className="font-bold text-slate-800">{place.rating.toFixed(1)}</span>
              <span className="text-slate-400">({displayReviews} ulasan)</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium truncate">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{place.region}</span>
            </span>
            <span className="w-7 h-7 rounded-full border border-slate-200 group-hover:border-[#15803D] group-hover:bg-[#15803D] group-hover:text-white text-slate-600 flex items-center justify-center transition-colors shrink-0">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={handleCardClick}
      className="group bg-white rounded-3xl border border-slate-200/80 hover:border-emerald-300 shadow-[0_4px_20px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_34px_rgba(15,118,110,0.12)] transition-all duration-300 overflow-hidden cursor-pointer flex flex-col h-full"
    >
      {/* Image Frame */}
      <div className="relative aspect-[4/3] overflow-hidden bg-sky-50">
        <img
          src={imageError ? fallbackImage : place.imageUrl}
          alt={place.name}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Single Clean Category Tag */}
        {currentCategory && (
          <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm shadow-sm text-[11px] font-bold text-slate-800">
            <CatIcon className={`w-3.5 h-3.5 ${CategoryVisual.tone}`} />
            <span>{currentCategory.name}</span>
          </div>
        )}

        {/* Favorite Button */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-label={isFav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
          className={`absolute top-3.5 right-3.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-all shadow-sm cursor-pointer ${
            isFav
              ? 'bg-rose-500 text-white hover:bg-rose-600'
              : 'bg-white/90 hover:bg-white text-slate-600 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div className="space-y-2">
          <h3 className="font-bold text-slate-900 text-base sm:text-[17px] leading-snug group-hover:text-[#0F766E] transition-colors line-clamp-2">
            {place.name}
          </h3>

          {/* Rating & Review Count */}
          <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
            <div className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
              <span className="font-bold text-slate-900">{place.rating.toFixed(1)}</span>
              <span className="text-slate-400">({displayReviews} ulasan)</span>
            </div>
            <span className="text-[11px] font-semibold text-[#0F766E]">
              {place.priceLabel || (place.priceCategory === 'gratis' ? 'Gratis' : 'Berbayar')}
            </span>
          </div>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {place.description || place.address}
          </p>
        </div>

        {/* Bottom Location + Action Row */}
        <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
            <span className="truncate">{place.region}</span>
          </span>

          <div className="flex items-center gap-2 shrink-0">
            {place.bookingConfig?.isBookingAvailable && (
              <button
                type="button"
                onClick={handleBookingClick}
                className="px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-[#15803D] text-[#15803D] hover:text-white border border-emerald-200 hover:border-[#15803D] font-bold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-3 h-3" />
                <span>Reservasi</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCardClick}
              aria-label={`Lihat detail ${place.name}`}
              className="w-8 h-8 rounded-full border border-slate-200 group-hover:border-[#15803D] group-hover:bg-[#15803D] text-slate-600 group-hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default PlaceCard;