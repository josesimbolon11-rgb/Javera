import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { BookingRecord, JakartaRegion, Place } from '../types';
import {
  X,
  Calendar,
  Clock,
  Users,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Ticket,
  ArrowRight,
  ArrowLeft,
  Info,
  User,
  HeartHandshake,
  Compass,
  Check,
  Mail,
  Phone,
  Navigation,
  Wallet,
  CreditCard,
  QrCode,
  Smartphone,
  Search
} from 'lucide-react';
import { JAKARTA_REGIONS } from '../constants/jakarta';

const REGION_CENTER_COORDS: Record<JakartaRegion, [number, number]> = {
  'Jakarta Pusat': [-6.1805, 106.8284],
  'Jakarta Selatan': [-6.2615, 106.8106],
  'Jakarta Barat': [-6.1674, 106.7637],
  'Jakarta Timur': [-6.2250, 106.9004],
  'Jakarta Utara': [-6.1384, 106.8639],
};

const FAR_DISTANCE_THRESHOLD_KM = 10;

const calculateDistanceKm = (
  [lat1, lon1]: [number, number],
  [lat2, lon2]: [number, number]
): number => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
};

const computeDistanceFee = (distanceKm: number): number => {
  if (distanceKm <= FAR_DISTANCE_THRESHOLD_KM) return 0;
  if (distanceKm <= 15) return 15000;
  return 25000;
};

export const BookingModal: React.FC = () => {
  const {
    isBookingModalOpen,
    closeBookingModal,
    bookingTargetPlace,
    currentUser,
    createBooking,
    setCurrentPage,
    setSelectedBookingId,
    places,
    categories,
  } = useApp();

  // 4-step wizard:
  // 1 = Formulir Data Diri (Nama, Usia, Jenis Kelamin, No Telp, Alamat Gmail)
  // 2 = Mau Pergi Ke Mana? (Tempat Tujuan, Daerah Jakarta, Asal & Hitung Jarak)
  // 3 = Metode Pembayaran (Gratis jika dekat, Pilih Pembayaran jika lokasi jauh/berbayar)
  // 4 = Terkirim ke Admin
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // STEP 1: Formulir Data Diri
  const [visitorName, setVisitorName] = useState('');
  const [visitorAge, setVisitorAge] = useState<number | ''>(22);
  const [visitorGender, setVisitorGender] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitorGmail, setVisitorGmail] = useState('');

  // STEP 2: Mau Pergi Ke Mana & Daerah Jakarta
  const [originRegion, setOriginRegion] = useState<JakartaRegion>('Jakarta Pusat');
  const [placeKeyword, setPlaceKeyword] = useState('');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterRegion, setFilterRegion] = useState<string>('Semua Wilayah');

  const [bookingReason, setBookingReason] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [visitorCount, setVisitorCount] = useState<number>(1);
  const [selectedService, setSelectedService] = useState('');
  const [notes, setNotes] = useState('');

  // STEP 3: Metode Pembayaran
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'Transfer Bank' | 'E-Wallet'>('QRIS');
  const [bankProvider, setBankProvider] = useState<'BCA Virtual Account' | 'Mandiri Virtual Account' | 'BRI Virtual Account' | 'BNI Virtual Account'>('BCA Virtual Account');
  const [ewalletProvider, setEwalletProvider] = useState<'GoPay' | 'OVO' | 'DANA' | 'ShopeePay'>('GoPay');

  // Feedback state
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successBooking, setSuccessBooking] = useState<BookingRecord | null>(null);

  const todayStr = useMemo(() => {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  }, []);

  const tomorrowStr = useMemo(() => {
    const tmrw = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(tmrw);
  }, []);

  const activePlace: Place = useMemo(() => {
    if (selectedPlaceId) {
      const found = places.find((p) => p.id === selectedPlaceId);
      if (found) return found;
    }
    if (bookingTargetPlace) return bookingTargetPlace;
    const reservable = places.find((p) => p.bookingConfig?.isBookingAvailable);
    return reservable || places[0];
  }, [selectedPlaceId, bookingTargetPlace, places]);

  const activeConfig = activePlace?.bookingConfig;

  const selectablePlaces = useMemo(() => {
    return places.filter((p) => {
      if (filterCategory !== 'all' && p.category !== filterCategory) return false;
      if (filterRegion !== 'Semua Wilayah' && p.region !== filterRegion) return false;
      if (placeKeyword.trim()) {
        const q = placeKeyword.toLowerCase();
        const matchName = p.name.toLowerCase().includes(q);
        const matchAddr = p.address.toLowerCase().includes(q);
        const matchCat = p.category.toLowerCase().includes(q);
        if (!matchName && !matchAddr && !matchCat) return false;
      }
      return true;
    });
  }, [places, filterCategory, filterRegion, placeKeyword]);

  const wasOpenRef = useRef(false);
  const lastTargetPlaceIdRef = useRef<string | null>(null);

  // Initialize form ONLY when modal opens (never reset on 5s live polling updates)
  useEffect(() => {
    if (!isBookingModalOpen) {
      wasOpenRef.current = false;
      lastTargetPlaceIdRef.current = null;
      return;
    }

    const targetId = bookingTargetPlace?.id || null;
    const justOpened = !wasOpenRef.current;
    const targetChanged = targetId !== null && targetId !== lastTargetPlaceIdRef.current;

    if (justOpened || targetChanged) {
      wasOpenRef.current = true;
      lastTargetPlaceIdRef.current = targetId;

      setCurrentStep(1);
      setVisitorName(currentUser?.name || '');
      setVisitorPhone(currentUser?.phone || '081234567890');
      setVisitorGmail(currentUser?.email || '');
      setVisitorAge(22);
      setVisitorGender('Laki-laki');

      const initialPlace =
        bookingTargetPlace ||
        places.find((p) => p.bookingConfig?.isBookingAvailable) ||
        places[0];

      setOriginRegion('Jakarta Pusat');
      setPlaceKeyword('');
      setSelectedPlaceId(initialPlace?.id || '');
      setFilterCategory(bookingTargetPlace && initialPlace ? initialPlace.category : 'all');
      setFilterRegion(bookingTargetPlace && initialPlace ? initialPlace.region : 'Semua Wilayah');

      setVisitDate(tomorrowStr);
      setBookingReason('');
      setNotes('');
      setErrorMsg('');
      setSuccessBooking(null);
      setPaymentMethod('QRIS');

      const slots = initialPlace?.bookingConfig?.availableSlots || [
        '09:00 - 11:30 WIB',
        '13:00 - 15:30 WIB',
        '16:00 - 18:30 WIB',
      ];
      setSelectedSlot(slots[0] || '09:00 - 11:30 WIB');

      const services = initialPlace?.bookingConfig?.services || ['Akses Reguler'];
      setSelectedService(services[0] || 'Akses Reguler');
      setVisitorCount(1);
    }
  }, [isBookingModalOpen, bookingTargetPlace, currentUser, places, tomorrowStr]);

  // Populate initial place if places finished loading after modal opened
  useEffect(() => {
    if (isBookingModalOpen && !selectedPlaceId && places.length > 0) {
      const fallback =
        bookingTargetPlace ||
        places.find((p) => p.bookingConfig?.isBookingAvailable) ||
        places[0];
      if (fallback) setSelectedPlaceId(fallback.id);
    }
  }, [isBookingModalOpen, selectedPlaceId, places, bookingTargetPlace]);

  // Sync slots & service ONLY when selected destination place ID changes
  const activePlaceId = activePlace?.id || '';
  useEffect(() => {
    if (!activePlaceId) return;
    const slots = activeConfig?.availableSlots || [
      '09:00 - 11:30 WIB',
      '13:00 - 15:30 WIB',
      '16:00 - 18:30 WIB',
    ];
    setSelectedSlot((prev) =>
      prev && slots.includes(prev) ? prev : slots[0] || '09:00 - 11:30 WIB'
    );
    const svcs = activeConfig?.services || ['Akses Reguler'];
    setSelectedService((prev) =>
      prev && svcs.includes(prev) ? prev : svcs[0] || 'Akses Reguler'
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePlaceId]);

  if (!isBookingModalOpen || !activePlace) return null;

  // Distance & pricing calculations
  const originCoords = REGION_CENTER_COORDS[originRegion];
  const distanceKm = calculateDistanceKm(originCoords, activePlace.coordinates);
  const isFarLocation = distanceKm > FAR_DISTANCE_THRESHOLD_KM;
  const distanceFee = computeDistanceFee(distanceKm);

  const maxCapacity = activeConfig?.maxCapacityPerSlot || 30;
  const pricePerPerson = activeConfig?.pricePerPerson || 0;
  const venueTicketTotal = pricePerPerson * visitorCount;
  const totalPrice = venueTicketTotal + distanceFee;
  const isFree = totalPrice === 0;

  // Step 1 Validation: Formulir Data Diri
  const handleProceedStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!visitorName.trim()) {
      setErrorMsg('Nama lengkap pemesan wajib diisi.');
      return;
    }
    if (!visitorAge || Number(visitorAge) < 5 || Number(visitorAge) > 120) {
      setErrorMsg('Mohon masukkan usia yang valid (antara 5 s.d 120 tahun).');
      return;
    }
    if (!visitorGender) {
      setErrorMsg('Pilih jenis kelamin.');
      return;
    }
    if (!visitorPhone.trim() || visitorPhone.trim().length < 8) {
      setErrorMsg('Nomor telepon / WhatsApp wajib diisi (minimal 8 digit).');
      return;
    }
    const emailClean = visitorGmail.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean);
    if (!emailClean || !isValidEmail) {
      setErrorMsg('Mohon masukkan alamat Gmail yang valid (contoh: nama@gmail.com).');
      return;
    }

    setCurrentStep(2);
  };

  // Step 2 Validation: Mau Pergi Ke Mana -> lanjut ke Step 3 (Metode Pembayaran)
  const handleProceedStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!activePlace) {
      setErrorMsg('Pilih tempat tujuan yang ingin kamu kunjungi.');
      return;
    }
    if (!bookingReason.trim()) {
      setErrorMsg('Mohon jelaskan alasan atau tujuan kamu memilih tempat tersebut.');
      return;
    }
    if (!visitDate) {
      setErrorMsg('Pilih tanggal kunjungan.');
      return;
    }
    if (visitDate < todayStr) {
      setErrorMsg('Tanggal kunjungan tidak boleh di masa lalu.');
      return;
    }
    if (!selectedSlot) {
      setErrorMsg('Pilih sesi atau jam kunjungan yang tersedia.');
      return;
    }
    if (visitorCount < 1) {
      setErrorMsg('Jumlah pengunjung minimal 1 orang.');
      return;
    }
    if (visitorCount > maxCapacity) {
      setErrorMsg(`Jumlah pengunjung melebihi kapasitas sesi maksimum (${maxCapacity} orang).`);
      return;
    }

    setCurrentStep(3);
  };

  // Step 3 Submission: Konfirmasi Metode Pembayaran / Gratis & Kirim ke Admin
  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    const resolvedPaymentMethod: BookingRecord['paymentMethod'] = isFree
      ? 'Gratis (Lokasi Dekat)'
      : paymentMethod;

    const resolvedProvider = isFree
      ? `Bebas Biaya (${distanceKm} km dari ${originRegion})`
      : paymentMethod === 'QRIS'
      ? 'QRIS JAVERA Instan'
      : paymentMethod === 'Transfer Bank'
      ? bankProvider
      : ewalletProvider;

    try {
      const created = await createBooking({
        placeId: activePlace.id,
        placeName: activePlace.name,
        placeImageUrl: activePlace.imageUrl,
        placeCategory: activePlace.category,
        placeRegion: activePlace.region,
        placeAddress: activePlace.address,
        userId: currentUser?.id || 'usr-guest',
        userName: visitorName.trim(),
        userEmail: visitorGmail.trim(),
        userPhone: visitorPhone.trim(),
        userAge: Number(visitorAge),
        userGender: visitorGender,
        originRegion,
        distanceKm,
        distanceFee,
        isFarLocation,
        paymentMethod: resolvedPaymentMethod,
        paymentProvider: resolvedProvider,
        bookingReason: bookingReason.trim(),
        visitDate,
        timeSlot: selectedSlot,
        visitorCount,
        selectedService: selectedService || 'Akses Reguler',
        notes: notes.trim() || undefined,
        pricePerPerson,
        totalPrice,
        isFree,
        cancellationPolicy:
          activeConfig?.cancellationPolicy || 'Pembatalan gratis sebelum sesi dimulai.',
      });

      setSuccessBooking(created);
      setCurrentStep(4);
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Terjadi kesalahan saat memproses permohonan booking. Silakan coba kembali.';
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoToMyBookings = () => {
    closeBookingModal();
    if (successBooking) {
      setSelectedBookingId(successBooking.id);
    }
    setCurrentPage('my-bookings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const quickReasons = [
    'Membaca & Riset di Perpustakaan',
    'Tugas Kuliah & Ruang Belajar',
    'Ruang Kerja Santai (WFH)',
    'Olahraga & Kebugaran Fisik',
    'Rekreasi & Piknik Keluarga',
    'Eksplorasi Sejarah & Budaya',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-xs overflow-y-auto"
      onClick={closeBookingModal}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-4 sm:py-5 bg-gradient-to-r from-blue-700 via-teal-700 to-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center text-white border border-white/20 shrink-0">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-emerald-200 tracking-wider uppercase block">
                Sistem Formulir Booking — JAVERA
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white leading-tight truncate max-w-xs sm:max-w-md">
                {currentStep === 1
                  ? '1. Formulir Data Diri Pemesan'
                  : currentStep === 2
                  ? '2. Kamu Mau Pergi Ke Mana?'
                  : currentStep === 3
                  ? '3. Metode Pembayaran & Jarak'
                  : '4. Permintaan Booking Terkirim'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={closeBookingModal}
            className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Tutup Formulir"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4-Step Progress Stepper */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between text-[11px] sm:text-xs font-semibold overflow-x-auto no-scrollbar gap-2">
          <div className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 ${currentStep >= 1 ? 'text-blue-700 font-bold' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-mono ${currentStep >= 1 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
              1
            </span>
            <span>Formulir Diri</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <div className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 ${currentStep >= 2 ? 'text-teal-700 font-bold' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-mono ${currentStep >= 2 ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
              2
            </span>
            <span>Tujuan & Daerah</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <div className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 ${currentStep >= 3 ? 'text-indigo-700 font-bold' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-mono ${currentStep >= 3 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
              3
            </span>
            <span>Pembayaran</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <div className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 ${currentStep === 4 ? 'text-emerald-700 font-bold' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-mono ${currentStep === 4 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
              4
            </span>
            <span>Selesai</span>
          </div>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAHAP 1: FORMULIR DATA DIRI (Nama, Usia, Jenis Kelamin, Telp, Gmail)     */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <form onSubmit={handleProceedStep1} className="p-6 sm:p-7 space-y-5 max-h-[75vh] overflow-y-auto">
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 flex items-start gap-3">
              <User className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-xs text-blue-950">
                <p className="font-bold">Langkah 1 — Lengkapi Formulir Data Diri:</p>
                <p className="text-blue-800 mt-0.5 leading-relaxed">
                  Isi nama lengkap, usia, jenis kelamin, nomor telepon aktif, dan alamat Gmail untuk pengiriman kode booking & konfirmasi dari admin.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 1. Nama Lengkap */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                  <span>1. Nama Lengkap *</span>
                  <span className="text-[10px] text-slate-400 font-normal">Sesuai KTP / Kartu Identitas</span>
                </label>
                <input
                  type="text"
                  required
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Contoh: Josee Simbolon"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium text-slate-900"
                />
              </div>

              {/* 2. Usia */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">
                  2. Usia (Tahun) *
                </label>
                <input
                  type="number"
                  required
                  min={5}
                  max={120}
                  value={visitorAge}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '') {
                      setVisitorAge('');
                      return;
                    }
                    const parsed = parseInt(raw, 10);
                    if (!Number.isNaN(parsed)) {
                      setVisitorAge(parsed);
                    }
                  }}
                  placeholder="Contoh: 22"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium text-slate-900 font-mono"
                />
              </div>

              {/* 3. Jenis Kelamin */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">
                  3. Jenis Kelamin *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Laki-laki', 'Perempuan'] as const).map((gender) => {
                    const isSelected = visitorGender === gender;
                    return (
                      <button
                        key={gender}
                        type="button"
                        onClick={() => setVisitorGender(gender)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          isSelected
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        <span>{gender}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Nomor Telepon */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-blue-600" />
                  <span>4. Nomor Telepon / WhatsApp *</span>
                </label>
                <input
                  type="tel"
                  required
                  value={visitorPhone}
                  onChange={(e) => setVisitorPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium text-slate-900 font-mono"
                />
              </div>

              {/* 5. Alamat Gmail */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-rose-500" />
                  <span>5. Alamat Gmail *</span>
                </label>
                <input
                  type="email"
                  required
                  value={visitorGmail}
                  onChange={(e) => setVisitorGmail(e.target.value)}
                  placeholder="contoh: namaanda@gmail.com"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium text-slate-900"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeBookingModal}
                className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 rounded-xl shadow-md shadow-blue-600/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Lanjut: Mau Pergi Ke Mana?</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* ========================================================================= */}
        {/* TAHAP 2: KAMU MAU PERGI KE MANA? (Tempat, Daerah Jakarta & Cek Jarak)     */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <form onSubmit={handleProceedStep2} className="p-6 sm:p-7 space-y-5 max-h-[75vh] overflow-y-auto">
            {/* Wilayah Asal Pengguna (untuk cek lokasi dekat vs sangat jauh) */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Navigation className="w-4 h-4 text-blue-600" />
                  <span>Lokasi Keberangkatan Kamu (Daerah Jakarta): *</span>
                </label>
                <span className="text-[11px] text-slate-500">Untuk hitung jarak</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {JAKARTA_REGIONS.filter((r) => r !== 'Semua Wilayah').map((reg) => {
                  const regionVal = reg as JakartaRegion;
                  const active = originRegion === regionVal;
                  return (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => setOriginRegion(regionVal)}
                      className={`px-2.5 py-2 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer text-center ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {reg.replace('Jakarta ', 'Jak')}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mau Pergi Ke Mana? -> Nama Tempat & Daerah Jakarta */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-50/70 via-blue-50/50 to-slate-50 border border-teal-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-teal-700" />
                  <span>Kamu Mau Pergi Ke Mana? (Tempat & Daerah Jakarta)</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Cari Cepat Nama Tempat */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Cari Tempat (misal: Perpus):
                  </label>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={placeKeyword}
                      onChange={(e) => {
                        const kw = e.target.value;
                        setPlaceKeyword(kw);
                        const match = places.find((p) => {
                          if (filterCategory !== 'all' && p.category !== filterCategory) return false;
                          if (filterRegion !== 'Semua Wilayah' && p.region !== filterRegion) return false;
                          return p.name.toLowerCase().includes(kw.toLowerCase());
                        });
                        if (match) setSelectedPlaceId(match.id);
                      }}
                      placeholder="Ketik nama tempat..."
                      className="w-full pl-8 pr-2.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-slate-900 font-medium"
                    />
                  </div>
                </div>

                {/* Kategori Tempat */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Kategori Tempat:
                  </label>
                  <select
                    value={filterCategory}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      setFilterCategory(newCat);
                      const matching = places.find(
                        (p) =>
                          (newCat === 'all' || p.category === newCat) &&
                          (filterRegion === 'Semua Wilayah' || p.region === filterRegion)
                      );
                      if (matching) setSelectedPlaceId(matching.id);
                    }}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-medium text-slate-800"
                  >
                    <option value="all">Semua Kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Daerah Jakarta Tujuan */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Daerah Jakarta Tujuan:
                  </label>
                  <select
                    value={filterRegion}
                    onChange={(e) => {
                      const newReg = e.target.value;
                      setFilterRegion(newReg);
                      const matching = places.find(
                        (p) =>
                          (filterCategory === 'all' || p.category === filterCategory) &&
                          (newReg === 'Semua Wilayah' || p.region === newReg)
                      );
                      if (matching) setSelectedPlaceId(matching.id);
                    }}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-medium text-slate-800"
                  >
                    {JAKARTA_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pilih Nama Tempat Tujuan */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Pilih Nama Tempat Tujuan ({selectablePlaces.length} tersedia): *
                </label>
                <select
                  value={activePlace.id}
                  onChange={(e) => setSelectedPlaceId(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-bold text-slate-900"
                >
                  {selectablePlaces.length > 0 ? (
                    selectablePlaces.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {p.region}
                      </option>
                    ))
                  ) : (
                    <option value={activePlace.id}>
                      {activePlace.name} — {activePlace.region}
                    </option>
                  )}
                </select>
              </div>

              {/* Active Place Card + Real-time Distance Indicator */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 bg-white rounded-xl border border-teal-100">
                <img
                  src={activePlace.imageUrl}
                  alt={activePlace.name}
                  className="w-14 h-14 rounded-lg object-cover shrink-0 border border-slate-200"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap text-[11px]">
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-teal-600" />
                      {activePlace.region}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-mono tabular-nums font-bold text-blue-700">
                      Jarak {distanceKm} km dari {originRegion}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 truncate mt-0.5">
                    {activePlace.name}
                  </h4>
                  <p className="text-[10px] text-slate-500 line-clamp-1">{activePlace.address}</p>
                </div>
              </div>

              {/* Distance Rule Explanation Banner */}
              {isFarLocation ? (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
                  <Wallet className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">
                      Lokasi Sangat Jauh ({distanceKm} km: {originRegion} → {activePlace.region})
                    </p>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Karena jarak melebihi {FAR_DISTANCE_THRESHOLD_KM} km, dikenakan biaya akomodasi jarak jauh{' '}
                      <strong className="font-mono">Rp {distanceFee.toLocaleString('id-ID')}</strong> dan kamu akan memilih{' '}
                      <strong>Metode Pembayaran</strong> di langkah berikutnya.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">
                      Lokasi Dekat ({distanceKm} km: {originRegion} → {activePlace.region}) — Bebas Biaya Jarak!
                    </p>
                    <p className="text-[11px] text-emerald-800 mt-0.5">
                      {pricePerPerson === 0
                        ? 'Jarak dekat (≤ 10 km) dan tempat gratis masuk — total booking Anda Gratis (Rp 0) tanpa perlu pembayaran.'
                        : `Biaya jarak gratis (≤ 10 km). Hanya dikenakan tiket masuk tempat Rp ${pricePerPerson.toLocaleString('id-ID')}/orang.`}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Alasan Memilih Tempat */}
            <div className="space-y-2 p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80">
              <label className="text-xs font-bold text-slate-900 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-amber-900">
                  <HeartHandshake className="w-4 h-4 text-amber-600" />
                  <span>Tujuan & Alasan Berkunjung *</span>
                </span>
              </label>

              <div className="flex flex-wrap gap-1.5">
                {quickReasons.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() =>
                      setBookingReason((prev) => (prev ? `${prev}, ${reason}` : reason))
                    }
                    className="px-2.5 py-1 text-[11px] font-semibold bg-white hover:bg-amber-100 border border-amber-200 text-amber-950 rounded-lg transition-colors cursor-pointer"
                  >
                    + {reason}
                  </button>
                ))}
              </div>

              <textarea
                rows={2}
                required
                value={bookingReason}
                onChange={(e) => setBookingReason(e.target.value)}
                placeholder="Tuliskan alasan atau keperluan kunjunganmu ke tempat ini..."
                className="w-full px-3.5 py-2 text-xs bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-900 font-medium"
              />
            </div>

            {/* Tanggal, Jumlah Pengunjung & Sesi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>Tanggal Kunjungan *</span>
                </label>
                <input
                  type="date"
                  required
                  min={todayStr}
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                    <span>Jumlah Pengunjung *</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">Maks. {maxCapacity} org</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVisitorCount(Math.max(1, visitorCount - 1))}
                    className="w-10 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={maxCapacity}
                    value={visitorCount}
                    onChange={(e) =>
                      setVisitorCount(
                        Math.max(1, Math.min(maxCapacity, parseInt(e.target.value) || 1))
                      )
                    }
                    className="flex-1 text-center py-2 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl font-bold text-slate-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setVisitorCount(Math.min(maxCapacity, visitorCount + 1))}
                    className="w-10 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span>Pilihan Sesi / Jam Kunjungan *</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  activeConfig?.availableSlots || [
                    '09:00 - 11:30 WIB',
                    '13:00 - 15:30 WIB',
                    '16:00 - 18:30 WIB',
                  ]
                ).map((slot) => {
                  const isSelected = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-2.5 rounded-xl text-xs font-semibold text-left transition-all border cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-600'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="truncate">{slot}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800">
                Catatan Tambahan (Opsional):
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Memerlukan akses kursi roda, bawa laptop..."
                className="w-full px-3.5 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
              />
            </div>

            <div className="pt-3 flex flex-col-reverse sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Data Diri</span>
              </button>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 rounded-xl shadow-md shadow-blue-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {isFree ? 'Lanjut: Konfirmasi Gratis' : 'Lanjut: Pilih Metode Pembayaran'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* ========================================================================= */}
        {/* TAHAP 3: METODE PEMBAYARAN (Gratis jika dekat, Pembayaran jika jauh)      */}
        {/* ========================================================================= */}
        {currentStep === 3 && (
          <form onSubmit={handleSubmitBooking} className="p-6 sm:p-7 space-y-5 max-h-[75vh] overflow-y-auto">
            {/* Ringkasan Rute, Pemesan & Rincian Biaya */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="font-bold text-slate-900">Ringkasan Formulir & Jarak</span>
                <span className="font-mono font-bold text-blue-700">
                  {distanceKm} km ({isFarLocation ? 'Lokasi Jauh' : 'Lokasi Dekat'})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600">
                <div>
                  <span className="block text-[11px] text-slate-400">Pemesan & Gmail</span>
                  <span className="font-semibold text-slate-900">
                    {visitorName} ({visitorAge} thn, {visitorGender})
                  </span>
                  <span className="block text-[11px] font-mono text-slate-600">
                    {visitorPhone} · {visitorGmail}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-slate-400">Rute Kunjungan</span>
                  <span className="font-semibold text-slate-900">
                    {originRegion} → {activePlace.name}
                  </span>
                  <span className="block text-[11px] text-slate-600">
                    {activePlace.region} · {visitDate} ({selectedSlot})
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-1">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Tiket / Layanan Tempat ({visitorCount} orang)</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {venueTicketTotal === 0 ? 'Gratis' : `Rp ${venueTicketTotal.toLocaleString('id-ID')}`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>
                    Biaya Jarak Lokasi ({originRegion} → {activePlace.region}, {distanceKm} km)
                  </span>
                  <span className={`font-mono font-semibold ${distanceFee === 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {distanceFee === 0 ? 'Gratis (Dekat ≤ 10 km)' : `Rp ${distanceFee.toLocaleString('id-ID')}`}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-900">
                  <span>Total Biaya</span>
                  <span className="font-mono text-emerald-700">
                    {isFree ? 'Gratis (Rp 0)' : `Rp ${totalPrice.toLocaleString('id-ID')}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Kondisi Gratis vs Metode Pembayaran */}
            {isFree ? (
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2 text-center">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-extrabold text-emerald-950">
                  Gratis — Tidak Perlu Pembayaran
                </h4>
                <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
                  Tujuan <strong>{activePlace.name} ({activePlace.region})</strong> berada pada jarak dekat (<strong>{distanceKm} km</strong> dari {originRegion}) dan bebas biaya tiket. Langsung kirim formulir booking Anda ke Admin Javera.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-indigo-600" />
                    <span>Pilih Metode Pembayaran *</span>
                  </h4>
                  <span className="text-[11px] font-mono font-bold text-indigo-700">
                    Tagihan: Rp {totalPrice.toLocaleString('id-ID')}
                  </span>
                </div>

                {/* 3 Pilihan Metode Pembayaran */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('QRIS')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                      paymentMethod === 'QRIS'
                        ? 'bg-indigo-50 border-indigo-600 ring-1 ring-indigo-600'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <QrCode className="w-4 h-4 text-indigo-600" />
                      {paymentMethod === 'QRIS' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <p className="text-xs font-bold text-slate-900">QRIS Instan</p>
                    <p className="text-[10px] text-slate-500">Scan semua bank & e-wallet</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Transfer Bank')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                      paymentMethod === 'Transfer Bank'
                        ? 'bg-indigo-50 border-indigo-600 ring-1 ring-indigo-600'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <CreditCard className="w-4 h-4 text-blue-600" />
                      {paymentMethod === 'Transfer Bank' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <p className="text-xs font-bold text-slate-900">Transfer Bank</p>
                    <p className="text-[10px] text-slate-500">BCA, Mandiri, BRI, BNI VA</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('E-Wallet')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                      paymentMethod === 'E-Wallet'
                        ? 'bg-indigo-50 border-indigo-600 ring-1 ring-indigo-600'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Smartphone className="w-4 h-4 text-emerald-600" />
                      {paymentMethod === 'E-Wallet' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <p className="text-xs font-bold text-slate-900">E-Wallet</p>
                    <p className="text-[10px] text-slate-500">GoPay, OVO, DANA, ShopeePay</p>
                  </button>
                </div>

                {/* Detail Metode Terpilih */}
                {paymentMethod === 'QRIS' && (
                  <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200 flex items-center gap-4 text-xs">
                    <div className="w-14 h-14 rounded-xl bg-white border border-indigo-200 flex items-center justify-center shrink-0">
                      <QrCode className="w-8 h-8 text-indigo-700" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Pembayaran via QRIS JAVERA</p>
                      <p className="text-slate-600 mt-0.5">
                        Setelah formulir dikirim, lakukan scan QRIS sebesar{' '}
                        <strong className="font-mono text-indigo-800">
                          Rp {totalPrice.toLocaleString('id-ID')}
                        </strong>{' '}
                        dan admin akan memverifikasi pelunasan Anda.
                      </p>
                    </div>
                  </div>
                )}

                {paymentMethod === 'Transfer Bank' && (
                  <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-2.5 text-xs">
                    <p className="font-bold text-slate-900">Pilih Bank Virtual Account:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          'BCA Virtual Account',
                          'Mandiri Virtual Account',
                          'BRI Virtual Account',
                          'BNI Virtual Account',
                        ] as const
                      ).map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setBankProvider(bank)}
                          className={`px-3 py-2 rounded-xl text-left font-semibold border transition-colors cursor-pointer ${
                            bankProvider === bank
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-blue-900 font-mono">
                      No. VA {bankProvider}: <strong>8801 0812 9940 2026</strong>
                    </p>
                  </div>
                )}

                {paymentMethod === 'E-Wallet' && (
                  <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2.5 text-xs">
                    <p className="font-bold text-slate-900">Pilih Dompet Digital (E-Wallet):</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(['GoPay', 'OVO', 'DANA', 'ShopeePay'] as const).map((ew) => (
                        <button
                          key={ew}
                          type="button"
                          onClick={() => setEwalletProvider(ew)}
                          className={`px-3 py-2 rounded-xl text-center font-bold border transition-colors cursor-pointer ${
                            ewalletProvider === ew
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                          }`}
                        >
                          {ew}
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-emerald-900">
                      Tagihan dikirim ke nomor <strong>{visitorPhone}</strong> / Gmail{' '}
                      <strong>{visitorGmail}</strong> via {ewalletProvider}.
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                Permintaan booking beserta detail formulir, daerah tujuan, jarak, dan metode pembayaran akan langsung diteruskan ke Admin Javera.
              </span>
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Ubah Tempat / Daerah</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-xl shadow-md shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Mengirim...'
                    : isFree
                    ? 'Kirim Booking Gratis ke Admin'
                    : 'Konfirmasi Pembayaran & Kirim Booking'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* ========================================================================= */}
        {/* TAHAP 4: KONFIRMASI TERKIRIM KE ADMIN                                     */}
        {/* ========================================================================= */}
        {currentStep === 4 && successBooking && (
          <div className="p-6 sm:p-8 space-y-6 text-center max-h-[75vh] overflow-y-auto">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
              <Clock className="w-9 h-9" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                Status Saat Ini: Belum Dibooking (Dalam Antrean Admin)
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Formulir Booking Terkirim ke Admin!
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Konfirmasi juga dicatat untuk Gmail <strong>{successBooking.userEmail}</strong>. Kamu dapat memantau status persetujuan kapan saja di menu <strong>Booking Saya</strong>.
              </p>
            </div>

            <div className="bg-gradient-to-br from-slate-50 to-blue-50/50 p-5 rounded-2xl border border-slate-200 text-left space-y-3.5 max-w-lg mx-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <span className="text-[11px] text-slate-500 font-medium block">Kode Booking Unik</span>
                  <span className="text-base font-extrabold text-blue-700 font-mono tracking-wider">
                    {successBooking.bookingCode}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-slate-500 font-medium block">Total Biaya</span>
                  <span className="text-sm font-bold text-emerald-700 font-mono">
                    {successBooking.isFree
                      ? 'Gratis'
                      : `Rp ${successBooking.totalPrice.toLocaleString('id-ID')}`}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 font-medium block">Pemesan:</span>
                  <span className="font-semibold text-slate-900">
                    {successBooking.userName} ({successBooking.userAge || '-'} thn,{' '}
                    {successBooking.userGender || '-'})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Kontak & Gmail:</span>
                  <span className="font-semibold text-slate-900 font-mono block">
                    {successBooking.userPhone}
                  </span>
                  <span className="text-[11px] text-slate-600 block truncate">
                    {successBooking.userEmail}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Tujuan & Daerah Jakarta:</span>
                  <span className="font-semibold text-slate-900">
                    {successBooking.placeName} ({successBooking.placeRegion})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Jarak & Pembayaran:</span>
                  <span className="font-semibold text-slate-900">
                    {successBooking.distanceKm !== undefined
                      ? `${successBooking.distanceKm} km · `
                      : ''}
                    {successBooking.paymentMethod || (successBooking.isFree ? 'Gratis' : 'Bayar')}
                  </span>
                  {successBooking.paymentProvider && (
                    <span className="text-[11px] text-slate-600 block">
                      {successBooking.paymentProvider}
                    </span>
                  )}
                </div>
              </div>

              {successBooking.bookingReason && (
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
                  <span className="text-slate-500 font-medium block">Alasan Kunjungan:</span>
                  <span className="font-semibold text-slate-800">{successBooking.bookingReason}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={closeBookingModal}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={handleGoToMyBookings}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Cek Hasil di Booking Saya</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
