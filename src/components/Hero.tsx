import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, ChevronDown, Check, Sparkles, Building, Utensils, Mountain } from 'lucide-react';
import { Business, Category } from '../types';
import { searchBusinesses } from '../utils/searchHelper';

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
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Quick popular search tags
  const popularKeywords = [
    'کبابی اصیل خیاب',
    'آبگرم قینرجه',
    'عسل طبیعی سبلان',
    'داروخانه شبانه‌روزی',
    'اکوکمپ دورنا',
    'حلوای سیاه ساوالان'
  ];

  // Update suggestions as user types
  useEffect(() => {
    if (query.trim().length >= 1) {
      const results = searchBusinesses(businesses, query, selectedCategory);
      setSuggestions(results.slice(0, 6));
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

  const handleSearchClick = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    onSearchSubmit(query, selectedCategory);
  };

  const handleSuggestionClick = (biz: Business) => {
    setShowSuggestions(false);
    onSelectBusiness(biz);
  };

  const handlePopularClick = (keyword: string) => {
    setQuery(keyword);
    setShowSuggestions(false);
    onSearchSubmit(keyword, 'all');
  };

  const selectedCategoryObj = categories.find(c => c.slug === selectedCategory);

  return (
    <div id="hero" className="relative bg-[#0A1F44] text-white overflow-hidden py-16 md:py-24">
      {/* Background Graphic / Realistic Bridge Overlay */}
      <div className="absolute inset-0 z-0 opacity-25">
        <img
          src="/src/assets/images/meshgin_suspension_bridge_1798249089786.jpg"
          alt="پل معلق مشگین‌شهر و قله سبلان"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center scale-105 filter blur-[1px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F44] via-[#0A1F44]/80 to-[#0A1F44]/90" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Editorial Sub-Kicker */}
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF8A00] tracking-wide mb-4 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-full backdrop-blur-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>پورتال رسمی و دایرکتوری هوشمند شهری مشگین‌شهر</span>
        </div>

        {/* Main Display Headline */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight md:leading-tight max-w-3xl mx-auto text-balance mb-6">
          مشگین با ما؛ <span className="text-[#FF8A00]">همه شهر، در یک نگاه</span>
        </h1>

        {/* Value Proposition Description */}
        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed mb-10 text-balance">
          از معرفی بهترین کسب‌وکارها تا کشف جاذبه‌های گردشگری و خدمات شهری؛ هر آنچه برای شناخت و تجربه بهتر مشگین‌شهر نیاز دارید، اینجاست.
        </p>

        {/* Central Search Engine Box */}
        <div ref={searchContainerRef} className="relative max-w-3xl mx-auto mb-8">
          <form
            onSubmit={handleSearchClick}
            className="flex flex-col md:flex-row items-center bg-white p-2 md:p-2.5 rounded-2xl md:rounded-2xl shadow-2xl border border-slate-200/80 gap-2"
          >
            {/* Category Selector Dropdown */}
            <div className="relative w-full md:w-auto shrink-0">
              <button
                type="button"
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className="w-full md:w-44 flex items-center justify-between gap-2 px-3.5 py-3 text-xs md:text-sm font-semibold text-[#172B4D] bg-slate-100/80 hover:bg-slate-200/80 rounded-xl transition-colors whitespace-nowrap"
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
                <div className="absolute top-full right-0 mt-2 w-64 max-h-72 overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setIsCategoryOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-xs text-[#172B4D] hover:bg-slate-50 transition-colors ${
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
                      className={`w-full flex items-center justify-between px-4 py-2.5 text-xs text-[#172B4D] hover:bg-slate-50 transition-colors ${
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

            {/* Input with Persian Normalization and Icon */}
            <div className="relative flex-1 w-full flex items-center">
              <Search className="w-5 h-5 text-slate-400 mr-2 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  if (query.trim().length >= 1) setShowSuggestions(true);
                }}
                placeholder="جست‌وجوی نام کسب‌وکار، رستوران، پزشک، محله یا خدمات..."
                className="w-full bg-transparent border-0 px-3 py-3 text-sm md:text-base text-[#172B4D] placeholder:text-slate-400 focus:outline-none focus:ring-0"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-1 text-slate-400 hover:text-slate-600 text-xs px-2"
                >
                  پاک کردن
                </button>
              )}
            </div>

            {/* Primary Search CTA */}
            <button
              type="submit"
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-[#FF8A00] hover:bg-[#E67A00] active:scale-[0.99] transition-all shadow-md shadow-[#FF8A00]/30 whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>جست‌وجو</span>
            </button>
          </form>

          {/* Autocomplete Suggestions Box */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full right-0 left-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 text-right animate-in fade-in duration-150">
              <div className="p-2 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500 px-4">
                <span>پیشنهادات هوشمند منطبق با مشگین‌شهر:</span>
                <span className="font-mono">{suggestions.length} مورد</span>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {suggestions.map((biz) => (
                  <div
                    key={biz.id}
                    onClick={() => handleSuggestionClick(biz)}
                    className="flex items-center justify-between p-3.5 hover:bg-slate-50 cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-slate-100 border border-slate-200">
                        <img
                          src={biz.image}
                          alt={biz.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 group-hover:text-[#FF8A00] transition-colors">
                            {biz.name}
                          </span>
                          {biz.isVerified && (
                            <span className="text-[10px] text-emerald-600 font-medium">تأییدشده</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{biz.categoryName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="flex items-center gap-0.5">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            {biz.neighborhood}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-[#FF8A00] font-medium hidden sm:inline group-hover:translate-x-1 transition-transform">
                      مشاهده جزئیات &larr;
                    </span>
                  </div>
                ))}
              </div>
              <div className="p-2.5 bg-slate-50 text-center border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleSearchClick}
                  className="text-xs font-bold text-[#0A1F44] hover:text-[#FF8A00] transition-colors"
                >
                  مشاهده همه نتایج برای «{query}»
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Popular / Quick Filter Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
          <span className="text-slate-400 font-medium">جست‌وجوهای پرطرفدار:</span>
          {popularKeywords.map((keyword) => (
            <button
              key={keyword}
              type="button"
              onClick={() => handlePopularClick(keyword)}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
            >
              {keyword}
            </button>
          ))}
        </div>

        {/* Trust Badges Strip (Adjacent to Value Claim) */}
        <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="flex flex-col items-center">
            <span className="font-black text-2xl md:text-3xl text-white font-mono tabular-nums">
              ۳۵۰+
            </span>
            <span className="text-xs text-slate-400 mt-1">کسب‌وکار ثبت‌شده</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-black text-2xl md:text-3xl text-[#FF8A00] font-mono tabular-nums">
              ۲۰
            </span>
            <span className="text-xs text-slate-400 mt-1">دسته‌بندی تخصصی اصناف</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-black text-2xl md:text-3xl text-white font-mono tabular-nums">
              ۱۵+
            </span>
            <span className="text-xs text-slate-400 mt-1">جاذبه گردشگری و آبدرمانی</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-black text-2xl md:text-3xl text-[#FF8A00] font-mono tabular-nums">
              ۱۰۰٪
            </span>
            <span className="text-xs text-slate-400 mt-1">اطلاعات بومی و محلی</span>
          </div>
        </div>

      </div>
    </div>
  );
};
