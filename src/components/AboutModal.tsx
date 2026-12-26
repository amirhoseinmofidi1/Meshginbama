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
        className="relative w-full max-w-2xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 text-right my-4 sm:my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0A1F44] text-white p-4 sm:p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/95 rounded-xl px-2.5 py-1 shrink-0 shadow-sm">
              <img
                src="/assets/aistudio/IMG_1346_0bb01dd7.jpeg"
                alt="لوگوی رسمی مشگین با ما"
                className="h-8 w-auto object-contain"
              />
            </div>
            <div>
              <h2 className="text-xl font-black">درباره پورتال «مشگین با ما»</h2>
              <span className="text-xs text-[#FF8A00]">همه شهر، در یک نگاه</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6 text-slate-700 text-xs sm:text-sm leading-relaxed max-h-[calc(85vh-10rem)] overflow-y-auto">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <h3 className="font-bold text-[#0A1F44] text-base mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF8A00]" />
              <span>هویت و رسالت پورتال</span>
            </h3>
            <p>
              «مشگین با ما» به عنوان مرجع دیجیتال و بانک اطلاعاتی جامع شهرستان مشگین‌شهر، با هدف معرفی اصیل‌ترین کسب‌وکارها، خدمات رفاهی و پزشکی، مراکز اقامتی و گردشگری، و تسهیل دسترسی شهروندان و مسافران به اطلاعات معتبر شهری بنیان‌گذاری شده است.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Target className="w-4 h-4 text-[#FF8A00]" />
                <span>اهداف کلیدی</span>
              </div>
              <p className="text-slate-600 text-xs">
                تقویت اقتصاد بومی و حمایت از اصناف و تولیدکنندگان محلی، از سوغات‌سراهای عسل و حلوای سیاه تا هتل‌ها و جاذبه‌های بی‌بدیل سبلان.
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>راستی‌آزمایی اطلاعات</span>
              </div>
              <p className="text-slate-600 text-xs">
                تمام کسب‌وکارهای نشان‌دار توسط تیم میدانی «مشگین با ما» بررسی شده و صحت شماره تماس، ساعات کاری و موقعیت مکانی آن‌ها تأیید می‌شود.
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-2">رنگ‌ها و هویت بصری برند:</h4>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="w-4 h-4 rounded-md bg-[#0A1F44] inline-block shadow-xs" />
                <span className="font-bold">سرمه‌ای اصیل (#0A1F44)</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="w-4 h-4 rounded-md bg-[#FF8A00] inline-block shadow-xs" />
                <span className="font-bold">نارنجی پویا (#FF8A00)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#0A1F44] hover:bg-[#122b5e]"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};
