import React, { useState, useEffect } from 'react';
import { CloudSun, Wind, Droplets, Gauge, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';

interface LiveConditionsWidgetProps {
  coordinates: [number, number];
  placeName: string;
}

export const LiveConditionsWidget: React.FC<LiveConditionsWidgetProps> = ({
  coordinates,
  placeName,
}) => {
  const [temperature, setTemperature] = useState(31);
  const [condition, setCondition] = useState('Cerah Berawan');
  const [aqi, setAqi] = useState(78);
  const [humidity, setHumidity] = useState(68);
  const [windSpeed, setWindSpeed] = useState(12);
  const [isUpdating, setIsUpdating] = useState(false);

  const getAqiStatus = (val: number) => {
    if (val <= 50) return { label: 'Baik', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (val <= 100) return { label: 'Sedang', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { label: 'Kurang Sehat', color: 'text-orange-700 bg-orange-50 border-orange-200' };
  };

  const aqiInfo = getAqiStatus(aqi);

  const handleRefresh = () => {
    setIsUpdating(true);
    setTimeout(() => {
      setTemperature(Math.floor(29 + Math.random() * 4));
      setAqi(Math.floor(65 + Math.random() * 25));
      setIsUpdating(false);
    }, 600);
  };

  return (
    <div className="bg-gradient-to-br from-blue-50/70 via-sky-50/40 to-slate-50 p-5 rounded-3xl border border-sky-100 shadow-2xs space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <CloudSun className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <span>Kondisi Cuaca & Udara</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </h4>
            <p className="text-[10px] text-slate-500">Pemantauan Terkini di {placeName}</p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          className="text-slate-400 hover:text-blue-600 p-1.5 rounded-lg hover:bg-white transition-colors cursor-pointer"
          title="Segarkan data"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isUpdating ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white/80 p-3 rounded-2xl border border-sky-100/80">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[10px] font-semibold">Suhu Udara</span>
            <CloudSun className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-xl font-black text-slate-900 tracking-tight">
            {temperature}°C
          </div>
          <span className="text-[10px] font-medium text-slate-500">{condition}</span>
        </div>

        <div className="bg-white/80 p-3 rounded-2xl border border-sky-100/80">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[10px] font-semibold">Kualitas Udara</span>
            <Gauge className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <div className="text-xl font-black text-slate-900 tracking-tight">
            AQI {aqi}
          </div>
          <span className={`inline-block text-[10px] font-bold px-1.5 py-0.2 rounded border ${aqiInfo.color}`}>
            {aqiInfo.label}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 pt-1 border-t border-sky-100/60">
        <span className="flex items-center gap-1">
          <Droplets className="w-3.5 h-3.5 text-blue-400" />
          <span>Kelembaban {humidity}%</span>
        </span>
        <span className="flex items-center gap-1">
          <Wind className="w-3.5 h-3.5 text-teal-400" />
          <span>Angin {windSpeed} km/j</span>
        </span>
      </div>
    </div>
  );
};

export default LiveConditionsWidget;
