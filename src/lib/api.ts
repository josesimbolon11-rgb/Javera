import type {
  AdminNotification,
  BookingRecord,
  BookingStatus,
  CategoryInfo,
  Place,
  Review,
  User,
} from '../types';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// Keep auth token strictly in memory (never localStorage or sessionStorage)
let inMemoryToken: string | null = null;

export const setApiAuthToken = (token: string | null): void => {
  inMemoryToken = token;
};

export const getApiAuthToken = (): string | null => inMemoryToken;

const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiBase
  ? rawApiBase.endsWith('/api')
    ? rawApiBase
    : `${rawApiBase}/api`
  : '/api';

async function request<T>(
  path: string,
  options: RequestInit = {},
  config: { skipAuth?: boolean } = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (!config.skipAuth && inMemoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = {};
    }
  }

  if (!response.ok) {
    const fallbackMessage =
      response.status === 403
        ? 'Akses ditolak (status 403). Pastikan izin akses atau konfigurasi ADMIN_PASSCODE / ADMIN_SETUP_TOKEN di Secrets server sudah aktif.'
        : `Permintaan API gagal (status ${response.status})`;
    const errorMessage =
      typeof data.error === 'string' && data.error.trim() ? data.error : fallbackMessage;
    const errorCode = typeof data.code === 'string' ? data.code : undefined;
    throw new ApiError(errorMessage, response.status, errorCode);
  }

  return data as T;
}

export interface HealthResponse {
  ok: boolean;
  databaseConfigured: boolean;
  databaseConnected: boolean;
  serverTime?: string | null;
  tables?: string[];
  error?: string;
}

export interface AdminStatusResponse {
  envConfigured: boolean;
  setupTokenConfigured: boolean;
  adminClaimed: boolean;
  setupLocked: boolean;
  databaseConfigured: boolean;
}

export const javeraApi = {
  getHealth: () => request<HealthResponse>('/health', {}, { skipAuth: true }),

  getAdminStatus: () => request<AdminStatusResponse>('/auth/admin-status', {}, { skipAuth: true }),

  setupAdminPassword: (password: string, setupToken?: string) =>
    request<{ user: User; token: string }>(
      '/auth/admin-setup',
      {
        method: 'POST',
        headers: setupToken ? { 'x-admin-setup-token': setupToken } : undefined,
        body: JSON.stringify({ password }),
      },
      { skipAuth: true }
    ),

  login: (email: string, password: string) =>
    request<{ user: User; token: string }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      { skipAuth: true }
    ),

  register: (name: string, email: string, password: string, occupation?: string) =>
    request<{ user: User; token: string }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({ name, email, password, occupation }),
      },
      { skipAuth: true }
    ),

  loginDemoUser: () =>
    request<{ user: User; token: string }>(
      '/auth/demo-user',
      {
        method: 'POST',
      },
      { skipAuth: true }
    ),

  getMe: () => request<{ user: User }>('/auth/me'),

  toggleFavorite: (placeId: string) =>
    request<{ user: User; added: boolean }>('/auth/favorites', {
      method: 'PATCH',
      body: JSON.stringify({ placeId }),
    }),

  recordHistory: (placeId: string) =>
    request<{ user: User }>('/auth/history', {
      method: 'PATCH',
      body: JSON.stringify({ placeId }),
    }),

  getPlaces: () => request<{ places: Place[] }>('/places'),

  createPlace: (
    place: Omit<Place, 'id' | 'createdAt' | 'slug' | 'rating' | 'reviewCount'>
  ) =>
    request<{ place: Place }>('/places', {
      method: 'POST',
      body: JSON.stringify(place),
    }),

  updatePlace: (id: string, updatedData: Partial<Place>) =>
    request<{ place: Place }>(`/places/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(updatedData),
    }),

  deletePlace: (id: string) =>
    request<{ deletedId: string }>(`/places/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getCategories: () => request<{ categories: CategoryInfo[] }>('/categories'),

  createCategory: (category: CategoryInfo) =>
    request<{ category: CategoryInfo }>('/categories', {
      method: 'POST',
      body: JSON.stringify(category),
    }),

  deleteCategory: (id: string) =>
    request<{ deletedId: string }>(`/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getReviews: (placeId?: string) =>
    request<{ reviews: Review[] }>(
      placeId ? `/reviews?placeId=${encodeURIComponent(placeId)}` : '/reviews'
    ),

  createReview: (
    placeId: string,
    rating: number,
    comment: string,
    visitType: Review['visitType'] = 'Rekreasi'
  ) =>
    request<{ review: Review; rating: number; reviewCount: number }>('/reviews', {
      method: 'POST',
      body: JSON.stringify({ placeId, rating, comment, visitType }),
    }),

  deleteReview: (id: string) =>
    request<{ deletedId: string; placeId: string; rating: number; reviewCount: number }>(
      `/reviews/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    ),

  getMyBookings: () => request<{ bookings: BookingRecord[] }>('/bookings/me'),

  getAdminBookings: () => request<{ bookings: BookingRecord[] }>('/bookings/admin/all'),

  createBooking: (
    payload: Omit<
      BookingRecord,
      'id' | 'bookingCode' | 'createdAt' | 'updatedAt' | 'status' | 'statusHistory'
    >
  ) =>
    request<{ booking: BookingRecord }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  cancelBooking: (bookingId: string, reason?: string) =>
    request<{ booking: BookingRecord }>(
      `/bookings/${encodeURIComponent(bookingId)}/cancel`,
      {
        method: 'PATCH',
        body: JSON.stringify({ reason }),
      }
    ),

  updateBookingStatus: (
    bookingId: string,
    status: BookingStatus,
    note?: string,
    adminNotes?: string,
    rejectionReason?: string
  ) =>
    request<{ booking: BookingRecord }>(
      `/bookings/admin/${encodeURIComponent(bookingId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, note, adminNotes, rejectionReason }),
      }
    ),

  getNotifications: () =>
    request<{ notifications: AdminNotification[] }>('/notifications'),

  markNotificationRead: (id: string) =>
    request<{ notification: AdminNotification }>(
      `/notifications/${encodeURIComponent(id)}/read`,
      { method: 'PATCH' }
    ),

  markAllNotificationsRead: () =>
    request<{ ok: boolean }>('/notifications/read-all', { method: 'PATCH' }),

  getUsers: () => request<{ users: User[] }>('/users'),

  resetSampleDatabase: () =>
    request<{ ok: boolean }>('/admin/reset-seed', { method: 'POST' }),
};
