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

// Keep auth token strictly in memory (never localStorage or sessionStorage);
// persistent reload auth is backed by HttpOnly session cookie from server.
let inMemoryToken: string | null = null;

export const setApiAuthToken = (token: string | null): void => {
  inMemoryToken = token;
};

export const getApiAuthToken = (): string | null => inMemoryToken;

export const API_BASE = '/api';

async function request<T>(
  path: string,
  options: RequestInit = {},
  config: { skipAuth?: boolean } = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (!headers.has('X-Requested-With')) {
    headers.set('X-Requested-With', 'XMLHttpRequest');
  }
  if (!config.skipAuth && inMemoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    cache: 'no-store',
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
        ? 'Akses ditolak (status 403). Anda tidak memiliki izin untuk tindakan ini.'
        : `Permintaan API gagal (status ${response.status})`;
    const errorMessage =
      typeof data.error === 'string' && data.error.trim() ? data.error : fallbackMessage;
    const errorCode = typeof data.code === 'string' ? data.code : undefined;
    throw new ApiError(errorMessage, response.status, errorCode);
  }

  return data as T;
}

export interface HealthResponse {
  status?: 'ok' | 'error';
  server?: string;
  database?: 'connected' | 'unavailable';
  ok: boolean;
  backendReachable?: boolean;
  databaseConfigured: boolean;
  databaseConnected: boolean;
  selectOneOk?: boolean;
  serverTime?: string | null;
  tables?: string[];
  stage?: string;
  pgCode?: string;
  routine?: string;
  safeReason?: string;
  error?: string;
}

export interface AdminStatusResponse {
  adminClaimed: boolean;
  needsSetup: boolean;
  databaseConfigured: boolean;
  databaseConnected?: boolean;
  pgCode?: string;
}

export interface AdminStatsResponse {
  stats: {
    totalUsers: number;
    citizenUsers: number;
    adminUsers: number;
    totalPlaces: number;
    publishedPlaces: number;
    draftPlaces: number;
    totalBookings: number;
    pendingBookings: number;
    processingBookings: number;
    approvedBookings: number;
    rejectedBookings: number;
    cancelledBookings: number;
    completedBookings: number;
    totalCategories: number;
    totalReviews: number;
    regionBreakdown: Array<{ region: string; count: number }>;
  };
}

export const javeraApi = {
  getHealth: async (): Promise<HealthResponse> => {
    let response: Response;
    try {
      response = await fetch(`${API_BASE}/health`, {
        credentials: 'include',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
    } catch (networkErr) {
      return {
        status: 'error',
        ok: false,
        backendReachable: false,
        databaseConfigured: false,
        databaseConnected: false,
        error: `Gagal menghubungi endpoint backend /api/health (${networkErr instanceof Error ? networkErr.message : 'network error'}). Pastikan server Express aktif.`,
      };
    }

    const contentType = (response.headers.get('content-type') || '').trim();
    const rawText = await response.text();
    let data: Partial<HealthResponse> | null = null;
    try {
      const parsed = JSON.parse(rawText);
      if (
        parsed &&
        typeof parsed === 'object' &&
        ('databaseConfigured' in parsed || 'status' in parsed)
      ) {
        data = parsed as Partial<HealthResponse>;
      }
    } catch {
      data = null;
    }

    if (!data) {
      const isHtmlBody = /^\s*</.test(rawText);
      const bodyKind = !rawText.trim()
        ? 'respons kosong'
        : isHtmlBody
        ? 'halaman HTML statis'
        : 'respons non-JSON';
      return {
        status: 'error',
        ok: false,
        backendReachable: false,
        databaseConfigured: false,
        databaseConnected: false,
        error: `Endpoint backend /api/health mengembalikan ${bodyKind} (status ${response.status}${contentType ? `, Content-Type: ${contentType}` : ''}), bukan JSON valid. Pastikan server Express aktif dan routing /api/* tidak tertimpa halaman statis.`,
      };
    }

    return {
      status: data.status,
      server: data.server,
      database: data.database,
      ok: Boolean(data.ok),
      backendReachable: true,
      databaseConfigured: Boolean(data.databaseConfigured),
      databaseConnected: Boolean(data.databaseConnected),
      selectOneOk: data.selectOneOk,
      serverTime: data.serverTime ?? null,
      tables: data.tables,
      stage: data.stage,
      pgCode: data.pgCode,
      routine: data.routine,
      safeReason: data.safeReason,
      error:
        data.error ||
        (!response.ok ? `Health check gagal (status ${response.status}).` : undefined),
    };
  },

  getAdminStatus: () => request<AdminStatusResponse>('/auth/admin-status', {}, { skipAuth: true }),

  setupAdminPassword: (password: string, identifier?: string) =>
    request<{ user: User; token: string }>(
      '/auth/admin-setup',
      {
        method: 'POST',
        body: JSON.stringify({ password, identifier }),
      },
      { skipAuth: true }
    ),

  login: (identifier: string, password: string) =>
    request<{ user: User; token: string }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      },
      { skipAuth: true }
    ),

  register: (
    name: string,
    email: string,
    password: string,
    occupation?: string,
    username?: string
  ) =>
    request<{ user: User; token: string }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({ name, email, password, occupation, username: username || undefined }),
      },
      { skipAuth: true }
    ),

  logout: () =>
    request<{ ok: boolean }>('/auth/logout', { method: 'POST' }, { skipAuth: true }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean; message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  forgotPassword: (email: string) =>
    request<{ ok: boolean; requiresEmailVerification?: boolean; message: string }>(
      '/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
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

  updateCategory: (id: string, updatedData: Partial<CategoryInfo>) =>
    request<{ category: CategoryInfo }>(`/categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(updatedData),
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

  createAdminNotification: (payload: {
    title: string;
    message: string;
    targetRole: 'all' | 'user' | 'admin';
    type?: 'recommendation' | 'system' | 'place' | 'booking';
    linkPlaceId?: string;
  }) =>
    request<{ notification: AdminNotification }>('/notifications/admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteNotification: (id: string) =>
    request<{ deletedId: string }>(`/notifications/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  markNotificationRead: (id: string) =>
    request<{ notification: AdminNotification }>(
      `/notifications/${encodeURIComponent(id)}/read`,
      { method: 'PATCH' }
    ),

  markAllNotificationsRead: () =>
    request<{ ok: boolean }>('/notifications/read-all', { method: 'PATCH' }),

  getAdminStats: () => request<AdminStatsResponse>('/admin/stats'),

  getUsers: () => request<{ users: User[] }>('/users'),

  updateUser: (
    id: string,
    payload: {
      name: string;
      email: string;
      role: 'user' | 'admin';
      occupation?: string;
      phone?: string;
    }
  ) =>
    request<{ user: User }>(`/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteUser: (id: string) =>
    request<{ deletedId: string }>(`/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  resetSampleDatabase: () =>
    request<{ ok: boolean }>('/admin/reset-seed', { method: 'POST' }),
};
