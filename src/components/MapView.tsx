import React from 'react';
import { Place } from '../types';
import { 
  MapPin, 
  Trees, 
  BookOpen, 
  GraduationCap, 
  Palette, 
  Landmark, 
  Gamepad2, 
  Utensils, 
  ShoppingBag,
  Star,
  ExternalLink
} from 'lucide-react';

export const CATEGORY_MAP_STYLES: Record<string, { bg: string; border: string; label: string; iconName: string }> = {
  taman: { bg: '#10B981', border: '#059669', label: 'Taman', iconName: 'Trees' },
  perpustakaan: { bg: '#3B82F6', border: '#2563EB', label: 'Perpustakaan', iconName: 'BookOpen' },
  belajar: { bg: '#6366F1', border: '#4F46E5', label: 'Ruang Belajar', iconName: 'GraduationCap' },
  kreatif: { bg: '#8B5CF6', border: '#7C3AED', label: 'Kreatif', iconName: 'Palette' },
  ibadah: { bg: '#F59E0B', border: '#D97706', label: 'Ibadah', iconName: 'Landmark' },
  hiburan: { bg: '#EC4899', border: '#DB2777', label: 'Hiburan', iconName: 'Gamepad2' },
  kuliner: { bg: '#EF4444', border: '#DC2626', label: 'Kuliner', iconName: 'Utensils' },
  belanja: { bg: '#14B8A6', border: '#0D9488', label: 'Belanja', iconName: 'ShoppingBag' },
  budaya: { bg: '#854D0E', border: '#713F12', label: 'Budaya', iconName: 'Landmark' },
};

export const renderCategoryIcon = (iconName: string, className = 'w-4 h-4'): React.ReactNode => {
  switch (iconName) {
    case 'Trees': return <Trees className={className} />;
    case 'BookOpen': return <BookOpen className={className} />;
    case 'GraduationCap': return <GraduationCap className={className} />;
    case 'Palette': return <Palette className={className} />;
    case 'Landmark': return <Landmark className={className} />;
    case 'Gamepad2': return <Gamepad2 className={className} />;
    case 'Utensils': return <Utensils className={className} />;
    case 'ShoppingBag': return <ShoppingBag className={className} />;
    default: return <MapPin className={className} />;
  }
};

export interface MapViewProps {
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  heightClass?: string;
}

export const MapView: React.FC<MapViewProps> = ({
  places,
  selectedPlaceId,
  onSelectPlace,
  heightClass = 'h-[520px]',
}) => {
  const selectedPlace = places.find(p => p.id === selectedPlaceId);

  return (
    <div className={`relative w-full ${heightClass} rounded-3xl overflow-hidden border border-slate-200 bg-slate-100 shadow-inner flex flex-col justify-between`}>
      {/* Map visual background simulation */}
      <div className="absolute inset-0 bg-[#e5e9ec] opacity-90 overflow-hidden pointer-events-none">
        <svg className="w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#94a3b8" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          {/* Decorative waterways */}
          <path d="M 0,150 Q 250,90 450,220 T 900,180" fill="none" stroke="#93c5fd" strokeWidth="18" opacity="0.6" />
          <path d="M 200,450 Q 500,320 800,500" fill="none" stroke="#93c5fd" strokeWidth="14" opacity="0.5" />
        </svg>
      </div>

      {/* Markers Container */}
      <div className="absolute inset-0 p-8 flex flex-wrap content-center justify-center gap-4 overflow-hidden">
        {places.slice(0, 24).map((place, idx) => {
          const style = CATEGORY_MAP_STYLES[place.category] || {
            bg: '#3B82F6',
            border: '#1D4ED8',
            label: place.name,
            iconName: 'MapPin',
          };
          const isSelected = place.id === selectedPlaceId;

          return (
            <button
              key={place.id}
              onClick={() => onSelectPlace(place.id)}
              className={`group relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-xs font-bold transition-all shadow-md cursor-pointer ${
                isSelected 
                  ? 'scale-115 ring-4 ring-white z-20 shadow-xl' 
                  : 'hover:scale-105 z-10'
              }`}
              style={{ backgroundColor: style.bg }}
              title={place.name}
            >
              <span>{renderCategoryIcon(style.iconName, 'w-3.5 h-3.5')}</span>
              <span className="max-w-[120px] truncate">{place.name}</span>
            </button>
          );
        })}
      </div>

      {/* Map Header Status */}
      <div className="relative z-10 m-4 flex items-center justify-between">
        <div className="bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-2 text-xs font-bold text-slate-800">
          <MapPin className="w-3.5 h-3.5 text-blue-600" />
          <span>Peta Interaktif Wilayah Jakarta ({places.length} Lokasi)</span>
        </div>
      </div>

      {/* Floating Selected Card */}
      {selectedPlace && (
        <div className="relative z-10 m-4 max-w-sm bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200 shadow-xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={selectedPlace.imageUrl}
              alt={selectedPlace.name}
              className="w-11 h-11 rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0">
              <h5 className="font-bold text-xs text-slate-900 truncate">{selectedPlace.name}</h5>
              <p className="text-[10px] text-slate-500 truncate">{selectedPlace.address}</p>
              <div className="flex items-center gap-1 text-[10px] font-bold text-amber-500 mt-0.5">
                <Star className="w-3 h-3 fill-amber-400" />
                <span>{selectedPlace.rating.toFixed(1)}</span>
                <span className="text-slate-400 font-normal">({selectedPlace.region})</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapView;
