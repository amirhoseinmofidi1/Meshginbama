import React, { useState, useEffect } from 'react';
import { Business, Category, Attraction } from './types';
import { CATEGORIES } from './data/categories';
import { INITIAL_BUSINESSES } from './data/businesses';
import { ATTRACTIONS } from './data/attractions';
import { searchBusinesses } from './utils/searchHelper';

import { Header } from './components/Header';
import { CityLiveBar } from './components/CityLiveBar';
import { Hero } from './components/Hero';
import { CategoryGrid } from './components/CategoryGrid';
import { BusinessList } from './components/BusinessList';
import { TourismShowcase } from './components/TourismShowcase';
import { MeshginMap } from './components/MeshginMap';
import { BusinessDetailModal } from './components/BusinessDetailModal';
import { BusinessRegisterModal } from './components/BusinessRegisterModal';
import { AdminPanel } from './components/AdminPanel';
import { AboutModal } from './components/AboutModal';
import { ContactModal } from './components/ContactModal';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  // 1. Core State & Local Persistence
  const [businesses, setBusinesses] = useState<Business[]>(() => {
    try {
      const saved = localStorage.getItem('meshgin_bama_businesses');
      if (saved) {
        const parsed: Business[] = JSON.parse(saved);
        const map = new Map<string, Business>();
        INITIAL_BUSINESSES.forEach(b => map.set(b.id, b));
        parsed.forEach(b => map.set(b.id, b));
        return Array.from(map.values());
      }
    } catch {}
    return INITIAL_BUSINESSES;
  });

  const [pendingBusinesses, setPendingBusinesses] = useState<Business[]>(() => {
    try {
      const saved = localStorage.getItem('meshgin_bama_pending');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // Persist businesses & pending when changed
  useEffect(() => {
    try {
      localStorage.setItem('meshgin_bama_businesses', JSON.stringify(businesses));
    } catch {}
  }, [businesses]);

  useEffect(() => {
    try {
      localStorage.setItem('meshgin_bama_pending', JSON.stringify(pendingBusinesses));
    } catch {}
  }, [pendingBusinesses]);

  // 2. Navigation & Filter State
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [focusedLocation, setFocusedLocation] = useState<{ lat: number; lng: number } | null>(null);

  // 3. Modals State
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  // 4. Smooth Section Scrolling Helper
  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    setTimeout(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        const yOffset = -70; // Header height compensation
        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 50);
  };

  // 5. Search & Category Handlers
  const handleSearchSubmit = (query: string, categorySlug: string) => {
    setSearchQuery(query);
    if (categorySlug && categorySlug !== 'all') {
      setSelectedCategorySlug(categorySlug);
    }
    scrollToSection('businesses');
  };

  const handleSelectCategory = (slug: string) => {
    setSelectedCategorySlug(slug);
    scrollToSection('businesses');
  };

  // 6. Direct Routing & Map Focus Handlers
  const handleDirectRoute = (biz: Business) => {
    setFocusedLocation({ lat: biz.lat, lng: biz.lng });
    scrollToSection('map');
  };

  const handleOpenMapLocation = (lat: number, lng: number) => {
    setFocusedLocation({ lat, lng });
    scrollToSection('map');
  };

  // 7. Business Registration & Admin Handlers
  const handleSubmitRegistration = (newBusiness: Business) => {
    setPendingBusinesses(prev => [newBusiness, ...prev]);
  };

  const handleApproveBusiness = (id: string) => {
    const toApprove = pendingBusinesses.find(b => b.id === id);
    if (toApprove) {
      const approved: Business = { ...toApprove, status: 'approved', isVerified: true };
      setBusinesses(prev => [approved, ...prev]);
      setPendingBusinesses(prev => prev.filter(b => b.id !== id));
    }
  };

  const handleRejectBusiness = (id: string) => {
    setPendingBusinesses(prev => prev.filter(b => b.id !== id));
  };

  const handleDeleteBusiness = (id: string) => {
    setBusinesses(prev => prev.filter(b => b.id !== id));
  };

  const handleToggleVerified = (id: string) => {
    setBusinesses(prev =>
      prev.map(b => (b.id === id ? { ...b, isVerified: !b.isVerified } : b))
    );
  };

  const handleToggleSampleData = (id: string) => {
    setBusinesses(prev =>
      prev.map(b => (b.id === id ? { ...b, isSampleData: !b.isSampleData } : b))
    );
  };

  const handleUpdateCoordinates = (id: string, lat: number, lng: number) => {
    setBusinesses(prev =>
      prev.map(b => (b.id === id ? { ...b, lat, lng } : b))
    );
  };

  // Filtered dataset for display
  const searchedBusinesses = searchBusinesses(businesses, searchQuery, selectedCategorySlug);

  return (
    <ThemeProvider>
      <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F5F7FC] dark:bg-[#0B1220] text-[#17243A] dark:text-[#F1F5FC] selection:bg-[#FF8A00]/20 selection:text-[#10264B] overflow-x-hidden transition-colors duration-300">
        {/* 1. Header (Sticky Top Bar Contract) */}
        <Header
          activeSection={activeSection}
          onNavigate={scrollToSection}
          onOpenRegister={() => setIsRegisterOpen(true)}
          onOpenAdmin={() => setIsAdminOpen(true)}
          onOpenAbout={() => setIsAboutOpen(true)}
          onOpenContact={() => setIsContactOpen(true)}
          pendingApprovalsCount={pendingBusinesses.length}
        />

        {/* 2. Real-Time City Live Bar (Weather, Shamsi Calendar, Prayer Times) */}
        <CityLiveBar />

        <main className="flex-1 w-full max-w-full overflow-x-hidden">
          {/* 3. Hero Section with Real Intelligent Search Engine */}
          <Hero
            categories={CATEGORIES}
            businesses={businesses}
            onSelectBusiness={(biz) => setSelectedBusiness(biz)}
            onSearchSubmit={handleSearchSubmit}
            initialQuery={searchQuery}
            initialCategory={selectedCategorySlug}
          />

          {/* 4. 20 Official Business Categories Grid */}
          <CategoryGrid
            categories={CATEGORIES}
            selectedCategory={selectedCategorySlug}
            onSelectCategory={handleSelectCategory}
          />

          {/* 5. Business Directory (Rendered when searching or filtering by category) */}
          {(searchQuery || selectedCategorySlug !== 'all') && (
            <BusinessList
              businesses={searchedBusinesses}
              categories={CATEGORIES}
              selectedCategorySlug={selectedCategorySlug}
              onSelectCategorySlug={setSelectedCategorySlug}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              onSelectBusiness={(biz) => setSelectedBusiness(biz)}
              onDirectRoute={handleDirectRoute}
            />
          )}

          {/* 6. Tourism Showcase (Rendered when tourism section is active) */}
          {activeSection === 'tourism' && (
            <TourismShowcase
              attractions={ATTRACTIONS}
              onOpenLocationOnMap={handleOpenMapLocation}
            />
          )}

          {/* 7. Interactive OpenStreetMap & Leaflet Map */}
          <MeshginMap
            businesses={businesses}
            attractions={ATTRACTIONS}
            focusedLocation={focusedLocation}
            onSelectBusiness={(biz) => setSelectedBusiness(biz)}
          />
        </main>

        {/* 8. Footer with City Emergency Numbers & Brand Heritage */}
        <Footer
          onOpenAbout={() => setIsAboutOpen(true)}
          onOpenContact={() => setIsContactOpen(true)}
          onOpenRegister={() => setIsRegisterOpen(true)}
          onSelectCategory={handleSelectCategory}
        />

        {/* Modals & Overlays */}
        <BusinessDetailModal
          business={selectedBusiness}
          onClose={() => setSelectedBusiness(null)}
          onOpenMapLocation={handleOpenMapLocation}
        />

        <BusinessRegisterModal
          isOpen={isRegisterOpen}
          onClose={() => setIsRegisterOpen(false)}
          categories={CATEGORIES}
          onSubmitRegistration={handleSubmitRegistration}
        />

        <AdminPanel
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
          businesses={businesses}
          pendingBusinesses={pendingBusinesses}
          categories={CATEGORIES}
          attractions={ATTRACTIONS}
          onApproveBusiness={handleApproveBusiness}
          onRejectBusiness={handleRejectBusiness}
          onDeleteBusiness={handleDeleteBusiness}
          onToggleVerified={handleToggleVerified}
          onToggleSampleData={handleToggleSampleData}
          onUpdateCoordinates={handleUpdateCoordinates}
        />

        <AboutModal
          isOpen={isAboutOpen}
          onClose={() => setIsAboutOpen(false)}
        />

        <ContactModal
          isOpen={isContactOpen}
          onClose={() => setIsContactOpen(false)}
        />

        <MobileBottomNav
          activeSection={activeSection}
          onNavigate={scrollToSection}
          onOpenRegister={() => setIsRegisterOpen(true)}
        />
      </div>
    </ThemeProvider>
  );
}
