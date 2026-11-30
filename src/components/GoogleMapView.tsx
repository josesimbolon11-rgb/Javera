import React from 'react';
import { Place } from '../types';
import { Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { MapPin, Star } from 'lucide-react';
import { CATEGORY_MAP_STYLES, renderCategoryIcon } from './MapView';

interface GoogleMapViewProps {
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  heightClass?: string;
}

const JAKARTA_CENTER = { lat: -6.2088, lng: 106.8456 };

export const GoogleMapView: React.FC<GoogleMapViewProps> = ({
  places,
  selectedPlaceId,
  onSelectPlace,
  heightClass = 'h-[520px]',
}) => {
  const selectedPlace = places.find((p) => p.id === selectedPlaceId);

  return (
    <div className={`relative w-full ${heightClass} rounded-3xl overflow-hidden border border-slate-200 shadow-inner`}>
      <Map
        defaultCenter={JAKARTA_CENTER}
        defaultZoom={11}
        gestureHandling="greedy"
        disableDefaultUI={false}
        mapId="DEMO_MAP_ID"
        className="w-full h-full"
      >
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
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200 shadow-xl flex items-center justify-between gap-3 z-10 animate-in fade-in slide-in-from-bottom-2">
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

export default GoogleMapView;
