import React, { useState, useEffect } from 'react';
import { Business, Category, Attraction } from './types';
import { searchBusinesses } from './utils/searchHelper';

import { Header } from './components/Header';
import { CityLiveBar } from './components/CityLiveBar';
import { Hero } from './components/Hero';
import { CategoriesSlider } from './components/CategoriesSlider';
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
import { AdminRoot } from './components/admin/AdminRoot';
import { AdminSetupWizard } from './components/AdminSetupWizard';
import { CategoryDetailPage } from './components/CategoryDetailPage';
import { BusinessDetailPage } from './components/BusinessDetailPage';
import { CmsPageView } from './components/CmsPageView';
import { ArticleDetailPage } from './components/ArticleDetailPage';
import { ArticlesArchivePage } from './components/ArticlesArchivePage';
import { api } from './utils/apiClient';

export default function App() {
  // Current route handling for /admin
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 1. Core State & Real-Time API Sync
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);

  // Fetch live businesses, categories, and attractions from backend API
  const syncWithApi = async () => {
    try {
      const [liveBusinesses, liveCategories, liveAttractions, stats] = await Promise.all([
        api.getBusinesses(),
        api.getCategories(),
        api.getAttractions(),
        api.getStats(),
      ]);

      if (Array.isArray(liveBusinesses)) {
        setBusinesses(liveBusinesses);
      }

      if (Array.isArray(liveCategories) && liveCategories.length > 0) {
        setCategories(liveCategories);
      }

      if (Array.isArray(liveAttractions) && liveAttractions.length > 0) {
        setAttractions(liveAttractions);
      }

      if (stats) {
        setPendingCount(stats.pendingCount || 0);
      }
    } catch (e) {
      console.warn('[App] API sync error:', e);
    } finally {
      setIsDataLoaded(true);
    }
  };

  useEffect(() => {
    syncWithApi();
  }, []);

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
  const handleSubmitRegistration = async (newBusiness: Business) => {
    try {
      await api.createBusiness(newBusiness);
      syncWithApi();
    } catch {
      setBusinesses(prev => [newBusiness, ...prev]);
    }
  };

  const handleApproveBusiness = async (id: string) => {
    await api.updateBusinessStatus(id, 'approved', true);
    syncWithApi();
  };

  const handleRejectBusiness = async (id: string) => {
    await api.updateBusinessStatus(id, 'rejected');
    syncWithApi();
  };

  const handleDeleteBusiness = async (id: string) => {
    await api.deleteBusiness(id);
    syncWithApi();
  };

  const handleToggleVerified = async (id: string) => {
    const biz = businesses.find(b => b.id === id);
    if (biz) {
      await api.updateBusinessStatus(id, biz.status, !biz.isVerified);
      syncWithApi();
    }
  };

  const handleToggleSampleData = (id: string) => {
    setBusinesses(prev =>
      prev.map(b => (b.id === id ? { ...b, isSampleData: !b.isSampleData } : b))
    );
  };

  const handleUpdateCoordinates = async (id: string, lat: number, lng: number) => {
    await api.updateBusinessCoordinates(id, lat, lng);
    syncWithApi();
  };

  // Filtered dataset for display
  const searchedBusinesses = searchBusinesses(businesses, searchQuery, selectedCategorySlug);

  // Dedicated /admin CMS route
  if (currentPath === '/admin') {
    return (
      <ThemeProvider>
        <AdminRoot
          onReturnToSite={() => navigateTo('/')}
          onDataModified={syncWithApi}
        />
      </ThemeProvider>
    );
  }

  // Dedicated /admin/setup Setup Wizard route
  if (currentPath === '/admin/setup') {
    return (
      <ThemeProvider>
        <AdminSetupWizard />
      </ThemeProvider>
    );
  }

  // Dedicated /category/:slug Dedicated Category Page route
  const categoryMatch = currentPath.match(/^\/category\/([^/]+)$/);
  if (categoryMatch) {
    const categorySlug = decodeURIComponent(categoryMatch[1]);
    return (
      <ThemeProvider>
        <CategoryDetailPage
          slug={categorySlug}
          categories={categories}
          businesses={businesses}
          onNavigateHome={() => navigateTo('/')}
          onNavigateToCategory={(newSlug) => navigateTo(`/category/${newSlug}`)}
          onSelectBusiness={(biz) => setSelectedBusiness(biz)}
          onOpenRegister={() => setIsRegisterOpen(true)}
        />
        {/* Modals & Overlays if user clicks a business card on category page */}
        <BusinessDetailModal
          business={selectedBusiness}
          onClose={() => setSelectedBusiness(null)}
          onOpenMapLocation={handleOpenMapLocation}
        />
        <BusinessRegisterModal
          isOpen={isRegisterOpen}
          onClose={() => setIsRegisterOpen(false)}
          categories={categories}
          onSubmitRegistration={handleSubmitRegistration}
        />
      </ThemeProvider>
    );
  }

  // Dedicated /business/:slug Dedicated Business Page route
  const businessMatch = currentPath.match(/^\/business\/([^/]+)$/);
  if (businessMatch) {
    const businessSlug = decodeURIComponent(businessMatch[1]);
    return (
      <ThemeProvider>
        <BusinessDetailPage
          slug={businessSlug}
          businesses={businesses}
          categories={categories}
          onNavigateHome={() => navigateTo('/')}
          onNavigateToCategory={(newSlug) => navigateTo(`/category/${newSlug}`)}
          onNavigateToBusiness={(newSlug) => navigateTo(`/business/${newSlug}`)}
          onOpenRegister={() => setIsRegisterOpen(true)}
        />
        <BusinessRegisterModal
          isOpen={isRegisterOpen}
          onClose={() => setIsRegisterOpen(false)}
          categories={categories}
          onSubmitRegistration={handleSubmitRegistration}
        />
      </ThemeProvider>
    );
  }

  // Dedicated /articles Articles Archive route
  if (currentPath === '/articles') {
    return (
      <ThemeProvider>
        <ArticlesArchivePage
          onNavigateHome={() => navigateTo('/')}
          onNavigateToArticle={(artSlug) => navigateTo(`/article/${artSlug}`)}
        />
      </ThemeProvider>
    );
  }

  // Dedicated /article/:slug Single Article route
  const articleMatch = currentPath.match(/^\/article\/([^/]+)$/);
  if (articleMatch) {
    const articleSlug = decodeURIComponent(articleMatch[1]);
    return (
      <ThemeProvider>
        <ArticleDetailPage
          slug={articleSlug}
          onNavigateHome={() => navigateTo('/')}
          onNavigateToArticles={() => navigateTo('/articles')}
        />
      </ThemeProvider>
    );
  }

  // Dedicated /page/:slug CMS Page Builder route
  const pageMatch = currentPath.match(/^\/page\/([^/]+)$/);
  if (pageMatch) {
    const pageSlug = decodeURIComponent(pageMatch[1]);
    return (
      <ThemeProvider>
        <CmsPageView
          slug={pageSlug}
          onNavigateHome={() => navigateTo('/')}
          onNavigateToBusiness={(bSlug) => navigateTo(`/business/${bSlug}`)}
          onNavigateToCategory={(cSlug) => navigateTo(`/category/${cSlug}`)}
        />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F5F7FC] dark:bg-[#0B1220] text-[#17243A] dark:text-[#F1F5FC] selection:bg-[#FF8A00]/20 selection:text-[#10264B] overflow-x-hidden transition-colors duration-300">
        {/* 1. Header (Sticky Top Bar Contract) */}
        <Header
          activeSection={activeSection}
          onNavigate={scrollToSection}
          onOpenRegister={() => setIsRegisterOpen(true)}
          onOpenAdmin={() => navigateTo('/admin')}
          onOpenAbout={() => setIsAboutOpen(true)}
          onOpenContact={() => setIsContactOpen(true)}
          pendingApprovalsCount={pendingCount}
        />

        {/* 2. Real-Time City Live Bar (Weather, Shamsi Calendar, Prayer Times) */}
        <CityLiveBar />

        <main className="flex-1 w-full max-w-full overflow-x-hidden">
          {/* 3. Hero Section with Real Intelligent Search Engine */}
          <Hero
            categories={categories}
            businesses={businesses}
            onSelectBusiness={(biz) => setSelectedBusiness(biz)}
            onSearchSubmit={handleSearchSubmit}
            initialQuery={searchQuery}
            initialCategory={selectedCategorySlug}
          />

          {/* 4. Horizontal Categories Slider */}
          <CategoriesSlider
            categories={categories}
            selectedCategory={selectedCategorySlug}
            onSelectCategory={handleSelectCategory}
          />

          {/* 5. Business Directory (Rendered when searching or filtering by category) */}
          {(searchQuery || selectedCategorySlug !== 'all') && (
            <BusinessList
              businesses={searchedBusinesses}
              categories={categories}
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
              attractions={attractions}
              onOpenLocationOnMap={handleOpenMapLocation}
            />
          )}

          {/* 7. Interactive OpenStreetMap & Leaflet Map */}
          <MeshginMap
            businesses={businesses}
            attractions={attractions}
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
          categories={categories}
          onSubmitRegistration={handleSubmitRegistration}
        />

        <AdminPanel
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
          businesses={businesses}
          pendingBusinesses={[]}
          categories={categories}
          attractions={attractions}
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
