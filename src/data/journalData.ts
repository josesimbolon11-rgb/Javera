export type JournalCategoryId =
  | 'hidden-gems'
  | 'city-culture'
  | 'taste-of-jakarta'
  | 'green-escape'
  | 'urban-lifestyle';

export interface JournalCategory {
  id: JournalCategoryId;
  label: string;
  description: string;
}

export interface JournalSectionBlock {
  heading?: string;
  paragraphs: string[];
}

export interface JournalArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  categoryId: JournalCategoryId;
  categoryLabel: string;
  excerpt: string;
  publishedAt: string;
  readTime: string;
  region: string;
  author: string;
  imageUrl: string;
  fallbackImageUrl: string;
  imageCaption: string;
  secondaryImageUrl?: string;
  secondaryImageCaption?: string;
  isFeatured?: boolean;
  featuredRank?: number;
  pullQuote: string;
  sections: JournalSectionBlock[];
  practicalNotes: {
    bestTime: string;
    transit: string;
    highlightSpot: string;
  };
  relatedSearchQuery: string;
}

export const JOURNAL_CATEGORIES: JournalCategory[] = [
  {
    id: 'hidden-gems',
    label: 'Hidden Gems of Jakarta',
    description: 'Tempat menarik dan sudut kota tenang yang belum banyak diketahui.',
  },
  {
    id: 'city-culture',
    label: 'City & Culture',
    description: 'Sejarah, warisan budaya, arsitektur, dan kehidupan masyarakat Jakarta.',
  },
  {
    id: 'taste-of-jakarta',
    label: 'Taste of Jakarta',
    description: 'Kuliner khas Betawi, kedai legendaris, dan tempat makan berkarakter.',
  },
  {
    id: 'green-escape',
    label: 'Green Escape',
    description: 'Taman kota, hutan kota, dan ruang terbuka hijau untuk bernapas lega.',
  },
  {
    id: 'urban-lifestyle',
    label: 'Urban Lifestyle',
    description: 'Aktivitas, ruang kreatif, dan gaya hidup masyarakat perkotaan Jakarta.',
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'journal-kota-tua-fatahillah',
    slug: 'pagi-di-lapangan-fatahillah-dan-pelabuhan-sunda-kelapa',
    title: 'Menyusuri Pagi di Lapangan Fatahillah hingga Pelabuhan Sunda Kelapa',
    subtitle:
      'Saat cahaya matahari pagi menyentuh fasad putih bangunan bersejarah dan deretan kapal kayu phinisi di utara ibu kota.',
    categoryId: 'city-culture',
    categoryLabel: 'City & Culture',
    excerpt:
      'Sebelum keramaian siang tiba, kawasan Kota Tua dan Pelabuhan Sunda Kelapa menghadirkan perjalanan visual melintasi jejak maritim dan arsitektur klasik Jakarta.',
    publishedAt: '2 Desember 2026',
    readTime: '6 menit baca',
    region: 'Jakarta Barat & Utara',
    author: 'Redaksi Javera',
    imageUrl: '/images/journal_kota_tua.jpg',
    fallbackImageUrl: '/images/hero_jakarta_daylight.jpg',
    imageCaption: 'Fasad Museum Sejarah Jakarta di pelataran Lapangan Fatahillah pada pagi hari.',
    secondaryImageUrl: '/images/hero_jakarta_daylight.jpg',
    secondaryImageCaption: 'Lanskap Jakarta modern yang berpadu dengan garis cakrawala monumen ikonik kota.',
    isFeatured: true,
    featuredRank: 1,
    pullQuote:
      'Mengenal Jakarta berarti berjalan perlahan di antara ubin batu lama, mendengarkan bagaimana pelabuhan dan alun-alun tua membentuk wajah kota hari ini.',
    sections: [
      {
        paragraphs: [
          'Banyak warga mengenal Kota Tua Jakarta sebagai pelataran ramai di akhir pekan. Namun jika datang sekitar pukul tujuh hingga sembilan pagi, suasana Lapangan Fatahillah terasa jauh lebih hening. Bayangan pohon rindang jatuh di atas hamparan batu alam, sementara fasad Museum Sejarah Jakarta berdiri tegas memantulkan cahaya matahari pagi.',
          'Berjalan santai sejak pagi memberi kesempatan menikmati detail arsitektur jendela kayu tinggi, balkon besi tempa, dan trotoar lebar yang kini jauh lebih ramah bagi pejalan kaki.',
        ],
      },
      {
        heading: 'Menyusuri Kali Besar dan Ruang Seni Sekitarnya',
        paragraphs: [
          'Dari alun-alun utama, langkah kaki dapat diarahkan menyusuri tepi kanal Kali Besar. Jembatan kayu, jalur sepeda, serta deretan bangunan lama yang direvitalisasi menjadi ruang pamer seni dan kedai kopi menyambungkan kawasan ini hingga ke sekitar Stasiun Jakarta Kota.',
          'Pengunjung dapat mengatur ritme perjalanan dengan singgah ke Museum Wayang atau Museum Seni Rupa dan Keramik sebelum matahari terlalu terik.',
        ],
      },
      {
        heading: 'Menutup Pagi di Dermaga Sunda Kelapa',
        paragraphs: [
          'Tidak jauh ke arah utara, suasana kota berubah menjadi atmosfer bahari di Pelabuhan Sunda Kelapa. Di dermaga ini, deretan kapal layar phinisi bersandar membawa muatan antarpulau—sebuah pemandangan hidup yang mengingatkan bahwa Jakarta tumbuh berabad-abad dari aktivitas perdagangan laut.',
          'Menggabungkan rute jalan pagi di Lapangan Fatahillah dengan kunjungan singkat ke pelabuhan memberi gambaran utuh tentang bagaimana masa lalu Jakarta tetap bernapas di tengah kota modern.',
        ],
      },
    ],
    practicalNotes: {
      bestTime: '07.00 – 10.00 WIB untuk cahaya pagi dan suasana lebih lengang',
      transit: 'KRL Commuter Line turun di Stasiun Jakarta Kota atau Transjakarta Koridor 1',
      highlightSpot: 'Lapangan Fatahillah, Kanal Kali Besar, Pelabuhan Sunda Kelapa',
    },
    relatedSearchQuery: 'Kota Tua',
  },
  {
    id: 'journal-cikini-hidden-gems',
    slug: 'lorong-buku-dan-halaman-teduh-di-sekitar-cikini',
    title: 'Lorong Buku, Halaman Teduh, dan Denyut Seni di Sekitar Cikini',
    subtitle:
      'Menemukan ruang baca intim, galeri kecil, dan tempat singgah kreatif di balik jalan utama Jakarta Pusat.',
    categoryId: 'hidden-gems',
    categoryLabel: 'Hidden Gems of Jakarta',
    excerpt:
      'Di sela gedung perkantoran dan jalur kereta Cikini, tersembunyi halaman teduh berisi perpustakaan modern, toko buku pilihan, dan sudut diskusi seni.',
    publishedAt: '29 November 2026',
    readTime: '5 menit baca',
    region: 'Jakarta Pusat',
    author: 'Tim Kurasi Javera',
    imageUrl: '/images/journal_hidden_gems.jpg',
    fallbackImageUrl: '/images/perpusnas_reading_room.jpg',
    imageCaption: 'Halaman terbuka dengan rak buku, tanaman hijau, dan tempat duduk kayu untuk membaca santai.',
    secondaryImageUrl: '/images/perpusnas_reading_room.jpg',
    secondaryImageCaption: 'Ruang baca publik dengan pencahayaan alami yang tenang di jantung Jakarta Pusat.',
    isFeatured: true,
    featuredRank: 2,
    pullQuote:
      'Kota besar selalu menyimpan ruang jeda bagi mereka yang bersedia berbelok ke gang yang lebih sunyi.',
    sections: [
      {
        paragraphs: [
          'Cikini menyimpan ritme yang berbeda dibandingkan distrik bisnis Sudirman atau Thamrin. Pohon-pohon tua di sepanjang Jalan Cikini Raya masih memayungi trotoar, mengantar pejalan kaki menuju kompleks Taman Ismail Marzuki (TIM) yang kini tampil segar dengan perpustakaan publik dan ruang pameran yang lega.',
        ],
      },
      {
        heading: 'Ruang Baca dan Sudut Komunitas',
        paragraphs: [
          'Masuk sedikit ke jalan-jalan kecil sekitarnya, pelancong kota kerap menemukan ruang baca komunitas, toko buku dengan kurasi sastra Indonesia, hingga kedai kopi berhalaman terbuka yang dipenuhi cahaya alami. Tempat-tempat ini menjadi titik temu mahasiswa, penulis lepas, hingga pekerja kreatif yang mencari ketenangan di siang hari.',
        ],
      },
      {
        heading: 'Seharian Tanpa Berpindah Jauh',
        paragraphs: [
          'Daya tarik utama kawasan ini adalah keterjangkauannya. Pengunjung bisa menghabiskan pagi membaca buku di ruang publik, menyantap jajanan klasik di sekitar stasiun, lalu melanjutkan sore dengan menonton pameran seni rupa atau teater dalam radius berjalan kaki.',
        ],
      },
    ],
    practicalNotes: {
      bestTime: '10.00 – 16.00 WIB pada hari kerja untuk suasana paling tenang',
      transit: 'KRL Commuter Line Stasiun Cikini atau Transjakarta Halte TIM',
      highlightSpot: 'Perpustakaan Jakarta TIM, Galeri Cipta, Kedai Kopi Cikini',
    },
    relatedSearchQuery: 'Taman Ismail Marzuki',
  },
  {
    id: 'journal-taste-of-jakarta-betawi',
    slug: 'merayakan-kuah-hangat-soto-betawi-dan-kerak-telor',
    title: 'Merayakan Kuah Hangat Soto Betawi hingga Asap Arang Kerak Telor',
    subtitle:
      'Dari gang pasar lama hingga sentra kuliner malam, cita rasa Jakarta selalu bercerita tentang perjumpaan budaya.',
    categoryId: 'taste-of-jakarta',
    categoryLabel: 'Taste of Jakarta',
    excerpt:
      'Kuliner Jakarta adalah mosaik rasa rempah Nusantara, pengaruh Tionghoa, dan tradisi Betawi yang terus dijaga di kedai-kedai legendaris.',
    publishedAt: '26 November 2026',
    readTime: '4 menit baca',
    region: 'Jakarta Pusat & Barat',
    author: 'Redaksi Kuliner Javera',
    imageUrl: '/images/journal_taste_jakarta.jpg',
    fallbackImageUrl: '/images/hero_jakarta_daylight.jpg',
    imageCaption: 'Semangkuk Soto Betawi hangat lengkap dengan emping, acar, dan sambal serta kerak telor di sisi meja.',
    secondaryImageUrl: '/images/journal_culture_jakarta.jpg',
    secondaryImageCaption: 'Suasana sentra kuliner dan budaya Betawi yang selalu ramai dikunjungi keluarga.',
    isFeatured: true,
    featuredRank: 3,
    pullQuote:
      'Di meja makan kedai tua Jakarta, seporsi kuah rempah dan kerak beras ketan sangrai menyimpan ingatan lintas generasi.',
    sections: [
      {
        paragraphs: [
          'Berbicara tentang cita rasa khas Jakarta tidak bisa dilepaskan dari harmoni rempah dan teknik masak yang lahir dari persilangan budaya pesisir. Soto Betawi menghadirkan perpaduan kuah gurih beraroma cengkih, kayu manis, dan kapulaga dengan potongan daging sapi empuk serta renyahnya emping melinjo.',
        ],
      },
      {
        heading: 'Aroma Arang dan Tradisi Jalanan',
        paragraphs: [
          'Sementara di tepi kawasan wisata budaya dan acara rakyat, aroma sangrai ketan bercampur serundeng kelapa dari wajan kerak telor masih setia memanggil penikmat kuliner. Dimasak langsung di atas tungku arang hingga permukaannya garing keemasan, hidangan ini menjadi simbol keahlian kuliner jalanan yang bertahan di tengah gempuran tren modern.',
        ],
      },
      {
        heading: 'Rute Mencicipi di Jantung Kota',
        paragraphs: [
          'Untuk pengalaman mencicipi yang berkesan, jelajahi kawasan Pasar Baru, Glodok, atau Jalan Sabang menjelang makan siang hingga senja. Di sana, warung keluarga berusia puluhan tahun berdiri berdampingan dengan kedai kopi modern.',
        ],
      },
    ],
    practicalNotes: {
      bestTime: '11.30 – 14.00 WIB atau 17.30 – 20.30 WIB',
      transit: 'Transjakarta Koridor 1 (Halte Glodok / Monas) atau KRL Stasiun Juanda',
      highlightSpot: 'Pasar Baru, Petak Sembilan Glodok, Jalan Sabang',
    },
    relatedSearchQuery: 'Kuliner',
  },
  {
    id: 'journal-green-escape-tebet',
    slug: 'berjalan-di-atas-kanopi-pohon-tebet-eco-park',
    title: 'Berjalan di Atas Kanopi Pohon: Napas Segar Taman Kota Jakarta Selatan',
    subtitle:
      'Bagaimana ruang terbuka hijau modern mengubah cara warga berolahraga, piknik, dan berinteraksi di akhir pekan.',
    categoryId: 'green-escape',
    categoryLabel: 'Green Escape',
    excerpt:
      'Jembatan penghubung melingkar, aliran sungai yang tertata, dan rindangnya pepohonan menjadikan taman kota di Jakarta Selatan oase favorit warga.',
    publishedAt: '23 November 2026',
    readTime: '5 menit baca',
    region: 'Jakarta Selatan',
    author: 'Redaksi Javera',
    imageUrl: '/images/journal_green_escape.jpg',
    fallbackImageUrl: '/images/tebet_eco_park.jpg',
    imageCaption: 'Jalur jalan kaki kayu di antara pepohonan rimbun yang teduh di taman kota Jakarta.',
    secondaryImageUrl: '/images/tebet_eco_park.jpg',
    secondaryImageCaption: 'Area jembatan lingkar dan ruang terbuka hijau yang nyaman untuk berjalan pagi.',
    isFeatured: true,
    featuredRank: 4,
    pullQuote:
      'Taman kota terbaik bukan sekadar hiasan lanskap, melainkan ruang bersama di mana semua warga merasa diterima.',
    sections: [
      {
        paragraphs: [
          'Pukul enam pagi di Jakarta Selatan, udara masih menyimpan sejuk sebelum matahari naik tinggi. Di sepanjang jalur pedestrian kayu dan jalan setapak Tebet Eco Park, pelari pagi, lansia yang berjalan santai, hingga keluarga muda yang menggelar tikar tampak berbagi ruang secara harmonis.',
        ],
      },
      {
        heading: 'Menyeberang Sejajar Tajuk Pohon',
        paragraphs: [
          'Salah satu bagian yang paling ikonik adalah jembatan penghubung melengkung yang membentang di atas jalan raya, menyatukan sisi utara dan selatan taman sambil membawa pengunjung sejajar dengan tajuk pepohonan. Dari atas dek kayu, suara kendaraan di bawah seakan meredup digantikan kicau burung dan gemerisik daun.',
        ],
      },
      {
        heading: 'Ruang Hijau yang Inklusif',
        paragraphs: [
          'Selain Tebet Eco Park, Jakarta juga memiliki deretan ruang hijau lain seperti Hutan Kota GBK dan Taman Suropati. Kehadiran taman-taman ini menunjukkan bahwa jalur ramah difabel, taman bermain anak, dan ruang berkumpul gratis semakin menjadi kebutuhan utama kota.',
        ],
      },
    ],
    practicalNotes: {
      bestTime: '06.30 – 09.00 WIB atau 16.00 – 17.45 WIB',
      transit: 'KRL Commuter Line Stasiun Tebet atau Stasiun Cawang, lanjut mikrotrans JakLingko',
      highlightSpot: 'Infinity Link Bridge, Taman Bermain Anak, Plaza Komunitas',
    },
    relatedSearchQuery: 'Tebet Eco Park',
  },
  {
    id: 'journal-urban-lifestyle-mbloc',
    slug: 'senja-di-m-bloc-space-ruang-kreatif-urban-jakarta',
    title: 'Senja di M Bloc Space: Ketika Ruang Lama Menjadi Pusat Gaya Hidup Urban',
    subtitle:
      'Dari eks perumahan percetakan uang hingga menjadi panggung musik, desain lokal, dan pertemuan komunitas anak muda.',
    categoryId: 'urban-lifestyle',
    categoryLabel: 'Urban Lifestyle',
    excerpt:
      'Terhubung langsung dengan stasiun MRT dan halte bus utama, kawasan Blok M menawarkan perpaduan ruang kreatif, toko vinil, kedai kopi, dan panggung seni intim.',
    publishedAt: '20 November 2026',
    readTime: '5 menit baca',
    region: 'Jakarta Selatan',
    author: 'Tim Urban Javera',
    imageUrl: '/images/mbloc_creative_space.jpg',
    fallbackImageUrl: '/images/hero_jakarta_skyline.jpg',
    imageCaption: 'Halaman terbuka M Bloc Space yang hidup oleh pengunjung dan pelaku kreatif lokal pada sore hari.',
    secondaryImageUrl: '/images/hero_jakarta_skyline.jpg',
    secondaryImageCaption: 'Koridor transit modern Jakarta Selatan yang menghubungkan kawasan kreatif dengan cepat.',
    pullQuote:
      'Gaya hidup urban Jakarta masa kini bergerak ke arah ruang yang bisa dicapai dengan berjalan kaki dari stasiun transit.',
    sections: [
      {
        paragraphs: [
          'Menjelang pukul lima sore, arus penumpang yang turun di Stasiun MRT Blok M BCA berbelok santai menuju trotoar teduh di Jalan Panglima Polim. Di balik deretan dinding bata dan mural artistik, M Bloc Space menyambut siapa saja—tanpa pagar tiket masuk—untuk sekadar duduk, bekerja dari kafe, atau melihat pameran desain.',
        ],
      },
      {
        heading: 'Ekosistem Merek Lokal & Musik Independen',
        paragraphs: [
          'Keistimewaan ruang kreatif ini terletak pada kurasi tenant yang didominasi produk lokal: mulai dari toko piringan hitam, merek fesyen independen, es krim artisan, hingga ruang pertunjukan musik berkapasitas intim. Pengunjung tidak hanya berbelanja, tetapi juga terlibat dalam ekosistem kreatif kota.',
        ],
      },
      {
        heading: 'Terintegrasi dengan Budaya Berjalan Kaki',
        paragraphs: [
          'Berdekatan dengan Taman Literasi Martha Christina Tiahahu dan pusat kuliner Blok M Square, area ini menjadi contoh nyata bagaimana transportasi massal mendorong lahirnya kawasan urban yang hidup hingga malam hari.',
        ],
      },
    ],
    practicalNotes: {
      bestTime: '16.30 – 21.00 WIB saat lampu halaman menyala dan agenda komunitas dimulai',
      transit: 'MRT Jakarta turun di Stasiun Blok M BCA atau Transjakarta Terminal Blok M',
      highlightSpot: 'M Bloc Live House, Taman Literasi Blok M, Deretan Tenant Lokal',
    },
    relatedSearchQuery: 'M Bloc',
  },
  {
    id: 'journal-culture-setu-babakan',
    slug: 'harmoni-danau-dan-ornamen-gigi-balang-di-setu-babakan',
    title: 'Harmoni Danau, Tari Topeng, dan Ornamen Gigi Balang di Setu Babakan',
    subtitle:
      'Mengenal denyut tradisi masyarakat Betawi yang dirawat hangat di tepi danau tenang Jakarta Selatan.',
    categoryId: 'city-culture',
    categoryLabel: 'City & Culture',
    excerpt:
      'Di Jagakarsa, Perkampungan Budaya Betawi Setu Babakan merawat arsitektur rumah adat, pertunjukan lenong, hingga kuliner tradisional di tepi danau.',
    publishedAt: '17 November 2026',
    readTime: '6 menit baca',
    region: 'Jakarta Selatan',
    author: 'Tim Budaya Javera',
    imageUrl: '/images/journal_culture_jakarta.jpg',
    fallbackImageUrl: '/images/hero_jakarta_daylight.jpg',
    imageCaption: 'Pendopo tepi danau berhias ukiran khas Betawi Gigi Balang dengan nuansa kuning dan hijau.',
    pullQuote:
      'Budaya tidak hanya disimpan di balik kaca museum; ia hidup ketika musik, tarian, dan percakapan warga terus diwariskan.',
    sections: [
      {
        paragraphs: [
          'Menuju ujung selatan Jakarta di kawasan Jagakarsa, kepadatan pusat kota perlahan berganti menjadi lanskap pepohonan buah dan tepian danau yang tenang. Di sinilah Perkampungan Budaya Betawi Setu Babakan berdiri sebagai pusat pelestarian adat, seni, sekaligus ruang rekreasi edukatif yang terbuka untuk umum.',
        ],
      },
      {
        heading: 'Ukiran Gigi Balang dan Amfiteater Tepi Air',
        paragraphs: [
          'Perhatian pengunjung segera tertuju pada deretan rumah adat Betawi dengan ukiran kayu Gigi Balang pada bagian atap serta teras depan yang lapang. Di area amfiteater terbuka, komunitas seni secara berkala menggelar latihan tari tradisional, musik gambang kromong, hingga pementasan palang pintu pada akhir pekan.',
        ],
      },
      {
        heading: 'Mencicipi Bir Pletok dan Kue Rangi',
        paragraphs: [
          'Menyusuri tepian danau sambil mencicipi bir pletok hangat—minuman rempah non-alkohol dari jahe, serai, dan kayu secang—serta kue rangi memberi pengalaman budaya yang autentik. Setu Babakan menunjukkan sisi Jakarta yang hangat, ramah, dan setia menjaga akar tradisinya.',
        ],
      },
    ],
    practicalNotes: {
      bestTime: 'Sabtu atau Minggu pukul 09.00 – 15.00 WIB saat agenda seni rutin berlangsung',
      transit: 'Transjakarta koridor menuju Ragunan / Lenteng Agung lalu lanjut angkutan lokal',
      highlightSpot: 'Museum Betawi, Amfiteater Tepi Danau, Sentra Kuliner Tradisional',
    },
    relatedSearchQuery: 'Setu Babakan',
  },
  {
    id: 'journal-urban-perpusnas-lantai-24',
    slug: 'lantai-24-perpusnas-ri-ritual-belajar-dengan-panorama-monas',
    title: 'Lantai 24 Perpusnas RI: Ritual Membaca dan Bekerja dengan Panorama Monas',
    subtitle:
      'Mengapa gedung perpustakaan di Medan Merdeka Selatan menjadi ruang favorit pelajar dan pekerja jarak jauh Jakarta.',
    categoryId: 'urban-lifestyle',
    categoryLabel: 'Urban Lifestyle',
    excerpt:
      'Jendela kaca tinggi menghadap langsung ke Monas, meja baca ergonomis, dan akses gratis menjadikan Perpusnas RI simbol gaya hidup produktif baru di ibu kota.',
    publishedAt: '14 November 2026',
    readTime: '4 menit baca',
    region: 'Jakarta Pusat',
    author: 'Redaksi Javera',
    imageUrl: '/images/perpusnas_reading_room.jpg',
    fallbackImageUrl: '/images/hero_jakarta_daylight.jpg',
    imageCaption: 'Ruang baca tinggi yang tenang dengan jendela menghadap pusat kota Jakarta.',
    pullQuote:
      'Ruang belajar terbaik di kota ini tidak menuntut biaya kopi mahal—cukup kartu anggota digital dan rasa ingin tahu.',
    sections: [
      {
        paragraphs: [
          'Pukul sembilan pagi di Jalan Medan Merdeka Selatan, antrean tertib mahasiswa, peneliti, dan pekerja jarak jauh mulai memadati lobi Perpustakaan Nasional Republik Indonesia. Mereka naik ke lantai-lantai baca untuk mengejar fokus sebelum jadwal kuliah atau rapat daring dimulai.',
        ],
      },
      {
        heading: 'Bekerja dari Ketinggian Pusat Kota',
        paragraphs: [
          'Lantai 24 kerap menjadi tujuan utama karena menawarkan panorama 180 derajat ke arah kawasan Monumen Nasional. Duduk di balik meja kayu dengan cahaya alami dan suasana hening membantu banyak pengunjung menyelesaikan tugas akademik maupun proyek kreatif tanpa distraksi.',
        ],
      },
    ],
    practicalNotes: {
      bestTime: 'Datang sebelum pukul 09.30 WIB untuk pilihan kursi baca tepi jendela',
      transit: 'Transjakarta Halte Balai Kota atau KRL Stasiun Gondangdia / Juanda',
      highlightSpot: 'Ruang Baca Lantai 21–24, Layanan Koleksi Langka, Teras Monas View',
    },
    relatedSearchQuery: 'Perpustakaan Nasional',
  },
  {
    id: 'journal-hidden-gem-pos-bloc',
    slug: 'napas-baru-gedung-pos-bersejarah-di-pasar-baru',
    title: 'Napas Baru Gedung Pos Bersejarah: Ruang Kreatif Warga di Pasar Baru',
    subtitle:
      'Bagaimana bangunan bersejarah eks Kantor Pos Filateli bertransformasi menjadi ruang temu komunitas dan wisata kota.',
    categoryId: 'hidden-gems',
    categoryLabel: 'Hidden Gems of Jakarta',
    excerpt:
      'Dinding lengkung klasik di bekas Kantor Pos Pasar Baru kini menaungi toko kriya Nusantara, kedai kopi, dan agenda bincang buku di jantung Jakarta Pusat.',
    publishedAt: '11 November 2026',
    readTime: '4 menit baca',
    region: 'Jakarta Pusat',
    author: 'Tim Kurasi Javera',
    imageUrl: '/images/hero_jakarta_skyline.jpg',
    fallbackImageUrl: '/images/mbloc_creative_space.jpg',
    imageCaption: 'Siluet gedung pusat kota Jakarta di sekitar koridor bersejarah Pasar Baru dan Lapangan Banteng.',
    pullQuote:
      'Menghidupkan bangunan tua berarti memberi fungsi baru tanpa menghapus cerita yang menempel di dindingnya.',
    sections: [
      {
        paragraphs: [
          'Berdiri di kawasan Pasar Baru yang bersejarah, Gedung Filateli atau bekas Kantor Pos Besar sempat lama dikenal hanya oleh mereka yang mengurus surat dan perangko. Kini melalui adaptasi ruang kreatif, struktur aslinya tetap dipertahankan sementara bagian dalamnya terbuka sebagai ruang publik urban bernama Pos Bloc.',
        ],
      },
      {
        heading: 'Titik Istirahat di Tengah Rute Jalan Kaki',
        paragraphs: [
          'Lokasinya yang berdekatan dengan Masjid Istiqlal, Gereja Katedral, dan Lapangan Banteng menjadikan Pos Bloc titik istirahat ideal dalam rute eksplorasi jalan kaki seharian di Jakarta Pusat.',
        ],
      },
    ],
    practicalNotes: {
      bestTime: '15.30 – 20.30 WIB untuk suasana sore dan akhir pekan',
      transit: 'Transjakarta Halte Pasar Baru atau KRL Commuter Line Stasiun Juanda',
      highlightSpot: 'Aula Utama Art Deco, Toko Produk Lokal, Area Photobox Klasik',
    },
    relatedSearchQuery: 'Pos Bloc',
  },
  {
    id: 'journal-taste-kopi-glodok',
    slug: 'kopi-tubruk-kue-panggang-dan-kehangatan-pagi-di-glodok',
    title: 'Kopi Pagi, Roti Panggang Arang, dan Kehangatan Gang Kuliner Glodok',
    subtitle:
      'Menikmati sarapan klasik di kedai-kedai sederhana kawasan Pecinan Jakarta sebelum pasar semakin padat.',
    categoryId: 'taste-of-jakarta',
    categoryLabel: 'Taste of Jakarta',
    excerpt:
      'Gang sempit di sekitar Petak Sembilan dan Pancoran menyimpan kedai kopi tua, bakmi legendaris, serta kue tradisional yang diracik turun-temurun.',
    publishedAt: '8 November 2026',
    readTime: '4 menit baca',
    region: 'Jakarta Barat',
    author: 'Redaksi Kuliner Javera',
    imageUrl: '/images/journal_taste_jakarta.jpg',
    fallbackImageUrl: '/images/journal_kota_tua.jpg',
    imageCaption: 'Sajian kuliner klasik Jakarta yang memadukan kehangatan rempah dan tradisi turun-temurun.',
    pullQuote:
      'Sarapan di Glodok selalu terasa seperti bertamu ke dapur keluarga besar yang ramah dan tanpa sekat.',
    sections: [
      {
        paragraphs: [
          'Pagi di Glodok dimulai jauh lebih awal daripada distrik perkantoran. Sekitar pukul tujuh pagi, wangi kopi tubruk yang baru diseduh dari ceret logam menyapa pejalan kaki di lorong Gang Gloria. Di bangku kayu sederhana, pelanggan lama duduk membaca berita pagi sambil menunggu semangkuk bubur atau roti srikaya hangat.',
        ],
      },
      {
        heading: 'Perpaduan Tradisi dan Generasi Baru',
        paragraphs: [
          'Kini selain kedai lawas, kawasan Pancoran Chinatown Point dan koridor sekitar Petak Enam turut menghadirkan ruang makan terbuka yang nyaman untuk rombongan keluarga maupun wisatawan yang baru pertama kali menjelajahi Jakarta Barat.',
        ],
      },
    ],
    practicalNotes: {
      bestTime: '07.30 – 10.30 WIB untuk pengalaman sarapan pasar pagi terbaik',
      transit: 'Transjakarta Koridor 1 turun di Halte Glodok',
      highlightSpot: 'Gang Gloria, Pasar Petak Sembilan, Petak Enam Chandra',
    },
    relatedSearchQuery: 'Glodok',
  },
  {
    id: 'journal-green-hutan-kota-gbk',
    slug: 'piknik-sore-di-hutan-kota-senayan-antara-rumput-dan-pencakar-langit',
    title: 'Piknik Sore di Hutan Kota Senayan: Antara Hamparan Rumput dan Pencakar Langit',
    subtitle:
      'Salah satu pemandangan paling kontras sekaligus menenangkan di Jakarta ketika matahari mulai turun di balik gedung Sudirman.',
    categoryId: 'green-escape',
    categoryLabel: 'Green Escape',
    excerpt:
      'Hamparan rumput luas di kompleks Gelora Bung Karno menjadi tempat favorit warga menggelar tikar, membaca buku, dan menikmati siluet senja ibu kota.',
    publishedAt: '4 November 2026',
    readTime: '4 menit baca',
    region: 'Jakarta Pusat',
    author: 'Redaksi Javera',
    imageUrl: '/images/tebet_eco_park.jpg',
    fallbackImageUrl: '/images/journal_green_escape.jpg',
    imageCaption: 'Pepohonan hijau dan ruang terbuka luas di tengah kawasan padat Jakarta.',
    pullQuote:
      'Di antara menara kaca tertinggi Indonesia, sehampar rumput hijau tetap menjadi ruang paling mewah untuk melambatkan waktu.',
    sections: [
      {
        paragraphs: [
          'Saat jam pulang kantor tiba di koridor Sudirman, hanya beberapa langkah masuk ke kompleks Gelora Bung Karno, suasana mendadak berubah lega. Di Hutan Kota GBK, warga duduk bersantai di atas rumput hijau sambil memandangi siluet gedung-gedung tinggi yang mulai menyalakan lampu.',
        ],
      },
      {
        heading: 'Akses Mudah dari Jantung Bisnis',
        paragraphs: [
          'Kehadiran stasiun MRT Istora Mandiri dan halte Transjakarta Gelora Bung Karno membuat siapa pun bisa mampir tanpa kendaraan pribadi. Bawa botol minum isi ulang, tikar lipat kecil, dan nikmati angin sore Jakarta tanpa biaya masuk.',
        ],
      },
    ],
    practicalNotes: {
      bestTime: '16.30 – 18.15 WIB untuk menikmati pemandangan golden hour',
      transit: 'MRT Jakarta Stasiun Istora Mandiri atau Transjakarta Halte GBK',
      highlightSpot: 'Lapangan Rumput Utama Hutan Kota GBK, Kolam Trembesi, Ring Road GBK',
    },
    relatedSearchQuery: 'Hutan Kota',
  },
];
