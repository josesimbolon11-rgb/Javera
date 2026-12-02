import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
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
  Plus,
  Minus,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LocateFixed,
} from 'lucide-react';

export const CATEGORY_MAP_STYLES: Record<
  string,
  { bg: string; border: string; label: string; iconName: string }
> = {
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
    case 'Trees':
      return <Trees className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'Gamepad2':
      return <Gamepad2 className={className} />;
    case 'Utensils':
      return <Utensils className={className} />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} />;
    default:
      return <MapPin className={className} />;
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

const JAKARTA_COORDS: [number, number] = [-6.2088, 106.8456];
const DEFAULT_ZOOM = 11;
const MIN_ZOOM = 9;
const MAX_ZOOM = 18;

export const MapView: React.FC<MapViewProps> = ({
  places,
  selectedPlaceId,
  onSelectPlace,
  heightClass = 'h-[520px]',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(DEFAULT_ZOOM);

  const selectedPlace = places.find((p) => p.id === selectedPlaceId);

  // Initialize real interactive OpenStreetMap (Leaflet) with drag, wheel zoom & keyboard pan
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: JAKARTA_COORDS,
      zoom: DEFAULT_ZOOM,
      minZoom: MIN_ZOOM,
      maxZoom: MAX_ZOOM,
      zoomControl: false, // Using custom Javera zoom + directional controls
      dragging: true,
      scrollWheelZoom: true,
      touchZoom: true,
      doubleClickZoom: true,
      boxZoom: true,
      keyboard: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: MAX_ZOOM,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom());
    });

    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Render colored place pins
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    places.forEach((place) => {
      const style = CATEGORY_MAP_STYLES[place.category] || {
        bg: '#0284C7',
        border: '#0369A1',
        label: place.name,
        iconName: 'MapPin',
      };
      const isSelected = place.id === selectedPlaceId;
      const size = isSelected ? 22 : 15;

      const icon = L.divIcon({
        className: 'javera-leaflet-pin',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        html: `<div style="
          width:${size}px;
          height:${size}px;
          border-radius:9999px;
          background:${style.bg};
          border:${isSelected ? '3px solid #ffffff' : '2px solid #ffffff'};
          box-shadow:${isSelected ? `0 0 0 3px ${style.bg}, 0 6px 14px rgba(15,23,42,0.35)` : '0 2px 6px rgba(15,23,42,0.3)'};
          cursor:pointer;
          transition:transform 0.15s ease;
        "></div>`,
      });

      const marker = L.marker([place.coordinates[0], place.coordinates[1]], {
        icon,
        title: place.name,
        zIndexOffset: isSelected ? 1000 : 0,
      });

      marker.on('click', () => {
        onSelectPlace(place.id);
      });

      marker.addTo(layer);
    });
  }, [places, selectedPlaceId, onSelectPlace]);

  // Smoothly pan to selected place when user selects one
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPlace) return;
    map.panTo([selectedPlace.coordinates[0], selectedPlace.coordinates[1]], {
      animate: true,
      duration: 0.45,
    });
  }, [selectedPlace?.id]);

  const handlePan = useCallback((dx: number, dy: number) => {
    mapRef.current?.panBy([dx, dy], { animate: true, duration: 0.25 });
  }, []);

  const handleZoomIn = useCallback(() => {
    mapRef.current?.zoomIn(1);
  }, []);

  const handleZoomOut = useCallback(() => {
    mapRef.current?.zoomOut(1);
  }, []);

  const handleResetView = useCallback(() => {
    mapRef.current?.setView(JAKARTA_COORDS, DEFAULT_ZOOM, { animate: true });
  }, []);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-3xl overflow-hidden border border-slate-200 bg-slate-100 shadow-inner`}
    >
      {/* Interactive OpenStreetMap Canvas */}
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Top Left Location Counter Badge */}
      <div className="absolute top-3 left-3 z-[400] pointer-events-none">
        <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200/90 shadow-sm flex items-center gap-2 text-xs font-bold text-[#0B2545]">
          <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
          <span>OpenStreetMap Jakarta ({places.length} Lokasi)</span>
        </div>
      </div>

      {/* Top Right 4-Way Directional Pan + Zoom Controls */}
      <div
        className="absolute top-3 right-3 z-[400] flex flex-col items-center gap-2 select-none"
        aria-label="Kontrol Navigasi dan Zoom OpenStreetMap"
      >
        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-lg p-1.5 grid grid-cols-3 gap-1 w-[94px]">
          <div />
          <button
            type="button"
            onClick={() => handlePan(0, -160)}
            title="Geser Peta ke Atas / Depan"
            aria-label="Geser Peta ke Atas"
            className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#15803D] border border-slate-200/80 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <div />

          <button
            type="button"
            onClick={() => handlePan(-160, 0)}
            title="Geser Peta ke Kiri"
            aria-label="Geser Peta ke Kiri"
            className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#15803D] border border-slate-200/80 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="Pusatkan Ulang Peta Jakarta"
            aria-label="Pusatkan Ulang Peta Jakarta"
            className="w-7 h-7 rounded-lg bg-sky-50 hover:bg-[#0284C7] text-[#0284C7] hover:text-white border border-sky-200/80 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
          >
            <LocateFixed className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handlePan(160, 0)}
            title="Geser Peta ke Kanan"
            aria-label="Geser Peta ke Kanan"
            className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#15803D] border border-slate-200/80 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div />
          <button
            type="button"
            onClick={() => handlePan(0, 160)}
            title="Geser Peta ke Bawah / Belakang"
            aria-label="Geser Peta ke Bawah"
            className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#15803D] border border-slate-200/80 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <div />
        </div>

        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-lg p-1 flex flex-col items-center gap-0.5 w-10">
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoomLevel >= MAX_ZOOM}
            title="Perbesar Peta (+)"
            aria-label="Perbesar Peta"
            className="w-8 h-8 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-[#15803D] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
          </button>
          <span className="text-[10px] font-mono font-bold text-slate-500 tabular-nums py-0.5 border-y border-slate-100 w-full text-center">
            {zoomLevel}x
          </span>
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoomLevel <= MIN_ZOOM}
            title="Perkecil Peta (-)"
            aria-label="Perkecil Peta"
            className="w-8 h-8 rounded-xl hover:bg-sky-50 text-slate-700 hover:text-[#0284C7] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer active:scale-95"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Floating Selected Card */}
      {selectedPlace && (
        <div className="absolute bottom-4 left-4 right-16 sm:right-auto sm:max-w-sm z-[400] bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200 shadow-xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={selectedPlace.imageUrl}
              alt={selectedPlace.name}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0">
              <h5 className="font-bold text-xs text-[#0B2545] truncate">{selectedPlace.name}</h5>
              <p className="text-[10px] text-slate-500 truncate">{selectedPlace.address}</p>
              <div className="flex items-center gap-1 text-[10px] font-bold text-amber-500 mt-0.5 tabular-nums">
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
