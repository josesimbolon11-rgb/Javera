export type CategoryId = 
  | 'taman' 
  | 'perpustakaan' 
  | 'belajar' 
  | 'kreatif' 
  | 'ibadah' 
  | 'hiburan' 
  | 'kuliner' 
  | 'belanja' 
  | 'budaya';

export type JakartaRegion = 
  | 'Jakarta Pusat' 
  | 'Jakarta Selatan' 
  | 'Jakarta Barat' 
  | 'Jakarta Timur' 
  | 'Jakarta Utara';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  icon: string;
  description: string;
  badgeColor: string;
  accentColor: string;
}

export interface OperationalHours {
  today: string;
  schedule: Record<string, string>;
  isOpenNow: boolean;
}

export interface PlaceBookingConfig {
  isBookingAvailable: boolean;
  serviceType: string; // e.g. 'Sesi Kunjungan & Loker', 'Tiket Masuk & Observatorium', 'Ruang Kreatif & Lokakarya'
  availableSlots: string[]; // e.g. ['09:00 - 11:30 WIB', '13:00 - 15:30 WIB', '16:00 - 18:30 WIB']
  maxCapacityPerSlot: number;
  pricePerPerson: number; // 0 for free
  isFree: boolean;
  services: string[]; // Options e.g. ['Akses Reguler', 'Ruang Diskusi & Loker', 'Tur Panduan Kurator']
  cancellationPolicy: string;
  visitGuidelines: string;
}

export interface Place {
  id: string;
  name: string;
  slug: string;
  category: CategoryId;
  subCategory?: string;
  region: JakartaRegion;
  address: string;
  transitGuide: string;
  coordinates: [number, number]; // [lat, lng]
  rating: number;
  reviewCount: number;
  priceCategory: 'gratis' | 'terjangkau' | 'berbayar';
  priceLabel: string;
  operatingHours: OperationalHours;
  description: string;
  highlights: string[];
  tips: string;
  facilities: string[];
  imageUrl: string;
  gallery: string[];
  isFeatured?: boolean;
  isPopular?: boolean;
  publicationStatus?: 'published' | 'draft';
  mapsUrl?: string;
  createdAt: string;
  updatedAt?: string;
  bookingConfig?: PlaceBookingConfig;
}

export interface Review {
  id: string;
  placeId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  date: string;
  helpfulCount: number;
  visitType?: 'Belajar' | 'Olahraga' | 'Rekreasi' | 'Kerja Santai' | 'Kunjungan Singkat';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  occupation?: string;
  avatar?: string;
  createdAt: string;
  favorites: string[];
  history: string[];
  phone?: string;
}

export interface FilterState {
  searchQuery: string;
  region: string;
  category: string;
  priceCategory: string;
  facilities: string[];
  sortBy: 'rating' | 'popular' | 'name' | 'price';
}

export type BookingStatus = 
  | 'belum_dibooking'
  | 'sedang_diproses'
  | 'sudah_dibooking'
  | 'ditolak' 
  | 'dibatalkan' 
  | 'selesai'
  | 'menunggu_konfirmasi' 
  | 'dikonfirmasi';

export interface BookingStatusHistory {
  status: BookingStatus;
  timestamp: string;
  updatedBy: string;
  note?: string;
}

export interface BookingRecord {
  id: string;
  bookingCode: string;
  placeId: string;
  placeName: string;
  placeImageUrl: string;
  placeCategory: CategoryId;
  placeRegion: JakartaRegion;
  placeAddress: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  userAge?: number;
  userGender?: 'Laki-laki' | 'Perempuan';
  originRegion?: JakartaRegion;
  distanceKm?: number;
  distanceFee?: number;
  isFarLocation?: boolean;
  paymentMethod?: 'Gratis (Lokasi Dekat)' | 'QRIS' | 'Transfer Bank' | 'E-Wallet';
  paymentProvider?: string;
  bookingReason?: string; // Alasan & tujuan memilih tempat tersebut
  visitDate: string; // YYYY-MM-DD
  timeSlot: string;
  visitorCount: number;
  selectedService: string;
  notes?: string;
  pricePerPerson: number;
  totalPrice: number;
  isFree: boolean;
  cancellationPolicy: string;
  status: BookingStatus;
  statusHistory: BookingStatusHistory[];
  adminNotes?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminNotification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  time: string;
  type: 'review' | 'place' | 'system' | 'like' | 'recommendation' | 'booking';
  isRead: boolean;
  targetRole?: 'admin' | 'user' | 'all';
  linkTab?: 'places' | 'reviews' | 'categories' | 'users' | 'bookings';
  linkPlaceId?: string;
  linkBookingId?: string;
}

export type AppNotification = AdminNotification;