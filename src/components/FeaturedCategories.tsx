import React, { useState } from 'react';
import { 
  UtensilsCrossed, Coffee, Hotel, ShoppingBag, Store, 
  Stethoscope, Mountain, Briefcase, ChevronLeft, Layers
} from 'lucide-react';
import { Category, Business } from '../types';

interface FeaturedCategoriesProps {
  categories: Category[];
  businesses: Business[];
  onSelectCategory: (slug: string) => void;
  onSelectBusiness: (business: Business) => void;
}

export const FeaturedCategories: React.FC<FeaturedCategoriesProps> = ({
  categories,
  businesses,
  onSelectCategory,
  onSelectBusiness
}) => {
  // Map primary 6 concise categories
  const mainCategories = [
    { name: 'رستوران و غذا', slug: 'restaurants', icon: UtensilsCrossed, count: 38 },
    { name: 'اقامتگاه', slug: 'hotels', icon: Hotel, count: 19 },
    { name: 'پزشک و درمان', slug: 'medical', icon: Stethoscope, count: 36 },
    { name: 'فروشگاه', slug: 'shops', icon: ShoppingBag, count: 52 },
    { name: 'خدمات شهری', slug: 'transport', icon: Store, count: 26 },
    { name: 'گردشگری', slug: 'souvenirs', icon: Mountain, count: 44 },
  ];

  // Select 3 top featured businesses for "پیشنهادهای مشگین‌باما"
  const featuredBusinesses = businesses.slice(0, 3);

  return (
    <section className="py-8 sm:py-12 bg-white w-full max-w-full">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-10">
        
        {/* 1. Main Categories Grid (6 concise categories + See All) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-black text-[#0A1F44]">
              دسته‌بندی‌های پرکاربرد
            </h2>
            <button
              onClick={() => onSelectCategory('all')}
              className="text-xs font-bold text-[#FF8A00] hover:underline flex items-center gap-0.5"
            >
              <span>مشاهده همه دسته‌بندی‌ها</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
            {mainCategories.map((cat) => {
              const IconComp = cat.icon;
              return (
                <button
                  key={cat.slug}
                  onClick={() => onSelectCategory(cat.slug)}
                  className="group bg-slate-50 hover:bg-[#0A1F44] text-slate-800 hover:text-white border border-slate-200/80 hover:border-[#0A1F44] rounded-xl p-3 flex flex-col items-center text-center transition-all duration-200 shadow-2xs"
                >
                  <div className="w-10 h-10 rounded-lg bg-white text-[#0A1F44] group-hover:bg-[#FF8A00] group-hover:text-white flex items-center justify-center mb-2 shadow-xs transition-colors">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs truncate w-full mb-0.5">{cat.name}</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-300 font-mono">
                    {cat.count} مکان
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Featured Suggestions («پیشنهادهای مشگین‌باما») */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-black text-[#0A1F44]">
              پیشنهادهای مشگین‌باما
            </h2>
            <span className="text-xs text-slate-500 font-medium">مراکز و جاذبه‌های برتر منتخب</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
            {featuredBusinesses.map((biz) => (
              <div
                key={biz.id}
                onClick={() => onSelectBusiness(biz)}
                className="bg-slate-50 hover:bg-white border border-slate-200 rounded-2xl p-3 sm:p-3.5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex items-center gap-3.5 group text-right"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-slate-200 relative">
                  <img
                    src={biz.image}
                    alt={biz.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-[10px] text-[#FF8A00] font-bold mb-0.5 truncate">
                    {biz.categoryName}
                  </span>
                  <h3 className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-[#0A1F44] transition-colors truncate mb-1">
                    {biz.name}
                  </h3>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                    <span>⭐ {biz.rating}</span>
                    <span>·</span>
                    <span className="truncate">{biz.neighborhood}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
