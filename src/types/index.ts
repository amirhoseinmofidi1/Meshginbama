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
