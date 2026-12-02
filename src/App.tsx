/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { AuthModal } from './components/AuthModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { AdminNotificationModal } from './components/AdminNotificationModal';
import { GOOGLE_MAPS_API_KEY } from './services/googlePlacesService';

import { HomeView } from './views/HomeView';
import { ExploreView } from './views/ExploreView';
import { MapViewPage } from './views/MapViewPage';
import { DetailView } from './views/DetailView';
import { ProfileView } from './views/ProfileView';
import { AdminView } from './views/AdminView';
import { AboutView } from './views/AboutView';
import { BookingView } from './views/BookingView';
import { MyBookingsView } from './views/MyBookingsView';
import { JournalView } from './views/JournalView';
import { JournalDetailView } from './views/JournalDetailView';
import { BookingModal } from './components/BookingModal';
import { JOURNAL_ARTICLES } from './data/journalData';

const MainContent: React.FC = () => {
  const { currentPage, selectedJournalSlug, currentUser, dbReady, dbError, isLoading } = useApp();
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Sync browser document title to JAVERA
  useEffect(() => {
    if (currentPage === 'booking') {
      document.title = 'Booking Tempat  —  JAVERA Explore Jakarta';
    } else if (currentPage === 'my-bookings') {
      document.title = 'Booking Saya  —  JAVERA Explore Jakarta';
    } else if (currentPage === 'journal') {
      document.title = 'JAVERA Journal — Stories of Jakarta';
    } else if (currentPage === 'journal-detail') {
      const matched = JOURNAL_ARTICLES.find((a) => a.slug === selectedJournalSlug);
      document.title = matched
        ? `${matched.title} — JAVERA Journal`
        : 'JAVERA Journal — Stories of Jakarta';
    } else {
      document.title = 'JAVERA  —  Direktori Ruang Publik & Fasilitas Kota';
    }
  }, [currentPage, selectedJournalSlug]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAFD] text-slate-900">
      {/* Google Maps Quota Banner */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Database Unavailable Notice */}
      {!isLoading && !dbReady && dbError && (
        <div className="bg-rose-50 border-b border-rose-200 text-rose-900 px-4 py-2.5 text-xs md:text-sm text-center">
          {dbError}
        </div>
      )}

      {!(currentPage === 'admin' && currentUser?.role === 'admin') && (
        <Navbar
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />
      )}

      <main className="flex-1 pb-16 md:pb-0">
        {isLoading ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
            <div className="h-64 rounded-3xl bg-gradient-to-r from-sky-100/80 via-white to-emerald-100/60 border border-sky-100 animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-64 rounded-2xl bg-white border border-slate-200/70 animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {currentPage === 'home' && <HomeView />}
            {currentPage === 'explore' && <ExploreView />}
            {currentPage === 'journal' && <JournalView />}
            {currentPage === 'journal-detail' && <JournalDetailView />}
            {currentPage === 'map' && <MapViewPage />}
            {currentPage === 'booking' && <BookingView />}
            {currentPage === 'my-bookings' && <MyBookingsView />}
            {currentPage === 'detail' && <DetailView />}
            {currentPage === 'profile' && <ProfileView />}
            {currentPage === 'admin' && currentUser?.role === 'admin' && <AdminView />}
            {currentPage === 'admin' && currentUser?.role !== 'admin' && <HomeView />}
            {currentPage === 'about' && <AboutView />}
          </>
        )}
      </main>

      {!(currentPage === 'admin' && currentUser?.role === 'admin') && <Footer />}
      {!(currentPage === 'admin' && currentUser?.role === 'admin') && (
        <MobileBottomNav
          onOpenMenu={() => setMobileMenuOpen(true)}
          isMenuOpen={mobileMenuOpen}
        />
      )}
      <BookingModal />
      <AuthModal />
      <AdminNotificationModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <APIProvider 
      apiKey={GOOGLE_MAPS_API_KEY}
      solutionChannel="gmp_mcp_codeassist_v1_aistudio"
    >
      <AppProvider>
        <MainContent />
      </AppProvider>
    </APIProvider>
  );
}
