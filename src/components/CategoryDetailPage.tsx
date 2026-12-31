import React, { useState, useMemo } from 'react';
import { 
  ArrowRight, Search, Phone, ExternalLink, MapPin, 
  CheckCircle2, Clock, Star, Layers, ShieldCheck, 
  PlusCircle, Filter, ArrowUpDown, ChevronLeft, Sparkles, AlertCircle, Home
} from 'lucide-react';
import { Category, Business } from '../types';
import { toPersianDigits } from '../utils/persianDate';

interface CategoryDetailPageProps {
  slug: string;
  categories: Category[];
  businesses: Business[];
  onNavigateHome: () => void;
  onNavigateToCategory: (slug: string) => void;
  onSelectBusiness: (business: Business) => void;
  onOpenRegister: () => void;
}

// Fallback category imagery mapping
function getDefaultCategoryPhoto(slug: string): string {
  const customMap: Record<string, string> = {
    'restaurants': '/assets/aistudio/IMG_1470_b065070f.jpeg',
    'cafes': '/assets/aistudio/IMG_1471_6c0e2983.jpeg',
    'shops': '/assets/aistudio/IMG_1472_be960b27.jpeg',
    'hotels': '/assets/aistudio/IMG_1473_25313a7a.jpeg',
    'supermarkets': '/assets/aistudio/IMG_1474_dde1d335.jpeg',
    'fashion': '/assets/aistudio/IMG_1475_b9e4a38e.jpeg',
    'automotive': '/assets/aistudio/IMG_1476_a4c311a3.jpeg',
    'real-estate': '/assets/aistudio/IMG_1477_58318e98.jpeg',
    'medical': '/assets/aistudio/IMG_1478_93a9f832.jpeg',
    'pharmacy': '/assets/aistudio/IMG_1479_2472a1fd.jpeg',
  };

  if (customMap[slug]) return customMap[slug];

  return 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85';
}

export const CategoryDetailPage: React.FC<CategoryDetailPageProps> = ({
  slug,
  categories,
  businesses,
  onNavigateHome,
  onNavigateToCategory,
  onSelectBusiness,
  onOpenRegister,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterVerifiedOnly, setFilterVerifiedOnly] = useState(false);
  const [filterOpenOnly, setFilterOpenOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'rating' | 'reviews' | 'newest'>('rating');

  // Find category by slug
  const category = useMemo(() => {
    return categories.find(
      (c) => c.slug.toLowerCase() === slug.toLowerCase() || c.id === slug
    );
  }, [categories, slug]);

  // Filter businesses belonging to this category
  const categoryBusinesses = useMemo(() => {
    if (!category) return [];

    return businesses.filter((b) => {
      const matchCat =
        (b.categorySlug && b.categorySlug.toLowerCase() === category.slug.toLowerCase()) ||
        b.categoryId === category.id ||
        (b.categoryName && b.categoryName.trim() === category.name.trim());
      return matchCat;
    });
  }, [businesses, category]);

  // Filter & sort businesses
  const filteredBusinesses = useMemo(() => {
    let result = [...categoryBusinesses];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q) ||
          b.address.toLowerCase().includes(q) ||
          b.neighborhood.toLowerCase().includes(q)
      );
    }

    if (filterVerifiedOnly) {
      result = result.filter((b) => b.isVerified);
    }

    if (filterOpenOnly) {
      result = result.filter((b) => b.isOpenNow);
    }

    if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'reviews') {
      result.sort((a, b) => b.reviewCount - a.reviewCount);
    } else if (sortBy === 'newest') {
      result.sort(
        (a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()
      );
    }

    return result;
  }, [categoryBusinesses, searchQuery, filterVerifiedOnly, filterOpenOnly, sortBy]);

  // Other categories for footer explorer
  const otherCategories = useMemo(() => {
    return categories.filter((c) => c.slug.toLowerCase() !== slug.toLowerCase());
  }, [categories, slug]);

  // 404 / Invalid Category View
  if (!category) {
    return (
      <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] text-[#17243A] dark:text-[#F1F5FC] py-16 px-4 rtl" dir="rtl">
        <div className="max-w-2xl mx-auto text-center bg-white dark:bg-[#172640] rounded-3xl p-8 sm:p-12 border border-[#E5EAF2] dark:border-[#293B56] shadow-xl space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <AlertCircle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#10264B] dark:text-white">
              دسته‌بندی مورد نظر یافت نشد
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              دسته‌بندی با شناسه <code className="font-mono px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md text-[#FF8A00]">{slug}</code> در سامانه مشگین‌باما موجود نیست یا حذف شده است.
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
          </div>

          {categories.length > 0 && (
            <div className="pt-8 border-t border-slate-200 dark:border-slate-700/60 text-right space-y-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                دسته‌بندی‌های فعال شهر مشگین‌شهر:
              </span>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onNavigateToCategory(c.slug)}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-[#FF8A00] hover:text-white dark:hover:bg-[#FF8A00] text-slate-700 dark:text-slate-200 rounded-lg text-xs font-medium transition cursor-pointer"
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

  const categoryHeroImage = category.imageUrl || getDefaultCategoryPhoto(category.slug);

  return (
    <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] text-[#17243A] dark:text-[#F1F5FC] rtl transition-colors duration-300" dir="rtl">
      
      {/* Top Breadcrumb Bar */}
      <div className="bg-white/80 dark:bg-[#111D32]/80 backdrop-blur-md border-b border-[#E5EAF2] dark:border-[#293B56] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <button
              onClick={onNavigateHome}
              className="text-slate-500 hover:text-[#FF8A00] dark:text-slate-400 dark:hover:text-[#FFAA35] flex items-center gap-1 transition"
            >
              <Home className="w-4 h-4" />
              <span>مشگین‌باما</span>
            </button>
            <span className="text-slate-300 dark:text-slate-600">/</span>
            <span className="text-slate-500 dark:text-slate-400">دسته‌بندی‌ها</span>
            <span className="text-slate-300 dark:text-slate-600">/</span>
            <span className="font-bold text-[#10264B] dark:text-white">{category.name}</span>
          </div>

          <button
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#FF8A00] transition cursor-pointer"
          >
            <span>بازگشت به خانه</span>
            <ArrowRight className="w-4 h-4 rotate-180" />
          </button>
        </div>
      </div>

      {/* Hero Category Banner */}
      <div className="relative bg-[#10264B] text-white overflow-hidden shadow-xl">
        <div className="absolute inset-0 z-0">
          <img
            src={categoryHeroImage}
            alt={category.name}
            className="w-full h-full object-cover object-center filter blur-xs scale-105 opacity-35"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#10264B]/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FF8A00] text-white text-xs font-bold rounded-full shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>دایرکتوری رسمی مشاغل مشگین‌شهر</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                {category.name}
              </h1>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-light">
                {category.description ||
                  `بانک جامع اطلاعات، نشانی، شماره تماس و لوکیشن برترین واحدهای ${category.name} در شهرستان مشگین‌شهر و حومه سبلان.`}
              </p>

              {/* Stats & Badges */}
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-xl border border-white/15">
                  <span className="text-slate-300">واحدهای ثبت‌شده:</span>
                  <span className="font-bold text-[#FF8A00] font-mono text-sm">
                    {toPersianDigits(categoryBusinesses.length)}
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-xl border border-white/15">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  <span>مشگین‌شهر، سبلان</span>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-xl border border-white/15">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>اطلاعات تاییدشده</span>
                </div>
              </div>
            </div>

            {/* Quick Action: Register Business in this category */}
            <div className="shrink-0">
              <button
                onClick={onOpenRegister}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#FF8A00] hover:bg-[#e67a00] text-white rounded-2xl font-bold text-sm shadow-lg shadow-[#FF8A00]/30 transition transform hover:-translate-y-0.5 cursor-pointer"
              >
                <PlusCircle className="w-5 h-5" />
                <span>ثبت کسب‌وکار در صنف {category.name}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area: Search, Filters & Business Cards */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        
        {/* Search & Filter Bar */}
        <div className="bg-white dark:bg-[#172640] rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            
            {/* Search Input */}
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`جستجو در نام، محله یا خدمات ${category.name}...`}
                className="w-full pr-10 pl-4 py-3 bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#FF8A00]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            </div>

            {/* Filter Chips & Sort Select */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                onClick={() => setFilterOpenOnly(!filterOpenOnly)}
                className={`py-2 px-3 rounded-xl border font-medium transition cursor-pointer ${
                  filterOpenOnly
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold'
                    : 'bg-[#F5F7FC] dark:bg-[#20334F] border-[#E5EAF2] dark:border-[#293B56] text-slate-600 dark:text-slate-300'
                }`}
              >
                ● فقط باز در حال حاضر
              </button>

              <button
                onClick={() => setFilterVerifiedOnly(!filterVerifiedOnly)}
                className={`py-2 px-3 rounded-xl border font-medium transition cursor-pointer ${
                  filterVerifiedOnly
                    ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-300 font-bold'
                    : 'bg-[#F5F7FC] dark:bg-[#20334F] border-[#E5EAF2] dark:border-[#293B56] text-slate-600 dark:text-slate-300'
                }`}
              >
                تایید شده مشگین‌باما
              </button>

              {/* Sort Order */}
              <div className="relative inline-flex items-center bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-2.5 py-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent text-xs text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="rating">بالاترین امتیاز</option>
                  <option value="reviews">بیشترین نظرات</option>
                  <option value="newest">جدیدترین</option>
                </select>
              </div>
            </div>

          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>
              نمایش <strong className="text-[#FF8A00] font-mono">{toPersianDigits(filteredBusinesses.length)}</strong> کسب‌وکار از مجموع {toPersianDigits(categoryBusinesses.length)} واحد
            </span>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-[#FF8A00] hover:underline"
              >
                پاک کردن فیلتر جستجو
              </button>
            )}
          </div>
        </div>

        {/* Businesses Grid */}
        {filteredBusinesses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBusinesses.map((biz) => (
              <div
                key={biz.id}
                onClick={() => {
                  const bizSlug = biz.slug || biz.id;
                  window.history.pushState({}, '', `/business/${bizSlug}`);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-white dark:bg-[#172640] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group cursor-pointer"
              >
                {/* Business Cover Photo */}
                <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={biz.image}
                    alt={biz.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  {/* Rating Badge */}
                  <div className="absolute top-3 right-3 bg-white/95 dark:bg-[#172640]/95 backdrop-blur-md px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1 shadow-md text-[#10264B] dark:text-white">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="font-mono">{biz.rating?.toFixed(1) || '۵٫۰'}</span>
                  </div>

                  {/* Open Status Badge */}
                  <div className="absolute top-3 left-3">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow-md ${
                      biz.isOpenNow
                        ? 'bg-emerald-500 text-white'
                        : 'bg-rose-500 text-white'
                    }`}>
                      {biz.isOpenNow ? 'باز است' : 'بسته'}
                    </span>
                  </div>

                  {/* Neighborhood Pin */}
                  <div className="absolute bottom-2.5 right-3 text-white text-xs font-medium flex items-center gap-1 drop-shadow-sm">
                    <MapPin className="w-3.5 h-3.5 text-[#FF8A00]" />
                    <span>{biz.neighborhood || 'مشگین‌شهر'}</span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-base text-[#10264B] dark:text-white group-hover:text-[#FF8A00] transition-colors line-clamp-1">
                        {biz.name}
                      </h3>
                      {biz.isVerified && (
                        <span title="تاییدشده توسط مشگین‌باما" className="text-blue-500 shrink-0">
                          <CheckCircle2 className="w-4 h-4 fill-blue-500 text-white" />
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {biz.description || 'واحد فعال صنفی با ارائه خدمات باکیفیت به همشهریان و گردشگران مشگین‌شهر.'}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{biz.workingHours || '۰۹:۰۰ الی ۲۱:۰۰'}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{biz.address}</span>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="flex items-center gap-2 pt-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onSelectBusiness(biz)}
                      className="flex-1 py-2 px-3 bg-[#10264B] hover:bg-[#1a386b] dark:bg-[#20334F] dark:hover:bg-[#2a4469] text-white rounded-xl text-xs font-bold transition text-center cursor-pointer"
                    >
                      جزئیات کامل
                    </button>

                    <a
                      href={`tel:${biz.phone}`}
                      className="p-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/80 dark:text-emerald-300 rounded-xl transition"
                      title="تماس تلفنی"
                    >
                      <Phone className="w-4 h-4" />
                    </a>

                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${biz.lat},${biz.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:hover:bg-amber-900/80 dark:text-amber-300 rounded-xl transition"
                      title="مسیریابی روی نقشه"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="bg-white dark:bg-[#172640] rounded-3xl p-10 sm:p-14 text-center border border-[#E5EAF2] dark:border-[#293B56] shadow-sm space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Layers className="w-8 h-8" />
            </div>

            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="text-lg font-bold text-[#10264B] dark:text-white">
                هیچ کسب‌وکاری در این صنف یافت نشد
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {searchQuery
                  ? 'با عبارات جستجوی شما نتیجه‌ای پیدا نشد. لطفاً فیلترها را تغییر دهید.'
                  : `هنوز کسب‌وکاری در گروه «${category.name}» ثبت نشده است. اگر در این صنف فعالیت دارید، اولین واحد صنفی باشید.`}
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={onOpenRegister}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FF8A00] hover:bg-[#e67a00] text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>ثبت نام رایگان صنف در مشگین‌باما</span>
              </button>
            </div>
          </div>
        )}

        {/* Other Categories Explorer */}
        {otherCategories.length > 0 && (
          <div className="pt-10 border-t border-[#E5EAF2] dark:border-[#293B56] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-black text-[#10264B] dark:text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#FF8A00]" />
                <span>کاوش در سایر دسته‌بندی‌های اصناف مشگین‌شهر</span>
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {otherCategories.slice(0, 12).map((other) => (
                <button
                  key={other.id}
                  onClick={() => onNavigateToCategory(other.slug)}
                  className="p-3 bg-white dark:bg-[#172640] rounded-2xl border border-[#E5EAF2] dark:border-[#293B56] hover:border-[#FF8A00] dark:hover:border-[#FF8A00] transition text-right flex flex-col justify-between space-y-2 cursor-pointer group shadow-2xs"
                >
                  <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#FF8A00] transition-colors truncate w-full">
                    {other.name}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {toPersianDigits(other.count || 0)} واحد
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
};
