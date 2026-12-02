import React from 'react';
import { Place } from '../../types';
import { Clock, Sun, Sunset, ArrowUpRight, Compass } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface JakartaDalamSatuHariProps {
  places: Place[];
}

export const JakartaDalamSatuHari: React.FC<JakartaDalamSatuHariProps> = ({ places }) => {
  const { openPlaceDetail } = useApp();

  const morningPlace = places.find((p) => p.category === 'taman') || places[0];
  const afternoonPlace =
    places.find((p) => p.category === 'budaya' || p.category === 'perpustakaan') || places[1];
  const eveningPlace =
    places.find((p) => p.category === 'kuliner' || p.category === 'kreatif') || places[2];

  const itinerary = [
    {
      slot: '07:30 - 10:00 WIB',
      title: 'Udara Segar & Taman Pagi',
      icon: <Sun className="w-4 h-4 text-[#15803D]" />,
      place: morningPlace,
      activity: 'Menikmati jogging pagi, udara sejuk, dan area hijau terbuka di pusat kota.',
    },
    {
      slot: '11:00 - 15:00 WIB',
      title: 'Wisata Budaya & Literasi',
      icon: <Clock className="w-4 h-4 text-[#0284C7]" />,
      place: afternoonPlace,
      activity: 'Menjelajahi museum sejarah, ruang baca tenang, atau pameran seni inspiratif.',
    },
    {
      slot: '16:30 - 20:00 WIB',
      title: 'Senja & Kuliner Lokal',
      icon: <Sunset className="w-4 h-4 text-[#0F766E]" />,
      place: eveningPlace,
      activity: 'Bersantai sore, mencicipi kuliner khas Jakarta, dan menikmati suasana malam.',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-gradient-to-br from-[#EDF6FD] via-white to-[#ECFDF5] border border-sky-200/70 p-6 sm:p-8 lg:p-10 rounded-3xl space-y-7 shadow-[0_8px_30px_rgba(2,132,199,0.06)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              <Compass className="w-3.5 h-3.5" />
              <span>Rencana Perjalanan</span>
            </span>
            <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#0B2545] tracking-tight mt-0.5">
              Jakarta dalam Satu Hari
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
              Panduan praktis menikmati taman pagi, wisata budaya siang, hingga kuliner senja di ibu kota.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {itinerary.map((item, idx) => (
            <div
              key={idx}
              onClick={() => item.place && openPlaceDetail(item.place.id)}
              className="bg-white hover:border-emerald-300 border border-slate-200/80 p-5 rounded-2xl shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0F766E] tabular-nums">
                    {item.icon}
                    <span>{item.slot}</span>
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-400">
                    0{idx + 1}
                  </span>
                </div>

                {item.place && (
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-sky-50">
                    <img
                      src={item.place.imageUrl}
                      alt={item.place.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
                    <p className="absolute bottom-2.5 left-3 right-3 text-xs font-bold text-white line-clamp-1">
                      {item.place.name}
                    </p>
                  </div>
                )}

                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-[#0F766E] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {item.activity}
                  </p>
                </div>
              </div>

              <div className="pt-3.5 border-t border-slate-100 mt-4 flex items-center justify-between text-xs text-[#0F766E] font-bold">
                <span>Lihat Destinasi</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default JakartaDalamSatuHari;
