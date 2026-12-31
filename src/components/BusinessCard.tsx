import React from 'react';
import { Phone, Navigation, Star, MapPin, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { Business } from '../types';
import { toPersianDigits } from '../utils/persianDate';

interface BusinessCardProps {
  business: Business;
  onSelect: (business: Business) => void;
  onDirectRoute: (business: Business) => void;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({
  business,
  onSelect,
  onDirectRoute
}) => {
  const handleCardClick = () => {
    const bizSlug = business.slug || business.id;
    window.history.pushState({}, '', `/business/${bizSlug}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div 
      onClick={handleCardClick}
      className="bg-white dark:bg-[#172640] rounded-2xl border border-[#E5EAF2] dark:border-[#293B56] overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col group cursor-pointer"
    >
      
      {/* Business Image Container */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-[#20334F]">
        <img
          src={business.image}
          alt={business.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
          }}
        />

        {/* Status badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          {business.isOpenNow ? (
            <span className="text-[11px] font-bold bg-emerald-600/90 text-white px-2.5 py-1 rounded-lg backdrop-blur-xs shadow-xs">
              باز است
            </span>
          ) : (
            <span className="text-[11px] font-bold bg-slate-700/90 text-white px-2.5 py-1 rounded-lg backdrop-blur-xs shadow-xs">
              بسته
            </span>
          )}

          {business.isSampleData && (
            <span className="text-[10px] font-medium bg-amber-500/90 text-white px-2 py-0.5 rounded-md backdrop-blur-xs flex items-center gap-1 shadow-xs">
              <AlertCircle className="w-3 h-3" />
              اطلاعات آزمایشی
            </span>
          )}
        </div>

        {/* Category Tag */}
        <div className="absolute bottom-3 right-3 z-10">
          <span className="text-xs font-semibold bg-[#10264B]/85 dark:bg-[#111D32]/90 text-white px-2.5 py-1 rounded-lg backdrop-blur-xs">
            {business.categoryName}
          </span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Title & Verified Badge */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-base font-bold text-[#10264B] dark:text-[#F1F5FC] group-hover:text-[#FF8A00] dark:group-hover:text-[#FFAA35] transition-colors leading-snug line-clamp-1">
              {business.name}
            </h3>
            {business.isVerified && (
              <span title="کسب‌وکار تأییدشده" className="shrink-0 text-sky-600 dark:text-sky-400">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            )}
          </div>

          {/* Metadata */}
          <div className="flex items-center gap-1.5 text-xs text-[#718096] dark:text-[#A8B5C9] mb-3">
            <span className="flex items-center gap-1 text-amber-500 font-bold font-mono">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {toPersianDigits(business.rating)}
            </span>
            <span aria-hidden="true" className="text-[#E5EAF2] dark:text-[#293B56]">·</span>
            <span className="font-mono text-[#718096] dark:text-[#A8B5C9]">
              ({toPersianDigits(business.reviewCount)} نظر)
            </span>
            <span aria-hidden="true" className="text-[#E5EAF2] dark:text-[#293B56]">·</span>
            <span className="truncate">{business.neighborhood}</span>
          </div>

          {/* Address Line */}
          <div className="flex items-start gap-1.5 text-xs text-[#17243A] dark:text-slate-300 mb-3 line-clamp-2 leading-relaxed">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>{business.address}</span>
          </div>

          {/* Working Hours */}
          <div className="flex items-center gap-1.5 text-xs text-[#718096] dark:text-[#A8B5C9] mb-4">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{business.workingHours}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-3 border-t border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
          {/* Direct Phone Call Button */}
          <a
            href={`tel:${business.phone}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-[#10264B] dark:text-[#F1F5FC] bg-[#EDF1F7] dark:bg-[#20334F] hover:bg-[#E5EAF2] dark:hover:bg-[#294568] active:scale-95 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Phone className="w-3.5 h-3.5 text-[#FF8A00] dark:text-[#FFAA35]" />
            <span>تماس مستقیم</span>
          </a>

          {/* Direct Navigation Button */}
          <button
            onClick={() => onDirectRoute(business)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-white bg-[#10264B] dark:bg-[#294568] hover:bg-[#17243A] dark:hover:bg-[#34537d] active:scale-95 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5 text-[#FF8A00] dark:text-[#FFAA35]" />
            <span>مسیریابی</span>
          </button>
        </div>

      </div>

    </div>
  );
};
