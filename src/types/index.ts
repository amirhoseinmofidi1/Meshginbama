export interface Category {
  id: string;
  slug: string;
  name: string;
  iconName: string;
  description: string;
  count: number;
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
