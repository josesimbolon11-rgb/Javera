import type {
  AdminNotification,
  BookingRecord,
  BookingStatus,
  BookingStatusHistory,
  CategoryId,
  CategoryInfo,
  JakartaRegion,
  OperationalHours,
  Place,
  PlaceBookingConfig,
  Review,
  User,
} from '../src/types/index.ts';

export interface DbUserRow {
  id: string;
  name: string;
  email: string;
  username?: string | null;
  password_hash: string;
  role: 'user' | 'admin';
  occupation: string | null;
  phone: string | null;
  favorites: string[];
  history: string[];
  created_at: Date | string;
}

export interface DbPlaceRow {
  id: string;
  name: string;
  slug: string;
  category: CategoryId;
  sub_category: string | null;
  region: JakartaRegion;
  address: string;
  transit_guide: string;
  lat: number;
  lng: number;
  rating: number;
  review_count: number;
  price_category: 'gratis' | 'terjangkau' | 'berbayar';
  price_label: string;
  operating_hours: OperationalHours;
  description: string;
  highlights: string[];
  tips: string;
  facilities: string[];
  image_url: string;
  gallery: string[];
  is_featured: boolean;
  is_popular: boolean;
  publication_status: 'published' | 'draft';
  maps_url: string | null;
  booking_config: PlaceBookingConfig | null;
  created_at: string;
  updated_at: string | null;
}

export interface DbBookingRow {
  id: string;
  booking_code: string;
  place_id: string;
  place_name: string;
  place_image_url: string;
  place_category: CategoryId;
  place_region: JakartaRegion;
  place_address: string;
  user_id: string;
  user_name: string;
  user_email: string;
  user_phone: string;
  user_age: number | null;
  user_gender: 'Laki-laki' | 'Perempuan' | null;
  origin_region: JakartaRegion | null;
  distance_km: number | null;
  distance_fee: number;
  is_far_location: boolean;
  payment_method: BookingRecord['paymentMethod'] | null;
  payment_provider: string | null;
  booking_reason: string | null;
  visit_date: string;
  time_slot: string;
  visitor_count: number;
  selected_service: string;
  notes: string | null;
  price_per_person: number;
  total_price: number;
  is_free: boolean;
  cancellation_policy: string;
  status: BookingStatus;
  status_history: BookingStatusHistory[];
  admin_notes: string | null;
  rejection_reason: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface DbCategoryRow {
  id: CategoryId;
  name: string;
  icon: string;
  description: string;
  badge_color: string;
  accent_color: string;
}

export interface DbReviewRow {
  id: string;
  place_id: string;
  user_id: string;
  user_name: string;
  user_avatar: string | null;
  rating: number;
  comment: string;
  visit_type: Review['visitType'] | null;
  helpful_count: number;
  date: string;
}

export interface DbNotificationRow {
  id: string;
  user_id: string | null;
  title: string;
  message: string;
  time_label: string;
  type: AdminNotification['type'];
  is_read: boolean;
  target_role: 'admin' | 'user' | 'all';
  link_tab: AdminNotification['linkTab'] | null;
  link_place_id: string | null;
  link_booking_id: string | null;
}

export const mapUserRow = (row: DbUserRow): User => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  occupation: row.occupation ?? undefined,
  phone: row.phone ?? undefined,
  favorites: Array.isArray(row.favorites) ? row.favorites : [],
  history: Array.isArray(row.history) ? row.history : [],
  createdAt:
    row.created_at instanceof Date
      ? row.created_at.toISOString().split('T')[0]
      : String(row.created_at).split('T')[0],
});

export const mapPlaceRow = (row: DbPlaceRow): Place => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  category: row.category,
  subCategory: row.sub_category ?? undefined,
  region: row.region,
  address: row.address,
  transitGuide: row.transit_guide,
  coordinates: [Number(row.lat), Number(row.lng)],
  rating: Number(row.rating),
  reviewCount: Number(row.review_count),
  priceCategory: row.price_category,
  priceLabel: row.price_label,
  operatingHours: row.operating_hours,
  description: row.description,
  highlights: Array.isArray(row.highlights) ? row.highlights : [],
  tips: row.tips,
  facilities: Array.isArray(row.facilities) ? row.facilities : [],
  imageUrl: row.image_url,
  gallery: Array.isArray(row.gallery) ? row.gallery : [],
  isFeatured: row.is_featured,
  isPopular: row.is_popular,
  publicationStatus: row.publication_status,
  mapsUrl: row.maps_url ?? undefined,
  bookingConfig: row.booking_config ?? undefined,
  createdAt: row.created_at,
  updatedAt: row.updated_at ?? undefined,
});

export const mapBookingRow = (row: DbBookingRow): BookingRecord => ({
  id: row.id,
  bookingCode: row.booking_code,
  placeId: row.place_id,
  placeName: row.place_name,
  placeImageUrl: row.place_image_url,
  placeCategory: row.place_category,
  placeRegion: row.place_region,
  placeAddress: row.place_address,
  userId: row.user_id,
  userName: row.user_name,
  userEmail: row.user_email,
  userPhone: row.user_phone,
  userAge: row.user_age ?? undefined,
  userGender: row.user_gender ?? undefined,
  originRegion: row.origin_region ?? undefined,
  distanceKm: row.distance_km !== null ? Number(row.distance_km) : undefined,
  distanceFee: Number(row.distance_fee || 0),
  isFarLocation: Boolean(row.is_far_location),
  paymentMethod: row.payment_method ?? undefined,
  paymentProvider: row.payment_provider ?? undefined,
  bookingReason: row.booking_reason ?? undefined,
  visitDate: row.visit_date,
  timeSlot: row.time_slot,
  visitorCount: Number(row.visitor_count),
  selectedService: row.selected_service,
  notes: row.notes ?? undefined,
  pricePerPerson: Number(row.price_per_person || 0),
  totalPrice: Number(row.total_price || 0),
  isFree: Boolean(row.is_free),
  cancellationPolicy: row.cancellation_policy,
  status: row.status,
  statusHistory: Array.isArray(row.status_history) ? row.status_history : [],
  adminNotes: row.admin_notes ?? undefined,
  rejectionReason: row.rejection_reason ?? undefined,
  createdAt:
    row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  updatedAt:
    row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
});

export const mapCategoryRow = (row: DbCategoryRow): CategoryInfo => ({
  id: row.id,
  name: row.name,
  icon: row.icon,
  description: row.description,
  badgeColor: row.badge_color,
  accentColor: row.accent_color,
});

export const mapReviewRow = (row: DbReviewRow): Review => ({
  id: row.id,
  placeId: row.place_id,
  userId: row.user_id,
  userName: row.user_name,
  userAvatar: row.user_avatar ?? undefined,
  rating: Number(row.rating),
  comment: row.comment,
  visitType: row.visit_type ?? 'Rekreasi',
  helpfulCount: Number(row.helpful_count || 0),
  date: row.date,
});

export const mapNotificationRow = (row: DbNotificationRow): AdminNotification => ({
  id: row.id,
  userId: row.user_id ?? undefined,
  title: row.title,
  message: row.message,
  time: row.time_label,
  type: row.type,
  isRead: Boolean(row.is_read),
  targetRole: row.target_role,
  linkTab: row.link_tab ?? undefined,
  linkPlaceId: row.link_place_id ?? undefined,
  linkBookingId: row.link_booking_id ?? undefined,
});
