import { z } from 'zod';
import type { JakartaRegion } from '../src/types/index.ts';

export const CATEGORY_IDS = [
  'taman',
  'perpustakaan',
  'belajar',
  'kreatif',
  'ibadah',
  'hiburan',
  'kuliner',
  'belanja',
  'budaya',
] as const;

export const JAKARTA_REGIONS = [
  'Jakarta Pusat',
  'Jakarta Selatan',
  'Jakarta Barat',
  'Jakarta Timur',
  'Jakarta Utara',
] as const;

export const BOOKING_STATUSES = [
  'belum_dibooking',
  'sedang_diproses',
  'sudah_dibooking',
  'ditolak',
  'dibatalkan',
  'selesai',
  'menunggu_konfirmasi',
  'dikonfirmasi',
] as const;

export const isSafeUrl = (value: string): boolean => {
  const trimmed = value.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const safeUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(1000)
  .refine(isSafeUrl, 'URL tidak valid atau protokol tidak diizinkan.');

export const placeBookingConfigSchema = z
  .object({
    isBookingAvailable: z.boolean(),
    serviceType: z.string().trim().min(1).max(200),
    availableSlots: z.array(z.string().trim().min(1).max(100)).min(1).max(20),
    maxCapacityPerSlot: z.number().int().min(1).max(1000),
    pricePerPerson: z.number().int().min(0).max(50000000),
    isFree: z.boolean(),
    services: z.array(z.string().trim().min(1).max(200)).min(1).max(20),
    cancellationPolicy: z.string().trim().max(500).default(''),
    visitGuidelines: z.string().trim().max(1000).default(''),
  })
  .optional();

export const placeCreateSchema = z.object({
  name: z.string().trim().min(2, 'Nama tempat minimal 2 karakter').max(180),
  category: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  subCategory: z.string().trim().max(120).optional(),
  region: z.enum(JAKARTA_REGIONS),
  address: z.string().trim().min(4, 'Alamat minimal 4 karakter').max(350),
  transitGuide: z.string().trim().max(400).default('Akses transportasi umum DKI Jakarta.'),
  coordinates: z.tuple([
    z.number().min(-90).max(90),
    z.number().min(-180).max(180),
  ]),
  priceCategory: z.enum(['gratis', 'terjangkau', 'berbayar']).default('gratis'),
  priceLabel: z.string().trim().min(1).max(120).default('Fasilitas Terbuka / Gratis'),
  operatingHours: z.object({
    today: z.string().trim().min(1).max(120),
    schedule: z.record(z.string(), z.string()),
    isOpenNow: z.boolean(),
  }),
  description: z.string().trim().min(5, 'Deskripsi minimal 5 karakter').max(2000),
  highlights: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
  tips: z.string().trim().max(500).default(''),
  facilities: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  imageUrl: safeUrlSchema.default('/images/hero_jakarta_skyline.jpg'),
  gallery: z.array(safeUrlSchema).max(12).default(['/images/hero_jakarta_skyline.jpg']),
  isFeatured: z.boolean().optional(),
  isPopular: z.boolean().optional(),
  publicationStatus: z.enum(['published', 'draft']).default('published'),
  mapsUrl: safeUrlSchema.optional(),
  bookingConfig: placeBookingConfigSchema,
});

export const placeUpdateSchema = placeCreateSchema.partial();

export const bookingCreateSchema = z.object({
  placeId: z.string().trim().min(1).max(100),
  userName: z.string().trim().min(2, 'Nama pemesan wajib diisi').max(120),
  userEmail: z.string().trim().email('Alamat Gmail/email tidak valid').max(160),
  userPhone: z.string().trim().min(8, 'Nomor telepon minimal 8 digit').max(30),
  userAge: z.number().int().min(5).max(120),
  userGender: z.enum(['Laki-laki', 'Perempuan']),
  originRegion: z.enum(JAKARTA_REGIONS),
  paymentMethod: z
    .enum(['Gratis (Lokasi Dekat)', 'QRIS', 'Transfer Bank', 'E-Wallet'])
    .optional(),
  paymentProvider: z.string().trim().max(120).optional(),
  bookingReason: z.string().trim().min(3, 'Alasan kunjungan wajib diisi').max(800),
  visitDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD'),
  timeSlot: z.string().trim().min(2).max(100),
  visitorCount: z.number().int().min(1).max(200),
  selectedService: z.string().trim().min(1).max(200),
  notes: z.string().trim().max(500).optional(),
});

export const bookingStatusUpdateSchema = z.object({
  status: z.enum(BOOKING_STATUSES),
  note: z.string().trim().max(500).optional(),
  adminNotes: z.string().trim().max(500).optional(),
  rejectionReason: z.string().trim().max(500).optional(),
});

export const bookingCancelSchema = z.object({
  reason: z.string().trim().max(400).optional(),
});

export const loginSchema = z
  .object({
    identifier: z.string().trim().min(2, 'Masukkan username atau email').max(160).optional(),
    email: z.string().trim().min(2, 'Masukkan username atau email').max(160).optional(),
    password: z.string().min(4, 'Kata sandi minimal 4 karakter').max(128),
  })
  .refine((data) => Boolean((data.identifier || data.email || '').trim()), {
    message: 'Masukkan username atau email.',
  });

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(120),
  email: z.string().trim().email('Format email tidak valid').max(160),
  username: z
    .string()
    .trim()
    .min(3, 'Username minimal 3 karakter')
    .max(60)
    .regex(/^[a-zA-Z0-9._-]+$/, 'Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung')
    .optional(),
  password: z.string().min(4, 'Kata sandi minimal 4 karakter').max(128),
  occupation: z.string().trim().max(120).optional(),
});

export const adminSetupSchema = z.object({
  identifier: z.string().trim().min(2).max(160).optional(),
  password: z.string().min(6, 'Kata sandi admin minimal 6 karakter').max(128),
});

export const reviewCreateSchema = z.object({
  placeId: z.string().trim().min(1).max(100),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(3, 'Ulasan minimal 3 karakter').max(1200),
  visitType: z
    .enum(['Belajar', 'Olahraga', 'Rekreasi', 'Kerja Santai', 'Kunjungan Singkat'])
    .default('Rekreasi'),
});

export const categoryCreateSchema = z.object({
  id: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(100),
  icon: z.string().trim().min(1).max(60).default('MapPin'),
  description: z.string().trim().min(3).max(400),
  badgeColor: z.string().trim().min(1).max(120).default('text-blue-700 bg-blue-50'),
  accentColor: z.string().trim().min(1).max(40).default('#2563EB'),
});

export const categoryUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  icon: z.string().trim().min(1).max(60).optional(),
  description: z.string().trim().min(3).max(400).optional(),
  badgeColor: z.string().trim().min(1).max(120).optional(),
  accentColor: z.string().trim().min(1).max(40).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(4, 'Kata sandi saat ini minimal 4 karakter').max(128),
  newPassword: z.string().min(6, 'Kata sandi baru minimal 6 karakter').max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(160),
});

export const adminNotificationCreateSchema = z.object({
  title: z.string().trim().min(3, 'Judul notifikasi minimal 3 karakter').max(160),
  message: z.string().trim().min(5, 'Pesan notifikasi minimal 5 karakter').max(1000),
  targetRole: z.enum(['all', 'user', 'admin']).default('user'),
  type: z.enum(['recommendation', 'system', 'place', 'booking']).default('recommendation'),
  linkPlaceId: z.string().trim().max(100).optional(),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(120),
  email: z.string().trim().email('Format email tidak valid').max(160),
  role: z.enum(['user', 'admin']),
  occupation: z.string().trim().max(120).optional().nullable(),
  phone: z
    .string()
    .trim()
    .max(30, 'Nomor telepon maksimal 30 karakter')
    .refine(
      (val) => val.length === 0 || /^[0-9+\-\s()]{8,25}$/.test(val),
      'Format nomor telepon tidak valid (8–25 digit)'
    )
    .optional()
    .nullable(),
});

export const REGION_CENTER_COORDS: Record<JakartaRegion, [number, number]> = {
  'Jakarta Pusat': [-6.1805, 106.8284],
  'Jakarta Selatan': [-6.2615, 106.8106],
  'Jakarta Barat': [-6.1674, 106.7637],
  'Jakarta Timur': [-6.2250, 106.9004],
  'Jakarta Utara': [-6.1384, 106.8639],
};

export const FAR_DISTANCE_THRESHOLD_KM = 10;

export const calculateDistanceKm = (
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

export const computeDistanceFee = (distanceKm: number): number => {
  if (distanceKm <= FAR_DISTANCE_THRESHOLD_KM) return 0;
  if (distanceKm <= 15) return 15000;
  return 25000;
};
