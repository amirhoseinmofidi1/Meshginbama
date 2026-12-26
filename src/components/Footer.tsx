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

  const emergencyContacts = [
    { title: 'اورژانس پزشکی', number: '۱۱۵' },
    { title: 'آتش‌نشانی و امداد', number: '۱۲۵' },
    { title: 'هلال احمر و امداد کوهستان سبلان', number: '۱۱۲' },
    { title: 'بیمارستان حضرت ولیعصر (عج) مشگین‌شهر', number: '۰۴۵-۳۲۵۲۳۰۰۱' },
  ];

  return (
    <footer className="bg-[#0A1F44] text-white pt-10 sm:pt-16 pb-6 sm:pb-8 border-t border-slate-800 w-full max-w-full overflow-x-hidden">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 pb-8 sm:pb-12 border-b border-white/10">
          
          {/* Column 1: Brand & Tagline */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF8A00] to-[#FFA033] flex items-center justify-center text-white font-black text-xl shadow-md">
                م
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black text-white">مشگین با ما</span>
                <span className="text-xs text-[#FF8A00] font-medium">همه شهر، در یک نگاه</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              پورتال جامع و مرجع معتبر معرفی کسب‌وکارها، خدمات، پزشکان، هتل‌ها و جاذبه‌های بی‌نظیر طبیعی و تاریخی شهرستان مشگین‌شهر در استان اردبیل.
            </p>

            <div className="pt-2">
              <span className="text-xs font-bold text-slate-300 block mb-2">ما را دنبال کنید:</span>
              <div className="flex items-center gap-3">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#FF8A00] flex items-center justify-center transition-colors text-white"
                  title="اینستاگرام مشگین با ما"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://t.me"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#FF8A00] flex items-center justify-center transition-colors text-white"
                  title="کانال تلگرام مشگین با ما"
                >
                  <Send className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Business Categories */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 pb-2 border-b border-white/10 flex items-center gap-2">
              <Building className="w-4 h-4 text-[#FF8A00]" />
              <span>دسته‌های پرطرفدار اصناف</span>
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                <button
                  onClick={() => onSelectCategory('restaurants')}
                  className="hover:text-[#FF8A00] transition-colors"
                >
                  رستوران‌ها و کبابی‌های سنتی
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('hotels')}
                  className="hover:text-[#FF8A00] transition-colors"
                >
                  هتل‌ها و اقامتگاه‌های بوم‌گردی
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('souvenirs')}
                  className="hover:text-[#FF8A00] transition-colors"
                >
                  عسل طبیعی سبلان و سوغات
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('pharmacy')}
                  className="hover:text-[#FF8A00] transition-colors"
                >
                  داروخانه‌های شبانه‌روزی
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('medical')}
                  className="hover:text-[#FF8A00] transition-colors"
                >
                  مطب پزشکان و درمانگاه‌ها
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('cafes')}
                  className="hover:text-[#FF8A00] transition-colors"
                >
                  کافه‌ها و کافی‌شاپ‌های دنج
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Tourism & Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 pb-2 border-b border-white/10 flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#FF8A00]" />
              <span>گردشگری و پیوندهای مفید</span>
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                <a href="#tourism" className="hover:text-[#FF8A00] transition-colors">
                  پل معلق مشگین‌شهر
                </a>
              </li>
              <li>
                <a href="#tourism" className="hover:text-[#FF8A00] transition-colors">
                  قله و دریاچه آتشفشانی سبلان
                </a>
              </li>
              <li>
                <a href="#tourism" className="hover:text-[#FF8A00] transition-colors">
                  بقعه تاریخی شیخ حیدر
                </a>
              </li>
              <li>
                <a href="#tourism" className="hover:text-[#FF8A00] transition-colors">
                  مجتمع‌های آبگرم معدنی قینرجه
                </a>
              </li>
              <li>
                <button onClick={onOpenRegister} className="text-[#FF8A00] hover:underline font-bold">
                  ثبت رایگان کسب‌وکار شما
                </button>
              </li>
              <li>
                <button onClick={onOpenAbout} className="hover:text-[#FF8A00] transition-colors">
                  درباره پورتال مشگین با ما
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: City Emergency & Support Contacts */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 pb-2 border-b border-white/10 flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#FF8A00]" />
              <span>شماره‌های ضروری شهر</span>
            </h4>
            <div className="space-y-2 text-xs text-slate-300">
              {emergencyContacts.map((contact, i) => (
                <div key={i} className="flex items-center justify-between py-1 border-b border-white/5">
                  <span className="text-slate-300">{contact.title}:</span>
                  <span className="font-mono text-white font-bold">{contact.number}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-white/10">
              <span className="block text-xs text-slate-400 mb-1">پشتیبانی پورتال مشگین با ما:</span>
              <span className="text-xs font-mono font-bold text-[#FF8A00]">
                {toPersianDigits('04532520000')}
              </span>
            </div>
          </div>

        </div>

        {/* Bottom Bar with Final Tagline & Scroll To Top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-200">«مشگین با ما؛ شهرمان را بهتر بشناسیم.»</span>
            <span aria-hidden="true">·</span>
            <span>تمامی حقوق متعلق به پورتال مشگین با ما است.</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onOpenAbout}
              className="hover:text-white transition-colors"
            >
              قوانین و حریم خصوصی
            </button>
            <button
              onClick={onOpenContact}
              className="hover:text-white transition-colors"
            >
              ارتباط با مدیران
            </button>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-xl bg-white/10 text-white hover:bg-[#FF8A00] transition-colors flex items-center gap-1 font-bold"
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
