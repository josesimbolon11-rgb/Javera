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
  API_BASE,
  AdminStatsResponse,
  ApiError,
  javeraApi,
  setApiAuthToken,
} from '../lib/api';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export type AppPage =
  | 'home'
  | 'explore'
  | 'journal'
  | 'journal-detail'
  | 'map'
  | 'about'
  | 'profile'
  | 'admin'
  | 'detail'
  | 'booking'
  | 'my-bookings';

export type AdminTab =
  | 'overview'
  | 'places'
  | 'categories'
  | 'reviews'
  | 'users'
  | 'notifications'
  | 'bookings'
  | 'settings';

interface AppContextType {
  // Backend connection state
  dbReady: boolean;
  isLoading: boolean;
  dbError: string | null;

  // Places state & CRUD
  places: Place[];
  categories: CategoryInfo[];
  reviews: Review[];
  users: User[];
  currentUser: User | null;
  adminStats: AdminStatsResponse['stats'] | null;

  // Navigation & View
  currentPage: AppPage;
  selectedPlaceId: string | null;
  selectedJournalSlug: string | null;
  setCurrentPage: (page: AppPage) => void;
  openPlaceDetail: (placeId: string) => void;
  openJournalDetail: (slug: string) => void;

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
  ) => Promise<void>;
  loginUser: (identifier: string, password?: string) => Promise<boolean>;
  registerUser: (
    name: string,
    email: string,
    password: string,
    occupation?: string,
    username?: string
  ) => Promise<boolean>;
  setupAdminPassword: (password: string, identifier?: string) => Promise<boolean>;
  changeUserPassword: (currentPassword: string, newPassword: string) => Promise<string>;
  logoutUser: () => Promise<void>;

  // Admin Operations
  createPlace: (
    place: Omit<Place, 'id' | 'createdAt' | 'slug' | 'rating' | 'reviewCount'>
  ) => Promise<boolean>;
  updatePlace: (id: string, updatedData: Partial<Place>) => Promise<boolean>;
  deletePlace: (id: string) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  createCategory: (category: CategoryInfo) => Promise<boolean>;
  updateCategory: (id: string, updatedData: Partial<CategoryInfo>) => Promise<boolean>;
  deleteCategory: (categoryId: string) => Promise<void>;
  sendAdminNotification: (payload: {
    title: string;
    message: string;
    targetRole: 'all' | 'user' | 'admin';
    type?: 'recommendation' | 'system' | 'place' | 'booking';
    linkPlaceId?: string;
  }) => Promise<boolean>;
  deleteNotification: (id: string) => Promise<void>;
  updateAdminUser: (
    id: string,
    updatedData: {
      name: string;
      email: string;
      role: 'user' | 'admin';
      occupation?: string;
      phone?: string;
    }
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteAdminUser: (id: string) => Promise<boolean>;
  resetAllDataToDefault: () => Promise<void>;

  // Booking Feature Operations
  bookings: BookingRecord[];
  createBooking: (
    bookingData: Omit<
      BookingRecord,
      'id' | 'bookingCode' | 'createdAt' | 'updatedAt' | 'status' | 'statusHistory'
    >
  ) => Promise<BookingRecord>;
  cancelBooking: (bookingId: string, reason?: string) => Promise<void>;
  updateBookingStatus: (
    bookingId: string,
    status: BookingStatus,
    note?: string,
    adminNotes?: string,
    rejectionReason?: string
  ) => Promise<void>;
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

  // Notifications & Deep-Link Routing
  notifications: AdminNotification[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;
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

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dbReady, setDbReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const [places, setPlaces] = useState<Place[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStatsResponse['stats'] | null>(null);

  const parseJournalRouteFromPath = useCallback(
    (pathname: string): { page: AppPage; slug: string | null } => {
      const normalized = pathname.replace(/\/+$/, '') || '/';
      if (normalized === '/journal') {
        return { page: 'journal', slug: null };
      }
      if (normalized.startsWith('/journal/')) {
        const slug = decodeURIComponent(normalized.slice('/journal/'.length));
        if (slug) {
          return { page: 'journal-detail', slug };
        }
        return { page: 'journal', slug: null };
      }
      return { page: 'home', slug: null };
    },
    []
  );

  const initialRoute =
    typeof window !== 'undefined'
      ? parseJournalRouteFromPath(window.location.pathname)
      : { page: 'home' as AppPage, slug: null };

  const [currentPage, setCurrentPageState] = useState<AppPage>(initialRoute.page);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [selectedJournalSlug, setSelectedJournalSlug] = useState<string | null>(initialRoute.slug);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingTargetPlace, setBookingTargetPlace] = useState<Place | null>(null);
  const [pendingBookingPlaceId, setPendingBookingPlaceId] = useState<string | null>(null);
  const [pendingPageAfterAuth, setPendingPageAfterAuth] = useState<AppPage | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      const route = parseJournalRouteFromPath(window.location.pathname);
      setCurrentPageState(route.page);
      setSelectedJournalSlug(route.slug);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [parseJournalRouteFromPath]);

  const syncUrlForPage = useCallback((page: AppPage, journalSlug?: string | null) => {
    if (typeof window === 'undefined') return;
    const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
    if (page === 'journal') {
      if (currentPath !== '/journal') {
        window.history.pushState({ page: 'journal' }, '', '/journal');
      }
      return;
    }
    if (page === 'journal-detail' && journalSlug) {
      const targetPath = `/journal/${encodeURIComponent(journalSlug)}`;
      if (currentPath !== targetPath) {
        window.history.pushState({ page: 'journal-detail', slug: journalSlug }, '', targetPath);
      }
      return;
    }
    if (currentPath.startsWith('/journal')) {
      window.history.pushState({ page }, '', '/');
    }
  }, []);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [authModalPresetEmail, setAuthModalPresetEmail] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [adminActiveTab, setAdminActiveTab] = useState<AdminTab>('overview');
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
      }, 4500);
    },
    []
  );

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync user-scoped / role-scoped data strictly from Neon PostgreSQL
  const syncSessionDataFromApi = useCallback(async (user: User, token: string | null) => {
    if (token !== null) {
      setApiAuthToken(token);
    }
    setCurrentUser(user);

    const isAdmin = user.role === 'admin';
    const [placesRes, bookingsRes, notifRes, usersRes, statsRes] = await Promise.allSettled([
      javeraApi.getPlaces(),
      isAdmin ? javeraApi.getAdminBookings() : javeraApi.getMyBookings(),
      javeraApi.getNotifications(),
      isAdmin ? javeraApi.getUsers() : Promise.resolve(null),
      isAdmin ? javeraApi.getAdminStats() : Promise.resolve(null),
    ]);

    if (placesRes.status === 'fulfilled') setPlaces(placesRes.value.places);
    if (bookingsRes.status === 'fulfilled') setBookings(bookingsRes.value.bookings);
    if (notifRes.status === 'fulfilled') setNotifications(notifRes.value.notifications);
    if (usersRes.status === 'fulfilled' && usersRes.value) {
      setUsers(usersRes.value.users);
    } else if (!isAdmin) {
      setUsers([]);
    }
    if (statsRes.status === 'fulfilled' && statsRes.value) {
      setAdminStats(statsRes.value.stats);
    } else if (!isAdmin) {
      setAdminStats(null);
    }
  }, []);

  // Boot sequence: check Neon DB health, load public directory, and restore existing HttpOnly cookie session
  useEffect(() => {
    let active = true;

    const bootstrapBackend = async () => {
      setIsLoading(true);
      try {
        const health = await javeraApi.getHealth();
        if (!active) return;

        if (health.backendReachable === false) {
          setDbReady(false);
          setDbError(
            health.error || 'Server backend Express (/api/health) tidak merespons JSON yang valid.'
          );
          setIsLoading(false);
          return;
        }

        if (!health.databaseConfigured || !health.databaseConnected) {
          setDbReady(false);
          setDbError(
            health.error ||
              (health.databaseConfigured
                ? `Koneksi Neon PostgreSQL gagal${health.pgCode ? ` (kode ${health.pgCode})` : ''}${health.safeReason ? `: ${health.safeReason}` : '.'}`
                : 'Environment variable DATABASE_URL belum terbaca di process.env server.')
          );
          setIsLoading(false);
          return;
        }

        setDbReady(true);
        setDbError(null);

        const [placesRes, catRes, revRes, meRes] = await Promise.allSettled([
          javeraApi.getPlaces(),
          javeraApi.getCategories(),
          javeraApi.getReviews(),
          javeraApi.getMe(),
        ]);

        if (!active) return;

        if (placesRes.status === 'fulfilled') setPlaces(placesRes.value.places);
        if (catRes.status === 'fulfilled') setCategories(catRes.value.categories);
        if (revRes.status === 'fulfilled') setReviews(revRes.value.reviews);

        if (meRes.status === 'fulfilled') {
          await syncSessionDataFromApi(meRes.value.user, null);
        }
      } catch (err) {
        if (active) {
          setDbReady(false);
          setDbError(
            err instanceof Error
              ? err.message
              : 'Gagal terhubung ke server backend JAVERA.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    bootstrapBackend();
    return () => {
      active = false;
    };
  }, [syncSessionDataFromApi]);

  // Live SQL synchronization for BOTH guests and signed-in users (focus, visibility, 5s polling, + SSE for signed-in)
  useEffect(() => {
    if (!dbReady) return;

    let isMounted = true;
    const isAdmin = currentUser?.role === 'admin';

    const refreshLiveFromSql = async (reason?: string) => {
      try {
        const shouldRefreshPlaces = !reason || reason === 'place' || reason === 'review';
        const shouldRefreshCategories = !reason || reason === 'category';
        const shouldRefreshReviews = !reason || reason === 'review';

        const [placesRes, catRes, revRes, meRes, bookingsRes, notifRes, usersRes, statsRes] =
          await Promise.allSettled([
            shouldRefreshPlaces ? javeraApi.getPlaces() : Promise.resolve(null),
            shouldRefreshCategories ? javeraApi.getCategories() : Promise.resolve(null),
            shouldRefreshReviews ? javeraApi.getReviews() : Promise.resolve(null),
            currentUser && !reason ? javeraApi.getMe() : Promise.resolve(null),
            currentUser
              ? isAdmin
                ? javeraApi.getAdminBookings()
                : javeraApi.getMyBookings()
              : Promise.resolve(null),
            currentUser ? javeraApi.getNotifications() : Promise.resolve(null),
            currentUser && isAdmin ? javeraApi.getUsers() : Promise.resolve(null),
            currentUser && isAdmin ? javeraApi.getAdminStats() : Promise.resolve(null),
          ]);

        if (!isMounted) return;
        if (placesRes.status === 'fulfilled' && placesRes.value) setPlaces(placesRes.value.places);
        if (catRes.status === 'fulfilled' && catRes.value) setCategories(catRes.value.categories);
        if (revRes.status === 'fulfilled' && revRes.value) setReviews(revRes.value.reviews);

        if (meRes.status === 'fulfilled' && meRes.value) {
          setCurrentUser(meRes.value.user);
        }
        if (bookingsRes.status === 'fulfilled' && bookingsRes.value) {
          setBookings(bookingsRes.value.bookings);
        }
        if (notifRes.status === 'fulfilled' && notifRes.value) {
          setNotifications(notifRes.value.notifications);
        }
        if (usersRes.status === 'fulfilled' && usersRes.value) setUsers(usersRes.value.users);
        if (statsRes.status === 'fulfilled' && statsRes.value) setAdminStats(statsRes.value.stats);
      } catch {
        // Ignore transient background refresh failures
      }
    };

    let eventSource: EventSource | null = null;
    if (currentUser) {
      try {
        eventSource = new EventSource(`${API_BASE}/events/stream`, {
          withCredentials: true,
        });

        const handleBookingCreated = () => {
          refreshLiveFromSql('booking');
          if (isAdmin) {
            showToast('Permintaan booking baru masuk secara real-time!', 'info');
          }
        };

        const handleBookingUpdated = () => {
          refreshLiveFromSql('booking');
          if (!isAdmin) {
            showToast('Status booking Anda baru saja diperbarui.', 'info');
          }
        };

        const handlePlaceChanged = () => refreshLiveFromSql('place');
        const handleCategoryChanged = () => refreshLiveFromSql('category');
        const handleReviewChanged = () => refreshLiveFromSql('review');
        const handleNotificationNew = () => refreshLiveFromSql('notification');

        const handleConnected = (event: Event) => {
          try {
            const payload = JSON.parse((event as MessageEvent).data) as { mode?: string };
            if (payload.mode === 'serverless-polling') {
              eventSource?.close();
              eventSource = null;
            }
          } catch {
            // Ignore malformed handshake packet
          }
        };

        eventSource.addEventListener('connected', handleConnected);
        eventSource.addEventListener('booking:created', handleBookingCreated);
        eventSource.addEventListener('booking:updated', handleBookingUpdated);
        eventSource.addEventListener('place:created', handlePlaceChanged);
        eventSource.addEventListener('place:updated', handlePlaceChanged);
        eventSource.addEventListener('place:deleted', handlePlaceChanged);
        eventSource.addEventListener('category:changed', handleCategoryChanged);
        eventSource.addEventListener('review:changed', handleReviewChanged);
        eventSource.addEventListener('notification:new', handleNotificationNew);
      } catch {
        // Fallback polling below handles environments without SSE
      }
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshLiveFromSql();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    const pollInterval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshLiveFromSql();
      }
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      eventSource?.close();
    };
  }, [dbReady, currentUser?.id, currentUser?.role, showToast]);

  const visibleNotifications = useMemo(() => {
    const isAdminSession = currentUser?.role === 'admin' && currentPage === 'admin';
    const isAdminUser = currentUser?.role === 'admin';
    return notifications.filter((notif) => {
      if (notif.userId && notif.userId !== currentUser?.id) {
        return false;
      }
      if (isAdminUser || isAdminSession) {
        return !notif.targetRole || notif.targetRole === 'admin' || notif.targetRole === 'all';
      }
      const isUserAudience =
        !notif.targetRole || notif.targetRole === 'user' || notif.targetRole === 'all';
      return isUserAudience;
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

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setAuthModalPresetEmail('');
  }, []);

  const setCurrentPage = useCallback(
    (page: AppPage) => {
      if (page === 'admin' && currentUser?.role !== 'admin') {
        if (!currentUser) {
          setPendingPageAfterAuth('admin');
          openAuthModal('login');
        } else {
          showToast('Halaman ini khusus untuk pengelola sistem.', 'warning');
          setCurrentPageState('home');
          syncUrlForPage('home');
        }
        return;
      }
      if ((page === 'booking' || page === 'my-bookings') && !currentUser) {
        setPendingPageAfterAuth(page);
        openAuthModal('login');
        showToast(
          'Silakan masuk terlebih dahulu untuk mengakses fitur reservasi tempat.',
          'warning'
        );
        return;
      }
      if (page === 'journal') {
        setSelectedJournalSlug(null);
      }
      setCurrentPageState(page);
      syncUrlForPage(page, page === 'journal-detail' ? selectedJournalSlug : null);
    },
    [currentUser, openAuthModal, selectedJournalSlug, showToast, syncUrlForPage]
  );

  const openJournalDetail = useCallback(
    (slug: string) => {
      setSelectedJournalSlug(slug);
      setCurrentPageState('journal-detail');
      syncUrlForPage('journal-detail', slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [syncUrlForPage]
  );

  const openPlaceDetail = async (placeId: string) => {
    setSelectedPlaceId(placeId);
    setCurrentPageState('detail');
    syncUrlForPage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (currentUser && dbReady) {
      try {
        const { user } = await javeraApi.recordHistory(placeId);
        setCurrentUser(user);
      } catch {
        // Ignore non-blocking history sync error
      }
    }
  };

  const resetFilters = () => {
    setFilterState(defaultFilterState);
  };

  const setCategoryFilter = (categoryId: string) => {
    setFilterState({ ...defaultFilterState, category: categoryId });
    setCurrentPageState('explore');
    syncUrlForPage('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setRegionFilter = (region: string) => {
    setFilterState({ ...defaultFilterState, region });
    setCurrentPageState('explore');
    syncUrlForPage('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isFavorite = (placeId: string): boolean => {
    if (!currentUser) return false;
    return currentUser.favorites.includes(placeId);
  };

  const toggleFavorite = async (placeId: string) => {
    if (!currentUser) {
      openAuthModal('login');
      showToast('Silakan masuk terlebih dahulu untuk menyimpan tempat favorit.', 'info');
      return;
    }

    if (!dbReady) {
      showToast('Database Neon PostgreSQL belum terhubung.', 'error');
      return;
    }

    try {
      const { user, added } = await javeraApi.toggleFavorite(placeId);
      setCurrentUser(user);
      showToast(
        added ? 'Berhasil ditambahkan ke Favorit!' : 'Dihapus dari daftar Favorit',
        added ? 'success' : 'info'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal memperbarui favorit.',
        'error'
      );
    }
  };

  // Booking Operations
  const openBookingModal = useCallback(
    (placeId?: string) => {
      if (!dbReady) {
        showToast('Database Neon PostgreSQL belum terhubung.', 'error');
        return;
      }
      if (!currentUser) {
        if (placeId) setPendingBookingPlaceId(placeId);
        openAuthModal('login');
        showToast('Silakan masuk terlebih dahulu untuk memesan tempat.', 'warning');
        return;
      }

      const target = placeId
        ? places.find((p) => p.id === placeId) || null
        : places.find((p) => p.bookingConfig?.isBookingAvailable) || places[0] || null;
      if (!target) {
        showToast('Data tempat belum tersedia untuk dipesan.', 'warning');
        return;
      }
      setBookingTargetPlace(target);
      setIsBookingModalOpen(true);
    },
    [dbReady, currentUser, places, openAuthModal, showToast]
  );

  const closeBookingModal = useCallback(() => {
    setIsBookingModalOpen(false);
    setBookingTargetPlace(null);
  }, []);

  const createBooking = async (
    bookingData: Omit<
      BookingRecord,
      'id' | 'bookingCode' | 'createdAt' | 'updatedAt' | 'status' | 'statusHistory'
    >
  ): Promise<BookingRecord> => {
    if (!dbReady) {
      throw new ApiError(
        'Database Neon PostgreSQL belum terhubung.',
        503,
        'DB_NOT_CONFIGURED'
      );
    }
    if (!currentUser) {
      throw new ApiError(
        'Silakan masuk terlebih dahulu sebelum membuat booking.',
        401,
        'AUTH_REQUIRED'
      );
    }

    const { booking } = await javeraApi.createBooking(bookingData);
    setBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
    try {
      const notifRes = await javeraApi.getNotifications();
      setNotifications(notifRes.notifications);
    } catch {
      // Ignore secondary refresh error
    }
    showToast(
      `Booking ${booking.bookingCode} tersimpan di Neon PostgreSQL!`,
      'success'
    );
    return booking;
  };

  const cancelBooking = async (bookingId: string, reason?: string) => {
    if (!dbReady || !currentUser) {
      showToast('Anda harus masuk dan terhubung ke database untuk membatalkan booking.', 'error');
      return;
    }

    try {
      const { booking } = await javeraApi.cancelBooking(bookingId, reason);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? booking : b)));
      const notifRes = await javeraApi.getNotifications().catch(() => null);
      if (notifRes) setNotifications(notifRes.notifications);
      showToast('Booking berhasil dibatalkan di database.', 'info');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal membatalkan booking.',
        'error'
      );
    }
  };

  const updateBookingStatus = async (
    bookingId: string,
    status: BookingStatus,
    note?: string,
    adminNotes?: string,
    rejectionReason?: string
  ) => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Akses ditolak. Khusus administrator terautentikasi.', 'error');
      return;
    }

    try {
      const { booking } = await javeraApi.updateBookingStatus(
        bookingId,
        status,
        note,
        adminNotes,
        rejectionReason
      );
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? booking : b)));
      const [notifRes, statsRes] = await Promise.allSettled([
        javeraApi.getNotifications(),
        javeraApi.getAdminStats(),
      ]);
      if (notifRes.status === 'fulfilled') setNotifications(notifRes.value.notifications);
      if (statsRes.status === 'fulfilled') setAdminStats(statsRes.value.stats);
      showToast(`Status booking ${booking.bookingCode} diperbarui di Neon DB.`, 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal memperbarui status booking.',
        'error'
      );
    }
  };

  // Notifications Actions
  const markNotificationAsRead = async (id: string) => {
    if (!dbReady || !currentUser) return;
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    try {
      await javeraApi.markNotificationRead(id);
    } catch {
      // Keep UI synced with server on next fetch
    }
  };

  const markAllNotificationsAsRead = async () => {
    if (!dbReady || !currentUser) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await javeraApi.markAllNotificationsRead();
      showToast('Semua notifikasi telah ditandai sudah dibaca.', 'info');
    } catch {
      showToast('Gagal menyimpan status baca notifikasi.', 'error');
    }
  };

  const sendAdminNotification = async (payload: {
    title: string;
    message: string;
    targetRole: 'all' | 'user' | 'admin';
    type?: 'recommendation' | 'system' | 'place' | 'booking';
    linkPlaceId?: string;
  }): Promise<boolean> => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Khusus administrator terautentikasi.', 'error');
      return false;
    }
    try {
      const { notification } = await javeraApi.createAdminNotification(payload);
      setNotifications((prev) => [notification, ...prev]);
      showToast('Notifikasi berhasil dikirim & disimpan ke Neon DB!', 'success');
      return true;
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal mengirim notifikasi.',
        'error'
      );
      return false;
    }
  };

  const deleteNotification = async (id: string) => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Khusus administrator terautentikasi.', 'error');
      return;
    }
    try {
      await javeraApi.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      showToast('Notifikasi dihapus dari database.', 'info');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menghapus notifikasi.',
        'error'
      );
    }
  };

  const openNotificationTarget = (notif: AdminNotification) => {
    markNotificationAsRead(notif.id);
    setIsNotificationOpen(false);

    if (notif.linkBookingId || notif.type === 'booking') {
      if (currentUser?.role === 'admin') {
        setAdminActiveTab('bookings');
        if (notif.linkBookingId) {
          setSelectedAdminBookingId(notif.linkBookingId);
        }
        setCurrentPageState('admin');
      } else {
        if (notif.linkBookingId) {
          setSelectedBookingId(notif.linkBookingId);
        }
        setCurrentPageState('my-bookings');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (notif.linkPlaceId) {
      openPlaceDetail(notif.linkPlaceId);
      return;
    }

    if (currentUser?.role === 'admin') {
      if (notif.linkTab === 'reviews') {
        setAdminActiveTab('reviews');
        setAdminPlaceStatusIntent(null);
      } else if (notif.linkTab === 'places') {
        setAdminActiveTab('places');
        setAdminPlaceStatusIntent(notif.type === 'place' ? 'draft' : null);
      } else {
        setAdminActiveTab(notif.linkTab || 'notifications');
      }
      setCurrentPageState('admin');
    } else {
      setCurrentPageState('explore');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addReview = async (
    placeId: string,
    rating: number,
    comment: string,
    visitType: Review['visitType'] = 'Rekreasi'
  ) => {
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    if (!dbReady) {
      showToast('Database Neon PostgreSQL belum terhubung.', 'error');
      return;
    }

    try {
      const res = await javeraApi.createReview(placeId, rating, comment, visitType);
      setReviews((prev) => [res.review, ...prev]);
      setPlaces((prev) =>
        prev.map((p) =>
          p.id === placeId
            ? { ...p, rating: res.rating, reviewCount: res.reviewCount }
            : p
        )
      );
      showToast('Ulasan Anda berhasil disimpan ke Neon PostgreSQL!', 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menyimpan ulasan.',
        'error'
      );
    }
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
          return;
        }
      }

      if (pendingPageAfterAuth === 'booking' || pendingPageAfterAuth === 'my-bookings') {
        const targetPage = pendingPageAfterAuth;
        setPendingPageAfterAuth(null);
        setCurrentPageState(targetPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setPendingPageAfterAuth(null);
      setCurrentPageState('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pendingBookingPlaceId, pendingPageAfterAuth, places, showToast]
  );

  // Auth Operations (100% Backend + Neon DB)
  const loginUser = async (identifier: string, password = ''): Promise<boolean> => {
    if (!dbReady) {
      throw new ApiError(
        dbError || 'Koneksi ke database Neon PostgreSQL belum siap.',
        503,
        'DB_UNAVAILABLE'
      );
    }
    const { user, token } = await javeraApi.login(identifier, password);
    await syncSessionDataFromApi(user, token);
    finishAuthNavigation(user);
    showToast(`Selamat datang kembali, ${user.name}!`, 'success');
    return true;
  };

  const registerUser = async (
    name: string,
    email: string,
    password: string,
    occupation?: string,
    username?: string
  ): Promise<boolean> => {
    if (!dbReady) {
      throw new ApiError(
        dbError || 'Koneksi ke database Neon PostgreSQL belum siap.',
        503,
        'DB_UNAVAILABLE'
      );
    }
    const { user, token } = await javeraApi.register(name, email, password, occupation, username);
    await syncSessionDataFromApi(user, token);
    finishAuthNavigation(user);
    showToast('Pendaftaran akun berhasil & tersimpan di Neon PostgreSQL!', 'success');
    return true;
  };

  const setupAdminPassword = async (password: string, identifier?: string): Promise<boolean> => {
    if (!dbReady) {
      throw new ApiError(
        dbError || 'Neon Database (DATABASE_URL) belum terhubung.',
        503,
        'DB_NOT_CONFIGURED'
      );
    }
    const { user, token } = await javeraApi.setupAdminPassword(password, identifier);
    await syncSessionDataFromApi(user, token);
    finishAuthNavigation(user);
    showToast('Kata sandi admin berhasil disimpan & Anda masuk ke Panel Admin.', 'success');
    return true;
  };

  const changeUserPassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<string> => {
    const res = await javeraApi.changePassword(currentPassword, newPassword);
    showToast(res.message || 'Kata sandi berhasil diubah.', 'success');
    return res.message;
  };

  const logoutUser = async () => {
    await javeraApi.logout().catch(() => undefined);
    setApiAuthToken(null);
    setCurrentUser(null);
    setBookings([]);
    setNotifications([]);
    setUsers([]);
    setAdminStats(null);
    showToast('Anda telah keluar dari akun.', 'info');
    if (
      currentPage === 'profile' ||
      currentPage === 'admin' ||
      currentPage === 'my-bookings' ||
      currentPage === 'booking'
    ) {
      setCurrentPageState('home');
    }
  };

  // Admin Place Actions (strictly Neon PostgreSQL)
  const createPlace = async (
    placeData: Omit<Place, 'id' | 'createdAt' | 'slug' | 'rating' | 'reviewCount'>
  ): Promise<boolean> => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Akses ditolak atau database belum terhubung.', 'error');
      return false;
    }

    try {
      const { place } = await javeraApi.createPlace(placeData);
      setPlaces((prev) => [place, ...prev]);
      const statsRes = await javeraApi.getAdminStats().catch(() => null);
      if (statsRes) setAdminStats(statsRes.stats);
      showToast(
        `Tempat "${place.name}" berhasil disimpan ke Neon PostgreSQL!`,
        'success'
      );
      return true;
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menambahkan tempat.',
        'error'
      );
      return false;
    }
  };

  const updatePlace = async (id: string, updatedData: Partial<Place>): Promise<boolean> => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Akses ditolak atau database belum terhubung.', 'error');
      return false;
    }

    try {
      const { place } = await javeraApi.updatePlace(id, updatedData);
      setPlaces((prev) => prev.map((p) => (p.id === id ? place : p)));
      const statsRes = await javeraApi.getAdminStats().catch(() => null);
      if (statsRes) setAdminStats(statsRes.stats);
      showToast('Data tempat berhasil diperbarui di database!', 'success');
      return true;
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal memperbarui data tempat.',
        'error'
      );
      return false;
    }
  };

  const deletePlace = async (id: string) => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Akses ditolak atau database belum terhubung.', 'error');
      return;
    }

    const place = places.find((p) => p.id === id);
    try {
      await javeraApi.deletePlace(id);
      setPlaces((prev) => prev.filter((p) => p.id !== id));
      setReviews((prev) => prev.filter((r) => r.placeId !== id));
      const statsRes = await javeraApi.getAdminStats().catch(() => null);
      if (statsRes) setAdminStats(statsRes.stats);
      showToast(
        `Tempat "${place?.name || ''}" berhasil dihapus dari database.`,
        'info'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menghapus tempat.',
        'error'
      );
    }
  };

  const deleteReview = async (reviewId: string) => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Akses ditolak atau database belum terhubung.', 'error');
      return;
    }

    try {
      const outcome = await javeraApi.deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      setPlaces((prev) =>
        prev.map((p) =>
          p.id === outcome.placeId
            ? { ...p, rating: outcome.rating, reviewCount: outcome.reviewCount }
            : p
        )
      );
      showToast('Ulasan telah dihapus dari database.', 'info');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menghapus ulasan.',
        'error'
      );
    }
  };

  const createCategory = async (category: CategoryInfo): Promise<boolean> => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Akses ditolak atau database belum terhubung.', 'error');
      return false;
    }

    try {
      const { category: created } = await javeraApi.createCategory(category);
      setCategories((prev) => [...prev, created]);
      const statsRes = await javeraApi.getAdminStats().catch(() => null);
      if (statsRes) setAdminStats(statsRes.stats);
      showToast(
        `Kategori "${created.name}" berhasil disimpan ke database.`,
        'success'
      );
      return true;
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menambahkan kategori.',
        'error'
      );
      return false;
    }
  };

  const updateCategory = async (
    id: string,
    updatedData: Partial<CategoryInfo>
  ): Promise<boolean> => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Akses ditolak atau database belum terhubung.', 'error');
      return false;
    }

    try {
      const { category: updated } = await javeraApi.updateCategory(id, updatedData);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      showToast(`Kategori "${updated.name}" berhasil diperbarui.`, 'success');
      return true;
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal memperbarui kategori.',
        'error'
      );
      return false;
    }
  };

  const deleteCategory = async (categoryId: string) => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Akses ditolak atau database belum terhubung.', 'error');
      return;
    }

    try {
      await javeraApi.deleteCategory(categoryId);
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      const statsRes = await javeraApi.getAdminStats().catch(() => null);
      if (statsRes) setAdminStats(statsRes.stats);
      showToast('Kategori berhasil dihapus dari database.', 'info');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menghapus kategori.',
        'error'
      );
    }
  };

  const updateAdminUser = async (
    id: string,
    updatedData: {
      name: string;
      email: string;
      role: 'user' | 'admin';
      occupation?: string;
      phone?: string;
    }
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!dbReady || currentUser?.role !== 'admin') {
      const msg = 'Akses ditolak atau database belum terhubung.';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    try {
      const { user } = await javeraApi.updateUser(id, updatedData);
      setUsers((prev) => prev.map((u) => (u.id === id ? user : u)));
      if (currentUser.id === id) {
        setCurrentUser(user);
      }
      const statsRes = await javeraApi.getAdminStats().catch(() => null);
      if (statsRes) setAdminStats(statsRes.stats);
      showToast(`Data pengguna "${user.name}" berhasil diperbarui.`, 'success');
      return { ok: true };
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Gagal memperbarui data pengguna.';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const deleteAdminUser = async (id: string): Promise<boolean> => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Akses ditolak atau database belum terhubung.', 'error');
      return false;
    }

    const target = users.find((u) => u.id === id);
    try {
      await javeraApi.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setReviews((prev) => prev.filter((r) => r.userId !== id));
      const [statsRes, placesRes] = await Promise.allSettled([
        javeraApi.getAdminStats(),
        javeraApi.getPlaces(),
      ]);
      if (statsRes.status === 'fulfilled') setAdminStats(statsRes.value.stats);
      if (placesRes.status === 'fulfilled') setPlaces(placesRes.value.places);
      showToast(
        `Pengguna "${target?.name || ''}" berhasil dihapus dari database.`,
        'success'
      );
      return true;
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menghapus pengguna.',
        'error'
      );
      return false;
    }
  };

  const resetAllDataToDefault = async () => {
    if (!dbReady || currentUser?.role !== 'admin') {
      showToast('Akses ditolak atau database belum terhubung.', 'error');
      return;
    }

    try {
      await javeraApi.resetSampleDatabase();
      const [placesRes, catRes, revRes, bookingsRes, notifRes, usersRes, statsRes] =
        await Promise.allSettled([
          javeraApi.getPlaces(),
          javeraApi.getCategories(),
          javeraApi.getReviews(),
          javeraApi.getAdminBookings(),
          javeraApi.getNotifications(),
          javeraApi.getUsers(),
          javeraApi.getAdminStats(),
        ]);

      if (placesRes.status === 'fulfilled') setPlaces(placesRes.value.places);
      if (catRes.status === 'fulfilled') setCategories(catRes.value.categories);
      if (revRes.status === 'fulfilled') setReviews(revRes.value.reviews);
      if (bookingsRes.status === 'fulfilled') setBookings(bookingsRes.value.bookings);
      if (notifRes.status === 'fulfilled') setNotifications(notifRes.value.notifications);
      if (usersRes.status === 'fulfilled') setUsers(usersRes.value.users);
      if (statsRes.status === 'fulfilled') setAdminStats(statsRes.value.stats);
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
  };

  return (
    <AppContext.Provider
      value={{
        dbReady,
        isLoading,
        dbError,
        places,
        categories,
        reviews,
        users,
        currentUser,
        adminStats,
        currentPage,
        selectedPlaceId,
        selectedJournalSlug,
        setCurrentPage,
        openPlaceDetail,
        openJournalDetail,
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
        changeUserPassword,
        logoutUser,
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