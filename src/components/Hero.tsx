import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, ChevronDown, Check, Sparkles, Building, X, Loader2, Layers } from 'lucide-react';
import { Business, Category } from '../types';
import { searchBusinesses } from '../utils/searchHelper';
import { toPersianDigits } from '../utils/persianDate';

interface HeroProps {
  categories: Category[];
  businesses: Business[];
  onSelectBusiness: (business: Business) => void;
  onSearchSubmit: (query: string, categorySlug: string) => void;
  initialQuery?: string;
  initialCategory?: string;
}

export const Hero: React.FC<HeroProps> = ({
  categories,
  businesses,
  onSelectBusiness,
  onSearchSubmit,
  initialQuery = '',
  initialCategory = 'all'
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<Business[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Quick popular search tags
  const popularKeywords = [
    'شهر یئری',
    'پل معلق مشگین‌شهر',
    'آبگرم قینرجه',
    'بقعه شیخ حیدر',
    'کبابی اصیل خیاب',
    'عسل طبیعی سبلان',
    'اکوکمپ دورنا'
  ];

  // Live intelligent suggestions as user types
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length >= 1) {
      const results = searchBusinesses(businesses, trimmed, selectedCategory);
      setSuggestions(results.slice(0, 5));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query, selectedCategory, businesses]);

  // Click outside to close suggestion & dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setIsCategoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const triggerSearch = (searchQueryStr: string, catSlug: string) => {
    setIsSearching(true);
    setShowSuggestions(false);
    setIsCategoryOpen(false);

    // Provide visual feedback with short smooth timeout
    setTimeout(() => {
      setIsSearching(false);
      onSearchSubmit(searchQueryStr, catSlug);
    }, 250);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSearch(query, selectedCategory);
  };

  const handleSuggestionClick = (biz: Business) => {
    setShowSuggestions(false);
    onSelectBusiness(biz);
  };

  const handlePopularClick = (keyword: string) => {
    setQuery(keyword);
    triggerSearch(keyword, 'all');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      triggerSearch(query, selectedCategory);
    }
  };

  const selectedCategoryObj = categories.find(c => c.slug === selectedCategory);

  return (
    <section id="hero" className="relative bg-[#0A1F44] text-white overflow-hidden py-8 sm:py-12 md:py-20 w-full max-w-full">
      {/* Background Graphic with Suspension Bridge & Sabalan */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <img
          src="/src/assets/images/meshgin_suspension_bridge_1798249089786.jpg"
          alt="پل معلق مشگین‌شهر و قله سبلان"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F44] via-[#0A1F44]/80 to-[#0A1F44]/90" />
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8 text-center">
        
        {/* Sub-Kicker */}
        <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-semibold text-[#FF8A00] tracking-wide mb-3 bg-white/10 border border-white/15 px-3 py-1 rounded-full backdrop-blur-xs">
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          <span>پورتال رسمی و دایرکتوری هوشمند شهری مشگین‌شهر</span>
        </div>

        {/* Main Title */}
        <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-snug sm:leading-tight mb-3 text-balance max-w-3xl mx-auto">
          مشکین‌شهر، <span className="text-[#FF8A00]">نزدیک‌تر از همیشه</span>
        </h1>

        {/* Value Proposition Description */}
        <p className="text-xs sm:text-sm md:text-base text-slate-200 max-w-xl mx-auto leading-relaxed mb-6 sm:mb-8 text-balance px-2">
          از پیدا کردن بهترین کسب‌وکارها تا کشف جاذبه‌های گردشگری و خدمات شهری؛ هر آنچه برای شناخت و تجربه بهتر مشکین‌شهر نیاز دارید، اینجاست.
        </p>

        {/* Central Smart Search Engine Box */}
        <div ref={searchContainerRef} className="relative w-full max-w-3xl mx-auto mb-6">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col md:flex-row items-stretch md:items-center bg-white p-2.5 sm:p-3 rounded-2xl shadow-xl border border-slate-200/90 gap-2 text-right"
          >
            {/* 1. Category Selector */}
            <div className="relative w-full md:w-48 shrink-0">
              <button
                type="button"
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#172B4D] bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors"
                aria-label="انتخاب دسته‌بندی"
              >
                <div className="flex items-center gap-2 truncate">
                  <Building className="w-4 h-4 text-[#FF8A00] shrink-0" />
                  <span className="truncate">
                    {selectedCategory === 'all' ? 'همه دسته‌بندی‌ها' : selectedCategoryObj?.name}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              </button>

              {/* Category Dropdown List */}
              {isCategoryOpen && (
                <div className="absolute top-full right-0 left-0 md:left-auto md:w-64 mt-1.5 max-h-64 overflow-y-auto bg-white rounded-xl shadow-2xl border border-slate-200 py-1.5 z-50 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setIsCategoryOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-xs text-[#172B4D] hover:bg-slate-50 transition-colors ${
                      selectedCategory === 'all' ? 'bg-[#FF8A00]/10 text-[#FF8A00] font-bold' : ''
                    }`}
                  >
                    <span>همه دسته‌بندی‌ها</span>
                    {selectedCategory === 'all' && <Check className="w-3.5 h-3.5 text-[#FF8A00]" />}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.slug);
                        setIsCategoryOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-xs text-[#172B4D] hover:bg-slate-50 transition-colors ${
                        selectedCategory === cat.slug ? 'bg-[#FF8A00]/10 text-[#FF8A00] font-bold' : ''
                      }`}
                    >
                      <span>{cat.name}</span>
                      {selectedCategory === cat.slug && <Check className="w-3.5 h-3.5 text-[#FF8A00]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Text Search Input with Clear Button */}
            <div className="relative flex-1 w-full flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 sm:py-2">
              <Search className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  if (query.trim().length >= 1) setShowSuggestions(true);
                }}
                placeholder="جست‌وجوی «شهر یئری»، «پل معلق»، پزشک، هتل یا خدمات..."
                className="w-full bg-transparent border-0 text-xs sm:text-sm text-[#172B4D] placeholder:text-slate-400 focus:outline-none focus:ring-0 py-1.5"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-md bg-slate-200/60 shrink-0 mr-1"
                  aria-label="پاک کردن متن"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* 3. Primary Search Button with Loading Spinner */}
            <button
              type="submit"
              disabled={isSearching}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 py-3 md:py-2.5 px-6 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#FF8A00] hover:bg-[#E67A00] active:scale-[0.98] transition-all shadow-md shadow-[#FF8A00]/30 whitespace-nowrap shrink-0 disabled:opacity-75"
            >
              {isSearching ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>در حال جستجو...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>جست‌وجو</span>
                </>
              )}
            </button>
          </form>

          {/* Autocomplete Dropdown: Real matches only, with direct modal navigation */}
          {showSuggestions && query.trim().length >= 1 && (
            <div className="absolute top-full right-0 left-0 mt-1.5 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 text-right animate-in fade-in duration-150">
              {suggestions.length > 0 ? (
                <>
                  <div className="p-2 border-b border-slate-100 flex items-center justify-between text-[11px] text-slate-500 px-3.5">
                    <span>پیشنهادات مرتبط:</span>
                    <span className="font-mono">{suggestions.length} مورد</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {suggestions.map((biz) => (
                      <div
                        key={biz.id}
                        onClick={() => handleSuggestionClick(biz)}
                        className="flex items-center justify-between p-3 hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 bg-slate-100 border border-slate-200">
                            <img
                              src={biz.image}
                              alt={biz.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          </div>
                          <div className="flex flex-col text-right min-w-0">
                            <span className="font-bold text-xs text-slate-900 truncate">
                              {biz.name}
                            </span>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                              <span>{biz.categoryName}</span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{biz.neighborhood}</span>
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] text-[#FF8A00] font-bold shrink-0 mr-2">
                          مشاهده &larr;
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="p-2 bg-slate-50 text-center border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => triggerSearch(query, selectedCategory)}
                      className="text-xs font-bold text-[#0A1F44] hover:text-[#FF8A00] transition-colors"
                    >
                      نمایش نتایج کامل برای «{query}» &larr;
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-4 text-center text-xs text-slate-500">
                  موردی با عنوان «{query}» پیدا نشد. برای جستجوی عمیق دکمه جستجو را بزنید.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Popular / Quick Filter Badges */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-slate-300 max-w-2xl mx-auto px-2">
          <span className="text-slate-400 font-medium">پرطرفدار:</span>
          {popularKeywords.map((keyword) => (
            <button
              key={keyword}
              type="button"
              onClick={() => handlePopularClick(keyword)}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 active:bg-white/30 text-slate-200 transition-colors"
            >
              {keyword}
            </button>
          ))}
        </div>

        {/* Real Database Stats Cards */}
        <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-2 gap-3 max-w-sm mx-auto">
          <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3 flex items-center gap-3 text-right shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-[#FF8A00] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <span className="block font-black text-lg sm:text-xl text-white font-mono tabular-nums leading-none mb-1">
                {toPersianDigits(businesses.length)}
              </span>
              <span className="text-[11px] text-slate-300 font-medium">کسب‌وکار ثبت‌شده</span>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3 flex items-center gap-3 text-right shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-white/20 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="block font-black text-lg sm:text-xl text-[#FF8A00] font-mono tabular-nums leading-none mb-1">
                {toPersianDigits(categories.length)}
              </span>
              <span className="text-[11px] text-slate-300 font-medium">دسته‌بندی صنفی</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
