import React from 'react';
import { 
  X, Phone, Navigation, MapPin, Clock, Star, 
  CheckCircle2, AlertCircle, Share2, Globe, 
  ExternalLink, User, ShieldCheck, Sparkles 
} from 'lucide-react';
import { Business } from '../types';
import { toPersianDigits } from '../utils/persianDate';

interface BusinessDetailModalProps {
  business: Business | null;
  onClose: () => void;
  onOpenMapLocation: (lat: number, lng: number) => void;
}

export const BusinessDetailModal: React.FC<BusinessDetailModalProps> = ({
  business,
  onClose,
  onOpenMapLocation
}) => {
  if (!business) return null;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${business.name} | مشگین با ما`,
        text: `${business.name} در مشگین‌شهر: ${business.description}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('لینک این کسب‌وکار در کلیپ‌بورد کپی شد.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-3xl bg-white dark:bg-[#172640] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-[#293B56] my-4 sm:my-8 text-right transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar & Image Banner */}
        <div className="relative h-64 sm:h-80 w-full bg-slate-900">
          <img
            src={business.image}
            alt={business.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

          {/* Close & Share Buttons */}
          <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
            <button
              onClick={handleShare}
              className="p-2.5 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors backdrop-blur-md"
              title="اشتراک‌گذاری"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors backdrop-blur-md"
              title="بستن"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Business Badges Overlay */}
          <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-[#FF8A00] text-white px-3 py-1 rounded-lg shadow-sm">
                {business.categoryName}
              </span>
              {business.isOpenNow ? (
                <span className="text-xs font-bold bg-emerald-600 text-white px-3 py-1 rounded-lg shadow-sm">
                  اکنون باز است
                </span>
              ) : (
                <span className="text-xs font-bold bg-slate-700 text-white px-3 py-1 rounded-lg shadow-sm">
                  در حال حاضر بسته است
                </span>
              )}
            </div>
            {business.isSampleData && (
              <span className="text-[11px] font-medium bg-amber-500/90 text-white px-2.5 py-1 rounded-md backdrop-blur-xs flex items-center gap-1 shadow-sm w-fit">
                <AlertCircle className="w-3.5 h-3.5" />
                اطلاعات آزمایشی (در انتظار تأیید مالک)
              </span>
            )}
          </div>

          {/* Bottom Banner Title */}
          <div className="absolute bottom-6 right-6 left-6 text-white z-10">
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                {business.name}
              </h1>
              {business.isVerified && (
                <CheckCircle2 className="w-6 h-6 text-sky-400 shrink-0" />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-200">
              <span className="flex items-center gap-1 text-amber-400 font-bold font-mono">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {toPersianDigits(business.rating)} از ۵
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-mono">
                {toPersianDigits(business.reviewCount)} بازخورد مشتریان
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-300" />
                {business.neighborhood}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Main Content */}
        <div className="p-6 sm:p-8 space-y-8 max-h-[calc(85vh-20rem)] overflow-y-auto">
          
          {/* Quick CTA Action Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href={`tel:${business.phone}`}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#FF8A00] hover:bg-[#E67A00] transition-colors shadow-md shadow-[#FF8A00]/20"
            >
              <Phone className="w-4 h-4" />
              <span>تماس مستقیم: {toPersianDigits(business.phone)}</span>
            </a>

            <a
              href={`/business/${business.slug || business.id}`}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-[#10264B] dark:text-white bg-slate-100 dark:bg-[#20334F] hover:bg-slate-200 dark:hover:bg-[#294568] transition-colors border border-slate-200 dark:border-[#293B56]"
            >
              <ExternalLink className="w-4 h-4 text-[#FF8A00]" />
              <span>صفحه اختصاصی کسب‌وکار</span>
            </a>

            <button
              onClick={() => {
                onOpenMapLocation(business.lat, business.lng);
                onClose();
              }}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#0A1F44] dark:bg-[#294568] hover:bg-[#122b5e] dark:hover:bg-[#34537d] transition-colors shadow-md shadow-[#0A1F44]/20"
            >
              <Navigation className="w-4 h-4 text-[#FF8A00]" />
              <span>مسیریابی روی نقشه</span>
            </button>
          </div>

          {/* Business Story / Description */}
          <div>
            <h2 className="text-base font-bold text-[#0A1F44] dark:text-[#F1F5FC] mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF8A00]" />
              <span>درباره این مجموعه</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-[#20334F] p-4 rounded-2xl border border-slate-100 dark:border-[#293B56]">
              {business.description}
            </p>
          </div>

          {/* Details & Contact Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Address & Working Hours */}
            <div className="space-y-4 bg-slate-50 dark:bg-[#20334F] p-5 rounded-2xl border border-slate-100 dark:border-[#293B56]">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#FF8A00] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">آدرس دقیق:</span>
                  <span className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                    {business.address}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#FF8A00] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">ساعات کاری:</span>
                  <span className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium">
                    {business.workingHours}
                  </span>
                </div>
              </div>

              {business.managerName && (
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-[#FF8A00] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">مدیریت مجموعه:</span>
                    <span className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium">
                      {business.managerName}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Social & Contact Channels */}
            <div className="space-y-3 bg-slate-50 dark:bg-[#20334F] p-5 rounded-2xl border border-slate-100 dark:border-[#293B56] flex flex-col justify-between">
              <div>
                <span className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-3">راه‌های ارتباطی:</span>
                
                <div className="space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-300">تلفن اصلی:</span>
                    <a href={`tel:${business.phone}`} className="font-mono text-slate-900 dark:text-white font-bold hover:text-[#FF8A00]">
                      {toPersianDigits(business.phone)}
                    </a>
                  </div>

                  {business.secondaryPhone && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-300">تلفن همراه / رزرو:</span>
                      <a href={`tel:${business.secondaryPhone}`} className="font-mono text-slate-900 dark:text-white font-bold hover:text-[#FF8A00]">
                        {toPersianDigits(business.secondaryPhone)}
                      </a>
                    </div>
                  )}

                  {business.instagram && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-300">اینستاگرام:</span>
                      <a
                        href={`https://instagram.com/${business.instagram}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#FF8A00] font-medium hover:underline font-mono"
                      >
                        @{business.instagram}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}

                  {business.website && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-300">وب‌سایت رسمی:</span>
                      <a
                        href={business.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#0A1F44] dark:text-[#FFAA35] font-medium hover:underline"
                      >
                        مشاهده سایت
                        <Globe className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Verification Guarantee */}
              <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-[#293B56] flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>بررسی‌شده توسط سامانه احراز هویت شهری مشگین با ما</span>
              </div>
            </div>

          </div>

          {/* Features List */}
          {business.features && business.features.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3">امکانات و خدمات ویژه:</h3>
              <div className="flex flex-wrap gap-2">
                {business.features.map((feature, idx) => (
                  <span
                    key={idx}
                    className="text-xs bg-slate-100 dark:bg-[#20334F] text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#293B56] font-medium"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-6 bg-slate-50 dark:bg-[#111D32] border-t border-slate-200 dark:border-[#293B56] flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            شناسه یکتای کسب‌وکار: <strong className="font-mono">{business.slug}</strong>
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] hover:bg-slate-100 dark:hover:bg-[#294568] transition-colors"
          >
            بستن پنجره
          </button>
        </div>

      </div>
    </div>
  );
};
