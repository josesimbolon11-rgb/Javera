import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  Place,
  CategoryInfo,
  Review,
  User,
  FilterState,
  AdminNotification,
  BookingRecord,
  BookingStatus,
} from '../types';
import {
  INITIAL_PLACES,
  CATEGORIES as DEFAULT_CATEGORIES,
  INITIAL_REVIEWS,
  INITIAL_USERS,
  INITIAL_BOOKINGS,
} from '../data/mockData';
import { ApiError, javeraApi, setApiAuthToken } from '../lib/api';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export type AppPage =
  | 'home'
  | 'explore'
  | 'map'
  | 'about'
  | 'profile'
  | 'admin'
  | 'detail'
  | 'booking'
  | 'my-bookings';

export type AdminTab =
  | 'places'
  | 'categories'
  | 'reviews'
  | 'users'
  | 'notifications'
  | 'bookings';

interface AppContextType {
  // Backend connection state
  dbReady: boolean;

  // Places state & CRUD
  places: Place[];
  categories: CategoryInfo[];
  reviews: Review[];
  users: User[];
  currentUser: User | null;

  // Navigation & View
  currentPage: AppPage;
  selectedPlaceId: string | null;
  setCurrentPage: (page: AppPage) => void;
  openPlaceDetail: (placeId: string) => void;

  // Filters
  filterState: FilterState;
  setFilterState: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  setCategoryFilter: (categoryId: string) => void;
  setRegionFilter: (region: string) => void;

  // User Actions
  toggleFavorite: (placeId: string) => void;
  isFavorite: (placeId: string) => boolean;
  addReview: (
    placeId: string,
    rating: number,
    comment: string,
    visitType?: Review['visitType']
  ) => void;
  loginUser: (email: string, password?: string) => Promise<boolean>;
  registerUser: (
    name: string,
    email: string,
    password: string,
    occupation?: string
  ) => Promise<boolean>;
  setupAdminPassword: (password: string, setupToken?: string) => Promise<boolean>;
  logoutUser: () => void;
  switchRole: (role: 'user' | 'admin') => void;

  // Admin Operations
  createPlace: (
    place: Omit<Place, 'id' | 'createdAt' | 'slug' | 'rating' | 'reviewCount'>
  ) => void;
  updatePlace: (id: string, updatedData: Partial<Place>) => void;
  deletePlace: (id: string) => void;
  deleteReview: (reviewId: string) => void;
  createCategory: (category: CategoryInfo) => void;
  deleteCategory: (categoryId: string) => void;
  resetAllDataToDefault: () => void;

  // Booking Feature Operations
  bookings: BookingRecord[];
  createBooking: (
    bookingData: Omit<
      BookingRecord,
      'id' | 'bookingCode' | 'createdAt' | 'updatedAt' | 'status' | 'statusHistory'
    >
  ) => Promise<BookingRecord>;
  cancelBooking: (bookingId: string, reason?: string) => void;
  updateBookingStatus: (
    bookingId: string,
    status: BookingStatus,
    note?: string,
    adminNotes?: string,
    rejectionReason?: string
  ) => void;
  selectedBookingId: string | null;
  setSelectedBookingId: (id: string | null) => void;
  isBookingModalOpen: boolean;
  bookingTargetPlace: Place | null;
  openBookingModal: (placeId?: string) => void;
  closeBookingModal: () => void;

  // Modals & UI
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  authModalPresetEmail: string;
  openAuthModal: (mode?: 'login' | 'register', presetEmail?: string) => void;
  closeAuthModal: () => void;

  toasts: ToastMessage[];
  showToast: (
    message: string,
    type?: 'success' | 'info' | 'warning' | 'error'
  ) => void;
  dismissToast: (id: string) => void;

  // Admin Notifications & Deep-Link Routing
  notifications: AdminNotification[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  isNotificationOpen: boolean;
  setIsNotificationOpen: (open: boolean) => void;
  adminActiveTab: AdminTab;
  setAdminActiveTab: (tab: AdminTab) => void;
  adminPlaceStatusIntent: 'all' | 'draft' | 'published' | null;
  setAdminPlaceStatusIntent: (intent: 'all' | 'draft' | 'published' | null) => void;
  selectedAdminBookingId: string | null;
  setSelectedAdminBookingId: (id: string | null) => void;
  openNotificationTarget: (notif: AdminNotification) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_FALLBACK_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'notif-user-booking-1',
    title: 'Booking Museum MACAN Disetujui',
    message:
      'Reservasi JAV-202610-4C9D di Museum MACAN telah disetujui admin@javera.id. E-tiket Anda sudah aktif.',
    time: '10 mnt lalu',
    type: 'booking',
    isRead: false,
    targetRole: 'user',
    linkBookingId: 'bkg-2',
  },
  {
    id: 'notif-user-1',
    title: 'Rekomendasi Ruang Terbuka Hijau',
    message:
      'Tebet Eco Park membuka fasilitas ramah anak & kanopi Infinity Link Bridge untuk kunjungan akhir pekan.',
    time: '15 mnt lalu',
    type: 'recommendation',
    isRead: false,
    targetRole: 'user',
    linkPlaceId: 'taman-11',
  },
  {
    id: 'notif-user-booking-2',
    title: 'Booking Perpusnas Menunggu Konfirmasi',
    message:
      'Formulir reservasi JAV-202610-8A1B ke Perpustakaan Nasional RI sedang dalam antrean konfirmasi admin.',
    time: '1 jam lalu',
    type: 'booking',
    isRead: true,
    targetRole: 'user',
    linkBookingId: 'bkg-1',
  },
  {
    id: 'notif-user-rec-2',
    title: 'Rekomendasi Ruang Baca & Riset',
    message:
      'Perpustakaan Nasional RI Lt. 21 menyediakan ruang belajar hening ber-AC gratis dengan panorama Monas.',
    time: '3 jam lalu',
    type: 'recommendation',
    isRead: true,
    targetRole: 'user',
    linkPlaceId: 'perpustakaan-1',
  },
  {
    id: 'notif-1',
    title: 'Ulasan Pengunjung Baru',
    message:
      '3 ulasan warga baru masuk di Tebet Eco Park & Perpusnas siap untuk dimoderasi.',
    time: '10 mnt lalu',
    type: 'review',
    isRead: false,
    targetRole: 'admin',
    linkTab: 'reviews',
  },
  {
    id: 'notif-2',
    title: 'Tempat Draf Siap Tinjau',
    message:
      'Data tempat publik berstatus Draft internal siap diperiksa dan diterbitkan.',
    time: '1 jam lalu',
    type: 'place',
    isRead: false,
    targetRole: 'admin',
    linkTab: 'places',
  },
  {
    id: 'notif-3',
    title: 'Sinkronisasi 9 Kategori Selesai',
    message:
      '180 tempat publik di seluruh 5 wilayah DKI Jakarta terverifikasi dan aktif di peta.',
    time: '5 jam lalu',
    type: 'system',
    isRead: true,
    targetRole: 'admin',
  },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dbReady, setDbReady] = useState(false);

  const [places, setPlaces] = useState<Place[]>(INITIAL_PLACES);
  const [categories, setCategories] = useState<CategoryInfo[]>(DEFAULT_CATEGORIES);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(INITIAL_USERS[1]);
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [notifications, setNotifications] = useState<AdminNotification[]>(
    INITIAL_FALLBACK_NOTIFICATIONS
  );

  const [currentPage, setCurrentPageState] = useState<AppPage>('home');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingTargetPlace, setBookingTargetPlace] = useState<Place | null>(null);
  const [pendingBookingPlaceId, setPendingBookingPlaceId] = useState<string | null>(null);
  const [pendingPageAfterAuth, setPendingPageAfterAuth] = useState<AppPage | null>(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [authModalPresetEmail, setAuthModalPresetEmail] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [adminActiveTab, setAdminActiveTab] = useState<AdminTab>('places');
  const [adminPlaceStatusIntent, setAdminPlaceStatusIntent] = useState<
    'all' | 'draft' | 'published' | null
  >(null);
  const [selectedAdminBookingId, setSelectedAdminBookingId] = useState<string | null>(null);

  const defaultFilterState: FilterState = {
    searchQuery: '',
    region: 'Semua Wilayah',
    category: 'all',
    priceCategory: 'all',
    facilities: [],
    sortBy: 'rating',
  };
  const [filterState, setFilterState] = useState<FilterState>(defaultFilterState);

  const showToast = useCallback(
    (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
      const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync user-scoped / role-scoped data after authentication against Neon PostgreSQL
  const syncSessionDataFromApi = useCallback(async (user: User, token: string) => {
    setApiAuthToken(token);
    setCurrentUser(user);

    const isAdmin = user.role === 'admin';
    const [placesRes, bookingsRes, notifRes, usersRes] = await Promise.allSettled([
      javeraApi.getPlaces(),
      isAdmin ? javeraApi.getAdminBookings() : javeraApi.getMyBookings(),
      javeraApi.getNotifications(),
      isAdmin ? javeraApi.getUsers() : Promise.resolve(null),
    ]);

    if (placesRes.status === 'fulfilled') setPlaces(placesRes.value.places);
    if (bookingsRes.status === 'fulfilled') setBookings(bookingsRes.value.bookings);
    if (notifRes.status === 'fulfilled') setNotifications(notifRes.value.notifications);
    if (usersRes.status === 'fulfilled' && usersRes.value) {
      setUsers(usersRes.value.users);
    }
  }, []);

  // Boot sequence: check backend health & load PostgreSQL data if DATABASE_URL is configured
  useEffect(() => {
    let active = true;

    const bootstrapBackend = async () => {
      try {
        const health = await javeraApi.getHealth();
        if (!active) return;

        if (!health.databaseConfigured || !health.databaseConnected) {
          setDbReady(false);
          return;
        }

        setDbReady(true);

        const [placesRes, catRes, revRes, demoRes] = await Promise.allSettled([
          javeraApi.getPlaces(),
          javeraApi.getCategories(),
          javeraApi.getReviews(),
          javeraApi.loginDemoUser(),
        ]);

        if (!active) return;

        if (placesRes.status === 'fulfilled') setPlaces(placesRes.value.places);
        if (catRes.status === 'fulfilled') setCategories(catRes.value.categories);
        if (revRes.status === 'fulfilled') setReviews(revRes.value.reviews);

        if (demoRes.status === 'fulfilled') {
          await syncSessionDataFromApi(demoRes.value.user, demoRes.value.token);
        }
      } catch {
        if (active) setDbReady(false);
      }
    };

    bootstrapBackend();
    return () => {
      active = false;
    };
  }, [syncSessionDataFromApi]);

  const visibleNotifications = useMemo(() => {
    const isAdminSession = currentUser?.role === 'admin' || currentPage === 'admin';
    return notifications.filter((notif) => {
      if (notif.userId && notif.userId !== currentUser?.id) {
        return false;
      }
      if (isAdminSession) {
        return !notif.targetRole || notif.targetRole === 'admin' || notif.targetRole === 'all';
      }
      const isUserAudience =
        !notif.targetRole || notif.targetRole === 'user' || notif.targetRole === 'all';
      const isAllowedType =
        notif.type === 'booking' || notif.type === 'recommendation';
      return isUserAudience && isAllowedType;
    });
  }, [notifications, currentUser, currentPage]);

  const unreadNotificationsCount = visibleNotifications.filter((n) => !n.isRead).length;

  const openAuthModal = useCallback(
    (mode: 'login' | 'register' = 'login', presetEmail = '') => {
      setAuthModalMode(mode);
      setAuthModalPresetEmail(presetEmail);
      setIsAuthModalOpen(true);
    },
    []
  );

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthModalPresetEmail('');
  };

  const setCurrentPage = (page: AppPage) => {
    if (page === 'admin' && dbReady && currentUser?.role !== 'admin') {
      setPendingPageAfterAuth('admin');
      openAuthModal('login', 'admin@javera.id');
      showToast(
        'Silakan masuk menggunakan akun admin@javera.id untuk membuka Panel Admin.',
        'info'
      );
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentPageState(page);
  };

  const markNotificationAsRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    if (dbReady && currentUser) {
      try {
        await javeraApi.markNotificationRead(id);
      } catch {
        // ignore network hiccup on read receipt
      }
    }
  };

  const markAllNotificationsAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (dbReady && currentUser) {
      try {
        await javeraApi.markAllNotificationsRead();
      } catch {
        // ignore
      }
    }
    showToast('Semua notifikasi ditandai telah dibaca', 'info');
  };

  const openPlaceDetail = (placeId: string) => {
    setSelectedPlaceId(placeId);
    if (currentUser) {
      const updatedHistory = [
        placeId,
        ...currentUser.history.filter((id) => id !== placeId),
      ].slice(0, 15);
      const updatedUser = { ...currentUser, history: updatedHistory };
      setCurrentUser(updatedUser);
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? updatedUser : u))
      );

      if (dbReady) {
        javeraApi.recordHistory(placeId).catch(() => undefined);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentPageState('detail');
  };

  const openNotificationTarget = (notif: AdminNotification) => {
    markNotificationAsRead(notif.id);
    setIsNotificationOpen(false);

    const isAdminSession = currentUser?.role === 'admin' || currentPage === 'admin';

    if (isAdminSession) {
      if (
        notif.linkBookingId ||
        notif.type === 'booking' ||
        notif.linkTab === 'bookings'
      ) {
        setAdminActiveTab('bookings');
        if (notif.linkBookingId) {
          setSelectedAdminBookingId(notif.linkBookingId);
        }
        setCurrentPage('admin');
        return;
      }

      if (notif.linkTab === 'reviews' || notif.type === 'review') {
        setAdminActiveTab('reviews');
        setCurrentPage('admin');
        return;
      }

      if (
        notif.linkTab === 'places' ||
        (notif.type === 'place' && !notif.linkPlaceId)
      ) {
        setAdminActiveTab('places');
        setAdminPlaceStatusIntent('draft');
        setCurrentPage('admin');
        return;
      }

      if (notif.linkPlaceId) {
        openPlaceDetail(notif.linkPlaceId);
        return;
      }

      if (notif.linkTab) {
        setAdminActiveTab(notif.linkTab);
        setCurrentPage('admin');
        return;
      }

      setAdminActiveTab('notifications');
      setCurrentPage('admin');
      showToast(`${notif.title}: ${notif.message}`, 'info');
      return;
    }

    if (notif.linkBookingId || notif.type === 'booking') {
      if (notif.linkBookingId) {
        setSelectedBookingId(notif.linkBookingId);
      }
      setCurrentPage('my-bookings');
      return;
    }

    if (notif.linkPlaceId) {
      openPlaceDetail(notif.linkPlaceId);
      return;
    }

    setCurrentPage('explore');
  };

  const resetFilters = () => setFilterState(defaultFilterState);

  const setCategoryFilter = (categoryId: string) => {
    setFilterState((prev) => ({ ...prev, category: categoryId }));
    setCurrentPage('explore');
  };

  const setRegionFilter = (region: string) => {
    setFilterState((prev) => ({ ...prev, region }));
    setCurrentPage('explore');
  };

  // Favorites
  const toggleFavorite = async (placeId: string) => {
    if (!currentUser) {
      openAuthModal('login');
      showToast(
        'Silakan masuk terlebih dahulu untuk menyimpan tempat favorit',
        'warning'
      );
      return;
    }

    const place = places.find((p) => p.id === placeId);
    const placeName = place ? place.name : 'Tempat';

    if (dbReady) {
      try {
        const res = await javeraApi.toggleFavorite(placeId);
        setCurrentUser(res.user);
        setUsers((prev) =>
          prev.map((u) => (u.id === res.user.id ? res.user : u))
        );
        showToast(
          res.added
            ? `${placeName} disimpan ke favorit!`
            : `${placeName} dihapus dari daftar favorit`,
          res.added ? 'success' : 'info'
        );
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? err.message
            : 'Gagal memperbarui daftar favorit.';
        showToast(msg, 'error');
      }
      return;
    }

    const isFav = currentUser.favorites.includes(placeId);
    const newFavorites = isFav
      ? currentUser.favorites.filter((id) => id !== placeId)
      : [...currentUser.favorites, placeId];

    const updatedUser = { ...currentUser, favorites: newFavorites };
    setCurrentUser(updatedUser);
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? updatedUser : u))
    );
    showToast(
      isFav
        ? `${placeName} dihapus dari daftar favorit`
        : `${placeName} disimpan ke favorit!`,
      isFav ? 'info' : 'success'
    );
  };

  const isFavorite = (placeId: string) => {
    return currentUser?.favorites.includes(placeId) ?? false;
  };

  // Reviews
  const addReview = async (
    placeId: string,
    rating: number,
    comment: string,
    visitType: Review['visitType'] = 'Rekreasi'
  ) => {
    if (!currentUser) {
      openAuthModal('login');
      showToast('Silakan masuk untuk menulis ulasan tempat', 'warning');
      return;
    }

    if (dbReady) {
      try {
        const res = await javeraApi.createReview(
          placeId,
          rating,
          comment,
          visitType
        );
        setReviews((prev) => [res.review, ...prev]);
        setPlaces((prev) =>
          prev.map((p) =>
            p.id === placeId
              ? { ...p, rating: res.rating, reviewCount: res.reviewCount }
              : p
          )
        );
        showToast('Terima kasih! Ulasan Anda berhasil disimpan ke database.', 'success');
      } catch (err) {
        const msg =
          err instanceof ApiError ? err.message : 'Gagal mengirim ulasan.';
        showToast(msg, 'error');
      }
      return;
    }

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      placeId,
      userId: currentUser.id,
      userName: currentUser.name,
      rating,
      comment,
      date: new Date().toISOString().split('T')[0],
      helpfulCount: 0,
      visitType,
    };

    const newReviews = [newReview, ...reviews];
    setReviews(newReviews);

    const placeReviews = newReviews.filter((r) => r.placeId === placeId);
    const avgRating = Number(
      (
        placeReviews.reduce((acc, r) => acc + r.rating, 0) / placeReviews.length
      ).toFixed(1)
    );

    setPlaces((prev) =>
      prev.map((p) =>
        p.id === placeId
          ? { ...p, rating: avgRating, reviewCount: placeReviews.length }
          : p
      )
    );
    showToast('Terima kasih! Ulasan Anda berhasil diterbitkan.', 'success');
  };

  const finishAuthNavigation = useCallback(
    (user: User) => {
      setIsAuthModalOpen(false);
      setAuthModalPresetEmail('');

      if (pendingBookingPlaceId) {
        const target = places.find((p) => p.id === pendingBookingPlaceId);
        if (target) {
          setBookingTargetPlace(target);
          setIsBookingModalOpen(true);
          showToast(`Melanjutkan reservasi tempat untuk ${target.name}`, 'info');
        }
        setPendingBookingPlaceId(null);
        setPendingPageAfterAuth(null);
        return;
      }

      if (user.role === 'admin' || pendingPageAfterAuth === 'admin') {
        setPendingPageAfterAuth(null);
        if (user.role === 'admin') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setCurrentPageState('admin');
        }
        return;
      }

      if (currentPage === 'admin') {
        setCurrentPageState('home');
      }
    },
    [pendingBookingPlaceId, pendingPageAfterAuth, places, currentPage, showToast]
  );

  // Auth Operations
  const loginUser = async (email: string, password = ''): Promise<boolean> => {
    if (dbReady) {
      const { user, token } = await javeraApi.login(email, password);
      await syncSessionDataFromApi(user, token);
      finishAuthNavigation(user);
      showToast(`Selamat datang kembali, ${user.name}!`, 'success');
      return true;
    }

    const existing = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (existing) {
      setCurrentUser(existing);
      finishAuthNavigation(existing);
      showToast(`Selamat datang kembali, ${existing.name}!`, 'success');
      return true;
    }

    const detectedRole =
      email.toLowerCase() === 'admin@javera.id' ? 'admin' : 'user';
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name:
        email.split('@')[0].replace(/[._]/g, ' ') || 'Pengguna JAVERA',
      email,
      role: detectedRole,
      occupation:
        detectedRole === 'admin' ? 'Administrator Sistem' : 'Pengguna Komunitas',
      createdAt: new Date().toISOString().split('T')[0],
      favorites: [],
      history: [],
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    finishAuthNavigation(newUser);
    showToast(`Akun aktif. Selamat datang, ${newUser.name}!`, 'success');
    return true;
  };

  const registerUser = async (
    name: string,
    email: string,
    password: string,
    occupation?: string
  ): Promise<boolean> => {
    if (dbReady) {
      const { user, token } = await javeraApi.register(
        name,
        email,
        password,
        occupation
      );
      await syncSessionDataFromApi(user, token);
      finishAuthNavigation(user);
      showToast('Pendaftaran akun berhasil & tersimpan di Neon PostgreSQL!', 'success');
      return true;
    }

    const existing = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (existing) {
      showToast('Email ini sudah terdaftar. Silakan langsung masuk.', 'warning');
      return false;
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role: 'user',
      occupation: occupation || 'Masyarakat Umum',
      createdAt: new Date().toISOString().split('T')[0],
      favorites: [],
      history: [],
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    finishAuthNavigation(newUser);
    showToast('Pendaftaran akun berhasil!', 'success');
    return true;
  };

  const setupAdminPassword = async (password: string, setupToken?: string): Promise<boolean> => {
    if (!dbReady) {
      throw new ApiError(
        'Neon Database (DATABASE_URL) belum dikonfigurasi.',
        503,
        'DB_NOT_CONFIGURED'
      );
    }
    const { user, token } = await javeraApi.setupAdminPassword(password, setupToken);
    await syncSessionDataFromApi(user, token);
    finishAuthNavigation(user);
    showToast(
      'Kata sandi admin@javera.id berhasil dibuat & Anda masuk ke Panel Admin.',
      'success'
    );
    return true;
  };

  const logoutUser = () => {
    setApiAuthToken(null);
    setCurrentUser(null);
    if (dbReady) {
      setBookings([]);
      setNotifications([]);
    }
    showToast('Anda telah keluar dari akun.', 'info');
    if (
      currentPage === 'profile' ||
      currentPage === 'admin' ||
      currentPage === 'my-bookings'
    ) {
      setCurrentPageState('home');
    }
  };

  const switchRole = async (role: 'user' | 'admin') => {
    if (role === 'admin') {
      if (currentUser?.role === 'admin') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setCurrentPageState('admin');
        return;
      }

      if (dbReady) {
        setPendingPageAfterAuth('admin');
        openAuthModal('login', 'admin@javera.id');
        showToast(
          'Masukkan kata sandi admin@javera.id untuk membuka Panel Admin.',
          'info'
        );
        return;
      }

      const baseAdmin =
        users.find((u) => u.role === 'admin') || INITIAL_USERS[0];
      const adminUser: User = {
        ...baseAdmin,
        name: 'admin@javera.id',
        email: 'admin@javera.id',
      };
      setCurrentUser(adminUser);
      setCurrentPageState('admin');
      showToast(
        'Beralih ke mode pratinjau admin@javera.id (hubungkan DATABASE_URL untuk persistensi Neon PostgreSQL).',
        'info'
      );
      return;
    }

    // Switch to Citizen ('user')
    if (dbReady) {
      try {
        const { user, token } = await javeraApi.loginDemoUser();
        await syncSessionDataFromApi(user, token);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setCurrentPageState('home');
        showToast(
          `Beralih ke Mode Pengguna (${user.name}). Anda dapat memesan tempat & cek status booking.`,
          'info'
        );
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat akun demo pengguna.';
        showToast(msg, 'error');
      }
      return;
    }

    const regularUser =
      users.find((u) => u.role === 'user') || INITIAL_USERS[1];
    setCurrentUser(regularUser);
    setCurrentPageState('home');
    showToast(
      'Beralih ke Mode Pengguna (Josee Simbolon). Anda dapat memesan tempat & cek status booking.',
      'info'
    );
  };

  // Admin Place Actions
  const createPlace = async (
    placeData: Omit<Place, 'id' | 'createdAt' | 'slug' | 'rating' | 'reviewCount'>
  ) => {
    if (dbReady) {
      try {
        const { place } = await javeraApi.createPlace(placeData);
        setPlaces((prev) => [place, ...prev]);
        showToast(
          `Tempat "${place.name}" berhasil disimpan ke Neon PostgreSQL!`,
          'success'
        );
      } catch (err) {
        showToast(
          err instanceof ApiError ? err.message : 'Gagal menambahkan tempat.',
          'error'
        );
      }
      return;
    }

    const newPlace: Place = {
      ...placeData,
      id: `plc-${Date.now()}`,
      slug: placeData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, ''),
      rating: 5.0,
      reviewCount: 0,
      publicationStatus: placeData.publicationStatus || 'published',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setPlaces((prev) => [newPlace, ...prev]);
    showToast(`Tempat "${newPlace.name}" berhasil ditambahkan!`, 'success');
  };

  const updatePlace = async (id: string, updatedData: Partial<Place>) => {
    if (dbReady) {
      try {
        const { place } = await javeraApi.updatePlace(id, updatedData);
        setPlaces((prev) => prev.map((p) => (p.id === id ? place : p)));
        showToast('Data tempat berhasil diperbarui di database!', 'success');
      } catch (err) {
        showToast(
          err instanceof ApiError ? err.message : 'Gagal memperbarui data tempat.',
          'error'
        );
      }
      return;
    }

    setPlaces((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const merged = {
            ...p,
            ...updatedData,
            updatedAt: new Date().toISOString().split('T')[0],
          };
          if (updatedData.name) {
            merged.slug = updatedData.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)+/g, '');
          }
          return merged;
        }
        return p;
      })
    );
    showToast('Data tempat berhasil diperbarui!', 'success');
  };

  const deletePlace = async (id: string) => {
    const place = places.find((p) => p.id === id);

    if (dbReady) {
      try {
        await javeraApi.deletePlace(id);
        setPlaces((prev) => prev.filter((p) => p.id !== id));
        setReviews((prev) => prev.filter((r) => r.placeId !== id));
        showToast(
          `Tempat "${place?.name || id}" berhasil dihapus dari database.`,
          'info'
        );
      } catch (err) {
        showToast(
          err instanceof ApiError ? err.message : 'Gagal menghapus tempat.',
          'error'
        );
      }
      return;
    }

    setPlaces((prev) => prev.filter((p) => p.id !== id));
    setReviews((prev) => prev.filter((r) => r.placeId !== id));
    showToast(`Tempat "${place?.name || id}" berhasil dihapus.`, 'info');
  };

  const deleteReview = async (reviewId: string) => {
    if (dbReady) {
      try {
        const res = await javeraApi.deleteReview(reviewId);
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
        setPlaces((prev) =>
          prev.map((p) =>
            p.id === res.placeId
              ? { ...p, rating: res.rating, reviewCount: res.reviewCount }
              : p
          )
        );
        showToast('Ulasan berhasil dimoderasi & dihapus dari database.', 'info');
      } catch (err) {
        showToast(
          err instanceof ApiError ? err.message : 'Gagal menghapus ulasan.',
          'error'
        );
      }
      return;
    }

    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    showToast('Ulasan berhasil dimoderasi / dihapus.', 'info');
  };

  const createCategory = async (cat: CategoryInfo) => {
    if (dbReady) {
      try {
        const { category } = await javeraApi.createCategory(cat);
        setCategories((prev) => [...prev, category]);
        showToast(
          `Kategori "${category.name}" berhasil disimpan ke database.`,
          'success'
        );
      } catch (err) {
        showToast(
          err instanceof ApiError ? err.message : 'Gagal menambahkan kategori.',
          'error'
        );
      }
      return;
    }

    setCategories((prev) => [...prev, cat]);
    showToast(`Kategori "${cat.name}" berhasil ditambahkan.`, 'success');
  };

  const deleteCategory = async (catId: string) => {
    if (dbReady) {
      try {
        await javeraApi.deleteCategory(catId);
        setCategories((prev) => prev.filter((c) => c.id !== catId));
        showToast('Kategori berhasil dihapus dari database.', 'info');
      } catch (err) {
        showToast(
          err instanceof ApiError ? err.message : 'Gagal menghapus kategori.',
          'error'
        );
      }
      return;
    }

    setCategories((prev) => prev.filter((c) => c.id !== catId));
    showToast('Kategori berhasil dihapus.', 'info');
  };

  // Booking operations
  const openBookingModal = (placeId?: string) => {
    const target = placeId
      ? places.find((p) => p.id === placeId)
      : selectedPlaceId
      ? places.find((p) => p.id === selectedPlaceId)
      : null;

    if (target) {
      setBookingTargetPlace(target);
    }

    if (!currentUser) {
      setPendingBookingPlaceId(target?.id || null);
      showToast(
        'Silakan masuk terlebih dahulu untuk melakukan reservasi tempat.',
        'info'
      );
      openAuthModal('login');
      return;
    }

    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setBookingTargetPlace(null);
  };

  const createBooking = async (
    bookingData: Omit<
      BookingRecord,
      'id' | 'bookingCode' | 'createdAt' | 'updatedAt' | 'status' | 'statusHistory'
    >
  ): Promise<BookingRecord> => {
    if (dbReady) {
      const { booking } = await javeraApi.createBooking(bookingData);
      setBookings((prev) => [booking, ...prev]);

      // Refresh notifications from database
      javeraApi
        .getNotifications()
        .then((res) => setNotifications(res.notifications))
        .catch(() => undefined);

      showToast(
        `Formulir booking ${booking.bookingCode} tersimpan di Neon PostgreSQL! Status awal: "Belum Dibooking".`,
        'success'
      );
      return booking;
    }

    const timestamp = new Date().toISOString();
    const uniqueSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const datePart = (bookingData.visitDate || '2026-10-15')
      .replace(/-/g, '')
      .substring(2);
    const bookingCode = `JAV-${datePart}-${uniqueSuffix}`;

    const newBooking: BookingRecord = {
      ...bookingData,
      id: `bkg-${Date.now()}`,
      bookingCode,
      status: 'belum_dibooking',
      statusHistory: [
        {
          status: 'belum_dibooking',
          timestamp,
          updatedBy: `${bookingData.userName} (Pemesan)`,
          note: 'Permintaan formulir booking berhasil dikirim ke Admin Javera (Status: Belum Dibooking).',
        },
      ],
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    setBookings((prev) => [newBooking, ...prev]);
    const adminNotif: AdminNotification = {
      id: `notif-bkg-${Date.now()}`,
      title: 'Permintaan Booking Baru (Belum Dibooking)',
      message: `${bookingData.userName} (${bookingData.userAge || '-'} thn, ${bookingData.userGender || '-'}) mengajukan reservasi di ${bookingData.placeName} (${bookingData.visitorCount} pengunjung) pada ${bookingData.visitDate}. Alasan: ${bookingData.bookingReason || bookingData.notes || 'Kunjungan umum'}.`,
      time: 'Baru saja',
      type: 'booking',
      isRead: false,
      targetRole: 'admin',
      linkTab: 'bookings',
      linkBookingId: newBooking.id,
    };
    const userSubmittedNotif: AdminNotification = {
      id: `notif-usr-bkg-${Date.now()}`,
      title: `Formulir Booking ${bookingCode} Terkirim`,
      message: `Permohonan kunjungan ke ${bookingData.placeName} (${bookingData.visitDate}) berhasil dikirim dan menunggu konfirmasi Admin Javera.`,
      time: 'Baru saja',
      type: 'booking',
      isRead: false,
      targetRole: 'user',
      linkBookingId: newBooking.id,
    };
    setNotifications((prev) => [adminNotif, userSubmittedNotif, ...prev]);
    showToast(
      `Formulir booking ${bookingCode} terkirim ke Admin! Status awal: "Belum Dibooking". Cek berkala di menu Booking Saya.`,
      'success'
    );
    return newBooking;
  };

  const cancelBooking = async (bookingId: string, reason?: string) => {
    if (dbReady) {
      try {
        const { booking } = await javeraApi.cancelBooking(bookingId, reason);
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? booking : b))
        );
        showToast('Booking berhasil dibatalkan.', 'info');
      } catch (err) {
        showToast(
          err instanceof ApiError ? err.message : 'Gagal membatalkan booking.',
          'error'
        );
      }
      return;
    }

    const timestamp = new Date().toISOString();
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          const updatedHistory = [
            ...(b.statusHistory || []),
            {
              status: 'dibatalkan' as BookingStatus,
              timestamp,
              updatedBy: currentUser
                ? `${currentUser.name} (${
                    currentUser.role === 'admin' ? 'Admin' : 'Pemesan'
                  })`
                : 'Pemesan',
              note: reason || 'Booking dibatalkan oleh pengguna.',
            },
          ];
          return {
            ...b,
            status: 'dibatalkan',
            statusHistory: updatedHistory,
            updatedAt: timestamp,
          };
        }
        return b;
      })
    );
    showToast('Booking berhasil dibatalkan.', 'info');
  };

  const updateBookingStatus = async (
    bookingId: string,
    status: BookingStatus,
    note?: string,
    adminNotes?: string,
    rejectionReason?: string
  ) => {
    const statusReadable: Record<string, string> = {
      belum_dibooking: 'Belum Dibooking (Dalam Antrean Admin)',
      sedang_diproses: 'Sedang Diproses oleh Admin',
      sudah_dibooking: 'Sudah Dibooking (Disetujui Admin)',
      menunggu_konfirmasi: 'Belum Dibooking',
      dikonfirmasi: 'Sudah Dibooking',
      ditolak: 'Ditolak',
      dibatalkan: 'Dibatalkan',
      selesai: 'Selesai',
    };

    if (dbReady) {
      try {
        const { booking } = await javeraApi.updateBookingStatus(
          bookingId,
          status,
          note,
          adminNotes,
          rejectionReason
        );
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? booking : b))
        );
        showToast(
          `Status booking ${booking.bookingCode} diperbarui ke "${
            statusReadable[status] || status
          }"!`,
          'success'
        );
      } catch (err) {
        showToast(
          err instanceof ApiError
            ? err.message
            : 'Gagal memperbarui status booking.',
          'error'
        );
      }
      return;
    }

    const timestamp = new Date().toISOString();
    let updatedBookingName = '';
    let updatedBookingCode = '';

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          updatedBookingName = b.placeName;
          updatedBookingCode = b.bookingCode;

          const defaultNote =
            status === 'sudah_dibooking' || status === 'dikonfirmasi'
              ? 'Permintaan booking telah disetujui resmi oleh Admin (Sudah Dibooking). E-Tiket aktif.'
              : status === 'sedang_diproses'
              ? 'Admin sedang memverifikasi ketersediaan jadwal, kuota tempat, dan data pemesan.'
              : status === 'belum_dibooking' || status === 'menunggu_konfirmasi'
              ? 'Status booking berada dalam antrean formulir masuk (Belum Dibooking).'
              : status === 'ditolak'
              ? rejectionReason ||
                'Permintaan booking tidak dapat diterima oleh pengelola.'
              : `Status pemesanan diperbarui menjadi ${status}.`;

          const updatedHistory = [
            ...(b.statusHistory || []),
            {
              status,
              timestamp,
              updatedBy: currentUser?.name
                ? `${currentUser.name} (Admin Javera)`
                : 'Admin Pengelola',
              note: note || defaultNote,
            },
          ];

          return {
            ...b,
            status,
            adminNotes: adminNotes !== undefined ? adminNotes : b.adminNotes,
            rejectionReason:
              rejectionReason !== undefined
                ? rejectionReason
                : b.rejectionReason,
            statusHistory: updatedHistory,
            updatedAt: timestamp,
          };
        }
        return b;
      })
    );

    const statusTitles: Record<string, string> = {
      belum_dibooking: 'Formulir Masuk (Belum Dibooking)',
      sedang_diproses: 'Booking Sedang Diproses Admin',
      sudah_dibooking: 'Booking Disetujui (Sudah Dibooking)!',
      menunggu_konfirmasi: 'Formulir Masuk (Belum Dibooking)',
      dikonfirmasi: 'Booking Disetujui (Sudah Dibooking)!',
      ditolak: 'Permintaan Booking Ditolak',
      dibatalkan: 'Booking Dibatalkan',
      selesai: 'Kunjungan Telah Selesai',
    };

    const userNotif: AdminNotification = {
      id: `notif-user-bkg-${Date.now()}`,
      title: statusTitles[status] || 'Update Status Booking',
      message: `Booking ${updatedBookingCode} di ${updatedBookingName} kini berstatus: ${
        statusReadable[status] || status
      }.${rejectionReason ? ` Alasan: ${rejectionReason}` : ''}`,
      time: 'Baru saja',
      type: 'booking',
      isRead: false,
      targetRole: 'user',
      linkBookingId: bookingId,
    };

    setNotifications((prev) => [userNotif, ...prev]);
    showToast(
      `Status booking ${updatedBookingCode} diperbarui ke "${
        statusReadable[status] || status
      }"!`,
      'success'
    );
  };

  const resetAllDataToDefault = async () => {
    if (dbReady) {
      try {
        await javeraApi.resetSampleDatabase();
        const [placesRes, catRes, revRes, bookingsRes, notifRes] =
          await Promise.all([
            javeraApi.getPlaces(),
            javeraApi.getCategories(),
            javeraApi.getReviews(),
            currentUser?.role === 'admin'
              ? javeraApi.getAdminBookings()
              : javeraApi.getMyBookings(),
            javeraApi.getNotifications(),
          ]);
        setPlaces(placesRes.places);
        setCategories(catRes.categories);
        setReviews(revRes.reviews);
        setBookings(bookingsRes.bookings);
        setNotifications(notifRes.notifications);
        showToast(
          'Semua data database berhasil direset ke sampel default!',
          'info'
        );
      } catch (err) {
        showToast(
          err instanceof ApiError ? err.message : 'Gagal mereset database.',
          'error'
        );
      }
      return;
    }

    setPlaces(INITIAL_PLACES);
    setCategories(DEFAULT_CATEGORIES);
    setReviews(INITIAL_REVIEWS);
    setUsers(INITIAL_USERS);
    setBookings(INITIAL_BOOKINGS);
    setNotifications(INITIAL_FALLBACK_NOTIFICATIONS);
    setCurrentUser(INITIAL_USERS[1]);
    showToast('Semua data berhasil direset ke sampel default!', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        dbReady,
        places,
        categories,
        reviews,
        users,
        currentUser,
        currentPage,
        selectedPlaceId,
        setCurrentPage,
        openPlaceDetail,
        filterState,
        setFilterState,
        resetFilters,
        setCategoryFilter,
        setRegionFilter,
        toggleFavorite,
        isFavorite,
        addReview,
        loginUser,
        registerUser,
        setupAdminPassword,
        logoutUser,
        switchRole,
        createPlace,
        updatePlace,
        deletePlace,
        deleteReview,
        createCategory,
        deleteCategory,
        resetAllDataToDefault,
        bookings,
        createBooking,
        cancelBooking,
        updateBookingStatus,
        selectedBookingId,
        setSelectedBookingId,
        isBookingModalOpen,
        bookingTargetPlace,
        openBookingModal,
        closeBookingModal,
        isAuthModalOpen,
        authModalMode,
        authModalPresetEmail,
        openAuthModal,
        closeAuthModal,
        toasts,
        showToast,
        dismissToast,
        notifications: visibleNotifications,
        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        isNotificationOpen,
        setIsNotificationOpen,
        adminActiveTab,
        setAdminActiveTab,
        adminPlaceStatusIntent,
        setAdminPlaceStatusIntent,
        selectedAdminBookingId,
        setSelectedAdminBookingId,
        openNotificationTarget,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};