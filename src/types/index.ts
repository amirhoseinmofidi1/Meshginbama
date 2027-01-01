export interface Category {
  id: string;
  slug: string;
  name: string;
  iconName: string;
  description: string;
  count: number;
  imageUrl?: string;
  sortOrder?: number;
  isFeatured?: boolean;
}

export interface PromotionInfo {
  isActive: boolean;
  title: string;
  description?: string;
  discountText?: string;
  discountPercent?: number;
  badgeText?: string;
  validUntil?: string;
}

export interface ServicesConfig {
  serviceType?: 'medical' | 'retail' | 'food' | 'salon' | 'hotel' | 'general';
  type?: 'none' | 'medical_appointment' | 'food_ordering' | 'retail_shop' | 'salon_booking' | 'hotel_reservation';
  isEnabled?: boolean;
  enabled?: boolean;
  title?: string;
  note?: string;
  bookingNote?: string;
  items?: { id: string; title: string; price?: string; description?: string }[];
}

export interface Business {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  categoryName: string;
  categorySlug?: string;
  managerName?: string;
  phone: string;
  secondaryPhone?: string;
  address: string;
  neighborhood: string;
  description: string;
  image: string;
  gallery?: string[];
  workingHours: string;
  isOpenNow: boolean;
  isVerified: boolean;
  isSampleData: boolean;
  rating: number;
  reviewCount: number;
  instagram?: string;
  website?: string;
  lat: number;
  lng: number;
  features: string[];
  createdAt: string;
  status: 'approved' | 'pending' | 'rejected';
  promotion?: PromotionInfo;
  servicesConfig?: ServicesConfig;
}

export interface Attraction {
  id: string;
  name: string;
  image: string;
  description: string;
  fullStory: string;
  category: 'طبیعی' | 'تاریخی' | 'تفریحی' | 'آبگرم';
  address: string;
  lat: number;
  lng: number;
  highlights: string[];
  bestSeason: string;
}

export interface WeatherData {
  temp: number;
  humidity: number;
  windSpeed: number;
  conditionText: string;
  conditionIcon: string;
  maxTemp: number;
  minTemp: number;
  forecast: {
    day: string;
    max: number;
    min: number;
    conditionText: string;
  }[];
  isLive: boolean;
  updatedAt: string;
}

export interface PrayerTimes {
  fajr: string; // اذان صبح
  sunrise: string; // طلوع آفتاب
  dhuhr: string; // اذان ظهر
  sunset: string; // غروب آفتاب
  maghrib: string; // اذان مغرب
  midnight: string; // نیمه‌شب شرعی
  nextPrayerName: string;
  timeRemainingToNext: string;
}

export interface PersianDateInfo {
  dayOfWeek: string;
  dayNumber: number;
  monthName: string;
  year: number;
  fullShamsi: string;
  gregorianDate: string;
  occasion?: string;
}

// ================= CMS & PAGE BUILDER TYPES =================
export type BlockType = 
  | 'hero' 
  | 'banner' 
  | 'text' 
  | 'image' 
  | 'gallery' 
  | 'slider' 
  | 'categories'
  | 'category_cards' 
  | 'businesses'
  | 'business_cards' 
  | 'business_list' 
  | 'attractions' 
  | 'news' 
  | 'button' 
  | 'map' 
  | 'ads';

export interface PageBlock {
  id: string;
  type: BlockType;
  title?: string;
  subtitle?: string;
  description?: string;
  content?: string;
  imageUrl?: string;
  images?: string[];
  buttonText?: string;
  buttonLink?: string;
  categoryFilter?: string;
  itemsCount?: number;
  backgroundColor?: string;
  textColor?: string;
  paddingY?: 'small' | 'medium' | 'large';
  isVisibleOnMobile: boolean;
  isVisibleOnDesktop: boolean;
  isActive: boolean;
}

export interface PageBuilderData {
  isBuilder: boolean;
  version: number;
  sections: PageBlock[];
}

export interface PageRevision {
  id: string;
  pageId: string;
  title: string;
  content: string;
  savedBy: string;
  createdAt: string;
}

export interface ExtendedCmsPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  featuredImage?: string;
  status: 'published' | 'draft' | 'scheduled';
  scheduledAt?: string;
  isPublished: boolean;
  seoTitle?: string;
  seoDescription?: string;
  blocks?: PageBlock[];
  createdAt: string;
  updatedAt: string;
}

// ================= ARTICLES / NEWS TYPES =================
export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  featuredImage?: string;
  category: string;
  tags: string[];
  authorName: string;
  authorId?: string;
  status: 'published' | 'draft' | 'scheduled';
  scheduledAt?: string;
  viewsCount: number;
  seoTitle?: string;
  seoDescription?: string;
  isDeleted?: boolean;
  createdAt: string;
  updatedAt: string;
}

// ================= SITE APPEARANCE & SETTINGS TYPES =================
export interface SiteHeaderSettings {
  brandTitle: string;
  brandTagline: string;
  logoUrl?: string;
  showEmergencyNotice: boolean;
  emergencyNoticeText: string;
  topContactPhone: string;
  ctaButtonText: string;
  ctaButtonLink: string;
}

export interface MenuItem {
  id: string;
  title: string;
  url: string;
  target?: '_self' | '_blank';
  sortOrder: number;
}

export interface SiteFooterSettings {
  aboutText: string;
  copyrightText: string;
  emergencyPhone1: string;
  emergencyPhone2: string;
  instagramUrl?: string;
  telegramUrl?: string;
  eNamadEnabled: boolean;
}

export interface SiteThemeSettings {
  primaryColor: string; // Default #FF8A00
  secondaryColor: string; // Default #10264B
  accentColor: string;
  fontFamily: string;
  borderRadius: 'standard' | 'rounded' | 'sharp';
}

export interface SiteSettings {
  header: SiteHeaderSettings;
  footer: SiteFooterSettings;
  menus: MenuItem[];
  theme: SiteThemeSettings;
  seo: {
    siteTitle: string;
    siteDescription: string;
    keywords: string;
    canonicalDomain: string;
    ogImage?: string;
  };
}

