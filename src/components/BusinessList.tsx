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
    <section id="businesses" className="py-10 sm:py-12 bg-white border-t border-slate-200 w-full max-w-full">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#FF8A00] mb-1">
              <Building className="w-3.5 h-3.5" />
              <span>دایرکتوری جامع اصناف و مشاغل مشگین‌شهر</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#0A1F44] tracking-tight">
              {activeCategoryObj ? activeCategoryObj.name : 'همه مشاغل و خدمات شهری'}
            </h2>
          </div>

          {/* Quick Active Filters & Result Count */}
          <div className="flex items-center gap-2 sm:gap-3 text-xs text-slate-500">
            <span>
              نمایش <strong className="text-slate-900 font-mono">{toPersianDigits(filteredBusinesses.length)}</strong> کسب‌وکار
            </span>
            {(selectedCategorySlug !== 'all' || searchQuery || onlyOpen || onlyVerified) && (
              <button
                onClick={() => {
                  onSelectCategorySlug('all');
                  onClearSearch();
                  setOnlyOpen(false);
                  setOnlyVerified(false);
                }}
                className="inline-flex items-center gap-1 text-[#FF8A00] hover:underline font-medium text-xs"
              >
                <RefreshCcw className="w-3 h-3" />
                <span>حذف فیلترها</span>
              </button>
            )}
          </div>
        </div>

        {/* Search Query Indicator Pill (if active) */}
        {searchQuery && (
          <div className="mb-4 sm:mb-6 flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 px-3.5 py-2 rounded-xl text-xs sm:text-sm">
            <span className="truncate">نتایج برای: <strong>«{searchQuery}»</strong></span>
            <button
              onClick={onClearSearch}
              className="mr-auto p-1 text-amber-700 hover:text-amber-950 font-bold shrink-0"
              aria-label="حذف جست‌وجو"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Functional Responsive Filter Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 sm:mb-8 bg-[#F5F7FA] p-3 rounded-2xl border border-slate-200 w-full">
          
          {/* Left: Quick Toggles (Open Now, Verified) */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setOnlyOpen(!onlyOpen)}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                onlyOpen
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {onlyOpen && <Check className="w-3.5 h-3.5" />}
              <span>مراکز باز</span>
            </button>

            <button
              onClick={() => setOnlyVerified(!onlyVerified)}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                onlyVerified
                  ? 'bg-[#0A1F44] text-white shadow-2xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {onlyVerified && <Check className="w-3.5 h-3.5" />}
              <span>تأییدشده رسمی</span>
            </button>
          </div>

          {/* Right: Sort Options Segmented Control */}
          <div className="w-full sm:w-auto flex items-center gap-1.5">
            <div className="grid grid-cols-3 sm:flex items-center p-1 bg-white rounded-xl border border-slate-200 text-xs font-medium w-full sm:w-auto">
              <button
                onClick={() => setSortBy('rating')}
                className={`py-1.5 px-2.5 sm:px-3 rounded-lg text-center transition-colors text-[11px] sm:text-xs ${
                  sortBy === 'rating' ? 'bg-[#FF8A00] text-white font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                بالاترین امتیاز
              </button>
              <button
                onClick={() => setSortBy('reviews')}
                className={`py-1.5 px-2.5 sm:px-3 rounded-lg text-center transition-colors text-[11px] sm:text-xs ${
                  sortBy === 'reviews' ? 'bg-[#FF8A00] text-white font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                بیشترین نظرات
              </button>
              <button
                onClick={() => setSortBy('newest')}
                className={`py-1.5 px-2.5 sm:px-3 rounded-lg text-center transition-colors text-[11px] sm:text-xs ${
                  sortBy === 'newest' ? 'bg-[#FF8A00] text-white font-bold' : 'text-slate-600 hover:text-slate-900'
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
          <div className="text-center py-12 sm:py-16 bg-[#F5F7FA] rounded-2xl border border-dashed border-slate-300 p-6">
            <Building className="w-10 h-10 sm:w-12 sm:h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-1">
              {searchQuery ? 'متأسفانه نتیجه‌ای برای جستجوی شما پیدا نشد.' : 'هیچ موردی با این فیلترها یافت نشد.'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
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
              className="px-4 py-2 bg-[#0A1F44] text-white rounded-xl text-xs font-bold hover:bg-[#122b5e] transition-colors"
            >
              حذف فیلتر و مشاهده همه موارد
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
