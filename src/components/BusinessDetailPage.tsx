import React, { useState, useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { 
  ArrowRight, Phone, Navigation, MapPin, Clock, Star, 
  CheckCircle2, AlertCircle, Share2, Globe, ExternalLink, 
  User, ShieldCheck, Sparkles, Home, Layers, Calendar, 
  ShoppingBag, Utensils, Scissors, Hotel, Stethoscope, 
  Tag, Eye, ChevronLeft, ChevronRight, X, Copy, Check
} from 'lucide-react';
import { Business, Category } from '../types';
import { toPersianDigits } from '../utils/persianDate';
import { api } from '../utils/apiClient';
import { useTheme } from '../context/ThemeContext';

interface BusinessDetailPageProps {
  slug: string;
  businesses: Business[];
  categories: Category[];
  onNavigateHome: () => void;
  onNavigateToCategory: (slug: string) => void;
  onNavigateToBusiness: (slug: string) => void;
  onOpenRegister: () => void;
}

export const BusinessDetailPage: React.FC<BusinessDetailPageProps> = ({
  slug,
  businesses,
  categories,
  onNavigateHome,
  onNavigateToCategory,
  onNavigateToBusiness,
  onOpenRegister,
}) => {
  const { theme } = useTheme();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  
  // Lightbox Modal for Gallery
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);

  // Leaflet Mini Map Ref
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  // 1. Resolve business either from memory or fetch from API
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const decodedSlug = decodeURIComponent(slug).toLowerCase().trim();
    
    // Check local businesses first
    const foundLocal = businesses.find(
      (b) => (b.slug && b.slug.toLowerCase().trim() === decodedSlug) || b.id === decodedSlug
    );

    if (foundLocal) {
      setBusiness(foundLocal);
      setLoading(false);
      return;
    }

    // Otherwise query API by slug
    api.getBusinessBySlug(decodedSlug)
      .then((res) => {
        if (isMounted) {
          setBusiness(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setBusiness(null);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [slug, businesses]);

  // Gallery array normalization
  const galleryImages = useMemo(() => {
    if (!business) return [];
    if (business.gallery && Array.isArray(business.gallery) && business.gallery.length > 0) {
      return business.gallery.filter(Boolean);
    }
    return business.image ? [business.image] : ['/assets/aistudio/IMG_1470_b065070f.jpeg'];
  }, [business]);

  // Matching category
  const category = useMemo(() => {
    if (!business) return null;
    return categories.find(
      (c) => c.id === business.categoryId || (c.slug && c.slug.toLowerCase() === business.categorySlug?.toLowerCase())
    );
  }, [categories, business]);

  // Similar businesses (same category or nearby)
  const similarBusinesses = useMemo(() => {
    if (!business) return [];
    return businesses
      .filter((b) => b.id !== business.id && (b.categoryId === business.categoryId || b.neighborhood === business.neighborhood))
      .slice(0, 3);
  }, [businesses, business]);

  // 2. Leaflet Mini Map initialization
  useEffect(() => {
    if (!business || !mapContainerRef.current) return;

    const lat = business.lat || 38.3986;
    const lng = business.lng || 47.6744;

    // Destroy existing instance if any
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 16,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
    });

    // Tile Layer with high-contrast filter in dark mode
    const isDark = theme === 'dark';
    const tileLayer = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        className: isDark ? 'leaflet-tiles-dark-mode' : '',
      }
    );
    tileLayer.addTo(map);

    // Custom Marker Pin
    const markerIcon = L.divIcon({
      className: 'custom-business-detail-pin',
      html: `
        <div style="transform: translate(-50%, -100%); cursor: pointer;">
          <div style="background-color: #FF8A00; color: white; padding: 6px 12px; border-radius: 12px; font-size: 11px; font-weight: 800; white-space: nowrap; box-shadow: 0 4px 16px rgba(0,0,0,0.35); border: 2px solid white; display: flex; align-items: center; gap: 4px;">
            <span>${business.name}</span>
          </div>
          <div style="width: 0; height: 0; border-left: 7px solid transparent; border-right: 7px solid transparent; border-top: 9px solid #FF8A00; margin: 0 auto;"></div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    const marker = L.marker([lat, lng], { icon: markerIcon }).addTo(map);
    marker.bindPopup(`
      <div style="text-align: right; direction: rtl; font-family: inherit; font-size: 12px; font-weight: bold; padding: 4px;">
        <span style="color: #FF8A00; font-size: 13px; display: block; margin-bottom: 2px;">${business.name}</span>
        <span style="color: #555; font-size: 11px;">${business.address}</span>
      </div>
    `);

    // Add small zoom control in top-right
    L.control.zoom({ position: 'topright' }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [business, theme]);

  // Share handler
  const handleShare = () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: `${business?.name || 'کسب‌وکار'} | مشگین‌باما`,
        text: `${business?.name} در مشگین‌شهر: ${business?.description}`,
        url: shareUrl,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] flex items-center justify-center p-6 rtl" dir="rtl">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-[#FF8A00] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">در حال بارگذاری صفحه کسب‌وکار...</p>
        </div>
      </div>
    );
  }

  // 404 Not Found State
  if (!business) {
    return (
      <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] text-[#17243A] dark:text-[#F1F5FC] py-16 px-4 rtl" dir="rtl">
        <div className="max-w-2xl mx-auto text-center bg-white dark:bg-[#172640] rounded-3xl p-8 sm:p-12 border border-[#E5EAF2] dark:border-[#293B56] shadow-xl space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <AlertCircle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#10264B] dark:text-white">
              کسب‌وکار مورد نظر یافت نشد
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              صفحه‌ای با شناسه اختصاصی <code className="font-mono px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md text-[#FF8A00]">{slug}</code> در مشگین‌باما موجود نیست یا ممکن است تغییر یافته باشد.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onNavigateHome}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#FF8A00] hover:bg-[#e67a00] text-white rounded-xl font-bold text-sm shadow-md transition cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>بازگشت به صفحه اصلی</span>
            </button>
            <button
              onClick={onOpenRegister}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 rounded-xl font-bold text-sm transition cursor-pointer"
            >
              <span>ثبت کسب‌وکار جدید</span>
            </button>
          </div>

          {categories.length > 0 && (
            <div className="pt-8 border-t border-slate-200 dark:border-slate-700/60 text-right space-y-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                دسته‌بندی‌های مشاغل و اصناف مشگین‌شهر:
              </span>
              <div className="flex flex-wrap gap-2">
                {categories.slice(0, 10).map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onNavigateToCategory(c.slug)}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-[#FF8A00] hover:text-white text-slate-700 dark:text-slate-200 rounded-lg text-xs font-medium transition cursor-pointer"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const hasPromotion = business.promotion && business.promotion.isActive;
  const hasService = business.servicesConfig && business.servicesConfig.enabled && business.servicesConfig.type !== 'none';

  return (
    <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] text-[#17243A] dark:text-[#F1F5FC] rtl transition-colors duration-300" dir="rtl">
      
      {/* Toast for Share / Copy */}
      {copiedLink && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-slate-900/90 text-white text-xs font-bold flex items-center gap-2 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top duration-200">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>لینک اختصاصی صفحه کپی شد!</span>
        </div>
      )}

      {/* Top Sticky Breadcrumb Bar */}
      <div className="bg-white/90 dark:bg-[#111D32]/90 backdrop-blur-md border-b border-[#E5EAF2] dark:border-[#293B56] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs sm:text-sm overflow-x-auto whitespace-nowrap py-1">
            <button
              onClick={onNavigateHome}
              className="text-slate-500 hover:text-[#FF8A00] dark:text-slate-400 dark:hover:text-[#FFAA35] flex items-center gap-1 transition shrink-0"
            >
              <Home className="w-4 h-4" />
              <span>مشگین‌باما</span>
            </button>
            <span className="text-slate-300 dark:text-slate-600">/</span>
            {category && (
              <>
                <button
                  onClick={() => onNavigateToCategory(category.slug)}
                  className="text-slate-500 hover:text-[#FF8A00] dark:text-slate-400 dark:hover:text-[#FFAA35] transition shrink-0"
                >
                  {category.name}
                </button>
                <span className="text-slate-300 dark:text-slate-600">/</span>
              </>
            )}
            <span className="font-bold text-[#10264B] dark:text-white truncate max-w-[200px] sm:max-w-none">
              {business.name}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleShare}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-[#FF8A00] transition cursor-pointer"
              title="اشتراک‌گذاری صفحه"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#FF8A00] transition cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative bg-[#0A1F44] text-white overflow-hidden shadow-xl">
        {/* Cover Background */}
        <div className="absolute inset-0 z-0">
          <img
            src={business.image}
            alt={business.name}
            className="w-full h-full object-cover object-center filter blur-xs scale-105 opacity-35"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/assets/aistudio/IMG_1470_b065070f.jpeg';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0A1F44]/80 to-transparent" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              {/* Profile Image Badge */}
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-4 border-white/20 shadow-2xl bg-slate-900 shrink-0">
                <img
                  src={business.image}
                  alt={business.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/assets/aistudio/IMG_1470_b065070f.jpeg';
                  }}
                />
              </div>

              {/* Business Name, Category & Verification */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 bg-[#FF8A00] text-white text-xs font-bold rounded-lg shadow-sm">
                    {business.categoryName}
                  </span>
                  
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm ${
                    business.isOpenNow ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                  }`}>
                    {business.isOpenNow ? 'اکنون باز است' : 'در حال حاضر بسته است'}
                  </span>

                  {business.isVerified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-500/30 text-blue-300 border border-blue-400/30 backdrop-blur-xs">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                      <span>واحد معتبر و تاییدشده</span>
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight flex items-center gap-2">
                  <span>{business.name}</span>
                </h1>

                {/* Rating & Location Meta */}
                <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-300">
                  <div className="flex items-center gap-1 text-amber-400 font-bold font-mono">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span>{toPersianDigits(business.rating?.toFixed(1) || '۵٫۰')} از ۵</span>
                  </div>
                  <span className="text-slate-500">·</span>
                  <span className="font-mono">{toPersianDigits(business.reviewCount || 1)} نظر ثبت‌شده</span>
                  <span className="text-slate-500">·</span>
                  <span className="flex items-center gap-1 text-slate-200">
                    <MapPin className="w-3.5 h-3.5 text-[#FF8A00]" />
                    <span>{business.neighborhood || 'مشگین‌شهر'}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons: Direct Call & Route */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <a
                href={`tel:${business.phone}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#FF8A00] hover:bg-[#e67a00] text-white rounded-2xl font-bold text-sm shadow-xl shadow-[#FF8A00]/30 transition transform hover:-translate-y-0.5 cursor-pointer text-center"
              >
                <Phone className="w-4 h-4" />
                <span>تماس مستقیم: {toPersianDigits(business.phone)}</span>
              </a>

              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${business.lat},${business.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold text-sm backdrop-blur-md border border-white/20 transition cursor-pointer text-center"
              >
                <Navigation className="w-4 h-4 text-[#FF8A00]" />
                <span>مسیریابی روی نقشه</span>
              </a>
            </div>

          </div>
        </div>
      </div>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        
        {/* PROMOTION / SPECIAL OFFER BANNER (If active) */}
        {hasPromotion && (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500 via-[#FF8A00] to-orange-600 p-6 sm:p-8 text-white shadow-xl shadow-[#FF8A00]/20 animate-in fade-in duration-300">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold text-white border border-white/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{business.promotion?.badgeText || 'پیشنهاد ویژه مشگین‌باما'}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-white">
                  {business.promotion?.title}
                </h3>

                {business.promotion?.description && (
                  <p className="text-xs sm:text-sm text-amber-50 leading-relaxed font-medium">
                    {business.promotion?.description}
                  </p>
                )}

                {business.promotion?.validUntil && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-100 pt-1 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    <span>مهلت استفاده: {business.promotion?.validUntil}</span>
                  </div>
                )}
              </div>

              {/* Discount Stamp */}
              {business.promotion?.discountPercent ? (
                <div className="shrink-0 flex items-center justify-center">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white text-[#FF8A00] flex flex-col items-center justify-center shadow-2xl font-black rotate-[-6deg] border-4 border-amber-200">
                    <span className="text-xl sm:text-2xl leading-none">%{toPersianDigits(business.promotion.discountPercent)}</span>
                    <span className="text-[10px] sm:text-xs font-bold mt-0.5">تخفیف</span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* FUTURE SERVICE SPECIALIZED CARD (If enabled) */}
        {hasService && (
          <div className="rounded-3xl bg-white dark:bg-[#172640] border border-blue-200 dark:border-blue-800/60 p-6 sm:p-8 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-xs">
                  {business.servicesConfig?.type === 'medical_appointment' && <Stethoscope className="w-6 h-6" />}
                  {business.servicesConfig?.type === 'food_ordering' && <Utensils className="w-6 h-6" />}
                  {business.servicesConfig?.type === 'retail_shop' && <ShoppingBag className="w-6 h-6" />}
                  {business.servicesConfig?.type === 'salon_booking' && <Scissors className="w-6 h-6" />}
                  {business.servicesConfig?.type === 'hotel_reservation' && <Hotel className="w-6 h-6" />}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black text-[#10264B] dark:text-white">
                      {business.servicesConfig?.title || 'سرویس آنلاین و اختصاصی'}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200">
                      سامانه هوشمند شهری
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {business.servicesConfig?.bookingNote ||
                      'جهت هماهنگی، سفارش یا رزرو با شماره تلفن اختصاصی این مجموعه تماس حاصل فرمایید.'}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <a
                  href={`tel:${business.phone}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  <Phone className="w-4 h-4" />
                  <span>ثبت درخواست یا رزرو تلفنی</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* 2-Column Split: Details & Mini Map */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Info Column (2 cols) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Business Story & Description */}
            <div className="bg-white dark:bg-[#172640] rounded-3xl p-6 sm:p-8 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-4">
              <h2 className="text-lg font-black text-[#10264B] dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#FF8A00]" />
                <span>معرفی و شرح خدمات مجموعه</span>
              </h2>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-light whitespace-pre-line">
                {business.description ||
                  `کسب‌وکار معتبر ${business.name} واقع در مشگین‌شهر، با ارائه خدمات برتر آماده پذیرایی و خدمت‌رسانی به عموم همشهریان و گردشگران محترم می‌باشد.`}
              </p>

              {/* Features Tags */}
              {business.features && business.features.length > 0 && (
                <div className="pt-4 border-t border-[#E5EAF2] dark:border-[#293B56] space-y-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">
                    امکانات، تسهیلات و ویژگی‌های ویژه:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {business.features.map((feature, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F5F7FC] dark:bg-[#20334F] text-[#10264B] dark:text-white border border-[#E5EAF2] dark:border-[#293B56]"
                      >
                        ✓ {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Photo Gallery Grid */}
            <div className="bg-white dark:bg-[#172640] rounded-3xl p-6 sm:p-8 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-[#10264B] dark:text-white flex items-center gap-2">
                  <Eye className="w-5 h-5 text-[#FF8A00]" />
                  <span>گالری تصاویر محیط و محصولات ({toPersianDigits(galleryImages.length)} تصویر)</span>
                </h2>
                <span className="text-xs text-slate-400">برای بزرگنمایی روی تصویر کلیک کنید</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {galleryImages.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    onClick={() => setActiveLightboxIndex(idx)}
                    className="relative h-36 sm:h-44 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-[#E5EAF2] dark:border-[#293B56] group cursor-pointer shadow-2xs"
                  >
                    <img
                      src={imgUrl}
                      alt={`${business.name} - تصویر ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/aistudio/IMG_1470_b065070f.jpeg';
                      }}
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      <Eye className="w-6 h-6" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Working Hours Card */}
              <div className="bg-white dark:bg-[#172640] rounded-2xl p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-bold">
                  <Clock className="w-4 h-4 text-[#FF8A00]" />
                  <span>ساعات کاری و پذیرش</span>
                </div>
                <span className="text-sm font-bold text-[#10264B] dark:text-white block">
                  {business.workingHours || '۰۹:۰۰ الی ۲۱:۰۰'}
                </span>
                <span className="text-[11px] text-slate-400 block">
                  پاسخگویی در تمام ایام هفته (به جز روزهای تعطیل رسمی)
                </span>
              </div>

              {/* Manager Card */}
              <div className="bg-white dark:bg-[#172640] rounded-2xl p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-bold">
                  <User className="w-4 h-4 text-[#FF8A00]" />
                  <span>مدیریت یا صاحب امتیاز</span>
                </div>
                <span className="text-sm font-bold text-[#10264B] dark:text-white block">
                  {business.managerName || 'مدیریت مجموعه'}
                </span>
                <span className="text-[11px] text-slate-400 block">
                  احراز هویت شده در سامانه مشگین‌باما
                </span>
              </div>
            </div>

          </div>

          {/* Sidebar Column: Map & Channels (1 col) */}
          <div className="space-y-6">
            
            {/* Mini Map Card */}
            <div className="bg-white dark:bg-[#172640] rounded-3xl p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#10264B] dark:text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#FF8A00]" />
                  <span>موقعیت مکانی روی نقشه</span>
                </h3>
                <span className="text-[11px] text-slate-400">مشگین‌شهر</span>
              </div>

              {/* Leaflet Container */}
              <div className="h-56 w-full rounded-2xl overflow-hidden border border-[#E5EAF2] dark:border-[#293B56] relative">
                <div ref={mapContainerRef} className="w-full h-full z-10" />
              </div>

              {/* Physical Address Text */}
              <div className="space-y-1">
                <span className="text-[11px] text-slate-400 block">نشانی دقیق:</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                  {business.address}
                </p>
              </div>

              {/* Direction Button */}
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${business.lat},${business.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-[#FF8A00] bg-[#FF8A00]/10 hover:bg-[#FF8A00]/20 transition cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>مسیریابی با گوگل مپ / نشان / بلد</span>
              </a>
            </div>

            {/* Channels & Social Media */}
            <div className="bg-white dark:bg-[#172640] rounded-3xl p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-3">
              <h3 className="font-bold text-sm text-[#10264B] dark:text-white">
                کانال‌های ارتباطی و مجازی
              </h3>

              <div className="space-y-2 text-xs">
                {/* Main Phone */}
                <div className="p-3 bg-[#F5F7FC] dark:bg-[#20334F] rounded-xl flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">تلفن تماس:</span>
                  <a href={`tel:${business.phone}`} className="font-mono font-bold text-emerald-600 dark:text-emerald-400 direction-ltr hover:underline">
                    {toPersianDigits(business.phone)}
                  </a>
                </div>

                {/* Secondary Phone */}
                {business.secondaryPhone && (
                  <div className="p-3 bg-[#F5F7FC] dark:bg-[#20334F] rounded-xl flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">همراه / پشتیبانی:</span>
                    <a href={`tel:${business.secondaryPhone}`} className="font-mono font-bold text-emerald-600 dark:text-emerald-400 direction-ltr hover:underline">
                      {toPersianDigits(business.secondaryPhone)}
                    </a>
                  </div>
                )}

                {/* Instagram */}
                {business.instagram && (
                  <div className="p-3 bg-[#F5F7FC] dark:bg-[#20334F] rounded-xl flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">اینستاگرام:</span>
                    <a
                      href={`https://instagram.com/${business.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono font-bold text-[#FF8A00] hover:underline flex items-center gap-1"
                    >
                      <span>@{business.instagram}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {/* Website */}
                {business.website && (
                  <div className="p-3 bg-[#F5F7FC] dark:bg-[#20334F] rounded-xl flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">وب‌سایت رسمی:</span>
                    <a
                      href={business.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <span>ورود به سایت</span>
                      <Globe className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Security Guarantee Box */}
            <div className="bg-[#10264B] text-white rounded-3xl p-5 shadow-sm space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <span className="font-bold text-xs">احراز هویت شده مشگین‌باما</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed font-light">
                اطلاعات مکانی و پروانه فعالیت این مجموعه در پایگاه داده شهری مشگین‌باما مورد راستی‌آزمایی قرار گرفته است.
              </p>
            </div>

          </div>

        </div>

        {/* Similar Businesses Section */}
        {similarBusinesses.length > 0 && (
          <div className="pt-8 border-t border-[#E5EAF2] dark:border-[#293B56] space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#10264B] dark:text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#FF8A00]" />
                  <span>کسب‌وکارهای مشابه در مشگین‌شهر</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  سایر واحدهای صنفی فعال در گروه {business.categoryName}
                </p>
              </div>

              {category && (
                <button
                  onClick={() => onNavigateToCategory(category.slug)}
                  className="text-xs font-bold text-[#FF8A00] hover:underline cursor-pointer"
                >
                  مشاهده همه موارد این صنف ←
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {similarBusinesses.map((other) => (
                <div
                  key={other.id}
                  onClick={() => onNavigateToBusiness(other.slug || other.id)}
                  className="bg-white dark:bg-[#172640] rounded-2xl overflow-hidden border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:shadow-lg transition flex flex-col justify-between group cursor-pointer"
                >
                  <div className="relative h-40 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={other.image}
                      alt={other.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/aistudio/IMG_1470_b065070f.jpeg';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 right-3 text-white text-xs font-bold truncate">
                      {other.name}
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {other.description || 'واحد فعال صنفی در مشگین‌شهر.'}
                    </p>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-slate-400 truncate max-w-[150px]">{other.neighborhood}</span>
                      <span className="font-bold text-[#FF8A00]">مشاهده صفحه ←</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* Lightbox Modal for Gallery Images */}
      {activeLightboxIndex !== null && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setActiveLightboxIndex(null)}
        >
          <button
            onClick={() => setActiveLightboxIndex(null)}
            className="absolute top-5 left-5 p-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition cursor-pointer z-50"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Previous image */}
          {galleryImages.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveLightboxIndex((prev) => (prev! > 0 ? prev! - 1 : galleryImages.length - 1));
              }}
              className="absolute right-4 p-3 rounded-full bg-white/20 text-white hover:bg-white/30 transition cursor-pointer z-50"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {/* Main Image */}
          <div className="max-w-4xl max-h-[85vh] overflow-hidden rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={galleryImages[activeLightboxIndex]}
              alt={`بزرگنمایی تصویر ${activeLightboxIndex + 1}`}
              className="w-full h-full object-contain max-h-[80vh] rounded-2xl shadow-2xl"
            />
            <div className="text-center text-white text-xs font-bold mt-2">
              تصویر {toPersianDigits(activeLightboxIndex + 1)} از {toPersianDigits(galleryImages.length)}
            </div>
          </div>

          {/* Next image */}
          {galleryImages.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveLightboxIndex((prev) => (prev! < galleryImages.length - 1 ? prev! + 1 : 0));
              }}
              className="absolute left-4 p-3 rounded-full bg-white/20 text-white hover:bg-white/30 transition cursor-pointer z-50"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}
        </div>
      )}

    </div>
  );
};
