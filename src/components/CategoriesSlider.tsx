import React, { useRef, useState } from 'react';
import { ChevronRight, ChevronLeft, Sparkles, ArrowLeft } from 'lucide-react';
import { Category } from '../types';

interface CategoriesSliderProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
}

// Map the 10 custom 3D category images uploaded by user to their exact slugs
function getCategoryPortraitUrl(slug: string, iconName: string): string {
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

  if (customMap[slug]) {
    return customMap[slug];
  }

  // Fallbacks for other categories using high-res photography
  const fallbackMap: Record<string, string> = {
    'beauty': 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85',
    'construction': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=85',
    'repairs': 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=900&q=85',
    'education': 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=85',
    'computers': 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=85',
    'legal': 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=85',
    'finance': 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=900&q=85',
    'souvenirs': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85',
    'transport': 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=85',
  };

  if (fallbackMap[slug]) return fallbackMap[slug];

  return 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85';
}

export const CategoriesSlider: React.FC<CategoriesSliderProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const amount = direction === 'left' ? -320 : 320;
      scrollContainerRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  return (
    <section 
      id="categories" 
      className="py-12 sm:py-16 bg-[#F5F7FC] dark:bg-[#0B1220] w-full max-w-full transition-colors duration-300 overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-[#E5EAF2] dark:border-[#293B56] gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#FF8A00] dark:text-[#FFAA35] mb-1.5 uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>دایرکتوری تخصصی اصناف و گردشگری مشگین‌شهر</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-[#10264B] dark:text-[#F1F5FC] tracking-tight">
              در چه زمینه‌ای دنبال خدمت می‌گردید؟
            </h2>
          </div>

          {/* Desktop Navigation Arrows */}
          <div className="hidden sm:flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              className="w-12 h-12 rounded-2xl bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-center text-[#10264B] dark:text-white hover:bg-[#FF8A00] hover:text-white hover:border-[#FF8A00] transition-all shadow-md cursor-pointer"
              title="اسکرول به راست"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              className="w-12 h-12 rounded-2xl bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-center text-[#10264B] dark:text-white hover:bg-[#FF8A00] hover:text-white hover:border-[#FF8A00] transition-all shadow-md cursor-pointer"
              title="اسکرول به چپ"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Portrait Gallery Horizontal Slider with Mobile Peek View */}
        <div className="relative">
          <div
            ref={scrollContainerRef}
            className="flex items-stretch gap-4 sm:gap-6 overflow-x-auto scrollbar-none snap-x snap-mandatory py-4 px-1 focus:outline-none scroll-smooth"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.slug;
              const imageUrl = cat.imageUrl || getCategoryPortraitUrl(cat.slug, cat.iconName);

              return (
                <div
                  key={cat.id}
                  onClick={() => onSelectCategory(isSelected ? 'all' : cat.slug)}
                  className={`snap-start shrink-0 relative group cursor-pointer select-none rounded-[28px] overflow-hidden shadow-2xl transition-all duration-500 w-[260px] sm:w-[280px] md:w-[310px] h-[400px] sm:h-[450px] flex flex-col justify-end border-2 ${
                    isSelected
                      ? 'border-[#FF8A00] ring-4 ring-[#FF8A00]/25 scale-[1.02]'
                      : 'border-white/10 dark:border-[#293B56] hover:border-[#FF8A00]/70 hover:scale-[1.01]'
                  }`}
                >
                  {/* Full Background Portrait 3D Custom Photo with zoom on hover */}
                  <img
                    src={imageUrl}
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />

                  {/* Dark Multi-stop Gradient Overlay for rich readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/70 to-transparent group-hover:from-[#0B1220]/95 transition-colors duration-500" />

                  {/* Top Badge: Item Count */}
                  <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-md border border-white/20 px-3 py-1.5 rounded-full text-white text-xs font-mono tabular-nums shadow-sm">
                    {cat.count} کسب‌وکار فعال
                  </div>

                  {/* Dedicated Category Page Link */}
                  <a
                    href={`/category/${cat.slug}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      window.history.pushState({}, '', `/category/${cat.slug}`);
                      window.dispatchEvent(new PopStateEvent('popstate'));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="absolute top-4 left-4 bg-white/20 hover:bg-[#FF8A00] backdrop-blur-md border border-white/30 text-white px-2.5 py-1 rounded-full text-[11px] font-bold shadow-md transition-colors flex items-center gap-1 z-20"
                    title="مشاهده صفحه اختصاصی این دسته‌بندی"
                  >
                    <span>صفحه اختصاصی</span>
                    <ArrowLeft className="w-3 h-3" />
                  </a>

                  {/* Bottom Content Area */}
                  <div className="relative z-10 p-6 flex flex-col justify-end text-right">
                    <span className="text-xs font-bold text-[#FF8A00] dark:text-[#FFAA35] mb-1.5 uppercase tracking-wider">
                      مشگین‌شهر
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-white mb-2 leading-tight drop-shadow-md">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-300 line-clamp-2 mb-5 drop-shadow leading-relaxed">
                      {cat.description || `برترین و معتبرترین ${cat.name} سطح شهر`}
                    </p>

                    {/* Glassmorphism Action Button */}
                    <div className={`flex items-center justify-between w-full px-4 py-3 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-300 ${
                      isSelected
                        ? 'bg-[#FF8A00] text-white shadow-lg shadow-[#FF8A00]/50'
                        : 'bg-white/15 backdrop-blur-md text-white border border-white/25 group-hover:bg-[#FF8A00] group-hover:border-[#FF8A00]'
                    }`}>
                      <span>{isSelected ? 'نمایش همه اصناف' : 'فیلتر اصناف این دسته'}</span>
                      <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};
