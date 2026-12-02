import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Compass, 
  MapPin, 
  Users, 
  BookOpen, 
  Trees, 
  ShieldCheck, 
  HelpCircle, 
  ArrowRight,
  Bus,
  CheckCircle2
} from 'lucide-react';

export const AboutView: React.FC = () => {
  const { setCurrentPage } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header Banner */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#0F766E] text-xs font-semibold">
          <span>Tentang JAVERA</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B2545] tracking-tight leading-tight">
          Menghubungkan Masyarakat dengan Ruang Publik Terbaik di Ibu Kota
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          JAVERA adalah inisiatif direktori digital independen yang dirancang untuk memudahkan warga Jakarta, mahasiswa, komunitas, dan pendatang baru menemukan fasilitas kota berkualitas tinggi yang dapat diakses secara gratis atau sangat terjangkau.
        </p>
      </div>

      {/* 6 Core Pillars of JAVERA */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-sky-200 transition-all space-y-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0284C7] flex items-center justify-center font-bold tabular-nums">
            01
          </div>
          <h3 className="text-base font-bold text-[#0B2545]">
            Aksesibilitas & Inklusivitas
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Semua warga berhak atas ruang publik berkualitas. Kami memprioritaskan tempat-tempat yang memiliki fasilitas ramah difabel, jalur kursi roda, dan ruang terbuka tanpa batasan sosial.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center font-bold tabular-nums">
            02
          </div>
          <h3 className="text-base font-bold text-[#0B2545]">
            Konektivitas Transportasi Massal
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Setiap data tempat dilengkapi panduan rute transportasi umum terdekat — mulai dari stasiun MRT Jakarta, LRT Jabodebek, KRL Commuter Line, hingga halte Transjakarta dan mikrotrans JakLingko.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold tabular-nums">
            03
          </div>
          <h3 className="text-base font-bold text-[#0B2545]">
            Dukungan Pelajar & Kreator
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Membantu mahasiswa dan pekerja lepas menemukan alternatif tempat belajar yang tenang, dilengkapi stopkontak dan internet stabil tanpa tekanan pengeluaran biaya konsumsi harian.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-teal-200 transition-all space-y-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0F766E] flex items-center justify-center font-bold tabular-nums">
            04
          </div>
          <h3 className="text-base font-bold text-[#0B2545]">
            Reservasi & E-Tiket Praktis
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Rencanakan jadwal kunjungan ke ruang publik dan destinasi pilihan di Jakarta secara langsung melalui sistem reservasi terintegrasi lengkap dengan e-tiket digital dan pemantauan status.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-sky-200 transition-all space-y-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0284C7] flex items-center justify-center font-bold tabular-nums">
            05
          </div>
          <h3 className="text-base font-bold text-[#0B2545]">
            Peta Interaktif 5 Wilayah Jakarta
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Telusuri sebaran taman kota, museum, sentra kuliner, pusat perbelanjaan, hingga ruang kreatif dari Jakarta Pusat hingga Jakarta Utara secara presisi lewat tampilan peta interaktif.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center font-bold tabular-nums">
            06
          </div>
          <h3 className="text-base font-bold text-[#0B2545]">
            Ulasan Warga & Kurasi Terpercaya
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Dilengkapi rating, ulasan autentik dari sesama pengunjung, daftar favorit pribadi, serta rekomendasi destinasi populer untuk membantumu memilih tempat terbaik setiap hari.
          </p>
        </div>
      </div>

      {/* Panduan Ekosistem Aplikasi Kota */}
      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-10 space-y-6">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Tips & Integrasi Resmi
          </span>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Panduan Mengakses Fasilitas Publik di Jakarta
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Beberapa tempat publik di Jakarta memerlukan reservasi tiket digital gratis untuk mengontrol kapasitas pengunjung.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Aplikasi JAKI</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Digunakan untuk reservasi kuota masuk taman seperti Tebet Eco Park, memeriksa pantauan kualitas udara (ISPU), dan jadwal uji emisi kendaraan.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              <span>Sistem Jaklitera</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Portal pendaftaran akun keanggotaan dan reservasi tempat duduk untuk Perpustakaan Jakarta di Taman Ismail Marzuki (TIM) dan perpusda wilayah.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-600" />
              <span>Kartu Uang Elektronik</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Siapkan kartu e-money (Flazz, Brizzi, TapCash, JakCard) dengan saldo minimal Rp 20.000 untuk kelancaran mobilitas bus Transjakarta, MRT, dan KRL.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="space-y-6">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Pertanyaan Umum (FAQ)
          </span>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <span>Apakah semua tempat di direktori ini benar-benar gratis?</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sebagian besar tempat bertanda "Gratis" tidak memungut biaya masuk sama sekali. Sebagian kecil (seperti museum cagar budaya dan gelanggang olahraga) memungut retribusi resmi yang sangat terjangkau (Rp 2.000 - Rp 10.000).
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <span>Bagaimana cara menambahkan tempat baru yang belum terdaftar?</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Tim kurator dan pengelola JAVERA secara berkala memperbarui direktori tempat baru. Pengelola resmi dapat menambahkan tempat melalui Panel Admin setelah verifikasi.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <span>Apakah data koordinat lokasi akurat dengan peta nyata?</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Ya, seluruh koordinat lintang dan bujur (latitude & longitude) menggunakan data titik presisi aktual dan dapat langsung dibuka di Google Maps navigasi.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <span>Bagaimana daftar favorit, riwayat, dan booking saya disimpan?</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              JAVERA menyinkronkan daftar tempat favorit, riwayat kunjungan, dan data reservasi akunmu secara aman ke server database Neon PostgreSQL selama sesi masuk aktif.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Box */}
      <div className="text-center py-6">
        <button
          onClick={() => setCurrentPage('explore')}
          className="px-8 py-3.5 bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs rounded-xl shadow-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Mulai Menjelajahi Jakarta Sekarang</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
