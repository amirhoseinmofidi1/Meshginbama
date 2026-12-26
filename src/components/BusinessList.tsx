import React, { useState, useMemo } from 'react';
import { Filter, SlidersHorizontal, Check, X, Building, RefreshCcw } from 'lucide-react';
import { Business, Category } from '../types';
import { BusinessCard } from './BusinessCard';
import { toPersianDigits } from '../utils/persianDate';

interface BusinessListProps {
  businesses: Business[];
  categories: Category[];
  selectedCategorySlug: string;
  onSelectCategorySlug: (slug: string) => void;
  searchQuery: string;
  onClearSearch: () => void;
  onSelectBusiness: (business: Business) => void;
  onDirectRoute: (business: Business) => void;
}

export const BusinessList: React.FC<BusinessListProps> = ({
  businesses,
  categories,
  selectedCategorySlug,
  onSelectCategorySlug,
  searchQuery,
  onClearSearch,
  onSelectBusiness,
  onDirectRoute
}) => {
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [sortBy, setSortBy] = useState<'rating' | 'reviews' | 'newest'>('rating');

  // Filter and Sort Businesses
  const filteredBusinesses = useMemo(() => {
    let result = [...businesses];

    if (onlyOpen) {
      result = result.filter(b => b.isOpenNow);
    }

    if (onlyVerified) {
      result = result.filter(b => b.isVerified);
    }

    result.sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'reviews') return b.reviewCount - a.reviewCount;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return result;
  }, [businesses, onlyOpen, onlyVerified, sortBy]);

  const activeCategoryObj = categories.find(c => c.slug === selectedCategorySlug);

  return (
    <section id="businesses" className="py-10 sm:py-12 bg-[#F5F7FC] dark:bg-[#0B1220] border-t border-[#E5EAF2] dark:border-[#293B56] w-full max-w-full transition-colors duration-300">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 pb-3 sm:pb-4 border-b border-[#E5EAF2] dark:border-[#293B56] gap-3 transition-colors">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#FF8A00] dark:text-[#FFAA35] mb-1">
              <Building className="w-3.5 h-3.5" />
              <span>دایرکتوری جامع اصناف و مشاغل مشگین‌شهر</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#10264B] dark:text-[#F1F5FC] tracking-tight transition-colors">
              {activeCategoryObj ? activeCategoryObj.name : 'همه مشاغل و خدمات شهری'}
            </h2>
          </div>

          {/* Quick Active Filters & Result Count */}
          <div className="flex items-center gap-2 sm:gap-3 text-xs text-[#718096] dark:text-[#A8B5C9]">
            <span>
              نمایش <strong className="text-[#10264B] dark:text-white font-mono">{toPersianDigits(filteredBusinesses.length)}</strong> کسب‌وکار
            </span>
            {(selectedCategorySlug !== 'all' || searchQuery || onlyOpen || onlyVerified) && (
              <button
                onClick={() => {
                  onSelectCategorySlug('all');
                  onClearSearch();
                  setOnlyOpen(false);
                  setOnlyVerified(false);
                }}
                className="inline-flex items-center gap-1 text-[#FF8A00] dark:text-[#FFAA35] hover:underline font-medium text-xs cursor-pointer"
              >
                <RefreshCcw className="w-3 h-3" />
                <span>حذف فیلترها</span>
              </button>
            )}
          </div>
        </div>

        {/* Search Query Indicator Pill (if active) */}
        {searchQuery && (
          <div className="mb-4 sm:mb-6 flex items-center gap-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 px-3.5 py-2 rounded-xl text-xs sm:text-sm">
            <span className="truncate">نتایج برای: <strong>«{searchQuery}»</strong></span>
            <button
              onClick={onClearSearch}
              className="mr-auto p-1 text-amber-700 dark:text-amber-300 hover:text-amber-950 font-bold shrink-0 cursor-pointer"
              aria-label="حذف جست‌وجو"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Functional Responsive Filter Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 sm:mb-8 bg-[#EDF1F7] dark:bg-[#172640] p-3 rounded-2xl border border-[#E5EAF2] dark:border-[#293B56] w-full transition-colors">
          
          {/* Left: Quick Toggles (Open Now, Verified) */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setOnlyOpen(!onlyOpen)}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                onlyOpen
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-white dark:bg-[#20334F] text-[#17243A] dark:text-slate-200 border border-[#E5EAF2] dark:border-[#293B56] hover:bg-[#EDF1F7] dark:hover:bg-[#294568]'
              }`}
            >
              {onlyOpen && <Check className="w-3.5 h-3.5" />}
              <span>مراکز باز</span>
            </button>

            <button
              onClick={() => setOnlyVerified(!onlyVerified)}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                onlyVerified
                  ? 'bg-[#10264B] dark:bg-[#294568] text-white shadow-2xs'
                  : 'bg-white dark:bg-[#20334F] text-[#17243A] dark:text-slate-200 border border-[#E5EAF2] dark:border-[#293B56] hover:bg-[#EDF1F7] dark:hover:bg-[#294568]'
              }`}
            >
              {onlyVerified && <Check className="w-3.5 h-3.5" />}
              <span>تأییدشده رسمی</span>
            </button>
          </div>

          {/* Right: Sort Options Segmented Control */}
          <div className="w-full sm:w-auto flex items-center gap-1.5">
            <div className="grid grid-cols-3 sm:flex items-center p-1 bg-white dark:bg-[#20334F] rounded-xl border border-[#E5EAF2] dark:border-[#293B56] text-xs font-medium w-full sm:w-auto">
              <button
                onClick={() => setSortBy('rating')}
                className={`py-1.5 px-2.5 sm:px-3 rounded-lg text-center transition-colors text-[11px] sm:text-xs cursor-pointer ${
                  sortBy === 'rating' ? 'bg-[#FF8A00] text-white font-bold' : 'text-[#718096] dark:text-slate-300 hover:text-[#17243A] dark:hover:text-white'
                }`}
              >
                بالاترین امتیاز
              </button>
              <button
                onClick={() => setSortBy('reviews')}
                className={`py-1.5 px-2.5 sm:px-3 rounded-lg text-center transition-colors text-[11px] sm:text-xs cursor-pointer ${
                  sortBy === 'reviews' ? 'bg-[#FF8A00] text-white font-bold' : 'text-[#718096] dark:text-slate-300 hover:text-[#17243A] dark:hover:text-white'
                }`}
              >
                بیشترین نظرات
              </button>
              <button
                onClick={() => setSortBy('newest')}
                className={`py-1.5 px-2.5 sm:px-3 rounded-lg text-center transition-colors text-[11px] sm:text-xs cursor-pointer ${
                  sortBy === 'newest' ? 'bg-[#FF8A00] text-white font-bold' : 'text-[#718096] dark:text-slate-300 hover:text-[#17243A] dark:hover:text-white'
                }`}
              >
                جدیدترین
              </button>
            </div>
          </div>

        </div>

        {/* Business Grid */}
        {filteredBusinesses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 w-full">
            {filteredBusinesses.map((biz) => (
              <BusinessCard
                key={biz.id}
                business={biz}
                onSelect={onSelectBusiness}
                onDirectRoute={onDirectRoute}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-12 sm:py-16 bg-[#F5F7FA] dark:bg-[#172640] rounded-2xl border border-dashed border-slate-300 dark:border-[#293B56] p-6">
            <Building className="w-10 h-10 sm:w-12 sm:h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-[#F1F5FC] mb-1">
              {searchQuery ? 'متأسفانه نتیجه‌ای برای جستجوی شما پیدا نشد.' : 'هیچ موردی با این فیلترها یافت نشد.'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
              {searchQuery 
                ? `هیچ نتیجه مرتبطی برای عبارت «${searchQuery}» در پایگاه اطلاعاتی مشگین‌شهر ثبت نشده است.` 
                : 'فیلترهای اعمال‌شده را تغییر دهید یا واژه جست‌وجوی دیگری را امتحان نمایید.'}
            </p>
            <button
              onClick={() => {
                onSelectCategorySlug('all');
                onClearSearch();
                setOnlyOpen(false);
                setOnlyVerified(false);
              }}
              className="px-4 py-2 bg-[#0A1F44] dark:bg-[#294568] text-white rounded-xl text-xs font-bold hover:bg-[#122b5e] transition-colors"
            >
              حذف فیلتر و مشاهده همه موارد
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
