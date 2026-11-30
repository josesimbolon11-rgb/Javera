import React, { useMemo, useState, useEffect } from 'react';
import { BookingRecord } from '../types';
import {
  TrendingUp,
  TrendingDown,
  CandlestickChart,
  Activity,
  Calendar,
  Clock3,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Wallet
} from 'lucide-react';

interface AdminRevenueCryptoChartProps {
  bookings: BookingRecord[];
  onSelectBooking: (booking: BookingRecord) => void;
}

interface MonthCandleData {
  monthKey: string; // YYYY-MM
  monthIndex: number; // 0-11
  shortLabel: string; // Jan, Feb, ...
  fullLabel: string; // Januari 2026
  open: number;
  high: number;
  low: number;
  close: number; // realized/paid revenue
  pendingAmount: number;
  cancelledAmount: number;
  paidCount: number;
  pendingCount: number;
  totalTxCount: number;
  deltaPct: number | null;
  isBullish: boolean;
  paymentDaysSummary: string[];
  items: BookingRecord[];
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTH_FULL = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const isBookingPaid = (b: BookingRecord) =>
  b.status === 'sudah_dibooking' || b.status === 'dikonfirmasi' || b.status === 'selesai';

const isBookingPending = (b: BookingRecord) =>
  b.status === 'belum_dibooking' || b.status === 'sedang_diproses' || b.status === 'menunggu_konfirmasi';

const isBookingCancelled = (b: BookingRecord) =>
  b.status === 'ditolak' || b.status === 'dibatalkan';

/** Extracts the exact timestamp when payment/approval happened, or fallback date */
const getPaymentTimestamp = (b: BookingRecord): string => {
  const approvedStep = (b.statusHistory || []).find(
    (h) => h.status === 'sudah_dibooking' || h.status === 'dikonfirmasi'
  );
  if (approvedStep?.timestamp) return approvedStep.timestamp;
  if (isBookingPaid(b)) return b.updatedAt || b.createdAt;
  return b.visitDate || b.createdAt;
};

/** Computes YYYY-MM bucket for accounting: paid bookings use payment month, pending bookings use scheduled visit month */
const getAccountingMonthKey = (b: BookingRecord): string => {
  if (isBookingPaid(b)) {
    const ts = getPaymentTimestamp(b);
    if (ts && ts.length >= 7) return ts.slice(0, 7);
  }
  if (b.visitDate && b.visitDate.length >= 7) return b.visitDate.slice(0, 7);
  return (b.createdAt || '2026-10-01').slice(0, 7);
};

const formatRupiahCompact = (val: number): string => {
  if (val === 0) return 'Rp 0';
  if (val >= 1_000_000) {
    const jt = val / 1_000_000;
    return `Rp ${Number.isInteger(jt) ? jt : jt.toFixed(1)}jt`;
  }
  if (val >= 1_000) {
    return `Rp ${Math.round(val / 1_000)}rb`;
  }
  return `Rp ${val.toLocaleString('id-ID')}`;
};

const formatDateIndo = (iso: string): string => {
  if (!iso) return '-';
  const datePart = iso.slice(0, 10);
  const [y, m, d] = datePart.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const monthName = MONTH_SHORT[m - 1] || '';
  const hasTime = iso.includes('T');
  if (hasTime) {
    const timeMatch = iso.match(/T(\d{2}:\d{2})/);
    if (timeMatch) {
      return `${d} ${monthName} ${y} · ${timeMatch[1]} WIB`;
    }
  }
  return `${d} ${monthName} ${y}`;
};

const getDayBeforeDate = (dateStr: string): string => {
  if (!dateStr || dateStr.length < 10) return '-';
  const dt = new Date(`${dateStr.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  dt.setDate(dt.getDate() - 1);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return formatDateIndo(`${yyyy}-${mm}-${dd}`);
};

export const AdminRevenueCryptoChart: React.FC<AdminRevenueCryptoChartProps> = ({
  bookings,
  onSelectBooking,
}) => {
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    bookings.forEach((b) => {
      const mk = getAccountingMonthKey(b);
      if (mk && mk.length >= 4) years.add(mk.slice(0, 4));
    });
    if (years.size === 0) years.add('2026');
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [bookings]);

  const [selectedYear, setSelectedYear] = useState<string>(() => availableYears[0] || '2026');
  const [chartMode, setChartMode] = useState<'candle' | 'area'>('candle');
  const [rangeMode, setRangeMode] = useState<'12B' | '6B'>('12B');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [includeFreeBookings, setIncludeFreeBookings] = useState<boolean>(false);

  // Build 12 monthly candles for selectedYear
  const fullYearCandles = useMemo<MonthCandleData[]>(() => {
    const monthBuckets = Array.from({ length: 12 }, (_, idx) => {
      const mm = String(idx + 1).padStart(2, '0');
      const monthKey = `${selectedYear}-${mm}`;
      return {
        monthKey,
        monthIndex: idx,
        shortLabel: MONTH_SHORT[idx],
        fullLabel: `${MONTH_FULL[idx]} ${selectedYear}`,
        items: [] as BookingRecord[],
      };
    });

    bookings.forEach((b) => {
      const mk = getAccountingMonthKey(b);
      if (mk.startsWith(selectedYear)) {
        const mIdx = Number(mk.slice(5, 7)) - 1;
        if (mIdx >= 0 && mIdx < 12) {
          monthBuckets[mIdx].items.push(b);
        }
      }
    });

    let prevClose = 0;

    return monthBuckets.map((bucket, idx) => {
      const paidItems = bucket.items.filter((b) => isBookingPaid(b) && !b.isFree && b.totalPrice > 0);
      const pendingItems = bucket.items.filter((b) => isBookingPending(b) && !b.isFree && b.totalPrice > 0);
      const cancelledItems = bucket.items.filter((b) => isBookingCancelled(b) && !b.isFree && b.totalPrice > 0);

      const paidTotal = paidItems.reduce((sum, b) => sum + b.totalPrice, 0);
      const pendingTotal = pendingItems.reduce((sum, b) => sum + b.totalPrice, 0);
      const cancelledTotal = cancelledItems.reduce((sum, b) => sum + b.totalPrice, 0);

      // OHLC grounded in booking cashflow:
      // Open = previous month realized total (continuity across months)
      // Close = current month realized (paid) total
      // High = max(open, close, paid + pending) -> shows upper wick for pending/unpaid invoices
      // Low = min(open, close) (or smallest realized drop baseline)
      const open = idx === 0 ? Math.round(paidTotal * 0.65) : prevClose;
      const close = paidTotal;
      const potentialMax = paidTotal + pendingTotal;
      const high = Math.max(open, close, potentialMax);
      const lowBaseline =
        paidItems.length > 0
          ? Math.min(...paidItems.map((p) => p.totalPrice))
          : 0;
      const low = Math.min(open, close, close > 0 ? Math.max(0, Math.min(open, close) - Math.round(lowBaseline * 0.2)) : 0);

      const deltaPct =
        idx > 0 && prevClose > 0
          ? ((close - prevClose) / prevClose) * 100
          : close > 0 && open > 0
          ? ((close - open) / open) * 100
          : null;

      const isBullish = close >= open;
      prevClose = close;

      const paymentDaysSummary = Array.from(
        new Set(
          paidItems.map((item) => {
            const ts = getPaymentTimestamp(item);
            const day = ts.slice(8, 10);
            return day ? `Tgl ${Number(day)}` : '';
          }).filter(Boolean)
        )
      );

      return {
        monthKey: bucket.monthKey,
        monthIndex: bucket.monthIndex,
        shortLabel: bucket.shortLabel,
        fullLabel: bucket.fullLabel,
        open,
        high,
        low,
        close,
        pendingAmount: pendingTotal,
        cancelledAmount: cancelledTotal,
        paidCount: paidItems.length,
        pendingCount: pendingItems.length,
        totalTxCount: bucket.items.length,
        deltaPct,
        isBullish,
        paymentDaysSummary,
        items: bucket.items,
      };
    });
  }, [bookings, selectedYear]);

  // Slice to 6B or 12B
  const visibleCandles = useMemo(() => {
    if (rangeMode === '12B') return fullYearCandles;
    return fullYearCandles.slice(6, 12);
  }, [fullYearCandles, rangeMode]);

  // Default active/selected month = latest month that has paid or pending activity (e.g. Nov/Oct 2026)
  const defaultActiveMonthKey = useMemo(() => {
    const withActivity = [...fullYearCandles]
      .reverse()
      .find((c) => c.close > 0 || c.pendingAmount > 0);
    return withActivity?.monthKey || `${selectedYear}-10`;
  }, [fullYearCandles, selectedYear]);

  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(defaultActiveMonthKey);

  useEffect(() => {
    if (!selectedMonthKey.startsWith(selectedYear)) {
      setSelectedMonthKey(defaultActiveMonthKey);
    }
  }, [selectedYear, selectedMonthKey, defaultActiveMonthKey]);

  // Summary KPIs for selected year
  const yearlyStats = useMemo(() => {
    const totalPaid = fullYearCandles.reduce((s, c) => s + c.close, 0);
    const totalPending = fullYearCandles.reduce((s, c) => s + c.pendingAmount, 0);
    const totalPaidCount = fullYearCandles.reduce((s, c) => s + c.paidCount, 0);
    const totalPendingCount = fullYearCandles.reduce((s, c) => s + c.pendingCount, 0);

    const activeMonths = fullYearCandles.filter((c) => c.close > 0);
    const latestMonth = activeMonths[activeMonths.length - 1] || fullYearCandles[fullYearCandles.length - 1];
    const athMonth = fullYearCandles.reduce(
      (best, curr) => (curr.close > best.close ? curr : best),
      fullYearCandles[0]
    );

    return {
      totalPaid,
      totalPending,
      totalPaidCount,
      totalPendingCount,
      latestMonth,
      athMonth,
    };
  }, [fullYearCandles]);

  // Selected or hovered candle for the top-left OHLC HUD
  const inspectedCandle = useMemo(() => {
    if (hoveredIndex !== null && visibleCandles[hoveredIndex]) {
      return visibleCandles[hoveredIndex];
    }
    return (
      visibleCandles.find((c) => c.monthKey === selectedMonthKey) ||
      visibleCandles[visibleCandles.length - 1]
    );
  }, [hoveredIndex, visibleCandles, selectedMonthKey]);

  // Selected month ledger items
  const selectedMonthCandle = useMemo(() => {
    return (
      fullYearCandles.find((c) => c.monthKey === selectedMonthKey) ||
      fullYearCandles[fullYearCandles.length - 1]
    );
  }, [fullYearCandles, selectedMonthKey]);

  const ledgerBookings = useMemo(() => {
    const items = selectedMonthCandle?.items || [];
    const filtered = includeFreeBookings
      ? items
      : items.filter((b) => !b.isFree && b.totalPrice > 0);
    return [...filtered].sort((a, b) => {
      const ta = getPaymentTimestamp(a);
      const tb = getPaymentTimestamp(b);
      return tb.localeCompare(ta);
    });
  }, [selectedMonthCandle, includeFreeBookings]);

  // SVG Chart Geometry
  const SVG_W = 880;
  const SVG_H = 316;
  const PAD_LEFT = 24;
  const PAD_RIGHT = 94; // room for Y-axis Rp labels on right
  const PLOT_W = SVG_W - PAD_LEFT - PAD_RIGHT; // 762
  const PRICE_TOP = 26;
  const PRICE_BOTTOM = 216;
  const PRICE_H = PRICE_BOTTOM - PRICE_TOP; // 190
  const VOL_TOP = 234;
  const VOL_BOTTOM = 282;
  const VOL_H = VOL_BOTTOM - VOL_TOP; // 48

  const maxChartValue = useMemo(() => {
    const rawMax = Math.max(
      100_000,
      ...visibleCandles.map((c) => Math.max(c.high, c.close + c.pendingAmount))
    );
    // Round up cleanly to nearest 100k step
    const step = rawMax > 1_000_000 ? 250_000 : 100_000;
    return Math.ceil((rawMax * 1.12) / step) * step;
  }, [visibleCandles]);

  const maxVolumeValue = useMemo(() => {
    return Math.max(100_000, ...visibleCandles.map((c) => c.close + c.pendingAmount));
  }, [visibleCandles]);

  const yFromPrice = (val: number) => {
    const clamped = Math.max(0, Math.min(maxChartValue, val));
    return PRICE_BOTTOM - (clamped / maxChartValue) * PRICE_H;
  };

  const colW = PLOT_W / Math.max(1, visibleCandles.length);
  const candleBodyW = Math.min(28, Math.max(14, colW * 0.44));

  const gridTicks = useMemo(() => {
    return [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const value = Math.round(maxChartValue * ratio);
      return {
        value,
        y: yFromPrice(value),
        label: formatRupiahCompact(value),
      };
    });
  }, [maxChartValue]);

  // Area curve path & points for Kurva Area mode
  const areaPoints = useMemo(() => {
    return visibleCandles.map((c, idx) => ({
      x: PAD_LEFT + idx * colW + colW / 2,
      yPaid: yFromPrice(c.close),
      yTotal: yFromPrice(c.close + c.pendingAmount),
      candle: c,
    }));
  }, [visibleCandles, colW, maxChartValue]);

  const paidLinePath = useMemo(() => {
    if (areaPoints.length === 0) return '';
    return areaPoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.yPaid.toFixed(1)}`)
      .join(' ');
  }, [areaPoints]);

  const paidAreaPath = useMemo(() => {
    if (areaPoints.length === 0) return '';
    const first = areaPoints[0];
    const last = areaPoints[areaPoints.length - 1];
    return `${paidLinePath} L ${last.x.toFixed(1)} ${PRICE_BOTTOM} L ${first.x.toFixed(1)} ${PRICE_BOTTOM} Z`;
  }, [areaPoints, paidLinePath]);

  const totalLinePath = useMemo(() => {
    if (areaPoints.length === 0) return '';
    return areaPoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.yTotal.toFixed(1)}`)
      .join(' ');
  }, [areaPoints]);

  const handleStepMonth = (dir: -1 | 1) => {
    const idx = fullYearCandles.findIndex((c) => c.monthKey === selectedMonthKey);
    if (idx === -1) return;
    const nextIdx = Math.max(0, Math.min(11, idx + dir));
    setSelectedMonthKey(fullYearCandles[nextIdx].monthKey);
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0B1220] text-slate-100 overflow-hidden">
      {/* Top Header & Controls */}
      <div className="px-5 py-4 border-b border-slate-800/90 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <CandlestickChart className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                Diagram Arus Biaya Booking Bulanan
              </h3>
              <span className="text-[11px] font-mono font-bold text-emerald-400">
                JAVERA / IDR
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Pantau total pemasukan lunas, antrean tagihan pending, dan tanggal pembayaran setiap bulan.
            </p>
          </div>
        </div>

        {/* Single-line segmented controls */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
          {/* Chart Type Toggle */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => setChartMode('candle')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartMode === 'candle'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CandlestickChart className="w-3.5 h-3.5 text-emerald-400" />
              <span>Candlestick</span>
            </button>
            <button
              type="button"
              onClick={() => setChartMode('area')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartMode === 'area'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-sky-400" />
              <span>Kurva Area</span>
            </button>
          </div>

          {/* Range Toggle */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => setRangeMode('6B')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rangeMode === '6B'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              6B
            </button>
            <button
              type="button"
              onClick={() => setRangeMode('12B')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rangeMode === '12B'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              12B
            </button>
          </div>

          {/* Year Selector */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            aria-label="Pilih tahun"
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono font-bold text-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Crypto Ticker Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/90 border-b border-slate-800/90 bg-slate-950/40">
        <div className="px-5 py-3.5">
          <span className="text-[11px] font-medium text-slate-400 block">
            Total Lunas ({selectedYear})
          </span>
          <div className="text-lg sm:text-xl font-extrabold text-emerald-400 font-mono tabular-nums mt-0.5">
            Rp {yearlyStats.totalPaid.toLocaleString('id-ID')}
          </div>
          <span className="text-[11px] text-slate-400 font-mono tabular-nums">
            {yearlyStats.totalPaidCount} transaksi terkonfirmasi
          </span>
        </div>

        <div className="px-5 py-3.5">
          <span className="text-[11px] font-medium text-slate-400 block">
            Menunggu Pembayaran
          </span>
          <div className="text-lg sm:text-xl font-extrabold text-amber-400 font-mono tabular-nums mt-0.5">
            Rp {yearlyStats.totalPending.toLocaleString('id-ID')}
          </div>
          <span className="text-[11px] text-slate-400 font-mono tabular-nums">
            {yearlyStats.totalPendingCount} tagihan antrean / diproses
          </span>
        </div>

        <div className="px-5 py-3.5">
          <span className="text-[11px] font-medium text-slate-400 block">
            Bulan Aktif Terakhir ({yearlyStats.latestMonth.shortLabel})
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-lg sm:text-xl font-extrabold text-white font-mono tabular-nums">
              Rp {yearlyStats.latestMonth.close.toLocaleString('id-ID')}
            </span>
            {yearlyStats.latestMonth.deltaPct !== null && (
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-mono font-bold tabular-nums ${
                  yearlyStats.latestMonth.deltaPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {yearlyStats.latestMonth.deltaPct >= 0 ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                {yearlyStats.latestMonth.deltaPct >= 0 ? '+' : ''}
                {yearlyStats.latestMonth.deltaPct.toFixed(1)}%
              </span>
            )}
          </div>
          <span className="text-[11px] text-slate-400">
            Dibanding bulan sebelumnya
          </span>
        </div>

        <div className="px-5 py-3.5">
          <span className="text-[11px] font-medium text-slate-400 block">
            Puncak Tertinggi (ATH)
          </span>
          <div className="text-lg sm:text-xl font-extrabold text-sky-400 font-mono tabular-nums mt-0.5">
            Rp {yearlyStats.athMonth.close.toLocaleString('id-ID')}
          </div>
          <span className="text-[11px] text-slate-400">
            Tercapai pada {yearlyStats.athMonth.fullLabel}
          </span>
        </div>
      </div>

      {/* Interactive Trading-Style OHLC HUD Bar */}
      <div className="px-5 py-2.5 bg-[#0D1627] border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono tabular-nums">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-bold text-white">
            {inspectedCandle?.fullLabel}
          </span>
          <span className="text-slate-400">
            O: <strong className="text-slate-200">Rp {inspectedCandle?.open.toLocaleString('id-ID')}</strong>
          </span>
          <span className="text-slate-400">
            H (Potensi): <strong className="text-amber-300">Rp {inspectedCandle?.high.toLocaleString('id-ID')}</strong>
          </span>
          <span className="text-slate-400">
            L: <strong className="text-slate-200">Rp {inspectedCandle?.low.toLocaleString('id-ID')}</strong>
          </span>
          <span className="text-slate-400">
            C (Lunas):{' '}
            <strong className={inspectedCandle?.isBullish ? 'text-emerald-400' : 'text-rose-400'}>
              Rp {inspectedCandle?.close.toLocaleString('id-ID')}
            </strong>
          </span>
          {inspectedCandle?.pendingAmount > 0 && (
            <span className="text-amber-400">
              Pending: <strong>Rp {inspectedCandle.pendingAmount.toLocaleString('id-ID')}</strong>
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-slate-400 font-sans">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
            <span>Naik / Lunas</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" />
            <span>Turun</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-400 inline-block" />
            <span>Belum Bayar (Wick/Vol)</span>
          </span>
        </div>
      </div>

      {/* Main Interactive SVG Chart Canvas */}
      <div className="relative px-2 sm:px-4 pt-3 pb-2 bg-[#0B1220]">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-auto select-none overflow-visible"
          role="img"
          aria-label="Diagram Candlestick Biaya Booking Per Bulan"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="javeraAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Price Grid Lines & Right Y-Axis */}
          {gridTicks.map((tick) => (
            <g key={tick.value}>
              <line
                x1={PAD_LEFT}
                y1={tick.y}
                x2={SVG_W - PAD_RIGHT}
                y2={tick.y}
                stroke="#1E293B"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
              <text
                x={SVG_W - PAD_RIGHT + 10}
                y={tick.y + 4}
                fill="#94A3B8"
                fontSize="11"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                {tick.label}
              </text>
            </g>
          ))}

          {/* Divider between Price Chart and Volume Bars */}
          <line
            x1={PAD_LEFT}
            y1={PRICE_BOTTOM + 6}
            x2={SVG_W - PAD_RIGHT}
            y2={PRICE_BOTTOM + 6}
            stroke="#1E293B"
            strokeWidth="1"
          />
          <text
            x={SVG_W - PAD_RIGHT + 10}
            y={VOL_TOP + 16}
            fill="#64748B"
            fontSize="10"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            VOL BAYAR
          </text>

          {/* Area Line Mode */}
          {chartMode === 'area' && areaPoints.length > 0 && (
            <g>
              <path d={paidAreaPath} fill="url(#javeraAreaGrad)" />
              <path
                d={totalLinePath}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="1.75"
                strokeDasharray="5 4"
                opacity="0.85"
              />
              <path
                d={paidLinePath}
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Month Columns: Highlight, Candles / Nodes, Volume Bars, Crosshair, Click Targets */}
          {visibleCandles.map((candle, idx) => {
            const colX = PAD_LEFT + idx * colW;
            const centerX = colX + colW / 2;
            const isSelected = candle.monthKey === selectedMonthKey;
            const isHovered = hoveredIndex === idx;

            const yOpen = yFromPrice(candle.open);
            const yClose = yFromPrice(candle.close);
            const yHigh = yFromPrice(candle.high);
            const yLow = yFromPrice(candle.low);

            const bodyTop = Math.min(yOpen, yClose);
            const bodyHeight = Math.max(4, Math.abs(yClose - yOpen));
            const mainColor =
              candle.close === 0 && candle.pendingAmount > 0
                ? '#F59E0B'
                : candle.isBullish
                ? '#10B981'
                : '#F43F5E';

            // Volume bars (Paid bottom + Pending stacked above)
            const paidVolH = (candle.close / maxVolumeValue) * VOL_H;
            const pendingVolH = (candle.pendingAmount / maxVolumeValue) * VOL_H;
            const volW = Math.min(20, candleBodyW * 0.85);

            return (
              <g
                key={candle.monthKey}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(idx)}
                onClick={() => setSelectedMonthKey(candle.monthKey)}
              >
                {/* Selected / Hovered Column Background */}
                {(isSelected || isHovered) && (
                  <rect
                    x={colX + 2}
                    y={PRICE_TOP - 6}
                    width={colW - 4}
                    height={VOL_BOTTOM - PRICE_TOP + 12}
                    rx="6"
                    fill={isSelected ? 'rgba(59, 130, 246, 0.10)' : 'rgba(148, 163, 184, 0.06)'}
                    stroke={isSelected ? 'rgba(59, 130, 246, 0.35)' : 'none'}
                    strokeWidth="1"
                  />
                )}

                {/* Crosshair vertical line on hover */}
                {isHovered && (
                  <line
                    x1={centerX}
                    y1={PRICE_TOP - 6}
                    x2={centerX}
                    y2={VOL_BOTTOM}
                    stroke="#64748B"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                )}

                {chartMode === 'candle' ? (
                  <g>
                    {/* Upper/Lower Wick */}
                    <line
                      x1={centerX}
                      y1={yHigh}
                      x2={centerX}
                      y2={yLow}
                      stroke={candle.pendingAmount > 0 && yHigh < bodyTop ? '#F59E0B' : mainColor}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {/* Candle Body */}
                    <rect
                      x={centerX - candleBodyW / 2}
                      y={bodyTop}
                      width={candleBodyW}
                      height={bodyHeight}
                      rx="3"
                      fill={mainColor}
                      opacity={isSelected || isHovered ? 1 : 0.9}
                    />
                    {/* Pending top cap marker on wick if pending invoices exist */}
                    {candle.pendingAmount > 0 && (
                      <circle
                        cx={centerX}
                        cy={yHigh}
                        r="3.2"
                        fill="#F59E0B"
                        stroke="#0B1220"
                        strokeWidth="1"
                      />
                    )}
                  </g>
                ) : (
                  <g>
                    {/* Pending dot */}
                    {candle.pendingAmount > 0 && (
                      <circle
                        cx={centerX}
                        cy={yFromPrice(candle.close + candle.pendingAmount)}
                        r={isHovered || isSelected ? 4.5 : 3}
                        fill="#F59E0B"
                        stroke="#0B1220"
                        strokeWidth="1.5"
                      />
                    )}
                    {/* Paid dot */}
                    <circle
                      cx={centerX}
                      cy={yClose}
                      r={isHovered || isSelected ? 6 : 4}
                      fill={isSelected ? '#3B82F6' : '#10B981'}
                      stroke="#0B1220"
                      strokeWidth="2"
                    />
                  </g>
                )}

                {/* Volume Sub-bars (Paid + Pending) */}
                {paidVolH > 0 && (
                  <rect
                    x={centerX - volW / 2}
                    y={VOL_BOTTOM - paidVolH}
                    width={volW}
                    height={Math.max(2, paidVolH)}
                    rx="2"
                    fill="#10B981"
                    opacity={isSelected || isHovered ? 0.85 : 0.45}
                  />
                )}
                {pendingVolH > 0 && (
                  <rect
                    x={centerX - volW / 2}
                    y={VOL_BOTTOM - paidVolH - pendingVolH - (paidVolH > 0 ? 1.5 : 0)}
                    width={volW}
                    height={Math.max(2, pendingVolH)}
                    rx="2"
                    fill="#F59E0B"
                    opacity={isSelected || isHovered ? 0.95 : 0.65}
                  />
                )}

                {/* Month X-Axis Label */}
                <text
                  x={centerX}
                  y={SVG_H - 12}
                  textAnchor="middle"
                  fill={isSelected ? '#60A5FA' : isHovered ? '#F8FAFC' : '#94A3B8'}
                  fontSize="11"
                  fontWeight={isSelected ? '700' : '500'}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {candle.shortLabel}
                </text>

                {/* Invisible full-column hit target */}
                <rect
                  x={colX}
                  y={0}
                  width={colW}
                  height={SVG_H}
                  fill="transparent"
                />
              </g>
            );
          })}

          {/* Horizontal Price Crosshair & Right-Axis Price Tag for Inspected Candle */}
          {inspectedCandle && (
            <g pointerEvents="none">
              <line
                x1={PAD_LEFT}
                y1={yFromPrice(inspectedCandle.close)}
                x2={SVG_W - PAD_RIGHT}
                y2={yFromPrice(inspectedCandle.close)}
                stroke={inspectedCandle.isBullish ? '#10B981' : '#F43F5E'}
                strokeDasharray="3 3"
                strokeWidth="1"
                opacity="0.7"
              />
              <rect
                x={SVG_W - PAD_RIGHT + 4}
                y={yFromPrice(inspectedCandle.close) - 10}
                width={86}
                height={20}
                rx="4"
                fill={inspectedCandle.isBullish ? '#059669' : '#E11D48'}
              />
              <text
                x={SVG_W - PAD_RIGHT + 47}
                y={yFromPrice(inspectedCandle.close) + 4}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                {formatRupiahCompact(inspectedCandle.close)}
              </text>
            </g>
          )}
        </svg>

        <div className="px-2 pb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>
            Klik batang/bulan di diagram untuk melihat tanggal pembayaran pada bulan tersebut.
          </span>
          {inspectedCandle && inspectedCandle.paymentDaysSummary.length > 0 && (
            <span className="font-mono text-emerald-400">
              Tanggal lunas di {inspectedCandle.shortLabel}: {inspectedCandle.paymentDaysSummary.join(', ')}
            </span>
          )}
        </div>
      </div>

      {/* Monthly Payment Schedule ("Kapan Iyaa Bayar Nya") */}
      <div className="bg-white text-slate-900 border-t border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-bold text-slate-900">
                  Jadwal & Tanggal Pembayaran — {selectedMonthCandle?.fullLabel}
                </h4>
                <span className="text-xs font-mono tabular-nums font-bold text-emerald-700">
                  Lunas: Rp {(selectedMonthCandle?.close || 0).toLocaleString('id-ID')}
                </span>
                {(selectedMonthCandle?.pendingAmount || 0) > 0 && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-xs font-mono tabular-nums font-bold text-amber-700">
                      Menunggu: Rp {selectedMonthCandle.pendingAmount.toLocaleString('id-ID')}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Rincian kapan pemesan membayar atau batas jatuh tempo tagihan pada bulan terpilih.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer select-none mr-1">
              <input
                type="checkbox"
                checked={includeFreeBookings}
                onChange={(e) => setIncludeFreeBookings(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Tampilkan yang Gratis</span>
            </label>

            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => handleStepMonth(-1)}
                disabled={selectedMonthCandle?.monthIndex === 0}
                className="p-1.5 rounded-lg text-slate-600 hover:bg-white hover:text-slate-900 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                title="Bulan sebelumnya"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 text-xs font-mono font-bold text-slate-800 whitespace-nowrap">
                {selectedMonthCandle?.shortLabel} {selectedYear}
              </span>
              <button
                type="button"
                onClick={() => handleStepMonth(1)}
                disabled={selectedMonthCandle?.monthIndex === 11}
                className="p-1.5 rounded-lg text-slate-600 hover:bg-white hover:text-slate-900 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                title="Bulan berikutnya"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Compact Month Jump Strip */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
          {fullYearCandles.map((m) => {
            const active = m.monthKey === selectedMonthKey;
            const hasPaid = m.close > 0;
            const hasPending = m.pendingAmount > 0;
            return (
              <button
                key={m.monthKey}
                type="button"
                onClick={() => setSelectedMonthKey(m.monthKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 border ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : hasPaid || hasPending
                    ? 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
                    : 'bg-slate-50 text-slate-400 border-slate-100 hover:text-slate-600'
                }`}
              >
                <span>{m.shortLabel}</span>
                {hasPaid && (
                  <span className={`text-[10px] ${active ? 'text-emerald-300' : 'text-emerald-600'}`}>
                    {formatRupiahCompact(m.close).replace('Rp ', '')}
                  </span>
                )}
                {!hasPaid && hasPending && (
                  <span className={`text-[10px] ${active ? 'text-amber-300' : 'text-amber-600'}`}>
                    *{formatRupiahCompact(m.pendingAmount).replace('Rp ', '')}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Payment Dates Table for Selected Month */}
        {ledgerBookings.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60">
            <Calendar className="w-5 h-5 text-slate-400 mx-auto mb-1.5" />
            <p className="text-xs font-semibold text-slate-700">
              Belum ada transaksi berbayar pada {selectedMonthCandle?.fullLabel}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Pilih bulan lain pada diagram candlestick di atas atau aktifkan &ldquo;Tampilkan yang Gratis&rdquo;.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200/90 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold text-[11px] border-b border-slate-200">
                  <th className="py-2.5 px-3.5">Kode Booking</th>
                  <th className="py-2.5 px-3.5">Pemesan & Tempat</th>
                  <th className="py-2.5 px-3.5">Tanggal Kunjungan</th>
                  <th className="py-2.5 px-3.5">Kapan Dibayar / Jatuh Tempo</th>
                  <th className="py-2.5 px-3.5 text-right">Biaya</th>
                  <th className="py-2.5 px-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledgerBookings.map((bkg) => {
                  const paid = isBookingPaid(bkg);
                  const pending = isBookingPending(bkg);
                  const paymentTs = getPaymentTimestamp(bkg);

                  return (
                    <tr
                      key={bkg.id}
                      onClick={() => onSelectBooking(bkg)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-3.5 font-mono tabular-nums font-bold text-blue-700 whitespace-nowrap">
                        {bkg.bookingCode}
                      </td>

                      <td className="py-3 px-3.5 min-w-[200px]">
                        <span className="font-bold text-slate-900 block">{bkg.userName}</span>
                        <span className="text-[11px] text-slate-500 block line-clamp-1">
                          {bkg.placeName} · {bkg.visitorCount} orang
                        </span>
                      </td>

                      <td className="py-3 px-3.5 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {formatDateIndo(bkg.visitDate)}
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap">
                        {paid ? (
                          <div className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Dibayar {formatDateIndo(paymentTs)}</span>
                          </div>
                        ) : pending ? (
                          <div className="inline-flex items-center gap-1.5 text-amber-700 font-semibold">
                            <Clock3 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>
                              Batas bayar maks. {getDayBeforeDate(bkg.visitDate)}
                            </span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
                            <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span>Ditolak / Dibatalkan</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3.5 text-right font-mono tabular-nums font-bold whitespace-nowrap">
                        <span className={bkg.isFree ? 'text-slate-500' : paid ? 'text-emerald-700' : 'text-amber-700'}>
                          {bkg.isFree ? 'Gratis' : `Rp ${bkg.totalPrice.toLocaleString('id-ID')}`}
                        </span>
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectBooking(bkg);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-semibold text-[11px] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
