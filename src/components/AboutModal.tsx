import React from 'react';
import { X, Sparkles, Target, Compass, ShieldCheck, Heart } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-white dark:bg-[#172640] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-[#293B56] text-right my-4 sm:my-8 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#F5F7FC] dark:bg-[#111D32] text-[#10264B] dark:text-white p-4 sm:p-8 flex items-center justify-between border-b border-[#E5EAF2] dark:border-[#293B56]">
          <div className="flex items-center gap-3">
            <div className="bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-2.5 py-1 shrink-0 shadow-xs">
              <img
                src="/images/logo.png"
                alt="لوگوی رسمی مشگین با ما"
                className="h-8 w-auto object-contain"
              />
            </div>
            <div>
              <h2 className="text-xl font-black">درباره پورتال «مشگین با ما»</h2>
              <span className="text-xs text-[#FF8A00] font-bold">همه شهر، در یک نگاه</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-200/80 dark:bg-white/10 text-[#17243A] dark:text-white hover:bg-slate-300 dark:hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6 text-[#17243A] dark:text-slate-300 text-xs sm:text-sm leading-relaxed max-h-[calc(85vh-10rem)] overflow-y-auto">
          <div className="bg-[#EDF1F7]/70 dark:bg-[#20334F] p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#293B56]">
            <h3 className="font-bold text-[#10264B] dark:text-[#F1F5FC] text-base mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF8A00]" />
              <span>هویت و رسالت پورتال</span>
            </h3>
            <p>
              «مشگین با ما» به عنوان مرجع دیجیتال و بانک اطلاعاتی جامع شهرستان مشگین‌شهر، با هدف معرفی اصیل‌ترین کسب‌وکارها، خدمات رفاهی و پزشکی، مراکز اقامتی و گردشگری، و تسهیل دسترسی شهروندان و مسافران به اطلاعات معتبر شهری بنیان‌گذاری شده است.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#293B56] bg-white dark:bg-[#20334F] space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Target className="w-4 h-4 text-[#FF8A00]" />
                <span>اهداف کلیدی</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-xs">
                تقویت اقتصاد بومی و حمایت از اصناف و تولیدکنندگان محلی، از سوغات‌سراهای عسل و حلوای سیاه تا هتل‌ها و جاذبه‌های بی‌بدیل سبلان.
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#293B56] bg-white dark:bg-[#20334F] space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>راستی‌آزمایی اطلاعات</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-xs">
                تمام کسب‌وکارهای نشان‌دار توسط تیم میدانی «مشگین با ما» بررسی شده و صحت شماره تماس، ساعات کاری و موقعیت مکانی آن‌ها تأیید می‌شود.
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-[#10264B] dark:text-white mb-2">رنگ‌ها و هویت بصری برند:</h4>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="w-4 h-4 rounded-md bg-[#10264B] dark:bg-[#294568] inline-block shadow-xs" />
                <span className="font-bold text-[#10264B] dark:text-slate-200">سرمه‌ای اصیل (#10264B)</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="w-4 h-4 rounded-md bg-[#FF8A00] inline-block shadow-xs" />
                <span className="font-bold text-[#10264B] dark:text-slate-200">نارنجی پویا (#FF8A00)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 bg-[#EDF1F7] dark:bg-[#111D32] border-t border-[#E5EAF2] dark:border-[#293B56] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#10264B] dark:bg-[#294568] hover:bg-[#1a386b] dark:hover:bg-[#34537d] transition-colors"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};
