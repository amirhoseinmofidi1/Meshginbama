import React from 'react';
import { 
  Building, Phone, Mail, MapPin, Instagram, 
  Send, Heart, Shield, ArrowUp, Sparkles, Compass 
} from 'lucide-react';
import { toPersianDigits } from '../utils/persianDate';

interface FooterProps {
  onOpenAbout: () => void;
  onOpenContact: () => void;
  onOpenRegister: () => void;
  onSelectCategory: (slug: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenAbout,
  onOpenContact,
  onOpenRegister,
  onSelectCategory
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#EDF1F7] dark:bg-[#111D32] text-[#17243A] dark:text-[#F1F5FC] pt-10 sm:pt-14 pb-8 sm:pb-10 border-t border-[#E5EAF2] dark:border-[#293B56] w-full max-w-full overflow-x-hidden transition-colors">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Clean Footer Top Content */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 sm:pb-10 border-b border-[#E5EAF2] dark:border-white/10">
          
          {/* Brand & Tagline */}
          <div className="space-y-3 max-w-xl">
            <div className="bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-1.5 inline-block shadow-sm">
              <img
                src="/images/logo.png"
                alt="لوگوی رسمی مشگین با ما"
                className="h-8 sm:h-10 w-auto object-contain"
              />
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              پورتال جامع و مرجع معتبر معرفی کسب‌وکارها، خدمات، پزشکان، هتل‌ها و جاذبه‌های بی‌نظیر طبیعی و تاریخی شهرستان مشگین‌شهر در استان اردبیل.
            </p>
          </div>

          {/* Management & Support Contact */}
          <div className="bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] rounded-2xl p-4 sm:p-5 space-y-2.5 min-w-[280px] shadow-sm">
            <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
              <span>مدیریت:</span>
              <span className="font-bold text-[#10264B] dark:text-white">امیرحسین مفیدی</span>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between gap-4">
              <span>شماره تماس پشتیبانی:</span>
              <a
                href="tel:09307705415"
                className="font-mono font-bold text-[#FF8A00] hover:underline hover:text-orange-600 dark:hover:text-orange-400 transition-colors direction-ltr"
              >
                ۰۹۳۰۷۷۰۵۴۱۵
              </a>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between gap-4 pt-2 border-t border-[#E5EAF2] dark:border-white/10">
              <span>اینستاگرام رسمی:</span>
              <a
                href="https://www.instagram.com/meshginbama.ir/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono font-semibold text-[#10264B] dark:text-slate-200 hover:text-[#FF8A00] transition-colors"
              >
                @meshginbama.ir
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar with Final Tagline & Scroll To Top */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-[#10264B] dark:text-slate-200">«مشگین با ما؛ شهرمان را بهتر بشناسیم.»</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>تمامی حقوق محفوظ است.</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onOpenAbout}
              className="hover:text-[#10264B] dark:hover:text-white transition-colors"
            >
              قوانین و حریم خصوصی
            </button>
            <button
              onClick={onOpenContact}
              className="hover:text-[#10264B] dark:hover:text-white transition-colors"
            >
              ارتباط با مدیران
            </button>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-xl bg-white dark:bg-white/10 text-[#10264B] dark:text-white border border-[#E5EAF2] dark:border-transparent hover:bg-[#FF8A00] hover:text-white transition-colors flex items-center gap-1 font-bold shadow-xs"
              title="بازگشت به ابتدای صفحه"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>بالا</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
