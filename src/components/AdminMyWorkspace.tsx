import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Compass,
  Edit3,
  Layers,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Plus,
  Quote,
  RefreshCw,
  Settings,
  Star,
  StickyNote,
  Ticket,
  Trash2,
  Users,
  Bell,
  Check,
  X,
  ArrowUpRight,
} from 'lucide-react';
import type { User } from '../types';
import type { AdminTab } from '../context/AppContext';

interface WorkspaceNote {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

interface QuickAccessItem {
  id: AdminTab;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  isSettingsTarget?: boolean;
}

interface DailyQuote {
  text: string;
  theme: string;
  placeHint: string;
}

interface AdminMyWorkspaceProps {
  currentUser: User;
  onNavigateTab: (tab: AdminTab) => void;
  onFocusAccountSettings: () => void;
}

const QUICK_ACCESS_ITEMS: QuickAccessItem[] = [
  {
    id: 'places',
    label: 'Kelola Destinasi',
    description: 'Tambah, sunting, dan kurasi daftar ruang publik Jakarta.',
    icon: MapPin,
    accentClass: 'bg-emerald-50 text-[#15803D]',
  },
  {
    id: 'categories',
    label: 'Kelola Kategori',
    description: 'Atur struktur dan deskripsi kategori eksplorasi kota.',
    icon: Layers,
    accentClass: 'bg-sky-50 text-[#0284C7]',
  },
  {
    id: 'reviews',
    label: 'Kelola Testimoni',
    description: 'Moderasi ulasan dan masukan langsung dari pengunjung.',
    icon: MessageSquare,
    accentClass: 'bg-teal-50 text-[#0F766E]',
  },
  {
    id: 'settings',
    label: 'Pengaturan Admin',
    description: 'Akses profil pengelola, kata sandi, dan pemeliharaan data.',
    icon: Settings,
    accentClass: 'bg-slate-100 text-[#0B2545]',
    isSettingsTarget: true,
  },
  {
    id: 'bookings',
    label: 'Kelola Booking',
    description: 'Tinjau permintaan reservasi dan konfirmasi jadwal kunjungan.',
    icon: Ticket,
    accentClass: 'bg-emerald-50 text-[#15803D]',
  },
  {
    id: 'users',
    label: 'Manajemen Pengguna',
    description: 'Kelola akun pengguna dan peran pengelola platform.',
    icon: Users,
    accentClass: 'bg-sky-50 text-[#0284C7]',
  },
  {
    id: 'notifications',
    label: 'Pusat Notifikasi',
    description: 'Pantau aktivitas terbaru dan kirim pengumuman resmi.',
    icon: Bell,
    accentClass: 'bg-teal-50 text-[#0F766E]',
  },
  {
    id: 'overview',
    label: 'Dashboard Utama',
    description: 'Lihat ringkasan statistik direktori dan aktivitas kota.',
    icon: LayoutDashboard,
    accentClass: 'bg-slate-100 text-[#0B2545]',
  },
];

const DAILY_INSPIRATIONS: DailyQuote[] = [
  {
    text: 'Setiap sudut Jakarta menyimpan jeda yang tenang—mulai dari taman kota yang teduh hingga ruang baca yang menjaga rasa ingin tahu tetap hidup.',
    theme: 'Eksplorasi Ruang Publik',
    placeHint: 'Jakarta Pusat · Jakarta Selatan',
  },
  {
    text: 'Kota terbaik bukan hanya dibangun dari gedung tinggi, melainkan dari tempat-tempat ramah tempat warga bertemu, belajar, dan berbagi cerita.',
    theme: 'Ruang Komunitas',
    placeHint: 'Taman Kota & Hub Kreatif',
  },
  {
    text: 'Merawat direktori destinasi berarti membantu seseorang menemukan tempat favorit barunya untuk berkarya, beristirahat, dan merayakan hari.',
    theme: 'Kurasi & Kreativitas',
    placeHint: 'Perpustakaan & Studio Seni',
  },
  {
    text: 'Dari jejak sejarah Kota Tua hingga ruang terbuka hijau di selatan, Jakarta selalu memberi ruang bagi langkah baru untuk menemukan makna.',
    theme: 'Jejak Kota Jakarta',
    placeHint: 'Wisata Budaya & Heritage',
  },
  {
    text: 'Perjalanan kecil di tengah kota sering kali menghadirkan perspektif paling segar—cukup luangkan waktu untuk melihat sekeliling lebih dekat.',
    theme: 'Inspirasi Harian',
    placeHint: 'Sudut Tersembunyi Jakarta',
  },
  {
    text: 'Kualitas panduan yang rapi hari ini adalah awal dari pengalaman berkunjung yang nyaman bagi ribuan penjelajah kota esok hari.',
    theme: 'Dedikasi Pengelola',
    placeHint: 'Direktori Publik Javera',
  },
];

const DEFAULT_FAVORITES: AdminTab[] = ['places', 'categories', 'reviews'];

const readStorage = <T,>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const writeStorage = (key: string, value: unknown): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
};

const getTimeGreeting = (hour: number): string => {
  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const getDayOfYear = (date: Date): number => {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

export const AdminMyWorkspace: React.FC<AdminMyWorkspaceProps> = ({
  currentUser,
  onNavigateTab,
  onFocusAccountSettings,
}) => {
  const notesStorageKey = `javera_admin_workspace_notes_${currentUser.id}`;
  const favoritesStorageKey = `javera_admin_workspace_favorites_${currentUser.id}`;

  const [now, setNow] = useState<Date>(() => new Date());

  const [notes, setNotes] = useState<WorkspaceNote[]>(() =>
    readStorage<WorkspaceNote[]>(notesStorageKey, [])
  );
  const [favoriteIds, setFavoriteIds] = useState<AdminTab[]>(() =>
    readStorage<AdminTab[]>(favoritesStorageKey, DEFAULT_FAVORITES)
  );

  // Note composer & edit state
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [noteFormError, setNoteFormError] = useState<string | null>(null);

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteTitle, setEditNoteTitle] = useState('');
  const [editNoteContent, setEditNoteContent] = useState('');

  // Quote index initialized deterministically by today's date
  const [quoteOffset, setQuoteOffset] = useState<number>(0);

  // Sync local clock every second
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Reload notes/favorites if admin user changes
  useEffect(() => {
    setNotes(readStorage<WorkspaceNote[]>(notesStorageKey, []));
    setFavoriteIds(readStorage<AdminTab[]>(favoritesStorageKey, DEFAULT_FAVORITES));
  }, [notesStorageKey, favoritesStorageKey]);

  const greetingText = useMemo(() => getTimeGreeting(now.getHours()), [now]);

  const formattedDay = useMemo(
    () =>
      new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
      }).format(now),
    [now]
  );

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now),
    [now]
  );

  const formattedTime = useMemo(
    () =>
      new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now),
    [now]
  );

  const currentQuote = useMemo(() => {
    const baseIdx = getDayOfYear(now);
    const idx = (baseIdx + quoteOffset) % DAILY_INSPIRATIONS.length;
    return DAILY_INSPIRATIONS[idx];
  }, [now, quoteOffset]);

  const favoriteShortcuts = useMemo(
    () => QUICK_ACCESS_ITEMS.filter((item) => favoriteIds.includes(item.id)),
    [favoriteIds]
  );

  const handleShortcutClick = (item: QuickAccessItem) => {
    if (item.isSettingsTarget) {
      onNavigateTab('settings');
      onFocusAccountSettings();
      return;
    }
    onNavigateTab(item.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFavoriteShortcut = (id: AdminTab, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavoriteIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      writeStorage(favoritesStorageKey, next);
      return next;
    });
  };

  const formatNoteTimestamp = (iso: string): string => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedContent = newNoteContent.trim();
    const trimmedTitle = newNoteTitle.trim();

    if (!trimmedContent) {
      setNoteFormError('Isi catatan tidak boleh kosong.');
      return;
    }

    const created: WorkspaceNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmedTitle || 'Catatan Kerja',
      content: trimmedContent,
      updatedAt: new Date().toISOString(),
    };

    const nextNotes = [created, ...notes];
    setNotes(nextNotes);
    writeStorage(notesStorageKey, nextNotes);
    setNewNoteTitle('');
    setNewNoteContent('');
    setNoteFormError(null);
    setIsAddingNote(false);
  };

  const startEditNote = (note: WorkspaceNote) => {
    setEditingNoteId(note.id);
    setEditNoteTitle(note.title);
    setEditNoteContent(note.content);
  };

  const handleSaveEditNote = (noteId: string) => {
    const trimmedContent = editNoteContent.trim();
    if (!trimmedContent) return;

    const nextNotes = notes.map((n) =>
      n.id === noteId
        ? {
            ...n,
            title: editNoteTitle.trim() || 'Catatan Kerja',
            content: trimmedContent,
            updatedAt: new Date().toISOString(),
          }
        : n
    );
    setNotes(nextNotes);
    writeStorage(notesStorageKey, nextNotes);
    setEditingNoteId(null);
  };

  const handleDeleteNote = (noteId: string) => {
    const nextNotes = notes.filter((n) => n.id !== noteId);
    setNotes(nextNotes);
    writeStorage(notesStorageKey, nextNotes);
    if (editingNoteId === noteId) {
      setEditingNoteId(null);
    }
  };

  return (
    <section aria-labelledby="my-workspace-heading" className="space-y-6 pt-2">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
        <div>
          <p className="text-xs font-semibold text-[#15803D] tracking-wide">
            Ruang Kerja Personal
          </p>
          <h2
            id="my-workspace-heading"
            className="text-lg sm:text-xl font-extrabold text-[#0B2545] tracking-tight"
          >
            My Workspace
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Preferensi favorit dan catatan tersimpan lokal di browser ini.
        </p>
      </div>

      {/* Row 1: Welcome Greeting + Today's Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* A. Welcome Greeting */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-[#15803D]">Javera Administrator</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{formattedDay}, {formattedDate}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] tracking-tight">
                {greetingText}, Admin!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
                Selamat beraktivitas,{' '}
                <span className="font-semibold text-[#0B2545]">{currentUser.name}</span>.
                Kelola pintasan kerja, catatan harian, dan inspirasi eksplorasi Jakarta dari satu tempat yang tenang.
              </p>
            </div>

            <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-gradient-to-br from-[#15803D] to-[#0284C7] text-white font-bold text-lg items-center justify-center shrink-0">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
            <span>
              Akun: <strong className="text-slate-800 font-mono">{currentUser.email}</strong>
            </span>
            {currentUser.occupation && (
              <>
                <span aria-hidden="true">·</span>
                <span>{currentUser.occupation}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {favoriteShortcuts.length} pintasan favorit · {notes.length} catatan
            </span>
          </div>
        </div>

        {/* B. Today's Overview */}
        <div className="xl:col-span-4 bg-gradient-to-br from-[#F0F9FF] via-white to-[#ECFDF5] rounded-2xl border border-sky-200/80 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0B2545] tracking-tight">
              Today&apos;s Overview
            </span>
            <div className="w-8 h-8 rounded-xl bg-white border border-sky-200/80 text-[#0284C7] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0B2545] font-mono tabular-nums tracking-tight">
              {formattedTime}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
              <Calendar className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
              <span className="font-semibold text-slate-800 capitalize">{formattedDay}</span>
              <span aria-hidden="true">·</span>
              <span>{formattedDate}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-sky-200/60 flex items-center justify-between text-[11px] text-slate-500">
            <span>Zona Waktu Lokal</span>
            <span className="font-semibold text-[#15803D]">Aktif &amp; Tersinkron</span>
          </div>
        </div>
      </div>

      {/* Row 2: Favorite Shortcuts + Quick Access */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* E. Favorite Shortcuts */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0B2545]">Favorite Shortcuts</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Menu pilihan yang sering Anda buka.
              </p>
            </div>
            <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
          </div>

          {favoriteShortcuts.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {favoriteShortcuts.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-2 group"
                  >
                    <button
                      type="button"
                      onClick={() => handleShortcutClick(item)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left py-1 rounded-xl hover:text-[#15803D] transition-colors cursor-pointer"
                    >
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${item.accentClass}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-bold text-slate-800 group-hover:text-[#15803D] truncate">
                        {item.label}
                      </span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => toggleFavoriteShortcut(item.id, e)}
                        title="Hapus dari favorit"
                        aria-label={`Hapus ${item.label} dari favorit`}
                        className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-50 transition-colors cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShortcutClick(item)}
                        aria-label={`Buka ${item.label}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#0B2545] hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center space-y-1.5">
              <p className="text-xs font-semibold text-slate-700">
                Belum ada pintasan favorit
              </p>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Klik ikon bintang pada kartu Quick Access di samping untuk menyematkan menu.
              </p>
            </div>
          )}
        </div>

        {/* C. Quick Access */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0B2545]">Quick Access</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Akses cepat ke halaman pengelolaan Javera yang tersedia. Tandai bintang untuk favorit.
              </p>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-slate-500 whitespace-nowrap shrink-0">
              {QUICK_ACCESS_ITEMS.length} menu tersedia
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {QUICK_ACCESS_ITEMS.map((item) => {
              const Icon = item.icon;
              const isFav = favoriteIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  onClick={() => handleShortcutClick(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleShortcutClick(item);
                    }
                  }}
                  className="group p-4 rounded-xl bg-slate-50/70 hover:bg-[#F0FDF4]/70 border border-slate-200/80 hover:border-emerald-300 transition-all duration-150 flex items-start justify-between gap-3 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#15803D]/25"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.accentClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-xs font-bold text-[#0B2545] group-hover:text-[#15803D] transition-colors truncate">
                          {item.label}
                        </h4>
                        <ArrowUpRight className="w-3 h-3 text-slate-400 group-hover:text-[#15803D] transition-colors shrink-0" />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => toggleFavoriteShortcut(item.id, e)}
                    title={isFav ? 'Hapus dari Favorite Shortcuts' : 'Tambahkan ke Favorite Shortcuts'}
                    aria-label={isFav ? `Unfavorite ${item.label}` : `Favorite ${item.label}`}
                    className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                      isFav
                        ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                        : 'text-slate-300 hover:text-amber-500 hover:bg-white'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400' : ''}`} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 3: My Notes + Daily Inspiration */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* D. My Notes */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center shrink-0">
                <StickyNote className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0B2545]">My Notes</h3>
                <p className="text-xs text-slate-500">
                  Catatan kerja pribadi administrator ·{' '}
                  <span className="font-mono tabular-nums">{notes.length} catatan</span>
                </p>
              </div>
            </div>

            {!isAddingNote && (
              <button
                type="button"
                onClick={() => {
                  setIsAddingNote(true);
                  setNoteFormError(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Catatan Baru</span>
              </button>
            )}
          </div>

          {isAddingNote && (
            <form
              onSubmit={handleCreateNote}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3"
            >
              {noteFormError && (
                <p className="text-xs font-medium text-rose-600">{noteFormError}</p>
              )}
              <input
                type="text"
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder="Judul catatan (opsional)..."
                maxLength={100}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 text-slate-900 font-semibold"
              />
              <textarea
                rows={3}
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                placeholder="Tulis pengingat kurasi, daftar periksa tempat baru, atau catatan operasional..."
                maxLength={1000}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 text-slate-900 resize-y"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNote(false);
                    setNewNoteTitle('');
                    setNewNoteContent('');
                    setNoteFormError(null);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  Simpan Catatan
                </button>
              </div>
            </form>
          )}

          {notes.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {notes.map((note) => {
                const isEditing = editingNoteId === note.id;

                return (
                  <div key={note.id} className="py-3.5 first:pt-1 last:pb-1">
                    {isEditing ? (
                      <div className="space-y-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                        <input
                          type="text"
                          value={editNoteTitle}
                          onChange={(e) => setEditNoteTitle(e.target.value)}
                          placeholder="Judul catatan"
                          maxLength={100}
                          className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 font-bold text-slate-900"
                        />
                        <textarea
                          rows={3}
                          value={editNoteContent}
                          onChange={(e) => setEditNoteContent(e.target.value)}
                          maxLength={1000}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 text-slate-800 resize-y"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingNoteId(null)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Batal</span>
                          </button>
                          <button
                            type="button"
                            disabled={!editNoteContent.trim()}
                            onClick={() => handleSaveEditNote(note.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D635C] disabled:opacity-50 text-xs font-bold text-white inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Simpan</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-xs font-bold text-[#0B2545]">
                              {note.title}
                            </h4>
                            <span className="text-[11px] text-slate-400 font-mono">
                              · {formatNoteTimestamp(note.updatedAt)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap break-words">
                            {note.content}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditNote(note)}
                            title="Edit catatan"
                            aria-label={`Edit ${note.title}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#0284C7] hover:bg-sky-50 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(note.id)}
                            title="Hapus catatan"
                            aria-label={`Hapus ${note.title}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            !isAddingNote && (
              <div className="py-10 text-center space-y-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700">
                  Belum ada catatan tersimpan
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Simpan pengingat harian, agenda kurasi tempat baru, atau hal penting yang ingin ditindaklanjuti.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAddingNote(true)}
                  className="mt-1 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0B2545] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Buat Catatan Pertama</span>
                </button>
              </div>
            )
          )}
        </div>

        {/* F. Daily Inspiration */}
        <div className="xl:col-span-5 bg-gradient-to-br from-[#062C2B] via-[#0B3B38] to-[#0B2545] text-white rounded-2xl border border-[#0F766E]/40 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-emerald-200">
              <Compass className="w-4 h-4 text-emerald-300 shrink-0" />
              <span className="font-semibold">Daily Inspiration</span>
            </div>

            <button
              type="button"
              onClick={() => setQuoteOffset((prev) => prev + 1)}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-emerald-100 text-[11px] font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Kutipan Lain</span>
            </button>
          </div>

          <div className="space-y-4">
            <Quote className="w-7 h-7 text-emerald-300/60" />
            <blockquote className="font-editorial text-lg sm:text-xl leading-relaxed text-white/95">
              &ldquo;{currentQuote.text}&rdquo;
            </blockquote>
          </div>

          <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-2 text-xs text-emerald-100/80">
            <span className="font-semibold text-white">{currentQuote.theme}</span>
            <span className="text-[11px] text-emerald-200/80">{currentQuote.placeHint}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
