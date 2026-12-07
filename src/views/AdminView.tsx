import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Place, CategoryInfo, CategoryId, JakartaRegion, BookingRecord, BookingStatus, User as UserAccount } from '../types';
import { AdminRevenueCryptoChart } from '../components/AdminRevenueCryptoChart';
import { AdminMyWorkspace } from '../components/AdminMyWorkspace';
import { JaveraLogo } from '../components/JaveraLogo';
import { 
  ShieldCheck, 
  Plus, 
  Edit3, 
  Trash2, 
  Users, 
  MapPin, 
  MessageSquare, 
  Layers, 
  RotateCcw, 
  Check, 
  X, 
  Upload, 
  Star, 
  ExternalLink, 
  DollarSign, 
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  Trees,
  BookOpen,
  Laptop,
  Palette,
  Church,
  Gamepad2,
  Utensils,
  ShoppingBag,
  Landmark,
  Compass,
  FileText,
  Bell,
  Ticket,
  Calendar,
  XCircle,
  Clock3,
  AlertCircle,
  RefreshCw,
  User,
  LayoutDashboard,
  Settings,
  LogOut,
  Menu,
  Home,
  TrendingUp
} from 'lucide-react';
import { 
  JAKARTA_REGIONS, 
  FACILITY_LIST, 
  HERO_IMAGE, 
  TEBET_ECO_PARK_IMAGE, 
  PERPUSNAS_IMAGE, 
  MBLOC_IMAGE 
} from '../constants/jakarta';

// Visual icon & color lookup for standard categories (custom DB categories fall back gracefully)
interface AdminCategoryMeta {
  id: CategoryId;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  badgeColor: string;
  accentBg: string;
}

const NINE_CATEGORIES: AdminCategoryMeta[] = [
  {
    id: 'taman',
    name: 'Taman',
    icon: Trees,
    description: 'Taman kota, taman lingkungan, dan ruang terbuka hijau.',
    badgeColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    accentBg: 'bg-emerald-50 text-emerald-600',
  },
  {
    id: 'perpustakaan',
    name: 'Perpustakaan',
    icon: BookOpen,
    description: 'Perpustakaan umum dan perpustakaan lainnya.',
    badgeColor: 'text-blue-700 bg-blue-50 border-blue-200',
    accentBg: 'bg-blue-50 text-blue-600',
  },
  {
    id: 'belajar',
    name: 'Tempat Belajar',
    icon: Laptop,
    description: 'Tempat belajar, ruang belajar, dan coworking space.',
    badgeColor: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    accentBg: 'bg-indigo-50 text-indigo-600',
  },
  {
    id: 'kreatif',
    name: 'Ruang Kreatif',
    icon: Palette,
    description: 'Studio seni, studio musik, art space, studio foto/video.',
    badgeColor: 'text-rose-700 bg-rose-50 border-rose-200',
    accentBg: 'bg-rose-50 text-rose-600',
  },
  {
    id: 'ibadah',
    name: 'Tempat Ibadah',
    icon: Church,
    description: 'Gereja, masjid, pura, vihara, dan tempat ibadah lainnya.',
    badgeColor: 'text-purple-700 bg-purple-50 border-purple-200',
    accentBg: 'bg-purple-50 text-purple-600',
  },
  {
    id: 'hiburan',
    name: 'Hiburan & Rekreasi',
    icon: Gamepad2,
    description: 'Tempat hiburan dan rekreasi keluarga maupun komunitas.',
    badgeColor: 'text-amber-700 bg-amber-50 border-amber-200',
    accentBg: 'bg-amber-50 text-amber-600',
  },
  {
    id: 'kuliner',
    name: 'Kuliner',
    icon: Utensils,
    description: 'Restoran, kafe, rumah makan, dan tempat kuliner.',
    badgeColor: 'text-orange-700 bg-orange-50 border-orange-200',
    accentBg: 'bg-orange-50 text-orange-600',
  },
  {
    id: 'belanja',
    name: 'Pusat Perbelanjaan',
    icon: ShoppingBag,
    description: 'Mal, pasar, dan pusat perbelanjaan.',
    badgeColor: 'text-pink-700 bg-pink-50 border-pink-200',
    accentBg: 'bg-pink-50 text-pink-600',
  },
  {
    id: 'budaya',
    name: 'Wisata & Budaya',
    icon: Landmark,
    description: 'Museum, situs bersejarah, dan tempat wisata budaya.',
    badgeColor: 'text-teal-700 bg-teal-50 border-teal-200',
    accentBg: 'bg-teal-50 text-teal-600',
  },
];

// 5 Jakarta Regions Meta
interface RegionMeta {
  region: JakartaRegion;
  desc: string;
  code: string;
}

const FIVE_REGIONS: RegionMeta[] = [
  { 
    region: 'Jakarta Pusat', 
    desc: 'Pusat kota metropolitan, cagar sejarah, dan gedung nasional.',
    code: 'JP'
  },
  { 
    region: 'Jakarta Timur', 
    desc: 'Kawasan hijau luas, waduk komunal, dan sentra komunitas.',
    code: 'JT'
  },
  { 
    region: 'Jakarta Barat', 
    desc: 'Kawasan cagar budaya Kota Tua, arkade pecinan, dan sentra niaga.',
    code: 'JB'
  },
  { 
    region: 'Jakarta Selatan', 
    desc: 'Oase taman terpadu, pusat gaya hidup, dan hub kreatif pemuda.',
    code: 'JS'
  },
  { 
    region: 'Jakarta Utara', 
    desc: 'Pesisir maritim, pelabuhan rakyat, dan destinasi rekreasi bahari.',
    code: 'JU'
  },
];

export const AdminView: React.FC = () => {
  const {
    places,
    categories,
    reviews,
    users,
    currentUser,
    adminStats,
    createPlace,
    updatePlace,
    deletePlace,
    deleteReview,
    createCategory,
    updateCategory,
    deleteCategory,
    sendAdminNotification,
    deleteNotification,
    updateAdminUser,
    deleteAdminUser,
    resetAllDataToDefault,
    openPlaceDetail,
    showToast,
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    isNotificationOpen,
    setIsNotificationOpen,
    adminActiveTab: activeAdminTab,
    setAdminActiveTab: setActiveAdminTab,
    adminPlaceStatusIntent,
    setAdminPlaceStatusIntent,
    selectedAdminBookingId,
    setSelectedAdminBookingId,
    openNotificationTarget,
    bookings,
    updateBookingStatus,
    cancelBooking,
    setCurrentPage: navigatePage,
    logoutUser,
  } = useApp();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [hoveredChartIdx, setHoveredChartIdx] = useState<number | null>(null);

  // Booking Management States
  const bookingTableRef = useRef<HTMLDivElement>(null);
  const [bookingSearchQuery, setBookingSearchQuery] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'all' | BookingStatus | 'ditolak_batal'>('all');
  const [bookingRegionFilter, setBookingRegionFilter] = useState<string>('Semua Wilayah');
  const [bookingCategoryFilter, setBookingCategoryFilter] = useState<string>('all');
  const [bookingDateFilter, setBookingDateFilter] = useState<string>('');
  const [selectedAdminBooking, setSelectedAdminBooking] = useState<BookingRecord | null>(null);
  const [bookingActionModal, setBookingActionModal] = useState<{
    type: 'approve' | 'reject' | 'cancel' | 'complete' | 'process' | 'mark_pending' | 'detail';
    booking: BookingRecord;
  } | null>(null);
  const [adminActionNote, setAdminActionNote] = useState('');
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');

  // Hierarchical Navigation for "Kelola Tempat":
  // 'categories' (Pilih Kategori) -> 'regions' (Pilih Wilayah) -> 'list' (Daftar Tempat)
  const [placeNavLevel, setPlaceNavLevel] = useState<'categories' | 'regions' | 'list'>('categories');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all' | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<JakartaRegion | 'Semua Wilayah'>('Jakarta Pusat');

  // Search, Filter & Pagination in List View
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [sortOption, setSortOption] = useState<'name-asc' | 'name-desc' | 'rating-desc' | 'newest'>('name-asc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Modal CRUD Place, Category & Review Delete States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlaceId, setEditingPlaceId] = useState<string | null>(null);
  const [placeToDelete, setPlaceToDelete] = useState<Place | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryInfo | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);

  // Form states for Place CRUD
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<CategoryId>('taman');
  const [formRegion, setFormRegion] = useState<JakartaRegion>('Jakarta Selatan');
  const [formAddress, setFormAddress] = useState('');
  const [formTransit, setFormTransit] = useState('');
  const [formLat, setFormLat] = useState<number>(-6.2088);
  const [formLng, setFormLng] = useState<number>(106.8456);
  const [formMapsUrl, setFormMapsUrl] = useState('');
  const [formPriceCat, setFormPriceCat] = useState<'gratis' | 'terjangkau' | 'berbayar'>('gratis');
  const [formPriceLabel, setFormPriceLabel] = useState('Gratis');
  const [formPublicationStatus, setFormPublicationStatus] = useState<'published' | 'draft'>('published');
  const [formOpeningHours, setFormOpeningHours] = useState('08:00 - 18:00 WIB');
  const [formDesc, setFormDesc] = useState('');
  const [formTips, setFormTips] = useState('');
  const [formFacilities, setFormFacilities] = useState<string[]>(['Toilet Bersih', 'WiFi Gratis']);
  const [formImageUrl, setFormImageUrl] = useState<string>(TEBET_ECO_PARK_IMAGE);

  // Booking configuration states for Place Form
  const [formIsBookingAvailable, setFormIsBookingAvailable] = useState<boolean>(false);
  const [formBookingServiceType, setFormBookingServiceType] = useState<string>('Sesi Kunjungan Reguler');
  const [formBookingSlots, setFormBookingSlots] = useState<string>('09:00 - 11:30 WIB, 13:00 - 15:30 WIB, 16:00 - 18:30 WIB');
  const [formBookingCapacity, setFormBookingCapacity] = useState<number>(30);
  const [formBookingPrice, setFormBookingPrice] = useState<number>(0);
  const [formBookingGuidelines, setFormBookingGuidelines] = useState<string>('Harap hadir 10 menit sebelum jadwal sesi dan tunjukkan e-tiket kepada petugas.');
  const [formBookingCancellation, setFormBookingCancellation] = useState<string>('Pembatalan gratis hingga 2 jam sebelum sesi kunjungan dimulai.');

  // Form state for Category CRUD (Add + Edit)
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [isSavingPlace, setIsSavingPlace] = useState(false);
  const [isSavingCategory, setIsSavingCategory] = useState(false);

  // Admin Broadcast Notification form state
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifTargetRole, setNotifTargetRole] = useState<'all' | 'user' | 'admin'>('user');
  const [notifType, setNotifType] = useState<'recommendation' | 'system' | 'place'>('system');
  const [isSendingNotif, setIsSendingNotif] = useState(false);

  // User Management Edit & Delete Modal States
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [userToDelete, setUserToDelete] = useState<UserAccount | null>(null);
  const [userFormName, setUserFormName] = useState('');
  const [userFormEmail, setUserFormEmail] = useState('');
  const [userFormRole, setUserFormRole] = useState<'user' | 'admin'>('user');
  const [userFormOccupation, setUserFormOccupation] = useState('');
  const [userFormPhone, setUserFormPhone] = useState('');
  const [userFormError, setUserFormError] = useState<string | null>(null);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  const openEditUserModal = (targetUser: UserAccount) => {
    setEditingUser(targetUser);
    setUserFormName(targetUser.name);
    setUserFormEmail(targetUser.email);
    setUserFormRole(targetUser.role);
    setUserFormOccupation(targetUser.occupation || '');
    setUserFormPhone(targetUser.phone || '');
    setUserFormError(null);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || isSavingUser) return;

    const trimmedName = userFormName.trim();
    const trimmedEmail = userFormEmail.trim().toLowerCase();
    const trimmedOccupation = userFormOccupation.trim();
    const trimmedPhone = userFormPhone.trim();

    if (trimmedName.length < 2) {
      setUserFormError('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setUserFormError('Format email tidak valid.');
      return;
    }
    if (trimmedPhone.length > 0 && !/^[0-9+\-\s()]{8,25}$/.test(trimmedPhone)) {
      setUserFormError('Nomor telepon harus terdiri dari 8–25 digit angka.');
      return;
    }

    setUserFormError(null);
    setIsSavingUser(true);
    try {
      const result = await updateAdminUser(editingUser.id, {
        name: trimmedName,
        email: trimmedEmail,
        role: userFormRole,
        occupation: trimmedOccupation,
        phone: trimmedPhone,
      });
      if (result.ok) {
        setEditingUser(null);
      } else {
        setUserFormError(result.error || 'Gagal menyimpan perubahan data pengguna.');
      }
    } finally {
      setIsSavingUser(false);
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!userToDelete || isDeletingUser) return;
    setIsDeletingUser(true);
    try {
      const deleted = await deleteAdminUser(userToDelete.id);
      if (deleted) {
        setUserToDelete(null);
      }
    } finally {
      setIsDeletingUser(false);
    }
  };

  // Sync deep-link target booking from notification clicks
  useEffect(() => {
    if (selectedAdminBookingId) {
      const target = bookings.find((b) => b.id === selectedAdminBookingId);
      if (target) {
        setSelectedAdminBooking(target);
      }
      setSelectedAdminBookingId(null);
    }
  }, [selectedAdminBookingId, bookings, setSelectedAdminBookingId]);

  // Sync deep-link place draft/filter intent from notification clicks
  useEffect(() => {
    if (adminPlaceStatusIntent) {
      setPlaceNavLevel('list');
      setSelectedCategory('all');
      setSelectedRegion('Semua Wilayah');
      setStatusFilter(adminPlaceStatusIntent);
      setCurrentPage(1);
      setAdminPlaceStatusIntent(null);
    }
  }, [adminPlaceStatusIntent, setAdminPlaceStatusIntent]);

  // Merge DB categories with visual icon/color presets
  const dynamicCategoriesMeta = useMemo<AdminCategoryMeta[]>(() => {
    if (categories.length === 0) return NINE_CATEGORIES;
    return categories.map((cat) => {
      const preset = NINE_CATEGORIES.find((item) => item.id === cat.id);
      return {
        id: cat.id,
        name: cat.name,
        icon: preset?.icon || Layers,
        description: cat.description || preset?.description || 'Kategori ruang publik Jakarta.',
        badgeColor: preset?.badgeColor || 'text-blue-700 bg-blue-50 border-blue-200',
        accentBg: preset?.accentBg || 'bg-blue-50 text-blue-600',
      };
    });
  }, [categories]);

  // Helpers
  const currentCategoryMeta = useMemo(() => {
    if (selectedCategory === 'all') {
      return {
        id: 'all' as CategoryId,
        name: 'Semua Kategori',
        icon: Layers,
        description: 'Seluruh tempat publik terdata di seluruh kategori direktori JAVERA.',
        badgeColor: 'text-slate-700 bg-slate-100 border-slate-200',
        accentBg: 'bg-slate-100 text-slate-700',
      };
    }
    return dynamicCategoriesMeta.find((c) => c.id === selectedCategory) || dynamicCategoriesMeta[0] || NINE_CATEGORIES[0];
  }, [selectedCategory, dynamicCategoriesMeta]);

  // Navigate to Level 2: Pilih Wilayah
  const handleSelectCategory = (catId: CategoryId) => {
    setSelectedCategory(catId);
    setPlaceNavLevel('regions');
    setSearchQuery('');
    setCurrentPage(1);
    window.scrollTo({ top: 140, behavior: 'smooth' });
  };

  // Shortcut: Jump straight to full place table
  const handleViewAllPlaces = (regionPreset: JakartaRegion | 'Semua Wilayah' = 'Semua Wilayah') => {
    setActiveAdminTab('places');
    setSelectedCategory('all');
    setSelectedRegion(regionPreset);
    setPlaceNavLevel('list');
    setSearchQuery('');
    setCurrentPage(1);
    window.scrollTo({ top: 140, behavior: 'smooth' });
  };

  // Navigate to Level 3: Daftar Tempat
  const handleSelectRegion = (region: JakartaRegion | 'Semua Wilayah') => {
    setSelectedRegion(region);
    setPlaceNavLevel('list');
    setSearchQuery('');
    setCurrentPage(1);
    window.scrollTo({ top: 140, behavior: 'smooth' });
  };

  // Reset to Level 1: Categories
  const handleBackToCategories = () => {
    setPlaceNavLevel('categories');
    setSelectedCategory(null);
  };

  // Reset to Level 2: Regions
  const handleBackToRegions = () => {
    if (selectedCategory === 'all') {
      setPlaceNavLevel('categories');
      setSelectedCategory(null);
      return;
    }
    setPlaceNavLevel('regions');
  };

  // Open Add Place Modal (auto-prefills category and region based on context)
  const openAddPlaceModal = (catPreset?: CategoryId | 'all' | null, regPreset?: JakartaRegion) => {
    setEditingPlaceId(null);
    setFormName('');
    const resolvedCategory =
      catPreset && catPreset !== 'all'
        ? catPreset
        : selectedCategory && selectedCategory !== 'all'
        ? selectedCategory
        : 'taman';
    setFormCategory(resolvedCategory);
    setFormRegion(
      regPreset ||
      (selectedRegion !== 'Semua Wilayah' && selectedRegion ? selectedRegion : 'Jakarta Pusat')
    );
    setFormAddress('');
    setFormTransit('Dekat Halte Transjakarta / Stasiun MRT');
    setFormLat(-6.2088);
    setFormLng(106.8456);
    setFormMapsUrl('');
    setFormPriceCat('gratis');
    setFormPriceLabel('Gratis 100%');
    setFormPublicationStatus('published');
    setFormOpeningHours('08:00 - 18:00 WIB');
    setFormDesc('');
    setFormTips('');
    setFormFacilities(['Toilet Bersih', 'Stopkontak']);
    setFormImageUrl(TEBET_ECO_PARK_IMAGE);
    setFormIsBookingAvailable(false);
    setFormBookingServiceType('Sesi Kunjungan Reguler');
    setFormBookingSlots('09:00 - 11:30 WIB, 13:00 - 15:30 WIB, 16:00 - 18:30 WIB');
    setFormBookingCapacity(30);
    setFormBookingPrice(0);
    setFormBookingGuidelines('Harap hadir 10 menit sebelum jadwal sesi dan tunjukkan e-tiket kepada petugas.');
    setFormBookingCancellation('Pembatalan gratis hingga 2 jam sebelum sesi kunjungan dimulai.');
    setIsModalOpen(true);
  };

  // Open Edit Place Modal
  const openEditPlaceModal = (place: Place) => {
    setEditingPlaceId(place.id);
    setFormName(place.name);
    setFormCategory(place.category);
    setFormRegion(place.region);
    setFormAddress(place.address);
    setFormTransit(place.transitGuide || 'Akses transportasi umum tersedia');
    setFormLat(place.coordinates[0]);
    setFormLng(place.coordinates[1]);
    setFormMapsUrl(place.mapsUrl || '');
    setFormPriceCat(place.priceCategory);
    setFormPriceLabel(place.priceLabel);
    setFormPublicationStatus(place.publicationStatus || 'published');
    setFormOpeningHours(place.operatingHours?.today || '08:00 - 18:00 WIB');
    setFormDesc(place.description);
    setFormTips(place.tips || '');
    setFormFacilities(place.facilities || []);
    setFormImageUrl(place.imageUrl);

    if (place.bookingConfig) {
      setFormIsBookingAvailable(place.bookingConfig.isBookingAvailable);
      setFormBookingServiceType(place.bookingConfig.serviceType || 'Sesi Kunjungan Reguler');
      setFormBookingSlots((place.bookingConfig.availableSlots || []).join(', '));
      setFormBookingCapacity(place.bookingConfig.maxCapacityPerSlot || 30);
      setFormBookingPrice(place.bookingConfig.pricePerPerson || 0);
      setFormBookingGuidelines(place.bookingConfig.visitGuidelines || '');
      setFormBookingCancellation(place.bookingConfig.cancellationPolicy || '');
    } else {
      setFormIsBookingAvailable(false);
      setFormBookingServiceType('Sesi Kunjungan Reguler');
      setFormBookingSlots('09:00 - 11:30 WIB, 13:00 - 15:30 WIB, 16:00 - 18:30 WIB');
      setFormBookingCapacity(30);
      setFormBookingPrice(0);
      setFormBookingGuidelines('Harap hadir 10 menit sebelum jadwal sesi.');
      setFormBookingCancellation('Pembatalan dapat dilakukan sebelum sesi kunjungan.');
    }

    setIsModalOpen(true);
  };

  const handleFacilityCheckbox = (facility: string) => {
    setFormFacilities((prev) =>
      prev.includes(facility) ? prev.filter((f) => f !== facility) : [...prev, facility]
    );
  };

  const handleSavePlace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formAddress.trim() || !formDesc.trim()) {
      showToast('Mohon lengkapi nama tempat, alamat, dan deskripsi.', 'warning');
      return;
    }

    const bookingConfig = formIsBookingAvailable ? {
      isBookingAvailable: true,
      serviceType: formBookingServiceType.trim() || 'Sesi Kunjungan Reguler',
      availableSlots: formBookingSlots.split(',').map((s) => s.trim()).filter(Boolean),
      maxCapacityPerSlot: Number(formBookingCapacity) || 30,
      pricePerPerson: Number(formBookingPrice) || 0,
      isFree: Number(formBookingPrice) === 0,
      services: ['Akses Reguler'],
      visitGuidelines: formBookingGuidelines.trim() || 'Harap hadir sesuai jadwal dan patuhi ketertiban.',
      cancellationPolicy: formBookingCancellation.trim() || 'Pembatalan gratis sebelum sesi dimulai.'
    } : undefined;

    const placePayload = {
      name: formName.trim(),
      category: formCategory,
      region: formRegion,
      address: formAddress.trim(),
      transitGuide: formTransit.trim() || 'Akses transportasi umum terdekat',
      coordinates: [formLat, formLng] as [number, number],
      priceCategory: formPriceCat,
      priceLabel: formPriceLabel.trim() || 'Gratis',
      publicationStatus: formPublicationStatus,
      mapsUrl: formMapsUrl.trim() || undefined,
      operatingHours: {
        today: formOpeningHours.trim() || '08:00 - 18:00 WIB',
        schedule: {
          'Senin - Jumat': formOpeningHours.trim() || '08:00 - 18:00 WIB',
          'Sabtu - Minggu': '08:00 - 19:00 WIB',
        },
        isOpenNow: true,
      },
      description: formDesc.trim(),
      highlights: ['Ruang Publik Ramah Warga', 'Akses Mudah'],
      tips: formTips.trim() || 'Patuhi aturan kebersihan dan ketertiban umum.',
      facilities: formFacilities,
      imageUrl: formImageUrl.trim() || TEBET_ECO_PARK_IMAGE,
      gallery: [formImageUrl.trim() || TEBET_ECO_PARK_IMAGE, HERO_IMAGE],
      isFeatured: false,
      isPopular: false,
      bookingConfig,
    };

    setIsSavingPlace(true);
    try {
      const ok = editingPlaceId
        ? await updatePlace(editingPlaceId, placePayload)
        : await createPlace(placePayload);
      if (ok) {
        setIsModalOpen(false);
      }
    } finally {
      setIsSavingPlace(false);
    }
  };

  const handleConfirmDelete = () => {
    if (placeToDelete) {
      deletePlace(placeToDelete.id);
      setPlaceToDelete(null);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    setIsSavingCategory(true);
    try {
      if (editingCategoryId) {
        const ok = await updateCategory(editingCategoryId, {
          name: newCatName.trim(),
          description: newCatDesc.trim() || 'Fasilitas publik di Jakarta',
        });
        if (ok) {
          setEditingCategoryId(null);
          setNewCatName('');
          setNewCatDesc('');
        }
        return;
      }

      const id = newCatName.toLowerCase().replace(/[^a-z0-9]/g, '') as CategoryId;
      if (!id) {
        showToast('Nama kategori harus mengandung huruf atau angka.', 'warning');
        return;
      }
      const ok = await createCategory({
        id,
        name: newCatName.trim(),
        description: newCatDesc.trim() || 'Fasilitas publik di Jakarta',
        icon: 'Layers',
        badgeColor: 'text-blue-700 bg-blue-50',
        accentColor: '#2563EB',
      });

      if (ok) {
        setNewCatName('');
        setNewCatDesc('');
      }
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleBroadcastNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifMessage.trim()) {
      showToast('Judul dan isi pesan notifikasi wajib diisi.', 'warning');
      return;
    }
    setIsSendingNotif(true);
    try {
      const ok = await sendAdminNotification({
        title: notifTitle.trim(),
        message: notifMessage.trim(),
        targetRole: notifTargetRole,
        type: notifType,
      });
      if (ok) {
        setNotifTitle('');
        setNotifMessage('');
      }
    } finally {
      setIsSendingNotif(false);
    }
  };

  // Filtered Places for Level 3 (Daftar Tempat)
  const filteredPlacesInView = useMemo(() => {
    if (!selectedCategory) return [];

    return places.filter((place) => {
      if (selectedCategory !== 'all' && place.category !== selectedCategory) return false;

      if (selectedRegion !== 'Semua Wilayah' && place.region !== selectedRegion) {
        return false;
      }

      const status = place.publicationStatus || 'published';
      if (statusFilter !== 'all' && status !== statusFilter) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = place.name.toLowerCase().includes(q);
        const matchAddr = place.address.toLowerCase().includes(q);
        if (!matchName && !matchAddr) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortOption === 'name-asc') return a.name.localeCompare(b.name);
      if (sortOption === 'name-desc') return b.name.localeCompare(a.name);
      if (sortOption === 'rating-desc') return b.rating - a.rating;
      if (sortOption === 'newest') return (b.createdAt || '').localeCompare(a.createdAt || '');
      return 0;
    });
  }, [places, selectedCategory, selectedRegion, statusFilter, searchQuery, sortOption]);

  // Paginated places
  const totalPages = Math.ceil(filteredPlacesInView.length / pageSize) || 1;
  const paginatedPlaces = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredPlacesInView.slice(start, start + pageSize);
  }, [filteredPlacesInView, currentPage]);

  // Overview Computed Metrics
  const reservablePlacesCount = useMemo(
    () => places.filter((p) => p.bookingConfig?.isBookingAvailable).length,
    [places]
  );

  const averageRating = useMemo(() => {
    if (places.length === 0) return '0.0';
    const total = places.reduce((acc, p) => acc + (p.rating || 0), 0);
    return (total / places.length).toFixed(1);
  }, [places]);

  const regionBreakdown = useMemo(() => {
    const maxCount = Math.max(
      1,
      ...FIVE_REGIONS.map((r) => places.filter((p) => p.region === r.region).length)
    );
    return FIVE_REGIONS.map((r) => {
      const count = places.filter((p) => p.region === r.region).length;
      return {
        ...r,
        count,
        percent: Math.round((count / maxCount) * 100),
      };
    });
  }, [places]);

  // Booking Statistics
  const bookingStats = useMemo(() => {
    return {
      total: bookings.length,
      belumDibooking: bookings.filter((b) => b.status === 'belum_dibooking' || b.status === 'menunggu_konfirmasi').length,
      sedangDiproses: bookings.filter((b) => b.status === 'sedang_diproses').length,
      sudahDibooking: bookings.filter((b) => b.status === 'sudah_dibooking' || b.status === 'dikonfirmasi').length,
      ditolakDibatalkan: bookings.filter((b) => ['ditolak', 'dibatalkan'].includes(b.status)).length,
      selesai: bookings.filter((b) => b.status === 'selesai').length,
    };
  }, [bookings]);

  // Filtered Bookings for Admin Table
  const filteredAdminBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'all') {
        if (bookingStatusFilter === 'belum_dibooking') {
          if (b.status !== 'belum_dibooking' && b.status !== 'menunggu_konfirmasi') return false;
        } else if (bookingStatusFilter === 'sudah_dibooking') {
          if (b.status !== 'sudah_dibooking' && b.status !== 'dikonfirmasi') return false;
        } else if (bookingStatusFilter === 'ditolak_batal') {
          if (b.status !== 'ditolak' && b.status !== 'dibatalkan') return false;
        } else if (b.status !== bookingStatusFilter) {
          return false;
        }
      }
      if (bookingRegionFilter !== 'Semua Wilayah' && b.placeRegion !== bookingRegionFilter) return false;
      if (bookingCategoryFilter !== 'all' && b.placeCategory !== bookingCategoryFilter) return false;
      if (bookingDateFilter && b.visitDate !== bookingDateFilter) return false;
      if (bookingSearchQuery.trim()) {
        const q = bookingSearchQuery.toLowerCase();
        const matchCode = b.bookingCode.toLowerCase().includes(q);
        const matchUser = b.userName.toLowerCase().includes(q);
        const matchPlace = b.placeName.toLowerCase().includes(q);
        const matchReason = (b.bookingReason || '').toLowerCase().includes(q);
        if (!matchCode && !matchUser && !matchPlace && !matchReason) return false;
      }
      return true;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [bookings, bookingStatusFilter, bookingRegionFilter, bookingCategoryFilter, bookingDateFilter, bookingSearchQuery]);

  // 12-Month Booking Trend computed directly from live bookings data
  const monthlyBookingSeries = useMemo(() => {
    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const counts = new Array(12).fill(0);

    bookings.forEach((b) => {
      const rawDate = b.visitDate || b.createdAt;
      const d = rawDate ? new Date(rawDate) : null;
      if (d && !Number.isNaN(d.getTime())) {
        counts[d.getMonth()] += 1;
      }
    });

    const maxCount = Math.max(4, ...counts);
    return monthLabels.map((label, idx) => ({
      label,
      count: counts[idx],
      ratio: counts[idx] / maxCount,
    }));
  }, [bookings]);

  const popularDestinations = useMemo(() => {
    return [...places]
      .sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0) || (b.rating || 0) - (a.rating || 0))
      .slice(0, 5);
  }, [places]);

  const recentOverviewBookings = useMemo(() => {
    return [...bookings]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4);
  }, [bookings]);

  // Smooth cubic spline builder for SVG chart
  const chartGeometry = useMemo(() => {
    const width = 560;
    const height = 190;
    const padX = 20;
    const padTop = 18;
    const padBottom = 20;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;

    const points = monthlyBookingSeries.map((item, idx) => {
      const x = padX + (idx / Math.max(1, monthlyBookingSeries.length - 1)) * plotW;
      const y = padTop + plotH - item.ratio * plotH;
      return { x, y, ...item };
    });

    if (points.length === 0) {
      return { width, height, padBottom, points, linePath: '', areaPath: '' };
    }

    let linePath = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cpX = ((p0.x + p1.x) / 2).toFixed(1);
      linePath += ` C ${cpX} ${p0.y.toFixed(1)}, ${cpX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    const baseY = (height - padBottom).toFixed(1);
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseY} L ${points[0].x.toFixed(1)} ${baseY} Z`;

    return { width, height, padBottom, points, linePath, areaPath };
  }, [monthlyBookingSeries]);

  if (currentUser?.role !== 'admin') {
    return null;
  }

  const sidebarNavItems = [
    {
      id: 'overview' as const,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'places' as const,
      label: 'Kelola Tempat',
      icon: MapPin,
      badge: String(places.length),
    },
    {
      id: 'bookings' as const,
      label: 'Kelola Booking',
      icon: Ticket,
      badge: bookingStats.belumDibooking > 0 ? `${bookingStats.belumDibooking} baru` : String(bookings.length),
      badgeHighlight: bookingStats.belumDibooking > 0,
    },
    {
      id: 'categories' as const,
      label: 'Kelola Kategori',
      icon: Layers,
      badge: String(categories.length),
    },
    {
      id: 'reviews' as const,
      label: 'Moderasi Review',
      icon: MessageSquare,
      badge: String(reviews.length),
    },
    {
      id: 'users' as const,
      label: 'Pengguna',
      icon: Users,
      badge: String(users.length),
    },
    {
      id: 'notifications' as const,
      label: 'Notifikasi',
      icon: Bell,
      badge: unreadNotificationsCount > 0 ? String(unreadNotificationsCount) : null,
      badgeHighlight: unreadNotificationsCount > 0,
    },
    {
      id: 'settings' as const,
      label: 'Pengaturan',
      icon: Settings,
      badge: null,
    },
  ];

  const handleSidebarSelect = (tabId: typeof sidebarNavItems[number]['id']) => {
    setActiveAdminTab(tabId);
    if (tabId === 'places') {
      setPlaceNavLevel('categories');
    }
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F6FAFD] flex flex-col lg:flex-row">
      {/* Mobile Top Bar for Admin Workspace */}
      <div className="lg:hidden sticky top-0 z-40 bg-[#062C2B] text-white px-4 py-3 flex items-center justify-between border-b border-white/10">
        <button
          type="button"
          onClick={() => handleSidebarSelect('overview')}
          className="cursor-pointer"
        >
          <JaveraLogo variant="light" size="sm" />
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsNotificationOpen(true)}
            className="relative p-2 rounded-xl bg-white/10 hover:bg-white/15 text-emerald-100 cursor-pointer"
            aria-label="Notifikasi"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((v) => !v)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-white cursor-pointer"
            aria-label="Menu Admin"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Left Dark Emerald-Teal Admin Sidebar */}
      <aside
        className={`${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } fixed lg:sticky top-0 left-0 z-50 lg:z-30 w-64 h-screen bg-gradient-to-b from-[#062C2B] via-[#073332] to-[#0A3D3A] text-white flex flex-col justify-between transition-transform duration-200 ease-out shrink-0 shadow-xl lg:shadow-none`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Sidebar Brand Header */}
          <div className="px-5 pt-6 pb-5 border-b border-white/10 flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleSidebarSelect('overview')}
              className="text-left cursor-pointer"
            >
              <JaveraLogo variant="light" size="md" showTagline />
            </button>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-emerald-200 hover:bg-white/10 cursor-pointer"
              aria-label="Tutup Menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Menu Links */}
          <nav className="px-3.5 py-5 space-y-1 overflow-y-auto flex-1">
            {sidebarNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeAdminTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSidebarSelect(item.id)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-[13px] transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#15803D] to-[#0F766E] text-white font-semibold shadow-sm'
                      : 'text-emerald-100/80 hover:text-white hover:bg-white/10 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-emerald-300/80'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-mono tabular-nums font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                        item.badgeHighlight
                          ? 'bg-amber-400 text-amber-950'
                          : isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-white/10 text-emerald-100/90'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Actions */}
        <div className="p-3.5 border-t border-white/10 space-y-1">
          <button
            type="button"
            onClick={() => navigatePage('home')}
            className="w-full px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-emerald-100/85 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-3 cursor-pointer"
          >
            <Home className="w-4 h-4 text-emerald-300" />
            <span>Beranda Publik</span>
          </button>
          <button
            type="button"
            onClick={() => {
              logoutUser();
              navigatePage('home');
            }}
            className="w-full px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-rose-200/90 hover:text-white hover:bg-rose-500/20 transition-colors flex items-center gap-3 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-300" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top Workspace Header */}
        <header className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B2545] tracking-tight truncate">
              Selamat Datang, Admin!
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 truncate">
              Kelola dan pantau data Javera dengan mudah.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap shrink-0">
            <button
              type="button"
              onClick={() => setIsNotificationOpen(true)}
              className="relative p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors cursor-pointer hidden lg:inline-flex"
              aria-label="Notifikasi Admin"
              title="Pusat Notifikasi"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#15803D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSidebarSelect('settings')}
              className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
              title={currentUser.email}
            >
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#0284C7] to-[#15803D] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {currentUser.name.charAt(0).toUpperCase()}
              </span>
              <span className="text-xs font-bold text-[#0B2545] max-w-[110px] truncate">
                {currentUser.name}
              </span>
            </button>
          </div>
        </header>

        {/* Dynamic Main Viewport */}
        <div className="min-w-0 space-y-6">

      {/* ========================================================================= */}
      {/* TAB 0: DASHBOARD OVERVIEW (KPI Cards + Statistik Booking + Terpopuler)    */}
      {/* ========================================================================= */}
      {activeAdminTab === 'overview' && (
        <div className="space-y-6">
          {/* 4 Soft-Tinted KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => handleSidebarSelect('places')}
              className="text-left bg-[#ECFDF5] hover:bg-[#E2FAEE] p-5 rounded-2xl border border-emerald-200/80 transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/90 border border-emerald-200 text-[#15803D] flex items-center justify-center shrink-0 shadow-2xs">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-600">Total Tempat</p>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] tabular-nums tracking-tight mt-0.5">
                    {adminStats?.totalPlaces ?? places.length}
                  </div>
                  <p className="text-[11px] font-semibold text-[#15803D] mt-0.5 tabular-nums flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>{reservablePlacesCount} siap booking</span>
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSidebarSelect('bookings')}
              className="text-left bg-[#EFF6FF] hover:bg-[#E5F0FF] p-5 rounded-2xl border border-sky-200/80 transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/90 border border-sky-200 text-[#0284C7] flex items-center justify-center shrink-0 shadow-2xs">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-600">Total Booking</p>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] tabular-nums tracking-tight mt-0.5">
                    {adminStats?.totalBookings ?? bookings.length}
                  </div>
                  <p className="text-[11px] font-semibold text-[#0284C7] mt-0.5 tabular-nums">
                    {bookingStats.belumDibooking} menunggu · {bookingStats.sudahDibooking} disetujui
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSidebarSelect('users')}
              className="text-left bg-[#EEF2FF] hover:bg-[#E5EAFF] p-5 rounded-2xl border border-indigo-200/80 transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/90 border border-indigo-200 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-600">Total Pengguna</p>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] tabular-nums tracking-tight mt-0.5">
                    {adminStats?.totalUsers ?? users.length}
                  </div>
                  <p className="text-[11px] font-semibold text-indigo-700 mt-0.5 tabular-nums">
                    {adminStats?.totalCategories ?? dynamicCategoriesMeta.length} kategori aktif
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSidebarSelect('reviews')}
              className="text-left bg-[#F0FDF4] hover:bg-[#E5FCEB] p-5 rounded-2xl border border-emerald-200/80 transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/90 border border-emerald-200 text-[#16A34A] flex items-center justify-center shrink-0 shadow-2xs">
                  <Star className="w-5 h-5 fill-[#16A34A]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-600">Rating Rata-rata</p>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] tabular-nums tracking-tight mt-0.5">
                    {averageRating}
                  </div>
                  <p className="text-[11px] font-semibold text-[#15803D] mt-0.5 tabular-nums">
                    Dari {adminStats?.totalReviews ?? reviews.length} ulasan warga
                  </p>
                </div>
              </div>
            </button>
          </div>

          {/* Main Analytics Grid: Statistik Booking Chart + Destinasi Terpopuler */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left: Statistik Booking Spline Chart */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#0B2545] tracking-tight">
                    Statistik Booking
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Distribusi reservasi pengunjung per bulan di platform Javera
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-full shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
                  <span>Booking ({bookings.length})</span>
                </div>
              </div>

              <div className="relative w-full">
                <svg
                  viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                  className="w-full h-48 sm:h-52 overflow-visible"
                  role="img"
                  aria-label="Grafik Statistik Booking Bulanan"
                >
                  <defs>
                    <linearGradient id="javeraBookingFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#16A34A" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#0284C7" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {/* Subtle Horizontal Grid Lines */}
                  {[0.25, 0.5, 0.75, 1].map((step) => {
                    const y = 18 + (1 - step) * (chartGeometry.height - 38);
                    return (
                      <line
                        key={step}
                        x1={20}
                        x2={chartGeometry.width - 20}
                        y1={y}
                        y2={y}
                        stroke="#E2E8F0"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {chartGeometry.areaPath && (
                    <path d={chartGeometry.areaPath} fill="url(#javeraBookingFill)" />
                  )}
                  {chartGeometry.linePath && (
                    <path
                      d={chartGeometry.linePath}
                      fill="none"
                      stroke="#0F766E"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Data Points & X Axis Labels */}
                  {chartGeometry.points.map((pt, idx) => {
                    const isHovered = hoveredChartIdx === idx;
                    return (
                      <g key={pt.label}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 6 : 3.8}
                          fill={isHovered ? '#15803D' : '#FFFFFF'}
                          stroke="#0F766E"
                          strokeWidth="2.2"
                          className="cursor-pointer transition-all"
                          onMouseEnter={() => setHoveredChartIdx(idx)}
                          onMouseLeave={() => setHoveredChartIdx(null)}
                        />
                        {isHovered && (
                          <g transform={`translate(${pt.x}, ${Math.max(20, pt.y - 16)})`}>
                            <rect
                              x="-34"
                              y="-18"
                              width="68"
                              height="22"
                              rx="6"
                              fill="#062C2B"
                            />
                            <text
                              textAnchor="middle"
                              y="-3"
                              fill="#FFFFFF"
                              fontSize="10"
                              fontWeight="700"
                            >
                              {pt.label}: {pt.count}
                            </text>
                          </g>
                        )}
                        <text
                          x={pt.x}
                          y={chartGeometry.height - 2}
                          textAnchor="middle"
                          fill={isHovered ? '#0F766E' : '#64748B'}
                          fontSize="10"
                          fontWeight={isHovered ? '700' : '500'}
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Right: Destinasi Terpopuler */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-base sm:text-lg font-extrabold text-[#0B2545] tracking-tight">
                  Destinasi Terpopuler
                </h2>
                <button
                  type="button"
                  onClick={() => handleSidebarSelect('places')}
                  className="text-xs font-bold text-[#0284C7] hover:text-[#0369A1] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Lihat Semua</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {popularDestinations.map((dest, idx) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => openPlaceDetail(dest.id)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 rounded-xl px-2 -mx-2 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-5 text-xs font-bold text-slate-400 tabular-nums shrink-0">
                        {idx + 1}
                      </span>
                      <img
                        src={dest.imageUrl || TEBET_ECO_PARK_IMAGE}
                        alt={dest.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = TEBET_ECO_PARK_IMAGE;
                        }}
                        className="w-11 h-9 rounded-lg object-cover shrink-0 border border-slate-200/80"
                      />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#0B2545] group-hover:text-[#0F766E] truncate transition-colors">
                          {dest.name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{dest.region}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-extrabold text-[#0B2545] tabular-nums flex items-center justify-end gap-1">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{(dest.rating || 0).toFixed(1)}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 tabular-nums">
                        {dest.reviewCount || 0} ulasan
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Row: Antrean Booking Terbaru + Sebaran 5 Wilayah Jakarta */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-[#0B2545]">Booking Terbaru</h3>
                  <p className="text-xs text-slate-500">Permintaan kunjungan terbaru yang masuk ke sistem</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSidebarSelect('bookings')}
                  className="text-xs font-bold text-[#0F766E] hover:text-[#15803D] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Kelola Booking</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {recentOverviewBookings.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Belum ada data booking yang tercatat.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentOverviewBookings.map((bkg) => (
                    <div
                      key={bkg.id}
                      onClick={() => {
                        setSelectedAdminBooking(bkg);
                        handleSidebarSelect('bookings');
                      }}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 rounded-xl px-2 -mx-2 cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-[#0F766E] bg-emerald-50 px-2 py-0.5 rounded-md">
                            {bkg.bookingCode}
                          </span>
                          <span className="text-xs font-bold text-[#0B2545] truncate">
                            {bkg.placeName}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 truncate">
                          {bkg.userName} · {bkg.visitDate} · {bkg.visitorCount} orang
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 capitalize shrink-0">
                        {bkg.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-[#0B2545]">Sebaran 5 Wilayah</h3>
                  <p className="text-xs text-slate-500">Distribusi destinasi di seluruh DKI Jakarta</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleSidebarSelect('places');
                    handleViewAllPlaces('Semua Wilayah');
                  }}
                  className="text-xs font-bold text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
                >
                  Lihat semua
                </button>
              </div>

              <div className="space-y-3">
                {regionBreakdown.map((reg) => (
                  <button
                    key={reg.region}
                    type="button"
                    onClick={() => {
                      handleSidebarSelect('places');
                      handleViewAllPlaces(reg.region);
                    }}
                    className="w-full text-left group cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 group-hover:text-[#0F766E] transition-colors font-semibold truncate">
                        {reg.region}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-[#0B2545]">
                        {reg.count} tempat
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#0284C7] to-[#15803D] rounded-full transition-all"
                        style={{ width: `${reg.percent}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: KELOLA TEMPAT (Hierarchical: Kategori  →  Wilayah  →  Daftar Tempat)    */}
      {/* ========================================================================= */}
      {activeAdminTab === 'places' && (
        <div className="space-y-5">

          {/* LEVEL 1: PILIH KATEGORI (9 Kategori JAVERA) */}
          {placeNavLevel === 'categories' && (
            <div className="space-y-5">
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-1">
                    <span>Dashboard</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-blue-600 font-semibold">Kelola Tempat</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                    Direktori Kategori & Wilayah Jakarta
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 max-w-xl">
                    Pilih salah satu dari 9 kategori untuk menelusuri sebaran per wilayah, atau buka daftar lengkap seluruh tempat sekaligus.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleViewAllPlaces('Semua Wilayah')}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Lihat Semua ({places.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => openAddPlaceModal()}
                    className="px-4 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Tempat</span>
                  </button>
                </div>
              </div>

              {/* Category Cards Grid (from Neon DB) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {dynamicCategoriesMeta.map((cat, idx) => {
                  const Icon = cat.icon;
                  const count = places.filter((p) => p.category === cat.id).length;

                  return (
                    <div
                      key={cat.id}
                      onClick={() => handleSelectCategory(cat.id)}
                      className="group bg-white rounded-2xl border border-slate-200/90 p-5 hover:border-blue-300 transition-colors cursor-pointer flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className={`w-10 h-10 rounded-xl ${cat.accentBg} flex items-center justify-center`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-mono font-semibold text-slate-400 tabular-nums">
                            0{idx + 1}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                            {cat.name}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
                            {cat.description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-500 tabular-nums">
                          <strong className="text-slate-900 font-mono font-bold">{count}</strong> tempat
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                          <span>Kelola</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* LEVEL 2: PILIH WILAYAH JAKARTA */}
          {placeNavLevel === 'regions' && selectedCategory && selectedCategory !== 'all' && (
            <div className="space-y-5">
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                    <button
                      type="button"
                      onClick={handleBackToCategories}
                      className="hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      Dashboard
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    <button
                      type="button"
                      onClick={handleBackToCategories}
                      className="hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      Kelola Tempat
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-blue-600 font-semibold">{currentCategoryMeta.name}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleBackToCategories}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 bg-slate-100 hover:bg-slate-200/70 py-1.5 px-3 rounded-xl transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali ke Kategori</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-3.5">
                    <div className={`w-11 h-11 rounded-xl ${currentCategoryMeta.accentBg} flex items-center justify-center shrink-0`}>
                      {React.createElement(currentCategoryMeta.icon, { className: 'w-5 h-5' })}
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                        Kelola {currentCategoryMeta.name}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5 max-w-xl">
                        {currentCategoryMeta.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAddPlaceModal(selectedCategory)}
                    className="px-4 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah {currentCategoryMeta.name}</span>
                  </button>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-blue-600" />
                    <span>Total {currentCategoryMeta.name}:</span>
                    <strong className="text-slate-900 font-mono tabular-nums font-bold">
                      {places.filter((p) => p.category === selectedCategory).length} tempat
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectRegion('Semua Wilayah')}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Lihat Seluruh 5 Wilayah Sekaligus</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 5 Jakarta Regions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {FIVE_REGIONS.map((regItem) => {
                  const countInRegion = places.filter(
                    (p) => p.category === selectedCategory && p.region === regItem.region
                  ).length;

                  return (
                    <div
                      key={regItem.region}
                      onClick={() => handleSelectRegion(regItem.region)}
                      className="group bg-white rounded-2xl border border-slate-200/90 p-5 hover:border-blue-300 transition-colors cursor-pointer flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-mono font-bold text-xs">
                            {regItem.code}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            DKI Jakarta
                          </span>
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                            {regItem.region}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {regItem.desc}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-slate-900 tabular-nums">
                          {countInRegion} tempat
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                          <span>Buka Daftar</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* LEVEL 3: DAFTAR TEMPAT */}
          {placeNavLevel === 'list' && selectedCategory && (
            <div className="space-y-5">
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium flex-wrap">
                    <button
                      type="button"
                      onClick={handleBackToCategories}
                      className="hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      Dashboard
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    <button
                      type="button"
                      onClick={handleBackToCategories}
                      className="hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      Kelola Tempat
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    <button
                      type="button"
                      onClick={handleBackToRegions}
                      className="hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      {currentCategoryMeta.name}
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-blue-600 font-semibold">{selectedRegion}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleBackToRegions}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 bg-slate-100 hover:bg-slate-200/70 py-1.5 px-3 rounded-xl transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{selectedCategory === 'all' ? 'Kembali ke Kategori' : 'Kembali ke Wilayah'}</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                      Daftar {currentCategoryMeta.name} — {selectedRegion}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Menampilkan <strong className="text-slate-700 font-mono tabular-nums">{filteredPlacesInView.length}</strong> tempat terdaftar.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAddPlaceModal(
                      selectedCategory,
                      selectedRegion !== 'Semua Wilayah' ? selectedRegion : 'Jakarta Pusat'
                    )}
                    className="px-4 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Tempat Baru</span>
                  </button>
                </div>

                {/* Filter and Search Toolbar */}
                <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      placeholder="Cari nama tempat atau alamat..."
                      className="w-full pl-9 pr-8 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-slate-50/70 focus:bg-white"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                        aria-label="Hapus pencarian"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="sm:col-span-4">
                    <select
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value as any);
                        setCurrentPage(1);
                      }}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none bg-slate-50/70 font-medium cursor-pointer"
                    >
                      <option value="all">Semua Status Publikasi</option>
                      <option value="published">Hanya Published</option>
                      <option value="draft">Hanya Draft</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <select
                      value={sortOption}
                      onChange={(e) => setSortOption(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none bg-slate-50/70 font-medium cursor-pointer"
                    >
                      <option value="name-asc">Nama (A - Z)</option>
                      <option value="name-desc">Nama (Z - A)</option>
                      <option value="rating-desc">Rating Tertinggi</option>
                      <option value="newest">Terbaru Ditambahkan</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Places Table */}
              <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
                {paginatedPlaces.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-[11px]">
                        <tr>
                          <th className="px-3.5 py-3 w-12 text-center font-mono">No.</th>
                          <th className="px-3.5 py-3 w-16">Foto</th>
                          <th className="px-4 py-3">Nama Tempat</th>
                          <th className="px-4 py-3">Alamat</th>
                          <th className="px-3.5 py-3">Wilayah</th>
                          <th className="px-3.5 py-3">Status</th>
                          <th className="px-3.5 py-3">Diperbarui</th>
                          <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paginatedPlaces.map((place, idx) => {
                          const itemNumber = (currentPage - 1) * pageSize + idx + 1;
                          const isDraft = place.publicationStatus === 'draft';

                          return (
                            <tr key={place.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="px-3.5 py-3 text-center text-slate-400 font-mono tabular-nums font-medium text-xs">
                                {itemNumber}
                              </td>

                              <td className="px-3.5 py-3">
                                <img
                                  src={place.imageUrl}
                                  alt={place.name}
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    if (e.currentTarget.src !== TEBET_ECO_PARK_IMAGE) {
                                      e.currentTarget.src = TEBET_ECO_PARK_IMAGE;
                                    }
                                  }}
                                  className="w-11 h-11 rounded-xl object-cover bg-slate-100 shrink-0 border border-slate-200"
                                />
                              </td>

                              <td className="px-4 py-3">
                                <div className="font-bold text-slate-900 text-xs line-clamp-1">{place.name}</div>
                                <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400">
                                  <span className="font-mono">{place.id}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-blue-600 font-medium capitalize">{place.category}</span>
                                </div>
                              </td>

                              <td className="px-4 py-3 max-w-[220px]">
                                <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                                  {place.address}
                                </p>
                              </td>

                              <td className="px-3.5 py-3 whitespace-nowrap text-xs text-slate-700 font-medium">
                                {place.region}
                              </td>

                              <td className="px-3.5 py-3 whitespace-nowrap">
                                {isDraft ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                                    <Clock3 className="w-3.5 h-3.5 text-amber-600" />
                                    <span>Draft</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Published</span>
                                  </span>
                                )}
                              </td>

                              <td className="px-3.5 py-3 whitespace-nowrap text-slate-500 font-mono tabular-nums text-[11px]">
                                {place.createdAt || '2026-03-24'}
                              </td>

                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openPlaceDetail(place.id)}
                                    className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                                    title="Lihat Detail Halaman"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEditPlaceModal(place)}
                                    className="p-1.5 text-slate-400 hover:text-amber-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                                    title="Edit Data Tempat"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPlaceToDelete(place)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                                    title="Hapus Tempat"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="py-16 text-center px-4 space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Belum Ada Tempat yang Sesuai
                    </h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      {searchQuery
                        ? `Tidak ditemukan hasil pencarian untuk "${searchQuery}". Silakan coba kata kunci lain.`
                        : `Belum ada data ${currentCategoryMeta.name.toLowerCase()} di ${selectedRegion}. Tambahkan tempat pertama sekarang!`}
                    </p>
                    <button
                      type="button"
                      onClick={() => openAddPlaceModal(
                        selectedCategory,
                        selectedRegion !== 'Semua Wilayah' ? selectedRegion : 'Jakarta Pusat'
                      )}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold rounded-xl transition-colors mt-2 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Tempat Pertama</span>
                    </button>
                  </div>
                )}

                {/* Table Footer / Pagination */}
                {filteredPlacesInView.length > 0 && (
                  <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                    <div>
                      Menampilkan <strong className="text-slate-900 font-mono tabular-nums">{(currentPage - 1) * pageSize + 1}</strong> –{' '}
                      <strong className="text-slate-900 font-mono tabular-nums">
                        {Math.min(currentPage * pageSize, filteredPlacesInView.length)}
                      </strong>{' '}
                      dari <strong className="text-slate-900 font-mono tabular-nums">{filteredPlacesInView.length}</strong> tempat
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          disabled={currentPage === 1}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="px-2 text-xs font-mono tabular-nums font-semibold text-slate-700">
                          {currentPage} / {totalPages}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          disabled={currentPage === totalPages}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: KELOLA KATEGORI                                                    */}
      {/* ========================================================================= */}
      {activeAdminTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 space-y-4 h-fit">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {editingCategoryId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {editingCategoryId
                    ? `Perbarui nama atau deskripsi kategori (${editingCategoryId}).`
                    : 'Tambahkan klasifikasi fasilitas publik baru ke database Neon.'}
                </p>
              </div>
              {editingCategoryId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategoryId(null);
                    setNewCatName('');
                    setNewCatDesc('');
                  }}
                  className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
            <form onSubmit={handleAddCategory} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Kategori
                </label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Contoh: Coworking Space"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={3}
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Deskripsi fasilitas yang tercakup..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <button
                type="submit"
                disabled={isSavingCategory}
                className="w-full py-2.5 bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {editingCategoryId ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{isSavingCategory ? 'Menyimpan...' : editingCategoryId ? 'Simpan Perubahan' : 'Simpan Kategori'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Daftar Kategori Terdaftar</h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">{categories.length} kategori</span>
            </div>
            <div className="divide-y divide-slate-100">
              {categories.map((cat) => {
                const count = places.filter((p) => p.category === cat.id).length;
                return (
                  <div key={cat.id} className="p-4 sm:px-5 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-sm text-slate-900">{cat.name}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-[11px] text-slate-400 font-mono">{cat.id}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-[11px] text-blue-600 font-semibold font-mono tabular-nums">
                          {count} tempat
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{cat.description}</p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategoryId(cat.id);
                          setNewCatName(cat.name);
                          setNewCatDesc(cat.description);
                        }}
                        className="p-1.5 text-slate-400 hover:text-amber-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Edit Kategori"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCategoryToDelete(cat)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Hapus Kategori"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MODERASI REVIEW                                                    */}
      {/* ========================================================================= */}
      {activeAdminTab === 'reviews' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Ulasan & Rating Pengunjung
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Moderasi ulasan warga yang tampil di halaman detail lokasi.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-bold text-slate-600">
              {reviews.length} ulasan
            </span>
          </div>
          {reviews.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {reviews.map((r) => {
                const place = places.find((p) => p.id === r.placeId);
                return (
                  <div key={r.id} className="p-4 sm:px-5 flex items-start justify-between gap-4 hover:bg-slate-50/60 transition-colors">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className="font-bold text-slate-900">{r.userName}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-semibold text-blue-600">{place?.name || 'Tempat'}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-[11px] text-slate-400 font-mono">{r.date}</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-500 text-xs">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                          />
                        ))}
                        <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-600 ml-1">
                          {r.rating}.0
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{r.comment}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setReviewToDelete(r.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 shrink-0 transition-colors cursor-pointer"
                      title="Hapus Review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">
              Belum ada ulasan warga untuk dimoderasi.
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: KELOLA PENGGUNA                                                     */}
      {/* ========================================================================= */}
      {activeAdminTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Daftar Akun Pengguna & Admin</h3>
              <p className="text-xs text-slate-500 mt-0.5">Akun terdaftar yang memiliki akses direktori dan reservasi.</p>
            </div>
            <span className="text-xs font-mono tabular-nums font-bold text-slate-600">{users.length} akun</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-[11px]">
                <tr>
                  <th className="px-5 py-3">Nama</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Peran</th>
                  <th className="px-4 py-3">Profesi</th>
                  <th className="px-4 py-3">Favorit</th>
                  <th className="px-4 py-3 text-right">Bergabung</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isCurrentAdmin = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-bold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span>{u.name}</span>
                          {isCurrentAdmin && (
                            <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-md">
                              Anda
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 font-mono text-[11px] whitespace-nowrap">
                        <div>{u.email}</div>
                        {u.phone && (
                          <div className="text-[10px] text-slate-400 mt-0.5">{u.phone}</div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                          u.role === 'admin' ? 'text-blue-700' : 'text-emerald-700'
                        }`}>
                          {u.role === 'admin' ? <ShieldCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                          <span>{u.role === 'admin' ? 'Admin' : 'Pengguna'}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{u.occupation || '-'}</td>
                      <td className="px-4 py-3.5 font-mono tabular-nums font-semibold text-slate-700 whitespace-nowrap">
                        {u.favorites.length} tempat
                      </td>
                      <td className="px-4 py-3.5 text-slate-500 font-mono tabular-nums text-right whitespace-nowrap">{u.createdAt}</td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditUserModal(u)}
                            title={`Edit ${u.name}`}
                            aria-label={`Edit ${u.name}`}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-200 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isCurrentAdmin}
                            onClick={() => !isCurrentAdmin && setUserToDelete(u)}
                            title={isCurrentAdmin ? 'Akun yang sedang aktif tidak dapat dihapus' : `Hapus ${u.name}`}
                            aria-label={`Hapus ${u.name}`}
                            className={`p-2 rounded-lg border border-transparent transition-colors ${
                              isCurrentAdmin
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'text-rose-600 hover:bg-rose-50 hover:border-rose-200 cursor-pointer'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: NOTIFIKASI ADMIN                                                   */}
      {/* ========================================================================= */}
      {activeAdminTab === 'notifications' && (
        <div className="space-y-5">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-1">
                <span>Dashboard</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-blue-600 font-semibold">Pusat Notifikasi</span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                Notifikasi & Moderasi Sistem
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-xl">
                Pantau booking masuk, ulasan warga, draf tempat, serta kirim pengumuman real-time ke pengguna.
              </p>
            </div>

            {unreadNotificationsCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsAsRead}
                className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                <span>Tandai Semua Dibaca</span>
              </button>
            )}
          </div>

          {/* Kirim Notifikasi Real-time ke Pengguna / Admin */}
          <form onSubmit={handleBroadcastNotification} className="bg-white p-5 rounded-2xl border border-slate-200/90 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Kirim Notifikasi / Pengumuman Real-Time</h3>
              <span className="text-[11px] font-medium text-emerald-700">Tersimpan ke Neon DB</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                placeholder="Judul notifikasi..."
                className="sm:col-span-2 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <select
                value={notifTargetRole}
                onChange={(e) => setNotifTargetRole(e.target.value as 'all' | 'user' | 'admin')}
                className="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none bg-white font-medium cursor-pointer"
              >
                <option value="user">Target: Semua Pengguna</option>
                <option value="all">Target: Pengguna & Admin</option>
                <option value="admin">Target: Hanya Admin</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-start">
              <textarea
                rows={2}
                required
                value={notifMessage}
                onChange={(e) => setNotifMessage(e.target.value)}
                placeholder="Isi pesan pengumuman atau info fasilitas terbaru..."
                className="sm:col-span-3 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="space-y-2">
                <select
                  value={notifType}
                  onChange={(e) => setNotifType(e.target.value as 'recommendation' | 'system' | 'place')}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none bg-white font-medium cursor-pointer"
                >
                  <option value="system">Tipe: Sistem</option>
                  <option value="recommendation">Tipe: Rekomendasi</option>
                  <option value="place">Tipe: Info Tempat</option>
                </select>
                <button
                  type="submit"
                  disabled={isSendingNotif}
                  className="w-full py-2 px-3 bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  {isSendingNotif ? 'Mengirim...' : 'Kirim Notifikasi'}
                </button>
              </div>
            </div>
          </form>

          {/* Notifications Feed */}
          <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden divide-y divide-slate-100">
            {notifications.length > 0 ? (
              notifications.map((notif) => {
                const isBooking = notif.type === 'booking';
                const isReview = notif.type === 'review';
                const isPlace = notif.type === 'place';

                const handleOpenRow = () => {
                  if (isBooking) {
                    markNotificationAsRead(notif.id);
                    setActiveAdminTab('bookings');
                    if (notif.linkBookingId) {
                      const target = bookings.find((b) => b.id === notif.linkBookingId);
                      if (target) setSelectedAdminBooking(target);
                    }
                    return;
                  }
                  if (isReview) {
                    markNotificationAsRead(notif.id);
                    setActiveAdminTab('reviews');
                    return;
                  }
                  if (isPlace && notif.linkPlaceId) {
                    markNotificationAsRead(notif.id);
                    openPlaceDetail(notif.linkPlaceId);
                    return;
                  }
                  if (isPlace) {
                    markNotificationAsRead(notif.id);
                    setActiveAdminTab('places');
                    setPlaceNavLevel('list');
                    setSelectedCategory('all');
                    setSelectedRegion('Semua Wilayah');
                    setStatusFilter('draft');
                    return;
                  }
                  openNotificationTarget(notif);
                };

                return (
                  <div
                    key={notif.id}
                    role="button"
                    tabIndex={0}
                    onClick={handleOpenRow}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpenRow();
                      }
                    }}
                    className={`p-5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer focus:outline-none focus:bg-blue-50/50 ${
                      !notif.isRead ? 'bg-blue-50/35 hover:bg-blue-50/60' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xs ${
                          isBooking
                            ? 'bg-teal-100 text-teal-700'
                            : isReview
                            ? 'bg-amber-100 text-amber-700'
                            : isPlace
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {isBooking ? (
                          <Ticket className="w-5 h-5" />
                        ) : isReview ? (
                          <MessageSquare className="w-5 h-5" />
                        ) : isPlace ? (
                          <MapPin className="w-5 h-5" />
                        ) : (
                          <ShieldCheck className="w-5 h-5" />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900">{notif.title}</h4>
                          {!notif.isRead && (
                            <span className="text-[11px] font-bold text-blue-600">
                              · Baru
                            </span>
                          )}
                          <span className="text-[11px] text-slate-400 font-mono">· {notif.time}</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                          {notif.message}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                      {isBooking && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenRow();
                          }}
                          className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <span>Kelola Booking</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {isReview && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenRow();
                          }}
                          className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <span>Moderasi Review</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {isPlace && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenRow();
                          }}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <span>{notif.linkPlaceId ? 'Buka Tempat' : 'Tinjau Draf'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {!notif.isRead ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            markNotificationAsRead(notif.id);
                          }}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Tandai Dibaca
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium px-2 py-1">
                          Dibaca
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notif.id);
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Hapus Notifikasi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-16 text-center px-4 space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Semua Notifikasi Selesai</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Tidak ada ulasan tertunda atau draf yang memerlukan moderasi segera.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB: KELOLA BOOKING (Statistik + Tabel + Aksi + Modal Detail)            */}
      {/* ========================================================================= */}
      {activeAdminTab === 'bookings' && (
        <div className="space-y-5">
          {/* Interactive Booking Status Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <button
              type="button"
              onClick={() => {
                setBookingStatusFilter('all');
                bookingTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }}
              className={`text-left bg-white p-4 rounded-2xl border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
                bookingStatusFilter === 'all'
                  ? 'border-slate-900 ring-2 ring-slate-900/15 shadow-sm'
                  : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                <span>Total</span>
                <Ticket className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1.5 font-mono tabular-nums">
                {bookingStats.total}
              </div>
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                {bookingStatusFilter === 'all' ? 'Semua masuk · Aktif' : 'Semua masuk'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBookingStatusFilter((prev) => (prev === 'belum_dibooking' ? 'all' : 'belum_dibooking'));
                bookingTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }}
              className={`text-left bg-white p-4 rounded-2xl border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
                bookingStatusFilter === 'belum_dibooking'
                  ? 'border-amber-500 ring-2 ring-amber-500/20 shadow-sm'
                  : 'border-amber-200/90 hover:border-amber-400'
              }`}
            >
              <div className="flex items-center justify-between text-amber-800 text-xs font-semibold">
                <span>Belum Dibooking</span>
                <Clock3 className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-extrabold text-amber-900 mt-1.5 font-mono tabular-nums">
                {bookingStats.belumDibooking}
              </div>
              <span className="text-[11px] text-amber-700/80 mt-0.5 block">
                {bookingStatusFilter === 'belum_dibooking' ? 'Filter aktif · Klik reset' : 'Antrean baru'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBookingStatusFilter((prev) => (prev === 'sedang_diproses' ? 'all' : 'sedang_diproses'));
                bookingTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }}
              className={`text-left bg-white p-4 rounded-2xl border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
                bookingStatusFilter === 'sedang_diproses'
                  ? 'border-sky-500 ring-2 ring-sky-500/20 shadow-sm'
                  : 'border-sky-200/90 hover:border-sky-400'
              }`}
            >
              <div className="flex items-center justify-between text-sky-800 text-xs font-semibold">
                <span>Sedang Diproses</span>
                <RefreshCw className="w-4 h-4 text-sky-600" />
              </div>
              <div className="text-2xl font-extrabold text-sky-900 mt-1.5 font-mono tabular-nums">
                {bookingStats.sedangDiproses}
              </div>
              <span className="text-[11px] text-sky-700/80 mt-0.5 block">
                {bookingStatusFilter === 'sedang_diproses' ? 'Filter aktif · Klik reset' : 'Cek kuota'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBookingStatusFilter((prev) => (prev === 'sudah_dibooking' ? 'all' : 'sudah_dibooking'));
                bookingTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }}
              className={`text-left bg-white p-4 rounded-2xl border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
                bookingStatusFilter === 'sudah_dibooking'
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm'
                  : 'border-emerald-200/90 hover:border-emerald-400'
              }`}
            >
              <div className="flex items-center justify-between text-emerald-800 text-xs font-semibold">
                <span>Sudah Dibooking</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-extrabold text-emerald-900 mt-1.5 font-mono tabular-nums">
                {bookingStats.sudahDibooking}
              </div>
              <span className="text-[11px] text-emerald-700/80 mt-0.5 block">
                {bookingStatusFilter === 'sudah_dibooking' ? 'Filter aktif · Klik reset' : 'Tiket aktif'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBookingStatusFilter((prev) => (prev === 'ditolak_batal' ? 'all' : 'ditolak_batal'));
                bookingTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }}
              className={`text-left bg-white p-4 rounded-2xl border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
                bookingStatusFilter === 'ditolak_batal' || bookingStatusFilter === 'ditolak' || bookingStatusFilter === 'dibatalkan'
                  ? 'border-rose-500 ring-2 ring-rose-500/20 shadow-sm'
                  : 'border-rose-200/90 hover:border-rose-400'
              }`}
            >
              <div className="flex items-center justify-between text-rose-800 text-xs font-semibold">
                <span>Ditolak / Batal</span>
                <XCircle className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-2xl font-extrabold text-rose-900 mt-1.5 font-mono tabular-nums">
                {bookingStats.ditolakDibatalkan}
              </div>
              <span className="text-[11px] text-rose-700/80 mt-0.5 block">
                {bookingStatusFilter === 'ditolak_batal' ? 'Filter aktif · Klik reset' : 'Tidak valid'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBookingStatusFilter((prev) => (prev === 'selesai' ? 'all' : 'selesai'));
                bookingTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }}
              className={`text-left bg-white p-4 rounded-2xl border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
                bookingStatusFilter === 'selesai'
                  ? 'border-slate-500 ring-2 ring-slate-500/20 shadow-sm'
                  : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-slate-600 text-xs font-semibold">
                <span>Selesai</span>
                <ShieldCheck className="w-4 h-4 text-slate-500" />
              </div>
              <div className="text-2xl font-extrabold text-slate-800 mt-1.5 font-mono tabular-nums">
                {bookingStats.selesai}
              </div>
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                {bookingStatusFilter === 'selesai' ? 'Filter aktif · Klik reset' : 'Terlaksana'}
              </span>
            </button>
          </div>

          {/* Filter & Pencarian Bar */}
          <div ref={bookingTableRef} className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 space-y-3 scroll-mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="space-y-1 lg:col-span-2">
                <label className="text-[11px] font-bold text-slate-700">Cari Kode / Pemesan / Tempat</label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bookingSearchQuery}
                    onChange={(e) => setBookingSearchQuery(e.target.value)}
                    placeholder="Contoh: JAV-202610, Josee, Perpusnas..."
                    className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Status Booking</label>
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value as 'all' | BookingStatus | 'ditolak_batal')}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none text-slate-900 font-medium cursor-pointer"
                >
                  <option value="all">Semua Status</option>
                  <option value="belum_dibooking">Belum Dibooking</option>
                  <option value="sedang_diproses">Sedang Diproses</option>
                  <option value="sudah_dibooking">Sudah Dibooking</option>
                  <option value="ditolak_batal">Ditolak / Dibatalkan</option>
                  <option value="ditolak">Hanya Ditolak</option>
                  <option value="dibatalkan">Hanya Dibatalkan</option>
                  <option value="selesai">Selesai</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Wilayah</label>
                <select
                  value={bookingRegionFilter}
                  onChange={(e) => setBookingRegionFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none text-slate-900 font-medium cursor-pointer"
                >
                  {JAKARTA_REGIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Tanggal Kunjungan</label>
                <input
                  type="date"
                  value={bookingDateFilter}
                  onChange={(e) => setBookingDateFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none text-slate-900 font-medium"
                />
              </div>
            </div>

            {(bookingSearchQuery || bookingStatusFilter !== 'all' || bookingRegionFilter !== 'Semua Wilayah' || bookingDateFilter) && (
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  Ditemukan <strong className="font-mono tabular-nums text-slate-900">{filteredAdminBookings.length}</strong> dari <span className="font-mono tabular-nums">{bookings.length}</span> permintaan booking.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setBookingSearchQuery('');
                    setBookingStatusFilter('all');
                    setBookingRegionFilter('Semua Wilayah');
                    setBookingCategoryFilter('all');
                    setBookingDateFilter('');
                  }}
                  className="text-blue-600 hover:text-blue-800 font-bold cursor-pointer"
                >
                  Reset Filter
                </button>
              </div>
            )}
          </div>

          {/* Tabel Booking Utama */}
          <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Daftar Reservasi Kunjungan</h3>
                <p className="text-xs text-slate-500">
                  Klik gambar tempat, baris tabel, atau ikon mata untuk melihat detail pemesan
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums font-bold text-slate-600">
                {filteredAdminBookings.length} Permintaan
              </span>
            </div>

            {filteredAdminBookings.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Ticket className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-800">Tidak ada permintaan booking yang cocok</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Silakan sesuaikan kata kunci pencarian atau ubah filter status di atas.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 text-slate-500 font-bold text-[11px] border-b border-slate-200">
                      <th className="py-3 px-4">Kode Booking</th>
                      <th className="py-3 px-4">Pemesan</th>
                      <th className="py-3 px-4">Tempat & Wilayah</th>
                      <th className="py-3 px-4">Jadwal</th>
                      <th className="py-3 px-4">Pengunjung</th>
                      <th className="py-3 px-4">Biaya</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Aksi Kelola</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredAdminBookings.map((bkg) => {
                      return (
                        <tr
                          key={bkg.id}
                          onClick={() => setSelectedAdminBooking(bkg)}
                          className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                        >
                          <td className="py-3.5 px-4 font-mono tabular-nums font-extrabold text-blue-700 whitespace-nowrap">
                            {bkg.bookingCode}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="font-bold text-slate-900 block">{bkg.userName}</span>
                            <span className="text-[11px] text-slate-500 font-mono block">{bkg.userPhone}</span>
                          </td>

                          <td className="py-3.5 px-4 min-w-[230px]">
                            <div className="flex items-center gap-3">
                              <img
                                src={bkg.placeImageUrl || TEBET_ECO_PARK_IMAGE}
                                alt={bkg.placeName}
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.src = TEBET_ECO_PARK_IMAGE;
                                }}
                                className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200/80 hover:scale-105 transition-transform"
                              />
                              <div className="min-w-0">
                                <span className="font-bold text-slate-900 block line-clamp-1 hover:text-blue-700 transition-colors">
                                  {bkg.placeName}
                                </span>
                                <span className="text-[11px] text-slate-500 block capitalize">
                                  {bkg.placeCategory} · {bkg.placeRegion}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="font-semibold text-slate-900 font-mono tabular-nums block">
                              {bkg.visitDate}
                            </span>
                            <span className="text-[11px] text-slate-500 block">{bkg.timeSlot}</span>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="font-bold text-slate-900 font-mono tabular-nums block">{bkg.visitorCount} Orang</span>
                            <span className="text-[11px] text-slate-500 block truncate max-w-[120px]">
                              {bkg.selectedService}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap font-mono tabular-nums font-bold text-emerald-700">
                            {bkg.isFree ? 'Gratis' : `Rp ${bkg.totalPrice.toLocaleString('id-ID')}`}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {(bkg.status === 'belum_dibooking' || bkg.status === 'menunggu_konfirmasi') && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-700">
                                <Clock3 className="w-3.5 h-3.5 text-amber-600" />
                                <span>Belum Dibooking</span>
                              </span>
                            )}
                            {bkg.status === 'sedang_diproses' && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-700">
                                <RefreshCw className="w-3.5 h-3.5 text-sky-600 animate-spin-reverse" />
                                <span>Sedang Diproses</span>
                              </span>
                            )}
                            {(bkg.status === 'sudah_dibooking' || bkg.status === 'dikonfirmasi') && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Sudah Dibooking</span>
                              </span>
                            )}
                            {bkg.status === 'ditolak' && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-700">
                                <XCircle className="w-3.5 h-3.5 text-rose-600" />
                                <span>Ditolak</span>
                              </span>
                            )}
                            {bkg.status === 'dibatalkan' && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-orange-700">
                                <AlertCircle className="w-3.5 h-3.5 text-orange-600" />
                                <span>Dibatalkan</span>
                              </span>
                            )}
                            {bkg.status === 'selesai' && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                                <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                                <span>Selesai</span>
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedAdminBooking(bkg)}
                                className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                                title="Lihat Detail Lengkap & Alasan Pemesan"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {(bkg.status === 'belum_dibooking' || bkg.status === 'menunggu_konfirmasi') && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBookingActionModal({ type: 'process', booking: bkg });
                                      setAdminActionNote('Admin sedang memverifikasi kuota tempat dan ketersediaan slot.');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 font-bold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    title="Tandai Sedang Diproses"
                                  >
                                    <RefreshCw className="w-3 h-3" />
                                    <span>Proses</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBookingActionModal({ type: 'approve', booking: bkg });
                                      setAdminActionNote('');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    title="Setujui dan tandai Sudah Dibooking"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Sudah Dibooking</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBookingActionModal({ type: 'reject', booking: bkg });
                                      setRejectionReasonInput('');
                                    }}
                                    className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    title="Tolak Permintaan Booking"
                                  >
                                    <X className="w-3 h-3" />
                                    <span>Tolak</span>
                                  </button>
                                </>
                              )}

                              {bkg.status === 'sedang_diproses' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBookingActionModal({ type: 'approve', booking: bkg });
                                      setAdminActionNote('');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    title="Setujui dan tandai Sudah Dibooking"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Sudah Dibooking</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBookingActionModal({ type: 'mark_pending', booking: bkg });
                                      setAdminActionNote('Kembalikan status ke antrean Belum Dibooking.');
                                    }}
                                    className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    title="Kembalikan ke antrean Belum Dibooking"
                                  >
                                    <Clock3 className="w-3 h-3" />
                                    <span>Belum Dibooking</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBookingActionModal({ type: 'reject', booking: bkg });
                                      setRejectionReasonInput('');
                                    }}
                                    className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    title="Tolak Permintaan Booking"
                                  >
                                    <X className="w-3 h-3" />
                                    <span>Tolak</span>
                                  </button>
                                </>
                              )}

                              {(bkg.status === 'sudah_dibooking' || bkg.status === 'dikonfirmasi') && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBookingActionModal({ type: 'complete', booking: bkg });
                                      setAdminActionNote('Kunjungan pemesan telah hadir dan terlaksana.');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    title="Tandai Kunjungan Selesai"
                                  >
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    <span>Selesai</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBookingActionModal({ type: 'cancel', booking: bkg });
                                      setAdminActionNote('');
                                    }}
                                    className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition-colors cursor-pointer"
                                    title="Batalkan Booking"
                                  >
                                    <span>Batal</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Diagram Crypto Biaya Bulanan & Jadwal Pembayaran */}
          <AdminRevenueCryptoChart
            bookings={bookings}
            onSelectBooking={(bkg) => setSelectedAdminBooking(bkg)}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: PENGATURAN ADMIN & AKUN                                            */}
      {/* ========================================================================= */}
      {activeAdminTab === 'settings' && (
        <div className="space-y-6">
          <div id="admin-account-settings" className="space-y-5 scroll-mt-6">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
              <h2 className="text-lg font-extrabold text-[#0B2545] tracking-tight">
                Pengaturan Panel & Akun Administrator
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Kelola informasi akun pengelola, pratinjau halaman publik, dan pemeliharaan data sampel.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#15803D] text-white font-bold text-lg flex items-center justify-center shrink-0">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#0B2545] truncate">{currentUser.name}</h3>
                    <p className="text-xs text-slate-500 font-mono truncate">{currentUser.email}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigatePage('profile')}
                    className="px-4 py-2 bg-[#0F766E] hover:bg-[#0D635C] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    Ubah Kata Sandi & Profil
                  </button>
                  <button
                    type="button"
                    onClick={() => navigatePage('home')}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    Lihat Beranda Publik
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-2xs">
                <div>
                  <h3 className="text-sm font-bold text-[#0B2545]">Pemeliharaan Data Sampel</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Kembalikan data tempat, kategori, dan ulasan ke koleksi bawaan Javera jika diperlukan saat pengujian atau kurasi ulang.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={resetAllDataToDefault}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset ke Data Sampel Awal</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <AdminMyWorkspace
            currentUser={currentUser}
            onNavigateTab={handleSidebarSelect}
            onFocusAccountSettings={() => {
              document.getElementById('admin-account-settings')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
              });
            }}
          />
        </div>
      )}

        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL ADMIN 1: DETAIL BOOKING LENGKAP & RIWAYAT STATUS                     */}
      {/* ========================================================================= */}
      {selectedAdminBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 bg-gradient-to-r from-blue-700 to-teal-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Ticket className="w-5 h-5 text-emerald-300" />
                <div>
                  <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider block">
                    Detail Data Booking
                  </span>
                  <h3 className="text-base font-bold text-white">
                    {selectedAdminBooking.placeName}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAdminBooking(null)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[11px] text-slate-400 font-medium block">Kode Booking:</span>
                  <span className="text-lg font-mono font-extrabold text-blue-700">
                    {selectedAdminBooking.bookingCode}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-slate-400 font-medium block">Status Saat Ini:</span>
                  <span className="font-bold text-slate-900 capitalize">
                    {selectedAdminBooking.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Data Table Pemesan & Tempat */}
              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div>
                  <span className="text-slate-500 block">Nama Pemesan:</span>
                  <span className="font-semibold text-slate-900">{selectedAdminBooking.userName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Nomor HP / WhatsApp:</span>
                  <span className="font-semibold text-slate-900 font-mono">{selectedAdminBooking.userPhone}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Umur & Jenis Kelamin:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedAdminBooking.userAge ? `${selectedAdminBooking.userAge} Tahun` : '-'} • {selectedAdminBooking.userGender || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Alamat Gmail:</span>
                  <span className="font-semibold text-slate-900 break-all">{selectedAdminBooking.userEmail}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Layanan Terpilih:</span>
                  <span className="font-semibold text-slate-900">{selectedAdminBooking.selectedService}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Tanggal Kunjungan:</span>
                  <span className="font-semibold text-slate-900">{selectedAdminBooking.visitDate}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Sesi Jam:</span>
                  <span className="font-semibold text-slate-900">{selectedAdminBooking.timeSlot}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Jumlah Pengunjung:</span>
                  <span className="font-semibold text-slate-900">{selectedAdminBooking.visitorCount} Orang</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Jarak & Metode Bayar:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedAdminBooking.distanceKm !== undefined ? `${selectedAdminBooking.distanceKm} km · ` : ''}
                    {selectedAdminBooking.paymentMethod || (selectedAdminBooking.isFree ? 'Gratis' : 'Transfer / QRIS')}
                  </span>
                  {selectedAdminBooking.paymentProvider && (
                    <span className="text-[11px] text-slate-500 block">{selectedAdminBooking.paymentProvider}</span>
                  )}
                </div>
                <div>
                  <span className="text-slate-500 block">Total Biaya:</span>
                  <span className="font-bold text-emerald-700 font-mono">
                    {selectedAdminBooking.isFree ? 'Gratis' : `Rp ${selectedAdminBooking.totalPrice.toLocaleString('id-ID')}`}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block">Rute & Alamat Tempat:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedAdminBooking.originRegion ? `${selectedAdminBooking.originRegion} → ` : ''}
                    {selectedAdminBooking.placeAddress} ({selectedAdminBooking.placeRegion})
                  </span>
                </div>
              </div>

              {/* Alasan Memilih Tempat */}
              <div className="p-3.5 bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-200/80 rounded-2xl space-y-1">
                <div className="flex items-center gap-1.5 text-teal-800 font-bold text-[11px]">
                  <Compass className="w-3.5 h-3.5 text-teal-600" />
                  <span>Mengapa Pemesan Memilih Tempat Ini (Alasan & Tujuan):</span>
                </div>
                <p className="text-slate-800 font-medium italic text-xs leading-relaxed">
                  &ldquo;{selectedAdminBooking.bookingReason || 'Tidak ada alasan khusus yang dicantumkan.'}&rdquo;
                </p>
              </div>

              {selectedAdminBooking.notes && (
                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl">
                  <strong>Catatan Tambahan dari Pemesan:</strong> {selectedAdminBooking.notes}
                </div>
              )}

              {selectedAdminBooking.rejectionReason && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-900">
                  <strong>Alasan Penolakan:</strong> {selectedAdminBooking.rejectionReason}
                </div>
              )}

              {/* Status Audit Timeline */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                  Riwayat Perubahan Status (Audit Trail)
                </h4>
                <div className="space-y-1.5">
                  {(selectedAdminBooking.statusHistory || []).map((hist, i) => (
                    <div key={i} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                      <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-700 font-bold text-[9px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{hist.status.replace('_', ' ').toUpperCase()}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(hist.timestamp).toLocaleString('id-ID')}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600">Pelaku: {hist.updatedBy}</p>
                        {hist.note && <p className="text-[11px] text-slate-500 italic mt-0.5">&ldquo;{hist.note}&rdquo;</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons Toolbar in Modal 1 */}
              <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(selectedAdminBooking.status === 'belum_dibooking' || selectedAdminBooking.status === 'menunggu_konfirmasi') && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedAdminBooking;
                          setSelectedAdminBooking(null);
                          setBookingActionModal({ type: 'process', booking: target });
                          setAdminActionNote('Admin sedang memverifikasi kuota tempat dan ketersediaan slot.');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Tandai Sedang Diproses</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedAdminBooking;
                          setSelectedAdminBooking(null);
                          setBookingActionModal({ type: 'approve', booking: target });
                          setAdminActionNote('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
                      >
                        <Check className="w-3 h-3" />
                        <span>Tandai Sudah Dibooking</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedAdminBooking;
                          setSelectedAdminBooking(null);
                          setBookingActionModal({ type: 'reject', booking: target });
                          setRejectionReasonInput('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        <span>Tolak</span>
                      </button>
                    </>
                  )}

                  {selectedAdminBooking.status === 'sedang_diproses' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedAdminBooking;
                          setSelectedAdminBooking(null);
                          setBookingActionModal({ type: 'approve', booking: target });
                          setAdminActionNote('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
                      >
                        <Check className="w-3 h-3" />
                        <span>Tandai Sudah Dibooking</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedAdminBooking;
                          setSelectedAdminBooking(null);
                          setBookingActionModal({ type: 'mark_pending', booking: target });
                          setAdminActionNote('Kembalikan ke status Belum Dibooking.');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Clock3 className="w-3 h-3" />
                        <span>Belum Dibooking</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedAdminBooking;
                          setSelectedAdminBooking(null);
                          setBookingActionModal({ type: 'reject', booking: target });
                          setRejectionReasonInput('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        <span>Tolak</span>
                      </button>
                    </>
                  )}

                  {(selectedAdminBooking.status === 'sudah_dibooking' || selectedAdminBooking.status === 'dikonfirmasi') && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedAdminBooking;
                          setSelectedAdminBooking(null);
                          setBookingActionModal({ type: 'complete', booking: target });
                          setAdminActionNote('Kunjungan pemesan telah hadir dan terlaksana.');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3 h-3" />
                        <span>Tandai Selesai</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedAdminBooking;
                          setSelectedAdminBooking(null);
                          setBookingActionModal({ type: 'cancel', booking: target });
                          setAdminActionNote('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
                      >
                        <span>Batalkan</span>
                      </button>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedAdminBooking(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL ADMIN 2: ACTION CONFIRMATION (PROCESS / APPROVE / REJECT / ETC)     */}
      {/* ========================================================================= */}
      {bookingActionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto ${
              bookingActionModal.type === 'process'
                ? 'bg-sky-100 text-sky-600'
                : bookingActionModal.type === 'approve'
                ? 'bg-emerald-100 text-emerald-600'
                : bookingActionModal.type === 'mark_pending'
                ? 'bg-amber-100 text-amber-700'
                : bookingActionModal.type === 'reject'
                ? 'bg-rose-100 text-rose-600'
                : 'bg-blue-100 text-blue-600'
            }`}>
              {bookingActionModal.type === 'process' && <RefreshCw className="w-6 h-6 animate-spin-reverse" />}
              {bookingActionModal.type === 'approve' && <CheckCircle2 className="w-6 h-6" />}
              {bookingActionModal.type === 'mark_pending' && <Clock3 className="w-6 h-6" />}
              {bookingActionModal.type === 'reject' && <X className="w-6 h-6" />}
              {bookingActionModal.type === 'complete' && <CheckCircle2 className="w-6 h-6" />}
              {bookingActionModal.type === 'cancel' && <AlertTriangle className="w-6 h-6" />}
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                {bookingActionModal.type === 'process' && 'Tandai Booking Sedang Diproses'}
                {bookingActionModal.type === 'approve' && 'Konfirmasi Booking (Sudah Dibooking)'}
                {bookingActionModal.type === 'mark_pending' && 'Kembalikan ke Antrean Belum Dibooking'}
                {bookingActionModal.type === 'reject' && 'Tolak Permintaan Booking'}
                {bookingActionModal.type === 'complete' && 'Tandai Kunjungan Selesai'}
                {bookingActionModal.type === 'cancel' && 'Batalkan Reservasi Booking'}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Kode Booking: <strong>{bookingActionModal.booking.bookingCode}</strong> ({bookingActionModal.booking.userName}) di <strong>{bookingActionModal.booking.placeName}</strong>
              </p>
            </div>

            {/* Input reason if reject */}
            {bookingActionModal.type === 'reject' ? (
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-800">
                  Alasan Penolakan (Wajib Diisi):
                </label>
                <textarea
                  rows={3}
                  required
                  value={rejectionReasonInput}
                  onChange={(e) => setRejectionReasonInput(e.target.value)}
                  placeholder="Contoh: Kuota sesi sudah penuh, kawasan sedang renovasi darurat..."
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-slate-900 font-medium"
                />
              </div>
            ) : (
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-800">
                  Catatan Admin (Opsional):
                </label>
                <input
                  type="text"
                  value={adminActionNote}
                  onChange={(e) => setAdminActionNote(e.target.value)}
                  placeholder="Contoh: Kuota diverifikasi, meja dipersiapkan, tiket aktif..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 font-medium"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setBookingActionModal(null)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const b = bookingActionModal.booking;
                  if (bookingActionModal.type === 'process') {
                    updateBookingStatus(b.id, 'sedang_diproses', adminActionNote.trim() || undefined, adminActionNote.trim() || undefined);
                  } else if (bookingActionModal.type === 'approve') {
                    updateBookingStatus(b.id, 'sudah_dibooking', adminActionNote.trim() || undefined, adminActionNote.trim() || undefined);
                  } else if (bookingActionModal.type === 'mark_pending') {
                    updateBookingStatus(b.id, 'belum_dibooking', adminActionNote.trim() || undefined, adminActionNote.trim() || undefined);
                  } else if (bookingActionModal.type === 'reject') {
                    if (!rejectionReasonInput.trim()) {
                      showToast('Alasan penolakan wajib diisi.', 'warning');
                      return;
                    }
                    updateBookingStatus(b.id, 'ditolak', undefined, undefined, rejectionReasonInput.trim());
                  } else if (bookingActionModal.type === 'complete') {
                    updateBookingStatus(b.id, 'selesai', adminActionNote.trim() || undefined);
                  } else if (bookingActionModal.type === 'cancel') {
                    cancelBooking(b.id, adminActionNote.trim() || undefined);
                  }
                  setBookingActionModal(null);
                }}
                className={`py-2.5 px-4 rounded-xl text-xs font-bold text-white transition-colors cursor-pointer shadow-sm ${
                  bookingActionModal.type === 'process'
                    ? 'bg-sky-600 hover:bg-sky-700'
                    : bookingActionModal.type === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : bookingActionModal.type === 'mark_pending'
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : bookingActionModal.type === 'reject'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-[#15803D] hover:bg-[#166534]'
                }`}
              >
                {bookingActionModal.type === 'process' && 'Tandai Sedang Diproses'}
                {bookingActionModal.type === 'approve' && 'Tandai Sudah Dibooking'}
                {bookingActionModal.type === 'mark_pending' && 'Tandai Belum Dibooking'}
                {bookingActionModal.type === 'reject' && 'Kirim Penolakan'}
                {bookingActionModal.type === 'complete' && 'Tandai Selesai'}
                {bookingActionModal.type === 'cancel' && 'Ya, Batalkan'}
              </button>
            </div>
          </div>
        </div>
      )}


      {/* ========================================================================= */}
      {/* MODAL DIALOG: DELETE PLACE CONFIRMATION                                   */}
      {/* ========================================================================= */}
      {placeToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Hapus Data Tempat?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Apakah Anda yakin ingin menghapus <strong>&ldquo;{placeToDelete.name}&rdquo;</strong>? Tindakan ini akan menghapus data tempat dari direktori publik dan ulasan terkait.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPlaceToDelete(null)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white transition-colors cursor-pointer shadow-sm shadow-rose-600/20"
              >
                Hapus Tempat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL DIALOG: DELETE CATEGORY CONFIRMATION                                */}
      {/* ========================================================================= */}
      {categoryToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Hapus Kategori?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Apakah Anda yakin ingin menghapus kategori <strong>&ldquo;{categoryToDelete.name}&rdquo;</strong> dari daftar direktori?
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCategoryToDelete(null)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCategory(categoryToDelete.id);
                  setCategoryToDelete(null);
                }}
                className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Hapus Kategori
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL DIALOG: DELETE REVIEW CONFIRMATION                                  */}
      {/* ========================================================================= */}
      {reviewToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Hapus Ulasan Pengunjung?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ulasan yang dihapus akan hilang secara permanen dari halaman tempat terkait.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReviewToDelete(null)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteReview(reviewToDelete);
                  setReviewToDelete(null);
                }}
                className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Hapus Ulasan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL FORM: TAMBAH & EDIT TEMPAT (Responsive)                            */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  {editingPlaceId ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {editingPlaceId ? 'Edit Data Tempat' : 'Tambah Tempat Publik Baru'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {formCategory.toUpperCase()} • {formRegion}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                aria-label="Tutup Form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePlace} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Row 1: Nama & Status Publikasi */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Tempat Publik *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Contoh: Taman Ria Rio Pulo Gadung"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status Publikasi *
                  </label>
                  <select
                    value={formPublicationStatus}
                    onChange={(e) => setFormPublicationStatus(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none cursor-pointer font-semibold bg-white"
                  >
                    <option value="published">Published (Tayang)</option>
                    <option value="draft">Draft (Disimpan Internal)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Kategori & Wilayah (Auto-selected from flow) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kategori Tempat *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as CategoryId)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none cursor-pointer capitalize bg-white font-medium"
                  >
                    {dynamicCategoriesMeta.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Wilayah Jakarta *
                  </label>
                  <select
                    value={formRegion}
                    onChange={(e) => setFormRegion(e.target.value as JakartaRegion)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none cursor-pointer bg-white font-medium"
                  >
                    {FIVE_REGIONS.map((r) => (
                      <option key={r.region} value={r.region}>{r.region}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Biaya & Label Harga */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kategori Biaya
                  </label>
                  <select
                    value={formPriceCat}
                    onChange={(e) => {
                      const val = e.target.value as any;
                      setFormPriceCat(val);
                      if (val === 'gratis') setFormPriceLabel('Gratis 100%');
                      if (val === 'terjangkau') setFormPriceLabel('Rp 5.000 / orang');
                      if (val === 'berbayar') setFormPriceLabel('Mulai Rp 25.000');
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none cursor-pointer bg-white font-medium"
                  >
                    <option value="gratis">Gratis (100% Bebas Biaya)</option>
                    <option value="terjangkau">Terjangkau (&lt; Rp 25.000)</option>
                    <option value="berbayar">Berbayar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Keterangan Tiket / Biaya
                  </label>
                  <input
                    type="text"
                    value={formPriceLabel}
                    onChange={(e) => setFormPriceLabel(e.target.value)}
                    placeholder="Contoh: Fasilitas Terbuka / Gratis"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 4: Alamat & Jam Operasional */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Alamat Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    placeholder="Jl. Pulo Mas Utara, Kayu Putih..."
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Jam Operasional
                  </label>
                  <input
                    type="text"
                    value={formOpeningHours}
                    onChange={(e) => setFormOpeningHours(e.target.value)}
                    placeholder="Contoh: 06:00 - 18:00 WIB"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 5: Panduan Transportasi */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Panduan Transportasi Publik (MRT / KRL / Transjakarta)
                </label>
                <input
                  type="text"
                  value={formTransit}
                  onChange={(e) => setFormTransit(e.target.value)}
                  placeholder="Contoh: 5 menit dari Halte Transjakarta Pulo Mas"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              {/* Row 6: Koordinat & Maps URL */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formLat}
                    onChange={(e) => setFormLat(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formLng}
                    onChange={(e) => setFormLng(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    URL Google Maps
                  </label>
                  <input
                    type="text"
                    value={formMapsUrl}
                    onChange={(e) => setFormMapsUrl(e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 7: Foto URL & Presets */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Foto Utama Tempat (URL Gambar) *
                </label>
                <input
                  type="text"
                  required
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none mb-2"
                />
                <div className="flex items-center gap-2 overflow-x-auto text-[11px] text-slate-500 pb-1">
                  <span className="font-semibold text-slate-600">Preset Foto Cepat:</span>
                  <button
                    type="button"
                    onClick={() => setFormImageUrl(TEBET_ECO_PARK_IMAGE)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Taman Hijau
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormImageUrl(PERPUSNAS_IMAGE)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Perpustakaan
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormImageUrl(MBLOC_IMAGE)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Ruang Kreatif
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormImageUrl(HERO_IMAGE)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Monas / Heritage
                  </button>
                </div>
              </div>

              {/* Row 8: Deskripsi */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Deskripsi Lengkap *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Jelaskan fasilitas, kenyamanan, suasana, dan keunggulan tempat ini..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              {/* Row 9: Tips */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tips untuk Pengunjung
                </label>
                <input
                  type="text"
                  value={formTips}
                  onChange={(e) => setFormTips(e.target.value)}
                  placeholder="Contoh: Datang pagi hari untuk suasana yang lebih sejuk..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              {/* Row 10: Fasilitas */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Fasilitas yang Tersedia
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {FACILITY_LIST.map((fac) => (
                    <label key={fac} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formFacilities.includes(fac)}
                        onChange={() => handleFacilityCheckbox(fac)}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span>{fac}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Row 11: Pengaturan Booking & Jadwal Kunjungan */}
              <div className="pt-4 border-t border-slate-200/80 space-y-3.5">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/40 border border-emerald-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Ticket className="w-5 h-5 text-emerald-600" />
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">
                          Fitur Booking & Reservasi Tempat
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Aktifkan jika tempat ini memerlukan pendaftaran/reservasi slot atau kuota pengunjung
                        </span>
                      </div>
                    </div>

                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formIsBookingAvailable}
                        onChange={(e) => setFormIsBookingAvailable(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
                    </label>
                  </div>

                  {formIsBookingAvailable && (
                    <div className="mt-4 pt-4 border-t border-emerald-200/80 space-y-3 animate-in fade-in duration-150">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Jenis Layanan / Kunjungan *
                          </label>
                          <input
                            type="text"
                            value={formBookingServiceType}
                            onChange={(e) => setFormBookingServiceType(e.target.value)}
                            placeholder="Contoh: Sesi Kunjungan Reguler & Loker"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Kapasitas Maksimal Per Sesi (Orang) *
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={500}
                            value={formBookingCapacity}
                            onChange={(e) => setFormBookingCapacity(parseInt(e.target.value) || 1)}
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Biaya Reservasi Per Orang (Rp)  —  0 untuk Gratis
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={1000}
                            value={formBookingPrice}
                            onChange={(e) => setFormBookingPrice(parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Daftar Sesi Jam Kunjungan (Pisahkan dengan koma)
                          </label>
                          <input
                            type="text"
                            value={formBookingSlots}
                            onChange={(e) => setFormBookingSlots(e.target.value)}
                            placeholder="09:00 - 11:30 WIB, 13:00 - 15:30 WIB"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Aturan & Ketentuan Kunjungan
                          </label>
                          <input
                            type="text"
                            value={formBookingGuidelines}
                            onChange={(e) => setFormBookingGuidelines(e.target.value)}
                            placeholder="Contoh: Datang 10 menit lebih awal..."
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Kebijakan Pembatalan
                          </label>
                          <input
                            type="text"
                            value={formBookingCancellation}
                            onChange={(e) => setFormBookingCancellation(e.target.value)}
                            placeholder="Contoh: Pembatalan gratis s.d 2 jam sebelum sesi"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Form Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingPlace}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {isSavingPlace ? 'Menyimpan...' : editingPlaceId ? 'Simpan Perubahan' : 'Terbitkan Tempat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL FORM: EDIT DATA PENGGUNA                                            */}
      {/* ========================================================================= */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto"
          onClick={() => !isSavingUser && setEditingUser(null)}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Edit Data Pengguna</h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Bergabung {editingUser.createdAt} • {editingUser.favorites.length} favorit
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSavingUser}
                onClick={() => setEditingUser(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer disabled:opacity-50"
                aria-label="Tutup modal edit pengguna"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              {userFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{userFormError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={userFormName}
                  onChange={(e) => setUserFormName(e.target.value)}
                  placeholder="Nama lengkap pengguna"
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={userFormEmail}
                  onChange={(e) => setUserFormEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Peran Akun *
                  </label>
                  <select
                    value={userFormRole}
                    disabled={editingUser.id === currentUser?.id}
                    onChange={(e) => setUserFormRole(e.target.value as 'user' | 'admin')}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-semibold text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <option value="user">Pengguna</option>
                    <option value="admin">Admin</option>
                  </select>
                  {editingUser.id === currentUser?.id && (
                    <p className="text-[10px] text-slate-500 mt-1">
                      Peran akun admin yang sedang login tidak dapat diturunkan.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    value={userFormPhone}
                    onChange={(e) => setUserFormPhone(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Profesi / Pekerjaan
                </label>
                <input
                  type="text"
                  value={userFormOccupation}
                  onChange={(e) => setUserFormOccupation(e.target.value)}
                  placeholder="Contoh: Mahasiswa, Karyawan Swasta, Masyarakat Umum"
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isSavingUser}
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingUser}
                  className="px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-xs font-bold text-white shadow-sm transition-colors cursor-pointer"
                >
                  {isSavingUser ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL DIALOG: DELETE USER CONFIRMATION                                    */}
      {/* ========================================================================= */}
      {userToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => !isDeletingUser && setUserToDelete(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">
                Hapus Akun Pengguna?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Apakah Anda yakin ingin menghapus akun{' '}
                <strong className="text-slate-800">&ldquo;{userToDelete.name}&rdquo;</strong>{' '}
                (<span className="font-mono text-[11px]">{userToDelete.email}</span>)?
              </p>
              <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2">
                Akun yang masih memiliki riwayat reservasi/booking akan terlindungi dan tidak dapat dihapus demi menjaga integritas data.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={isDeletingUser}
                onClick={() => setUserToDelete(null)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeletingUser}
                onClick={handleConfirmDeleteUser}
                className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-xs font-bold text-white transition-colors cursor-pointer shadow-sm shadow-rose-600/20"
              >
                {isDeletingUser ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
