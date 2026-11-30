import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, User, ArrowRightLeft } from 'lucide-react';

export const RoleSwitcherBar: React.FC = () => {
  const { currentUser, switchRole, bookings } = useApp();

  const isAdmin = currentUser?.role === 'admin';
  const pendingCount = bookings.filter(
    (b) => b.status === 'belum_dibooking' || b.status === 'menunggu_konfirmasi'
  ).length;

  return (
    <aside aria-label="Role Switcher" className="bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 text-xs px-3 sm:px-6 py-2 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Role Info Tagline */}
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono text-[11px] border border-slate-700/80 shrink-0">
            <ArrowRightLeft className="w-3 h-3 text-cyan-400" />
            <span className="font-semibold hidden xs:inline">Mode:</span>
          </span>

          <div className="truncate text-[11px] text-slate-300">
            {isAdmin ? (
              <span className="inline-flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                <span>Aktif:</span>
                <strong className="text-purple-300 font-bold font-mono">admin@javera.id</strong>
                <span className="text-slate-400 hidden md:inline">· Hak Persetujuan & Kelola Booking</span>
              </span>
            ) : currentUser ? (
              <span className="inline-flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span>Aktif:</span>
                <strong className="text-emerald-300 font-bold">{currentUser.name}</strong>
                <span className="text-slate-400 hidden md:inline">· Pemesan / Warga Jakarta</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                <span>Mode Tamu · Silakan Masuk atau gunakan Akun Demo</span>
              </span>
            )}
          </div>
        </div>

        {/* Right: Instant 1-Click Role Switcher Buttons */}
        <div className="flex items-center gap-1 bg-slate-800/90 p-0.5 sm:p-1 rounded-xl border border-slate-700/80 shadow-inner shrink-0">
          {/* User Button */}
          <button
            type="button"
            onClick={() => switchRole('user')}
            className={`px-2.5 sm:px-3 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              !isAdmin
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/70'
            }`}
            title="Beralih ke akun Pengguna (Warga)"
          >
            <User className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pengguna</span>
            <span className="sm:hidden">User</span>
          </button>

          {/* admin@javera.id Button */}
          <button
            type="button"
            onClick={() => switchRole('admin')}
            className={`px-2.5 sm:px-3 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isAdmin
                ? 'bg-purple-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/70'
            }`}
            title="Beralih ke akun admin@javera.id"
          >
            <ShieldCheck className={`w-3.5 h-3.5 ${isAdmin ? 'text-purple-100' : 'text-purple-300'}`} />
            <span className="hidden sm:inline font-mono">admin@javera.id</span>
            <span className="sm:hidden">Admin</span>
            {pendingCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-extrabold font-mono tabular-nums ${
                isAdmin ? 'bg-amber-400 text-amber-950' : 'bg-amber-500/80 text-white'
              }`}>
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default RoleSwitcherBar;
