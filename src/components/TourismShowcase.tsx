import React, { useState } from 'react';
import { Mountain, MapPin, Navigation, Calendar, Sparkles, Check, ChevronLeft, Info, X } from 'lucide-react';
import { Attraction } from '../types';

interface TourismShowcaseProps {
  attractions: Attraction[];
  onOpenLocationOnMap: (lat: number, lng: number) => void;
}

export const TourismShowcase: React.FC<TourismShowcaseProps> = ({
  attractions,
  onOpenLocationOnMap
}) => {
  const [selectedAttraction, setSelectedAttraction] = useState<Attraction | null>(null);

  return (
    <section id="tourism" className="py-10 sm:py-16 bg-[#F5F7FC] dark:bg-[#0B1220] w-full max-w-full transition-colors duration-300">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-10 pb-3 sm:pb-4 border-b border-[#E5EAF2] dark:border-[#293B56] gap-2 sm:gap-4 transition-colors">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#FF8A00] dark:text-[#FFAA35] mb-1">
              <Mountain className="w-3.5 h-3.5" />
              <span>شکوه طبیعت، تاریخ کهن و آبدرمانی‌های طبیعی</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#10264B] dark:text-[#F1F5FC] tracking-tight transition-colors">
              مشکین‌شهر را کشف کن
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#718096] dark:text-[#A8B5C9] max-w-md transition-colors">
            از طولانی‌ترین پل معلق خاورمیانه و قله افسانه‌ای سبلان تا تمدن هفت هزار ساله شهریئری و داغ‌ترین آبگرم‌های معدنی جهان.
          </p>
        </div>

        {/* Attractions Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {attractions.map((attraction, idx) => {
            return (
              <div
                key={attraction.id}
                className={`bg-white dark:bg-[#172640] rounded-3xl overflow-hidden border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group ${
                  idx === 0 ? 'lg:col-span-2' : ''
                }`}
              >
                {/* Image Container with measured scrim */}
                <div className={`relative w-full overflow-hidden bg-slate-900 ${idx === 0 ? 'h-72 sm:h-80' : 'h-60'}`}>
                  <img
                    src={attraction.image}
                    alt={attraction.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                  {/* Category Chip */}
                  <div className="absolute top-4 right-4 z-10">
                    <span className="text-xs font-bold bg-[#FF8A00] text-white px-3 py-1 rounded-lg shadow-sm">
                      {attraction.category}
                    </span>
                  </div>

                  {/* Title overlay on image */}
                  <div className="absolute bottom-4 right-4 left-4 z-10 text-white">
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight mb-1 text-balance">
                      {attraction.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-200">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="truncate">{attraction.address}</span>
                    </div>
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-[#718096] dark:text-[#A8B5C9] leading-relaxed mb-4">
                      {attraction.description}
                    </p>

                    {/* Highlights bullet list */}
                    <div className="space-y-1.5 mb-5">
                      {attraction.highlights.slice(0, 3).map((hl, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-[#17243A] dark:text-slate-200">
                          <Check className="w-3.5 h-3.5 text-[#FF8A00] dark:text-[#FFAA35] shrink-0" />
                          <span>{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Controls */}
                  <div className="pt-4 border-t border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-between gap-2">
                    <button
                      onClick={() => setSelectedAttraction(attraction)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#10264B] dark:text-[#FFAA35] hover:text-[#FF8A00] transition-colors cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>توضیحات بیشتر و داستان</span>
                    </button>

                    <button
                      onClick={() => onOpenLocationOnMap(attraction.lat, attraction.lng)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#10264B] dark:bg-[#294568] hover:bg-[#17243A] dark:hover:bg-[#34537d] transition-colors cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5 text-[#FF8A00] dark:text-[#FFAA35]" />
                      <span>مسیریابی روی نقشه</span>
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>

      {/* Detail Modal for Selected Tourist Attraction */}
      {selectedAttraction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-white dark:bg-[#172640] rounded-3xl shadow-2xl overflow-hidden border border-[#E5EAF2] dark:border-[#293B56] text-right p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="relative h-64 rounded-2xl overflow-hidden mb-6">
              <img
                src={selectedAttraction.image}
                alt={selectedAttraction.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3">
                <button
                  onClick={() => setSelectedAttraction(null)}
                  className="p-2 rounded-xl bg-black/50 text-white hover:bg-black/70 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-[#10264B] dark:text-[#F1F5FC] mb-3">
              {selectedAttraction.name}
            </h3>

            <p className="text-sm text-[#17243A] dark:text-slate-300 leading-relaxed bg-[#EDF1F7]/70 dark:bg-[#20334F] p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#293B56] mb-6">
              {selectedAttraction.fullStory}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-xs">
              <div className="bg-[#EDF1F7]/70 dark:bg-[#20334F] p-3.5 rounded-xl border border-[#E5EAF2] dark:border-[#293B56]">
                <span className="font-bold text-[#10264B] dark:text-slate-200 block mb-1">بهترین فصل بازدید:</span>
                <span className="text-[#718096] dark:text-slate-300">{selectedAttraction.bestSeason}</span>
              </div>
              <div className="bg-[#EDF1F7]/70 dark:bg-[#20334F] p-3.5 rounded-xl border border-[#E5EAF2] dark:border-[#293B56]">
                <span className="font-bold text-[#10264B] dark:text-slate-200 block mb-1">آدرس و مسیر دسترسی:</span>
                <span className="text-[#718096] dark:text-slate-300">{selectedAttraction.address}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#E5EAF2] dark:border-[#293B56]">
              <button
                onClick={() => setSelectedAttraction(null)}
                className="px-4 py-2 bg-[#EDF1F7] dark:bg-[#20334F] text-[#17243A] dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-[#E5EAF2] dark:hover:bg-[#294568] cursor-pointer"
              >
                بستن
              </button>

              <button
                onClick={() => {
                  onOpenLocationOnMap(selectedAttraction.lat, selectedAttraction.lng);
                  setSelectedAttraction(null);
                }}
                className="px-5 py-2.5 bg-[#FF8A00] text-white rounded-xl text-xs font-bold hover:bg-[#E67A00] flex items-center gap-1.5 shadow-md shadow-[#FF8A00]/25 cursor-pointer"
              >
                <Navigation className="w-4 h-4" />
                <span>مسیریابی مستقیم به این جاذبه</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
