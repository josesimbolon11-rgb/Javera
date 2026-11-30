import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { MapView, CATEGORY_MAP_STYLES, renderCategoryIcon } from '../components/MapView';
import { GoogleMapView } from '../components/GoogleMapView';
import { 
  MapPin, 
  Search, 
  Compass, 
  Star, 
  ArrowUpRight, 
  ChevronLeft,
  ChevronRight,
  Navigation,
  ExternalLink,
  Layers,
  Heart,
  X,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { JAKARTA_REGIONS } from '../constants/jakarta';

export const MapViewPage: React.FC = () => {
  const { 
    places, 
    openPlaceDetail, 
    isFavorite, 
    toggleFavorite, 
    currentUser, 
    categories 
  } = useApp();

  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(places[0]?.id || null);
  const [searchMap, setSearchMap] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Semua Wilayah');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [mapProvider, setMapProvider] = useState<'google' | 'leaflet'>('google');

  const categoryScrollRef = useRef<HTMLDivElement>(null);

  // Filter places
  const filteredPlaces = useMemo(() => {
    return places.filter((p) => {
      if (p.publicationStatus === 'draft' && currentUser?.role !== 'admin') {
        return false;
      }
      if (selectedCategory !== 'all' && p.category !== selectedCategory) {
        return false;
      }
      if (selectedRegion !== 'Semua Wilayah' && p.region !== selectedRegion) {
        return false;
      }
      if (searchMap.trim()) {
        const q = searchMap.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q);
      }
      return true;
    });
  }, [places, selectedCategory, selectedRegion, searchMap, currentUser]);

  const selectedPlace = useMemo(() => {
    return places.find((p) => p.id === selectedPlaceId) || filteredPlaces[0] || null;
  }, [places, selectedPlaceId, filteredPlaces]);

  const handleSelectPlace = (placeId: string) => {
    setSelectedPlaceId(placeId);
  };

  const handleResetFilters = () => {
    setSearchMap('');
    setSelectedRegion('Semua Wilayah');
    setSelectedCategory('all');
  };

  const scrollCategoryBar = (direction: 'left' | 'right') => {
    if (categoryScrollRef.current) {
      const scrollAmount = 240;
      categoryScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const hasActiveFilters = searchMap.trim() !== '' || selectedRegion !== 'Semua Wilayah' || selectedCategory !== 'all';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* 1. Header & Provider Toggle */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-2 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Peta Interaktif Jakarta</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Peta Ruang Publik & Fasilitas Kota
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Jelajahi sebaran taman kota, perpustakaan, museum, tempat belajar, dan fasilitas umum di seluruh DKI Jakarta langsung melalui peta interaktif.
          </p>
        </div>

        {/* Map Provider Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 self-start md:self-auto shrink-0">
          <button
            onClick={() => setMapProvider('google')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              mapProvider === 'google'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
            <span>Google Maps</span>
          </button>
          <button
            onClick={() => setMapProvider('leaflet')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              mapProvider === 'leaflet'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>OpenStreetMap</span>
          </button>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        {/* Search & Region row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchMap}
              onChange={(e) => setSearchMap(e.target.value)}
              placeholder="Cari berdasarkan nama tempat atau alamat di Jakarta..."
              className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm bg-slate-50 hover:bg-white border border-slate-200 rounded-xl shadow-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400 transition-colors"
            />
            {searchMap && (
              <button
                onClick={() => setSearchMap('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                aria-label="Hapus kata kunci"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="sm:w-60 shrink-0">
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 hover:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer transition-colors"
            >
              {JAKARTA_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r === 'Semua Wilayah' ? 'Semua Wilayah DKI' : r}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="py-2.5 px-3.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>

        {/* Category Horizontal Chips */}
        <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
          <button
            onClick={() => scrollCategoryBar('left')}
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors shrink-0 hidden sm:block"
            aria-label="Scroll Kiri"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={categoryScrollRef}
            className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 scroll-smooth flex-1 text-xs"
          >
            <button
              onClick={() => setSelectedCategory('all')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Semua Kategori</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  selectedCategory === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {places.length}
              </span>
            </button>

            {categories.map((cat) => {
              const count = places.filter((p) => p.category === cat.id).length;
              const style = CATEGORY_MAP_STYLES[cat.id] || {
                bg: '#2563EB',
                border: '#1D4ED8',
                label: cat.name,
                iconName: 'MapPin',
              };
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? 'text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                  style={{
                    backgroundColor: isSelected ? style.bg : undefined,
                  }}
                >
                  <span className={isSelected ? 'text-white' : 'text-slate-500'}>
                    {renderCategoryIcon(style.iconName, 'w-3.5 h-3.5')}
                  </span>
                  <span>{cat.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isSelected ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => scrollCategoryBar('right')}
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors shrink-0 hidden sm:block"
            aria-label="Scroll Kanan"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. Main Content: List & Map in 12-column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Places List */}
        <div className="lg:col-span-4 order-2 lg:order-1 space-y-3">
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span>Daftar Tempat</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-extrabold">
                {filteredPlaces.length}
              </span>
            </h2>
            <span className="text-[11px] text-slate-400">Klik tempat untuk pusatkan peta</span>
          </div>

          {filteredPlaces.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                <Search className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-700">Tidak ada tempat yang cocok</p>
              <p className="text-xs text-slate-400">Coba ubah kata kunci atau pilih semua kategori wilayah.</p>
              <button
                onClick={handleResetFilters}
                className="px-3.5 py-2 bg-blue-50 text-blue-600 font-bold text-xs rounded-xl hover:bg-blue-100 transition-colors cursor-pointer"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1 no-scrollbar">
              {filteredPlaces.map((place) => {
                const isSelected = selectedPlaceId === place.id;
                const style = CATEGORY_MAP_STYLES[place.category] || {
                  bg: '#2563EB',
                  border: '#1D4ED8',
                  label: place.category,
                  iconName: 'MapPin',
                };
                const userFav = isFavorite(place.id);

                return (
                  <div
                    key={place.id}
                    onClick={() => handleSelectPlace(place.id)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer bg-white ${
                      isSelected
                        ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md bg-blue-50/20'
                        : 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex gap-3">
                      <img
                        src={place.imageUrl || 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=400'}
                        alt={place.name}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-100"
                        loading="lazy"
                      />

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span
                              className="text-[10px] font-bold px-2 py-0.5 rounded-md inline-flex items-center gap-1"
                              style={{
                                backgroundColor: `${style.bg}15`,
                                color: style.bg,
                              }}
                            >
                              {renderCategoryIcon(style.iconName, 'w-3 h-3')}
                              <span>{style.label}</span>
                            </span>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(place.id);
                              }}
                              className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                              aria-label="Simpan Favorit"
                            >
                              <Heart
                                className={`w-4 h-4 ${
                                  userFav ? 'fill-rose-500 text-rose-500' : 'text-slate-400'
                                }`}
                              />
                            </button>
                          </div>

                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {place.name}
                          </h3>

                          <p className="text-[11px] text-slate-500 truncate mt-0.5 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{place.region} • {place.address}</span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-2">
                          <div className="flex items-center gap-1 text-[11px] font-bold text-amber-600">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <span>{place.rating.toFixed(1)}</span>
                            <span className="text-[10px] text-slate-400 font-normal">
                              ({place.reviewCount || 0})
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openPlaceDetail(place.id);
                              }}
                              className="px-2.5 py-1 text-[11px] font-bold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <span>Detail</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Map */}
        <div className="lg:col-span-8 order-1 lg:order-2 space-y-4">
          <div className="relative">
            {mapProvider === 'google' ? (
              <GoogleMapView
                places={filteredPlaces}
                selectedPlaceId={selectedPlaceId}
                onSelectPlace={handleSelectPlace}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                heightClass="h-[520px] lg:h-[640px]"
              />
            ) : (
              <MapView
                places={filteredPlaces}
                selectedPlaceId={selectedPlaceId}
                onSelectPlace={handleSelectPlace}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                heightClass="h-[520px] lg:h-[640px]"
              />
            )}
          </div>

          {/* Selected Place Quick Info Card under Map */}
          {selectedPlace && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={selectedPlace.imageUrl || 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=400'}
                  alt={selectedPlace.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-100"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-blue-100 text-blue-700">
                      Tempat Terpilih
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {selectedPlace.region}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 truncate">
                    {selectedPlace.name}
                  </h4>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {selectedPlace.address}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selectedPlace.coordinates[0]},${selectedPlace.coordinates[1]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Rute</span>
                </a>

                <button
                  onClick={() => openPlaceDetail(selectedPlace.id)}
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Buka Detail</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
