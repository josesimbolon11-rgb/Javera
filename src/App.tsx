/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { RoleSwitcherBar } from './components/RoleSwitcherBar';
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
import { BookingModal } from './components/BookingModal';

const MainContent: React.FC = () => {
  const { currentPage, dbReady, dbError, isLoading } = useApp();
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
    } else {
      document.title = 'JAVERA  —  Direktori Ruang Publik & Fasilitas Kota';
    }
  }, [currentPage]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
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

      {/* Top Multi-Role Switcher Bar (Pengguna & Admin JAVERA) */}
      <RoleSwitcherBar />

      <Navbar 
        mobileMenuOpen={mobileMenuOpen} 
        setMobileMenuOpen={setMobileMenuOpen}
      />

      <main className="flex-1 pb-16 md:pb-0">
        {isLoading ? (
          <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm font-medium text-slate-500">
            Memuat data direktori JAVERA dari database...
          </div>
        ) : (
          <>
            {currentPage === 'home' && <HomeView />}
            {currentPage === 'explore' && <ExploreView />}
            {currentPage === 'map' && <MapViewPage />}
            {currentPage === 'booking' && <BookingView />}
            {currentPage === 'my-bookings' && <MyBookingsView />}
            {currentPage === 'detail' && <DetailView />}
            {currentPage === 'profile' && <ProfileView />}
            {currentPage === 'admin' && <AdminView />}
            {currentPage === 'about' && <AboutView />}
          </>
        )}
      </main>

      <Footer />
      <MobileBottomNav 
        onOpenMenu={() => setMobileMenuOpen(true)} 
        isMenuOpen={mobileMenuOpen} 
      />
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
