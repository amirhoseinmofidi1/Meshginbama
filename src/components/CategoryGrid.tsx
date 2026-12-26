import React from 'react';
import { 
  UtensilsCrossed, Coffee, Hotel, ShoppingBag, Shirt, Store, 
  Building2, Car, Stethoscope, Pill, Scissors, Hammer, Wrench, 
  GraduationCap, Laptop, Scale, Calculator, Sparkles, Truck, Briefcase, 
  Layers
} from 'lucide-react';
import { Category } from '../types';

interface CategoryGridProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  const getIcon = (iconName: string) => {
    const props = { className: "w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:scale-110" };
    switch (iconName) {
      case 'UtensilsCrossed': return <UtensilsCrossed {...props} />;
      case 'Coffee': return <Coffee {...props} />;
      case 'Hotel': return <Hotel {...props} />;
      case 'ShoppingBag': return <ShoppingBag {...props} />;
      case 'Shirt': return <Shirt {...props} />;
      case 'Store': return <Store {...props} />;
      case 'Building2': return <Building2 {...props} />;
      case 'Car': return <Car {...props} />;
      case 'Stethoscope': return <Stethoscope {...props} />;
      case 'Pill': return <Pill {...props} />;
      case 'Scissors': return <Scissors {...props} />;
      case 'Hammer': return <Hammer {...props} />;
      case 'Wrench': return <Wrench {...props} />;
      case 'GraduationCap': return <GraduationCap {...props} />;
      case 'Laptop': return <Laptop {...props} />;
      case 'Scale': return <Scale {...props} />;
      case 'Calculator': return <Calculator {...props} />;
      case 'Sparkles': return <Sparkles {...props} />;
      case 'Truck': return <Truck {...props} />;
      default: return <Briefcase {...props} />;
    }
  };

  return (
    <section id="categories" className="py-10 sm:py-14 bg-[#F5F7FC] dark:bg-[#0B1220] w-full max-w-full transition-colors duration-300">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 pb-3 sm:pb-4 border-b border-[#E5EAF2] dark:border-[#293B56] gap-2 sm:gap-4 transition-colors">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#FF8A00] dark:text-[#FFAA35] mb-1">
              <Layers className="w-3.5 h-3.5" />
              <span>دسته‌بندی‌های مشاغل و اصناف مشگین‌شهر</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#10264B] dark:text-[#F1F5FC] tracking-tight transition-colors">
              در چه زمینه‌ای دنبال خدمت می‌گردید؟
            </h2>
          </div>
          <p className="text-[11px] sm:text-xs md:text-sm text-[#718096] dark:text-[#A8B5C9] max-w-md transition-colors">
            دسترسی سریع به ۲۰ گروه شغلی و صنفی فعال در مشگین‌شهر با اطلاعات تماس و موقعیت مکانی.
          </p>
        </div>

        {/* 20 Categories Grid (Responsive from 2 cols on mobile to 5 on desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4 w-full">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(isSelected ? 'all' : cat.slug)}
                className={`group flex flex-col items-center text-center p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all duration-200 border text-right min-w-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#10264B] dark:bg-[#294568] text-white border-[#10264B] dark:border-[#294568] shadow-md shadow-[#10264B]/20 scale-[1.01]'
                    : 'bg-white dark:bg-[#172640] hover:bg-[#EDF1F7]/70 dark:hover:bg-[#20334F] text-[#17243A] dark:text-[#F1F5FC] border-[#E5EAF2] dark:border-[#293B56] hover:border-[#FF8A00]/40 shadow-xs'
                }`}
              >
                <div
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-2 sm:mb-2.5 transition-colors shrink-0 ${
                    isSelected
                      ? 'bg-[#FF8A00] text-white shadow-sm shadow-[#FF8A00]/30'
                      : 'bg-[#EDF1F7] dark:bg-[#20334F] text-[#10264B] dark:text-[#FFAA35] group-hover:bg-[#FF8A00]/10 group-hover:text-[#FF8A00]'
                  }`}
                >
                  {getIcon(cat.iconName)}
                </div>

                <span className="font-bold text-xs sm:text-sm leading-snug mb-1 text-center w-full truncate">
                  {cat.name}
                </span>

                <span
                  className={`text-[10px] sm:text-[11px] font-mono tabular-nums ${
                    isSelected ? 'text-slate-300' : 'text-[#718096] dark:text-[#A8B5C9]'
                  }`}
                >
                  {cat.count} کسب‌وکار
                </span>
              </button>
            );
          })}
        </div>

      </div>
    </section>
  );
};
