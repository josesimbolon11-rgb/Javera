import React from 'react';
import { Place } from '../../types';
import { Clock, Sun, Sunset, Moon, MapPin, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface JakartaDalamSatuHariProps {
  places: Place[];
}

export const JakartaDalamSatuHari: React.FC<JakartaDalamSatuHariProps> = ({ places }) => {
  const { openPlaceDetail } = useApp();

  const morningPlace = places.find(p => p.category === 'taman') || places[0];
  const afternoonPlace = places.find(p => p.category === 'budaya' || p.category === 'perpustakaan') || places[1];
  const eveningPlace = places.find(p => p.category === 'kuliner' || p.category === 'kreatif') || places[2];

  const itinerary = [
    {
      slot: '07:30 - 10:00 WIB',
      title: 'Udara Segar & Olahraga Pagi',
      icon: <Sun className="w-4 h-4 text-amber-500" />,
      place: morningPlace,
      activity: 'Menikmati jogging, udara segar, dan pemandangan pepohonan rindang.'
    },
    {
      slot: '11:00 - 15:00 WIB',
      title: 'Eksplorasi Wawasan & Literasi',
      icon: <Clock className="w-4 h-4 text-blue-500" />,
      place: afternoonPlace,
      activity: 'Menjelajahi koleksi sejarah, buku, atau pameran seni inspiratif.'
    },
    {
      slot: '16:30 - 20:00 WIB',
      title: 'Sore Hangat & Kuliner Santai',
      icon: <Sunset className="w-4 h-4 text-rose-500" />,
      place: eveningPlace,
      activity: 'Santap sore, kopi lokal, dan menikmati senja di sudut kota.'
    }
  ];

  return (
    <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 sm:p-8 rounded-3xl space-y-6 shadow-xl">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-400">Rencana Kunjungan Terpadu</span>
        <h2 className="text-xl sm:text-2xl font-black mt-1">Jakarta dalam Satu Hari</h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
          Panduan efisien menghabiskan waktu luang yang berkesan di sudut-sudut terbaik ibu kota.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {itinerary.map((item, idx) => (
          <div 
            key={idx}
            onClick={() => item.place && openPlaceDetail(item.place.id)}
            className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-teal-500/80 p-5 rounded-2xl transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-teal-300">
                  {item.icon}
                  <span>{item.slot}</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                  Langkah {idx + 1}
                </span>
              </div>

              {item.place && (
                <div className="relative h-28 rounded-xl overflow-hidden bg-slate-700">
                  <img 
                    src={item.place.imageUrl} 
                    alt={item.place.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <p className="absolute bottom-2 left-2.5 right-2.5 text-xs font-bold text-white line-clamp-1">
                    {item.place.name}
                  </p>
                </div>
              )}

              <div>
                <h4 className="font-bold text-sm text-white group-hover:text-teal-300 transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {item.activity}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-700/60 mt-3 flex items-center justify-between text-xs text-teal-400 font-semibold">
              <span>Buka Lokasi</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default JakartaDalamSatuHari;
