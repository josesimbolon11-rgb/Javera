import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PlaceCard } from '../components/PlaceCard';
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  Clock, 
  Heart, 
  Navigation, 
  CheckCircle2, 
  Share2, 
  Send, 
  ShieldCheck, 
  Bus, 
  Info,
  Calendar,
  DollarSign,
  Compass,
  Users,
  Sparkles,
  Sun,
  Footprints,
  Leaf,
  Ticket
} from 'lucide-react';
import { Review } from '../types';
import { LiveConditionsWidget } from '../components/LiveConditionsWidget';

export const DetailView: React.FC = () => {
  const { 
    places, 
    selectedPlaceId, 
    setCurrentPage, 
    toggleFavorite, 
    isFavorite, 
    reviews, 
    addReview, 
    currentUser, 
    openAuthModal, 
    showToast,
    categories,
    openBookingModal 
  } = useApp();

  const place = places.find((p) => p.id === selectedPlaceId) || places[0];

  // Review form states
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>('');
  const [newVisitType, setNewVisitType] = useState<Review['visitType']>('Rekreasi');
  const [activePhoto, setActivePhoto] = useState<string>(place?.imageUrl || '');

  React.useEffect(() => {
    if (place?.imageUrl) {
      setActivePhoto(place.imageUrl);
    }
  }, [place?.id, place?.imageUrl]);

  if (!place) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
          <Compass className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Data Tempat Belum Tersedia</h2>
        <p className="text-xs text-slate-500">
          Daftar tempat sedang dimuat dari Neon PostgreSQL atau belum tersedia.
        </p>
        <button
          type="button"
          onClick={() => setCurrentPage('home')}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  const favorited = isFavorite(place.id);

  // Relevant reviews
  const placeReviews = reviews.filter((r) => r.placeId === place.id);

  // Nearby/similar places in same category or region
  const relatedPlaces = places
    .filter((p) => p.id !== place.id && (p.category === place.category || p.region === place.region))
    .slice(0, 3);

  const categoryInfo = categories.find((c) => c.id === place.category);

  // Dynamic extended insights and comprehensive explanation
  const placeInsights = React.useMemo(() => {
    switch (place.category) {
      case 'taman':
        return {
          vibe: 'Sejuk, Rindang, & Teduh',
          suitableFor: 'Keluarga, Pecinta Jogging, Komunitas Piknik, & Pegiat Olahraga',
          goldenHour: 'Pukul 06.00 - 08.30 WIB (Pagi sejuk) atau 16.30 - 18.00 WIB (Senja)',
          overview: `${place.name} merupakan salah satu ruang terbuka hijau unggulan di ${place.region} yang dirancang untuk memberikan keseimbangan ekologis serta ruang interaksi sosial publik yang asri bagi warga Jakarta. Kawasan ini memadukan hamparan vegetasi tropis dengan fasilitas ramah pejalan kaki, menjadikannya oase pelepas penat dari kesibukan kota metropolitan.`,
          activities: [
            'Jalan santai, jalan sehat, atau jogging pagi mengelilingi lintasan taman',
            'Piknik santai beralaskan tikar bersama teman atau keluarga di bawah pepohonan',
            'Mengabadikan foto lanskap arsitektur taman dan pemandangan hijau',
            'Membaca buku atau mendengarkan musik santai di bangku taman',
            'Mengajak anak-anak bermain di arena rekreasi terbuka yang aman'
          ]
        };
      case 'perpustakaan':
        return {
          vibe: 'Hening, Nyaman, & Kondusif',
          suitableFor: 'Pelajar, Mahasiswa, Peneliti, Pembaca Buku, & Pekerja Remote (WFH)',
          goldenHour: 'Pukul 08.30 - 11.00 WIB untuk mendapatkan sudut meja baca terbaik dekat jendela',
          overview: `${place.name} hadir sebagai pusat literasi dan ruang belajar publik modern di ${place.region}. Dilengkapi tata ruang bertingkat yang rapi, pencahayaan alami berlimpah, dan fasilitas konektivitas terpadu, tempat ini menjadi sanctuary ideal untuk berkonsentrasi penuh, menyusun karya ilmiah, atau menikmati ribuan judul buku berkualitas.`,
          activities: [
            'Mengeksplorasi ribuan koleksi buku fisik, majalah ilmiah, hingga arsip digital',
            'Bekerja produktif atau menyelesaikan tugas dengan colokan listrik & WiFi gratis',
            'Menikmati panorama pemandangan kota Jakarta dari ketinggian ruang baca',
            'Mengakses bilik riset audio-visual dan zona multimedia interaktif',
            'Mengikuti diskusi bedah buku atau pameran literasi berkala'
          ]
        };
      case 'belajar':
        return {
          vibe: 'Fokus, Produktif, & Terkoneksi',
          suitableFor: 'Mahasiswa, Pekerja Remote (WFH), Freelancer, & Komunitas Belajar Digital',
          goldenHour: 'Pukul 09.30 - 15.00 WIB saat jam kerja produktif atau malam hari untuk ketenangan',
          overview: `${place.name} didedikasikan sebagai ruang belajar komunal yang mengutamakan kenyamanan bekerja dan produktivitas di ${place.region}. Penataan meja yang ergonomis, suasana tenang, serta jaringan internet berkecepatan tinggi menjadikannya tempat favorit bagi para kreator dan akademisi untuk berkarya.`,
          activities: [
            'Menyelesaikan pekerjaan harian atau tugas kelompok dengan fokus tanpa gangguan',
            'Menikmati ketersediaan daya listrik untuk laptop dan berbagai gadget',
            'Berdiskusi secara tertib di ruang kolaborasi yang disediakan',
            'Menyeduh kopi atau minuman segar untuk menjaga konsentrasi belajar',
            'Menemukan teman sejawat dan bertukar inspirasi ide baru'
          ]
        };
      case 'kreatif':
        return {
          vibe: 'Artistik, Inspiratif, & Dinamis',
          suitableFor: 'Pecinta Seni, Kreator Konten, Komunitas Musik, & Penggemar Fotografi',
          goldenHour: 'Sore hingga malam hari (16.00 - 21.00 WIB) saat lampu hias menyala dan acara seni dimulai',
          overview: `${place.name} merupakan wadah ekspresi seni, budaya kontemporer, dan gaya hidup kreatif di ${place.region}. Menjadi titik lebur bagi seniman, pembuat konten, dan komunitas muda untuk memamerkan karya, berkumpul, dan menikmati ragam pertunjukan budaya modern ibu kota.`,
          activities: [
            'Melihat pameran instalasi seni rupa, foto visual, dan arsitektur unik',
            'Berburu spot foto estetik berlatar gaya arsitektur industrial atau retro',
            'Menikmati pertunjukan musik live akustik atau showcase kreatif komunitas',
            'Menjelajahi gerai produk lokal, piringan hitam (vinyl), dan kerajinan artisan',
            'Nongkrong santai sambil menikmati kuliner khas di area ruang terbuka'
          ]
        };
      case 'ibadah':
        return {
          vibe: 'Khusyuk, Sakral, & Teduh',
          suitableFor: 'Masyarakat Umum, Wisatawan Religi, & Pengagum Sejarah / Arsitektur',
          goldenHour: 'Pagi hari atau menjelang waktu ibadah senja untuk merasakan keteduhan ruang',
          overview: `${place.name} adalah tempat ibadah bersejarah sekaligus landmark ikonik di ${place.region}. Memiliki arsitektur megah yang sarat nilai spiritual dan historis, tempat ini senantiasa menyambut umat dan pengunjung yang menghormati etika kesopanan serta ketenangan beribadah.`,
          activities: [
            'Melaksanakan ibadah dengan khusyuk di ruang utama yang bersih dan tertib',
            'Mengagumi detail arsitektur megah bernilai sejarah dan simbolisme mendalam',
            'Mengikuti panduan edukasi sejarah religi dan arsitektur bangunan',
            'Menikmati keteduhan pelataran luas dan hembusan angin segar',
            'Menenangkan pikiran dan memperkaya wawasan spiritual'
          ]
        };
      case 'hiburan':
        return {
          vibe: 'Meriah, Menghibur, & Menyenangkan',
          suitableFor: 'Keluarga, Remaja, Sahabat, & Wisatawan Akhir Pekan',
          goldenHour: 'Sore pukul 15.30 - 19.00 WIB saat udara lebih ramah dan tata lampu atraktif menyala',
          overview: `${place.name} menawarkan rekreasi publik yang seru dan menyegarkan di ${place.region}. Menjadi destinasi favorit keluarga dan generasi muda untuk melepas penat rutinitas harian dengan berbagai atraksi interaktif dan sarana hiburan terpadu.`,
          activities: [
            'Mencoba berbagai wahana interaktif dan atraksi hiburan seru',
            'Bermain bersama anak dan keluarga di zona rekreasi publik yang luas',
            'Berfoto ria di berbagai sudut instalasi dekoratif yang instagramable',
            'Mencicipi aneka kudapan ringan dan minuman segar di sekitar lokasi',
            'Menyaksikan pertunjukan tematik atau atraksi cahaya di malam hari'
          ]
        };
      case 'kuliner':
        return {
          vibe: 'Gugah Selera, Ramai, & Hangat',
          suitableFor: 'Pecinta Kuliner, Food Vlogger, Keluarga, & Pecinta Rasa Nusantara',
          goldenHour: 'Pukul 11.30 - 13.30 WIB (Makan siang) atau 18.00 - 20.30 WIB (Makan malam)',
          overview: `${place.name} merupakan destinasi kuliner terkurasi di ${place.region} yang menyajikan aneka sajian lezat bercita rasa autentik. Menjadi persinggahan wajib bagi para penikmat hidangan untuk menikmati kehangatan jamuan makan bersama orang-orang terdekat.`,
          activities: [
            'Mencicipi menu andalan dan racikan bumbu khas legendaris',
            'Berburu jajanan pasar dan kreasi minuman segar yang menggugah selera',
            'Berbagi cerita santai di meja makan bersama keluarga atau sahabat',
            'Mengabadikan foto makanan estetik untuk rekomendasi media sosial',
            'Membeli oleh-oleh atau penganan khas untuk dibawa pulang'
          ]
        };
      case 'belanja':
        return {
          vibe: 'Modern, Gemerlap, & Lengkap',
          suitableFor: 'Pemburu Belanja, Pengunjung Lifestyle, Keluarga, & Pencari Tren',
          goldenHour: 'Pukul 14.00 - 18.00 WIB untuk berbelanja dengan santai dan leluasa',
          overview: `${place.name} menyajikan pusat gaya hidup dan perbelanjaan terintegrasi di ${place.region}. Menghadirkan deretan gerai terkemuka, fasilitas penunjang lengkap, dan suasana belanja yang nyaman untuk memenuhi aneka kebutuhan harian dan gaya hidup modern.`,
          activities: [
            'Berbelanja aneka produk kebutuhan, fashion, dan pernak-pernik pilihan',
            'Menikmati santap kuliner di food court dan restoran ternama',
            'Menonton film terbaru di bioskop berfasilitas modern',
            'Jalan-jalan santai menikmati suasana interior mall yang megah dan sejuk',
            'Mengunjungi pameran pop-up atau festival belanja tematik'
          ]
        };
      case 'budaya':
      default:
        return {
          vibe: 'Bersejarah, Edukatif, & Megah',
          suitableFor: 'Pecinta Sejarah, Wisatawan Mancanegara/Domestik, Pelajar, & Peneliti',
          goldenHour: 'Pagi hari pukul 09.00 - 11.30 WIB saat ruang pameran masih sejuk dan belum padat',
          overview: `${place.name} merupakan cagar budaya bernilai tinggi di ${place.region} yang merekam jejak perjalanan sejarah dan peradaban Jakarta. Tempat ini mengajak pengunjung menembus lorong waktu untuk mengenal warisan leluhur melalui peninggalan autentik dan koleksi artefak bernilai sejarah.`,
          activities: [
            'Melihat pameran artefak bersejarah, prasasti, dan arsip peninggalan zaman lampau',
            'Mempelajari narasi sejarah dan peristiwa penting terbentuknya Jakarta',
            'Mengabadikan kemegahan bangunan cagar budaya bernuansa klasik',
            'Mengikuti penjelasan pemandu wisata edukatif untuk wawasan mendalam',
            'Membeli cenderamata karya pengrajin seni tradisional'
          ]
        };
    }
  }, [place]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Tautan tempat berhasil disalin ke clipboard!', 'success');
    } else {
      showToast('Tautan siap dibagikan', 'info');
    }
  };

  const handleOpenGoogleMaps = () => {
    const [lat, lng] = place.coordinates;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) {
      showToast('Tuliskan sedikit ulasan pengalaman Anda', 'warning');
      return;
    }
    addReview(place.id, newRating, newComment.trim(), newVisitType);
    setNewComment('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-10">
      {/* Breadcrumbs & Navigation Back */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => setCurrentPage('explore')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors py-1.5 px-3 rounded-lg hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Kembali ke Direktori</span>
          <span className="sm:hidden">Kembali</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors text-xs font-medium flex items-center gap-1.5"
            title="Bagikan Tautan Tempat"
          >
            <Share2 className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">Bagikan</span>
          </button>
          <button
            onClick={() => toggleFavorite(place.id)}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 sm:gap-2 border transition-all ${
              favorited
                ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${favorited ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span className="hidden sm:inline">{favorited ? 'Tersimpan di Favorit' : 'Simpan ke Favorit'}</span>
            <span className="sm:hidden">{favorited ? 'Tersimpan' : 'Favorit'}</span>
          </button>
        </div>
      </div>

      {/* Main Header & Photos Grid */}
      <div className="space-y-4">
        {/* Unboxed clean metadata (Zero-Pill Discipline) */}
        <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
          <span className="font-semibold text-blue-600">{categoryInfo?.name || place.category}</span>
          <span aria-hidden="true" className="text-slate-300">•</span>
          <span>{place.region}</span>
          <span aria-hidden="true" className="text-slate-300">•</span>
          <span className="text-emerald-600 font-medium">
            {place.operatingHours.isOpenNow ? 'Buka Hari Ini' : 'Tutup Sementara'}
          </span>
        </div>

        {/* Place Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            {place.name}
          </h1>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200/80">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="text-sm font-bold text-amber-800 tabular-nums">
                {place.rating.toFixed(1)}
              </span>
              <span className="text-xs text-amber-700">
                ({place.reviewCount})
              </span>
            </div>
            <button
              onClick={handleOpenGoogleMaps}
              className="px-3.5 sm:px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm shadow-blue-500/20 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Lihat Rute</span>
            </button>

            {place.bookingConfig?.isBookingAvailable && (
              <button
                onClick={() => openBookingModal(place.id)}
                className="px-4 sm:px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/25 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Ticket className="w-4 h-4" />
                <span>Booking Sekarang</span>
              </button>
            )}
          </div>
        </div>


        {/* Address and Transit row */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-6 text-xs text-slate-600 pt-1">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{place.address}</span>
          </div>
          <div className="flex items-start gap-2 bg-blue-50/70 p-2 rounded-lg text-blue-900">
            <Bus className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{place.transitGuide}</span>
          </div>
        </div>

        {/* Gallery Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 pt-2">
          {/* Large Main Photo */}
          <div className="lg:col-span-2 aspect-[16/9] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-sm relative">
            <img
              src={activePhoto || place.imageUrl}
              alt={place.name}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = place.category === 'taman' 
                  ? '/images/tebet_eco_park.jpg' 
                  : place.category === 'perpustakaan'
                  ? '/images/perpusnas_reading_room.jpg'
                  : place.category === 'kreatif'
                  ? '/images/mbloc_creative_space.jpg'
                  : '/images/hero_jakarta_skyline.jpg';
              }}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Side Thumbnail List */}
          <div className="flex lg:flex-col gap-2.5 sm:gap-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 no-scrollbar">
            {place.gallery && place.gallery.length > 0 ? (
              place.gallery.map((photo, index) => (
                <div
                  key={index}
                  onClick={() => setActivePhoto(photo)}
                  className={`cursor-pointer rounded-xl overflow-hidden aspect-[16/9] w-28 sm:w-36 lg:w-auto shrink-0 lg:shrink lg:flex-1 border-2 transition-all relative ${
                    activePhoto === photo ? 'border-blue-600 ring-2 ring-blue-500/20' : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photo}
                    alt={`${place.name} foto ${index + 1}`}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = '/images/hero_jakarta_skyline.jpg';
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))
            ) : (
              <div className="w-full h-full rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xs text-slate-400 p-4">
                Foto Tambahan Segera Hadir
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Information Grid: Description & Highlights vs Operational & Ticket Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Description, Highlights, Facilities */}
        <div className="lg:col-span-2 space-y-8">
          {/* Deskripsi & Penjelasan Lengkap Tempat Ini */}
          <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
            <div>
              <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Eksplorasi Mendalam</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
                Tentang Tempat Ini
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Profil lengkap, suasana lingkungan, dan panduan aktivitas resmi untuk pengunjung.
              </p>
            </div>

            {/* Paragraf Narasi Penjelasan */}
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <p className="font-medium text-slate-800 text-base">
                {place.description}
              </p>
              <p className="text-slate-600 leading-relaxed">
                {placeInsights.overview}
              </p>
            </div>

            {/* 3 Kartu Karakteristik & Suasana Tempat */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Suasana & Vibe</span>
                </div>
                <p className="text-xs text-slate-600 font-medium">
                  {placeInsights.vibe}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <span>Cocok Untuk</span>
                </div>
                <p className="text-xs text-slate-600 font-medium line-clamp-2">
                  {placeInsights.suitableFor}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>Waktu Terbaik Datang</span>
                </div>
                <p className="text-xs text-slate-600 font-medium line-clamp-2">
                  {placeInsights.goldenHour}
                </p>
              </div>
            </div>

            {/* Daya Tarik Utama (Highlights) */}
            {place.highlights && place.highlights.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Daya Tarik Utama</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                  {place.highlights.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100/70">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-semibold text-slate-800">{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rekomendasi Aktivitas Seru di Sini */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Footprints className="w-3.5 h-3.5 text-blue-600" />
                <span>Aktivitas yang Bisa Dilakukan</span>
              </h4>
              <div className="space-y-2 text-xs text-slate-600">
                {placeInsights.activities.map((act, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="w-5 h-5 rounded-md bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed text-slate-700">{act}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips Berkunjung */}
            {place.tips && (
              <div className="p-4 bg-amber-50/80 border border-amber-200/80 rounded-2xl text-xs text-amber-950 flex items-start gap-3 shadow-2xs">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-amber-900 block">Tips & Catatan Pengunjung: </span>
                  <p className="leading-relaxed text-amber-900/90">{place.tips}</p>
                </div>
              </div>
            )}
          </div>

          {/* Fasilitas Lengkap */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Fasilitas yang Tersedia
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {place.facilities.map((facility, index) => (
                <div 
                  key={index}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5 text-xs text-slate-700 font-medium"
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{facility}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews & Ratings Section */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Ulasan Pengunjung ({placeReviews.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pengalaman nyata dari warga, mahasiswa, dan penjelajah Jakarta
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-amber-600 font-bold text-sm">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{place.rating.toFixed(1)} / 5.0</span>
              </div>
            </div>

            {/* Write Review Box */}
            <form onSubmit={handleSubmitReview} className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-800">
                  {currentUser ? `Tulis ulasan sebagai ${currentUser.name}` : 'Tuliskan Ulasan Anda'}
                </label>
                
                {/* Star rating selector */}
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setNewRating(star)}
                      className="p-1 text-slate-300 hover:text-amber-400 transition-colors"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= newRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-amber-700 ml-1.5">{newRating} Bintang</span>
                </div>
              </div>

              {/* Purpose selection */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium">Tujuan:</span>
                <select
                  value={newVisitType}
                  onChange={(e) => setNewVisitType(e.target.value as any)}
                  className="bg-white border border-slate-200 rounded-lg py-1 px-2.5 text-xs text-slate-700 font-medium focus:outline-none"
                >
                  <option value="Belajar">Belajar / Mengerjakan Tugas</option>
                  <option value="Olahraga">Olahraga / Jogging</option>
                  <option value="Rekreasi">Rekreasi Santai</option>
                  <option value="Kerja Santai">Kerja / WFH Luar Ruang</option>
                  <option value="Kunjungan Singkat">Kunjungan Singkat</option>
                </select>
              </div>

              <textarea
                rows={3}
                required
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Ceritakan pengalamanmu: kondisi tempat, kenyamanan wifi, kebersihan fasilitas, atau tips untuk pengunjung lain..."
                className="w-full p-3 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim Ulasan</span>
                </button>
              </div>
            </form>

            {/* Existing Reviews List */}
            <div className="space-y-4 pt-2">
              {placeReviews.length > 0 ? (
                placeReviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                          {rev.userName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{rev.userName}</p>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            <span>{rev.date}</span>
                            {rev.visitType && (
                              <>
                                <span>•</span>
                                <span className="text-blue-600 font-medium">{rev.visitType}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-slate-400">
                  Belum ada ulasan untuk tempat ini. Jadilah yang pertama memberikan ulasan!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Practical Details, Hours, Ticket, Mini Location Pin */}
        <div className="space-y-6">
          {/* Live Weather & Air Quality Real-Time Widget */}
          <LiveConditionsWidget 
            coordinates={place.coordinates} 
            placeName={place.name} 
          />

          {/* Panel Booking & Reservasi Tempat */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Ticket className="w-4 h-4 text-emerald-600" />
                <span>Layanan Booking & Kunjungan</span>
              </h3>
              {place.bookingConfig?.isBookingAvailable ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  Slot Tersedia
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                  Bebas Masuk
                </span>
              )}
            </div>

            {place.bookingConfig?.isBookingAvailable ? (
              <div className="space-y-3.5">
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/50 border border-emerald-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">
                      {place.bookingConfig.serviceType}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 font-mono">
                      {place.bookingConfig.isFree ? 'Gratis' : `Rp ${place.bookingConfig.pricePerPerson.toLocaleString('id-ID')} / org`}
                    </span>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>{place.bookingConfig.availableSlots.length} Pilihan Sesi Kunjungan</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>Kapasitas: Maks. {place.bookingConfig.maxCapacityPerSlot} pengunjung/sesi</span>
                    </div>
                  </div>
                </div>

                {place.bookingConfig.visitGuidelines && (
                  <div className="text-[11px] text-slate-500 leading-relaxed flex items-start gap-1.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Aturan:</strong> {place.bookingConfig.visitGuidelines}</span>
                  </div>
                )}

                <button
                  onClick={() => openBookingModal(place.id)}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Booking Sekarang</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Tempat ini terbuka untuk umum tanpa memerlukan reservasi atau pendaftaran awal. Anda dapat langsung berkunjung sesuai jam operasional yang berlaku.
                </p>
                <button
                  onClick={handleOpenGoogleMaps}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Buka Google Maps</span>
                </button>
              </div>
            )}
          </div>


          {/* Harga & Tiket Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              <span>Biaya & Tiket Masuk</span>
            </h3>
            <div className="text-lg font-bold text-emerald-700">
              {place.priceLabel}
            </div>
            <p className="text-xs text-slate-500">
              {place.priceCategory === 'gratis' 
                ? 'Terbuka gratis untuk masyarakat umum tanpa dipungut biaya retribusi masuk.' 
                : 'Tarif retribusi resmi Pemprov DKI Jakarta atau pengelola kawasan.'}
            </p>
          </div>

          {/* Jam Operasional Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>Jam Operasional</span>
              </h3>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                place.operatingHours.isOpenNow ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}>
                {place.operatingHours.isOpenNow ? 'Buka Sekarang' : 'Tutup'}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl">
              <div className="text-xs font-bold text-slate-900">Hari Ini:</div>
              <div className="text-sm font-semibold text-blue-700 mt-0.5">
                {place.operatingHours.today}
              </div>
            </div>

            {/* Schedule List */}
            <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
              {Object.entries(place.operatingHours.schedule).map(([day, hours]) => (
                <div key={day} className="flex justify-between text-slate-600">
                  <span className="font-medium">{day}</span>
                  <span className="text-slate-800 text-right">{hours}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mini Interactive Map Pin & Route button */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-600" />
                <span>Lokasi Geografis</span>
              </h3>
              <span className="text-xs text-slate-400 tabular-nums">
                {place.coordinates[0].toFixed(4)}, {place.coordinates[1].toFixed(4)}
              </span>
            </div>

            {/* Mini preview container with direct coordinates link */}
            <div 
              onClick={handleOpenGoogleMaps}
              className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200 cursor-pointer group flex items-center justify-center"
            >
              <div className="absolute inset-0 bg-blue-50/50 flex flex-col items-center justify-center p-4 text-center group-hover:bg-blue-100/50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md mb-2 group-hover:scale-110 transition-transform">
                  <Navigation className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-900">Buka Panduan Rute & Navigasi</span>
                <span className="text-[11px] text-slate-500 mt-0.5">Langsung tersambung ke Google Maps</span>
              </div>
            </div>

            <button
              onClick={handleOpenGoogleMaps}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Petunjuk Arah Menuju Lokasi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Rekomendasi Terkait */}
      {relatedPlaces.length > 0 && (
        <div className="pt-8 border-t border-slate-200 space-y-6">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Tempat Terkait
            </span>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight mt-1">
              Rekomendasi Lain di Sekitar {place.region}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedPlaces.map((relPlace) => (
              <PlaceCard key={relPlace.id} place={relPlace} compact />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
