import React, { useEffect, useState, useCallback } from 'react';
import { Place } from '../types';
import { Map, AdvancedMarker, Pin, useMap } from '@vis.gl/react-google-maps';
import {
  Star,
  Plus,
  Minus,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LocateFixed,
} from 'lucide-react';
import { CATEGORY_MAP_STYLES } from './MapView';

interface GoogleMapViewProps {
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  heightClass?: string;
}

const JAKARTA_CENTER = { lat: -6.2088, lng: 106.8456 };
const DEFAULT_ZOOM = 11;
const MIN_ZOOM = 9;
const MAX_ZOOM = 19;

interface MapControllerOverlayProps {
  selectedPlace?: Place;
}

const MapControllerOverlay: React.FC<MapControllerOverlayProps> = ({ selectedPlace }) => {
  const map = useMap();
  const [zoomLevel, setZoomLevel] = useState<number>(DEFAULT_ZOOM);

  useEffect(() => {
    if (!map) return;

    const initialZoom = map.getZoom();
    if (typeof initialZoom === 'number') {
      setZoomLevel(initialZoom);
    }

    const listener = map.addListener('zoom_changed', () => {
      const z = map.getZoom();
      if (typeof z === 'number') {
        setZoomLevel(Math.round(z));
      }
    });

    return () => {
      listener.remove();
    };
  }, [map]);

  // Smoothly pan to the newly selected place
  useEffect(() => {
    if (!map || !selectedPlace) return;
    map.panTo({
      lat: selectedPlace.coordinates[0],
      lng: selectedPlace.coordinates[1],
    });
  }, [map, selectedPlace?.id]);

  const handlePan = useCallback(
    (dx: number, dy: number) => {
      if (!map) return;
      map.panBy(dx, dy);
    },
    [map]
  );

  const handleZoomIn = useCallback(() => {
    if (!map) return;
    const current = map.getZoom() ?? DEFAULT_ZOOM;
    map.setZoom(Math.min(MAX_ZOOM, current + 1));
  }, [map]);

  const handleZoomOut = useCallback(() => {
    if (!map) return;
    const current = map.getZoom() ?? DEFAULT_ZOOM;
    map.setZoom(Math.max(MIN_ZOOM, current - 1));
  }, [map]);

  const handleResetView = useCallback(() => {
    if (!map) return;
    map.panTo(JAKARTA_CENTER);
    map.setZoom(DEFAULT_ZOOM);
  }, [map]);

  return (
    <div
      className="absolute top-16 right-2.5 z-10 flex flex-col items-center gap-2 select-none"
      aria-label="Kontrol Navigasi dan Zoom Peta"
    >
      {/* 4-Way Directional Pan Pad (Kiri, Kanan, Depan/Atas, Belakang/Bawah) */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-lg p-1.5 grid grid-cols-3 gap-1 w-[94px]">
        <div />
        <button
          type="button"
          onClick={() => handlePan(0, -150)}
          title="Geser Peta ke Atas / Depan"
          aria-label="Geser Peta ke Atas"
          className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#15803D] border border-slate-200/80 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <div />

        <button
          type="button"
          onClick={() => handlePan(-150, 0)}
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
          onClick={() => handlePan(150, 0)}
          title="Geser Peta ke Kanan"
          aria-label="Geser Peta ke Kanan"
          className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#15803D] border border-slate-200/80 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div />
        <button
          type="button"
          onClick={() => handlePan(0, 150)}
          title="Geser Peta ke Bawah / Belakang"
          aria-label="Geser Peta ke Bawah"
          className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#15803D] border border-slate-200/80 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
        <div />
      </div>

      {/* Zoom In / Zoom Out Controls */}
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
  );
};

export const GoogleMapView: React.FC<GoogleMapViewProps> = ({
  places,
  selectedPlaceId,
  onSelectPlace,
  heightClass = 'h-[520px]',
}) => {
  const selectedPlace = places.find((p) => p.id === selectedPlaceId);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-3xl overflow-hidden border border-slate-200 shadow-inner`}
    >
      <Map
        defaultCenter={JAKARTA_CENTER}
        defaultZoom={DEFAULT_ZOOM}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        gestureHandling="greedy"
        draggable={true}
        scrollwheel={true}
        zoomControl={false}
        disableDoubleClickZoom={false}
        keyboardShortcuts={true}
        fullscreenControl={true}
        mapTypeControl={true}
        disableDefaultUI={false}
        mapId="DEMO_MAP_ID"
        className="w-full h-full"
      >
        <MapControllerOverlay selectedPlace={selectedPlace} />

        {places.map((place) => {
          const isSelected = place.id === selectedPlaceId;
          const style = CATEGORY_MAP_STYLES[place.category] || {
            bg: '#2563EB',
            border: '#1D4ED8',
            label: place.name,
            iconName: 'MapPin',
          };

          return (
            <AdvancedMarker
              key={place.id}
              position={{ lat: place.coordinates[0], lng: place.coordinates[1] }}
              onClick={() => onSelectPlace(place.id)}
            >
              <Pin
                background={style.bg}
                borderColor={style.border}
                glyphColor="#FFFFFF"
                scale={isSelected ? 1.3 : 1.0}
              />
            </AdvancedMarker>
          );
        })}
      </Map>

      {/* Floating Selected Place Info Card */}
      {selectedPlace && (
        <div className="absolute bottom-4 left-4 right-16 sm:right-auto sm:max-w-sm bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200 shadow-xl flex items-center justify-between gap-3 z-10 animate-in fade-in slide-in-from-bottom-2">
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

export default GoogleMapView;
