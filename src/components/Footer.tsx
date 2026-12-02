import React from 'react';
import { useApp } from '../context/AppContext';
import { JaveraLogo } from './JaveraLogo';
import { JAKARTA_REGIONS } from '../constants/jakarta';

export const Footer: React.FC = () => {
  const { setCurrentPage, setCategoryFilter, setRegionFilter, categories } = useApp();

  const navigateTop = (
    page: 'home' | 'explore' | 'journal' | 'map' | 'booking' | 'about' | 'profile'
  ) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-slate-200/80 mt-20 pt-14 pb-10 text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10 pb-10 border-b border-slate-100">
          {/* Brand & Purpose */}
          <div className="lg:col-span-2 space-y-4">
            <JaveraLogo showTagline size="md" />
            <p className="text-xs text-slate-600 leading-relaxed max-w-sm">
              Platform eksplorasi ruang publik, wisata budaya, kuliner, taman kota, dan destinasi belajar terbaik di DKI Jakarta lengkap dengan peta interaktif dan layanan reservasi.
            </p>
            <div className="text-xs text-slate-500">
              Terintegrasi dengan panduan transportasi umum MRT, KRL Commuter Line, dan Transjakarta.
            </div>
          </div>

          {/* Navigasi Utama */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3.5">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTop('home')}
                  className="hover:text-[#0F766E] transition-colors cursor-pointer"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTop('explore')}
                  className="hover:text-[#0F766E] transition-colors cursor-pointer"
                >
                  Destinasi Jakarta
                </button>
              </li>
              <li>
                <a
                  href="/journal"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTop('journal');
                  }}
                  className="hover:text-[#0F766E] transition-colors cursor-pointer"
                >
                  Javera Journal
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTop('map')}
                  className="hover:text-[#0F766E] transition-colors cursor-pointer"
                >
                  Peta Interaktif
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTop('booking')}
                  className="hover:text-[#0F766E] transition-colors cursor-pointer"
                >
                  Reservasi Kunjungan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTop('about')}
                  className="hover:text-[#0F766E] transition-colors cursor-pointer"
                >
                  Tentang Javera
                </button>
              </li>
            </ul>
          </div>

          {/* Kategori Populer */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3.5">
              Kategori
            </h4>
            <ul className="space-y-2.5 text-xs">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className="hover:text-[#0F766E] transition-colors text-left cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Wilayah Jakarta */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3.5">
              Wilayah Jakarta
            </h4>
            <ul className="space-y-2.5 text-xs">
              {JAKARTA_REGIONS.filter((r) => r !== 'Semua Wilayah').map((region) => (
                <li key={region}>
                  <button
                    type="button"
                    onClick={() => setRegionFilter(region)}
                    className="hover:text-[#0F766E] transition-colors text-left cursor-pointer"
                  >
                    {region}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} Javera. Explore Jakarta, Explore More.
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>5 Wilayah DKI Jakarta</span>
            <span aria-hidden="true">•</span>
            <span>Data Real-Time &amp; Terkurasi</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
