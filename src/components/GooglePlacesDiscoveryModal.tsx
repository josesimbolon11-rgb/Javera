import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, MapPin, Star, X, Sparkles, Plus, ExternalLink, Navigation } from 'lucide-react';

interface GooglePlacesDiscoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GooglePlacesDiscoveryModal: React.FC<GooglePlacesDiscoveryModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { places, openPlaceDetail } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Semua Wilayah');

  if (!isOpen) return null;

  const filteredPlaces = places.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = selectedRegion === 'Semua Wilayah' || p.region === selectedRegion;
    return matchesSearch && matchesRegion;
  }).slice(0, 8);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50/70 to-indigo-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Navigation className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Eksplorasi Tempat Baru di Jakarta</h3>
              <p className="text-xs text-slate-500">Cari direktori ruang publik dan fasilitas di Jakarta</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 border-b border-slate-100 bg-slate-50/50 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama taman, museum, ruang belajar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-2xs"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            {['Semua Wilayah', 'Jakarta Pusat', 'Jakarta Selatan', 'Jakarta Barat', 'Jakarta Timur', 'Jakarta Utara'].map((reg) => (
              <button
                key={reg}
                onClick={() => setSelectedRegion(reg)}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  selectedRegion === reg
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-3 flex-1">
          {filteredPlaces.length > 0 ? (
            filteredPlaces.map((pl) => (
              <div
                key={pl.id}
                onClick={() => {
                  openPlaceDetail(pl.id);
                  onClose();
                }}
                className="p-3.5 rounded-2xl border border-slate-200/80 hover:border-blue-400 bg-white hover:bg-blue-50/20 transition-all flex items-center justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={pl.imageUrl}
                    alt={pl.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-100"
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                      {pl.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                      <span>{pl.address}</span>
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold text-amber-500 flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>{pl.rating.toFixed(1)}</span>
                      </span>
                      <span className="text-[10px] text-slate-400">•</span>
                      <span className="text-[10px] text-emerald-600 font-bold">{pl.priceLabel || 'Gratis'}</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1.5 text-blue-600 text-xs font-bold group-hover:translate-x-0.5 transition-transform">
                  <span>Buka</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-slate-400 text-xs">
              Tidak ada tempat yang sesuai dengan pencarian.
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default GooglePlacesDiscoveryModal;
