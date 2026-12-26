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
    <section id="businesses" className="py-12 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#FF8A00] mb-1.5">
              <Building className="w-4 h-4" />
              <span>دایرکتوری جامع اصناف و مشاغل مشگین‌شهر</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0A1F44] tracking-tight">
              {activeCategoryObj ? activeCategoryObj.name : 'همه مشاغل و خدمات شهری'}
            </h2>
          </div>

          {/* Quick Active Filters & Result Count */}
          <div className="flex items-center gap-3 text-xs text-slate-500">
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
                className="inline-flex items-center gap-1 text-[#FF8A00] hover:underline font-medium"
              >
                <RefreshCcw className="w-3 h-3" />
                <span>حذف همه فیلترها</span>
              </button>
            )}
          </div>
        </div>

        {/* Search Query Indicator Pill (if active) */}
        {searchQuery && (
          <div className="mb-6 flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2.5 rounded-xl text-xs sm:text-sm">
            <span>نتایج جست‌وجو برای کلمه: <strong>«{searchQuery}»</strong></span>
            <button
              onClick={onClearSearch}
              className="mr-auto p-1 text-amber-700 hover:text-amber-950 font-bold"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Functional Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 bg-[#F5F7FA] p-3 sm:p-4 rounded-2xl border border-slate-200">
          
          {/* Left: Quick Toggles (Open Now, Verified) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setOnlyOpen(!onlyOpen)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                onlyOpen
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {onlyOpen && <Check className="w-3.5 h-3.5" />}
              <span>فقط مراکز باز</span>
            </button>

            <button
              onClick={() => setOnlyVerified(!onlyVerified)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                onlyVerified
                  ? 'bg-[#0A1F44] text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {onlyVerified && <Check className="w-3.5 h-3.5" />}
              <span>فقط کسب‌وکارهای تأییدشده</span>
            </button>
          </div>

          {/* Right: Sort Options Segmented Control */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 hidden sm:inline">مرتب‌سازی:</span>
            <div className="flex items-center p-1 bg-white rounded-xl border border-slate-200 text-xs font-medium">
              <button
                onClick={() => setSortBy('rating')}
                className={`px-3 py-1 rounded-lg transition-colors ${
                  sortBy === 'rating' ? 'bg-[#FF8A00] text-white font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                بالاترین امتیاز
              </button>
              <button
                onClick={() => setSortBy('reviews')}
                className={`px-3 py-1 rounded-lg transition-colors ${
                  sortBy === 'reviews' ? 'bg-[#FF8A00] text-white font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                بیشترین نظرات
              </button>
              <button
                onClick={() => setSortBy('newest')}
                className={`px-3 py-1 rounded-lg transition-colors ${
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
          <div className="text-center py-16 bg-[#F5F7FA] rounded-2xl border border-dashed border-slate-300 p-8">
            <Building className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800 mb-1">
              هیچ کسب‌وکاری با این مشخصات یافت نشد
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              فیلترهای اعمال‌شده را تغییر دهید یا واژه جست‌وجوی دیگری را امتحان نمایید.
            </p>
            <button
              onClick={() => {
                onSelectCategorySlug('all');
                onClearSearch();
                setOnlyOpen(false);
                setOnlyVerified(false);
              }}
              className="px-4 py-2 bg-[#0A1F44] text-white rounded-xl text-xs font-bold hover:bg-[#122b5e]"
            >
              نمایش همه کسب‌وکارها
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
