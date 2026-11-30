import React from 'react';
import { useApp } from '../context/AppContext';
import { Compass, MapPin, Heart, ExternalLink, ShieldCheck } from 'lucide-react';
import { JAKARTA_REGIONS } from '../constants/jakarta';

export const Footer: React.FC = () => {
  const { setCurrentPage, setCategoryFilter, setRegionFilter, categories, switchRole } = useApp();

  return (
    <footer className="bg-white border-t border-slate-200 mt-20 pt-16 pb-12 text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10 pb-12 border-b border-slate-100">
          {/* Brand & Purpose */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 via-teal-500 to-blue-600 flex items-center justify-center text-white shadow-sm shadow-teal-500/20">
                <Compass className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1 leading-none">
                  <span className="text-lg font-black tracking-wider text-slate-900">
                    JAVERA
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 self-baseline mt-1" />
                </div>
                <span className="text-[9px] font-bold text-teal-700 tracking-[0.16em] uppercase mt-0.5">
                  Urban Discovery Jakarta
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed max-w-sm">
              JAVERA adalah platform direktori ruang publik dan fasilitas kota modern untuk membantu pelajar, mahasiswa, warga umum, dan pendatang menemukan taman, perpustakaan, tempat belajar, dan gelanggang olahraga di seluruh penjuru Jakarta.
            </p>
            <div className="text-xs text-slate-500 pt-1">
              Data dikurasi dengan koordinat nyata, panduan transportasi umum (MRT, KRL, Transjakarta), dan jam operasional aktual.
            </div>
          </div>

          {/* Navigasi Utama */}
          <div>
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Navigasi
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button 
                  onClick={() => setCurrentPage('home')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Beranda Utama
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentPage('explore')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Jelajahi Direktori
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentPage('map')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Peta Interaktif Jakarta
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentPage('about')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Tentang Platform
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentPage('profile')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Tempat Favorit & Profil
                </button>
              </li>
            </ul>
          </div>

          {/* Kategori Populer */}
          <div>
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Kategori
            </h4>
            <ul className="space-y-2 text-xs">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => setCategoryFilter(cat.id)}
                    className="hover:text-blue-600 transition-colors text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Wilayah Jakarta */}
          <div>
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Wilayah Kota
            </h4>
            <ul className="space-y-2 text-xs">
              {JAKARTA_REGIONS.filter(r => r !== 'Semua Wilayah').map((region) => (
                <li key={region}>
                  <button
                    onClick={() => setRegionFilter(region)}
                    className="hover:text-blue-600 transition-colors text-left"
                  >
                    {region}
                  </button>
                </li>
              ))}
              <li className="pt-2 border-t border-slate-100">
                <button
                  onClick={() => switchRole('admin')}
                  className="inline-flex items-center gap-1.5 text-purple-700 hover:text-purple-900 font-bold cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Panel admin@javera.id</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} JAVERA. Direktori Fasilitas Publik & Ruang Komunitas Ibu Kota.
          </div>
          <div className="flex items-center gap-6">
            <span>Didesain dengan nuansa Jakarta modern</span>
            <span aria-hidden="true">•</span>
            <span>Leaflet & OpenStreetMap</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
