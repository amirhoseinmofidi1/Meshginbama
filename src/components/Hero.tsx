import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, Building, X, Loader2 } from 'lucide-react';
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
  const [isSearching, setIsSearching] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  // Click outside to close suggestions & dropdown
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

    setTimeout(() => {
      setIsSearching(false);
      onSearchSubmit(searchQueryStr, catSlug);
    }, 200);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSearch(query, selectedCategory);
  };

  const handleSuggestionClick = (biz: Business) => {
    setShowSuggestions(false);
    onSelectBusiness(biz);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      triggerSearch(query, selectedCategory);
    }
  };

  const selectedCategoryObj = categories.find(c => c.slug === selectedCategory);

  return (
    <section 
      id="hero" 
      className="relative z-30 bg-gradient-to-b from-[#EDF1F7]/50 via-[#F5F7FC] to-[#F5F7FC] dark:from-[#0B1220] dark:via-[#111D32] dark:to-[#0B1220] text-[#17243A] dark:text-[#F1F5FC] py-12 sm:py-16 md:py-20 w-full max-w-full overflow-visible transition-colors duration-300"
    >
      <div className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Simple Clean Title */}
        <h1 className="text-2xl sm:text-3xl md:text-5xl font-black text-[#10264B] dark:text-white tracking-tight leading-snug mb-3 transition-colors">
          مشگین‌شهر را <span className="text-[#FF8A00] dark:text-[#FFAA35]">کشف کن</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm md:text-base text-[#718096] dark:text-[#A8B5C9] max-w-lg mx-auto leading-relaxed mb-8 transition-colors">
          هر آنچه در مشگین‌شهر نیاز داری، اینجاست.
        </p>

        {/* Central Search Box */}
        <div ref={searchContainerRef} className="relative w-full max-w-2xl mx-auto">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center bg-white dark:bg-[#172640] p-2 rounded-2xl shadow-xl dark:shadow-2xl border border-[#E5EAF2] dark:border-[#293B56] gap-2 text-right transition-colors"
          >
            {/* Category Dropdown */}
            <div className="relative w-full sm:w-44 shrink-0">
              <button
                type="button"
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-semibold text-[#17243A] dark:text-[#F1F5FC] bg-[#EDF1F7] dark:bg-[#20334F] hover:bg-[#E5EAF2] dark:hover:bg-[#294568] rounded-xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <Building className="w-3.5 h-3.5 text-[#FF8A00] dark:text-[#FFAA35] shrink-0" />
                  <span className="truncate">
                    {selectedCategory === 'all' ? 'همه دسته‌ها' : selectedCategoryObj?.name}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              </button>

              {isCategoryOpen && (
                <div className="absolute top-full right-0 left-0 sm:left-auto sm:w-56 mt-1.5 max-h-60 overflow-y-auto bg-white dark:bg-[#172640] rounded-xl shadow-2xl border border-[#E5EAF2] dark:border-[#293B56] py-1.5 z-50 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setIsCategoryOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-xs text-[#17243A] dark:text-[#F1F5FC] hover:bg-[#EDF1F7] dark:hover:bg-[#20334F] ${
                      selectedCategory === 'all' ? 'bg-[#FF8A00]/10 text-[#FF8A00] dark:text-[#FFAA35] font-bold' : ''
                    }`}
                  >
                    <span>همه دسته‌ها</span>
                    {selectedCategory === 'all' && <Check className="w-3.5 h-3.5 text-[#FF8A00] dark:text-[#FFAA35]" />}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.slug);
                        setIsCategoryOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-xs text-[#17243A] dark:text-[#F1F5FC] hover:bg-[#EDF1F7] dark:hover:bg-[#20334F] ${
                        selectedCategory === cat.slug ? 'bg-[#FF8A00]/10 text-[#FF8A00] dark:text-[#FFAA35] font-bold' : ''
                      }`}
                    >
                      <span>{cat.name}</span>
                      {selectedCategory === cat.slug && <Check className="w-3.5 h-3.5 text-[#FF8A00] dark:text-[#FFAA35]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search Input */}
            <div className="relative flex-1 w-full flex items-center bg-[#EDF1F7]/70 dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 transition-colors">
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
                placeholder="دنبال چه چیزی می‌گردی؟"
                className="w-full bg-transparent border-0 text-xs sm:text-sm text-[#17243A] dark:text-[#F1F5FC] placeholder:text-[#718096] dark:placeholder:text-[#A8B5C9] focus:outline-none focus:ring-0"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md bg-slate-200/60 dark:bg-[#293B56] shrink-0 mr-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Search Button */}
            <button
              type="submit"
              disabled={isSearching}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#FF8A00] hover:bg-[#E67A00] active:scale-[0.98] transition-all shadow-md shadow-[#FF8A00]/25 whitespace-nowrap shrink-0 disabled:opacity-75 cursor-pointer"
            >
              {isSearching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>جست‌وجو</span>
            </button>
          </form>

          {/* Autocomplete Dropdown */}
          {showSuggestions && query.trim().length >= 1 && (
            <div className="absolute top-full right-0 left-0 mt-2 bg-white dark:bg-[#172640] rounded-2xl shadow-2xl border border-[#E5EAF2] dark:border-[#293B56] overflow-hidden z-[9999] text-right transition-colors">
              {suggestions.length > 0 ? (
                <div className="max-h-60 overflow-y-auto divide-y divide-[#E5EAF2] dark:divide-[#293B56]">
                  {suggestions.map((biz) => (
                    <div
                      key={biz.id}
                      onClick={() => handleSuggestionClick(biz)}
                      className="flex items-center justify-between p-3 hover:bg-[#EDF1F7] dark:hover:bg-[#20334F] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 bg-slate-100 dark:bg-[#20334F]">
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
                          <span className="font-bold text-xs text-[#17243A] dark:text-[#F1F5FC] truncate">
                            {biz.name}
                          </span>
                          <span className="text-[10px] text-[#718096] dark:text-[#A8B5C9] truncate">
                            {biz.categoryName} · {biz.neighborhood}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] text-[#FF8A00] dark:text-[#FFAA35] font-bold shrink-0 mr-2">
                        مشاهده &larr;
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-xs text-[#718096] dark:text-[#A8B5C9]">
                  موردی یافت نشد. دکمه جستجو را بزنید.
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </section>
  );
};
