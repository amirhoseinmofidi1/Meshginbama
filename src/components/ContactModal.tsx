import React, { useState } from 'react';
import { X, Phone, Instagram, Send, CheckCircle2, User, Clock, MessageSquare, AlertCircle } from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({ name: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.message) return;
    setSent(true);
  };

  const handleClose = () => {
    setSent(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-white dark:bg-[#172640] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-[#293B56] text-right my-4 sm:my-8 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Official Logo */}
        <div className="bg-[#F5F7FC] dark:bg-[#111D32] text-[#10264B] dark:text-white p-4 sm:p-6 flex items-center justify-between border-b border-[#E5EAF2] dark:border-[#293B56]">
          <div className="flex items-center gap-3">
            <div className="bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-2.5 py-1 shrink-0 shadow-xs">
              <img
                src="/images/logo.png"
                alt="مشگین با ما"
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#10264B] dark:text-white">ارتباط با «مشگین با ما»</h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-300">پورتال جامع دایرکتوری و معرفی شهر مشگین‌شهر</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full bg-slate-200/80 dark:bg-white/10 text-[#17243A] dark:text-white hover:bg-slate-300 dark:hover:bg-white/20 transition-colors"
            title="بستن"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {sent ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">پیام شما با موفقیت دریافت شد</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                از همراهی شما سپاسگزاریم. مدیریت پورتال مشگین با ما در اسرع وقت با شماره تماس اعلام‌شده تماس حاصل خواهند کرد.
              </p>
              <button
                onClick={handleClose}
                className="mt-4 px-6 py-2.5 bg-[#0A1F44] dark:bg-[#294568] hover:bg-[#172B4D] text-white rounded-xl text-xs font-bold transition-colors"
              >
                بستن پنجره
              </button>
            </div>
          ) : (
            <>
              {/* Official Verified Information Cards */}
              <div className="space-y-3">
                
                {/* Management and Phone Card */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  
                  {/* Manager Card */}
                  <div className="bg-[#EDF1F7]/70 dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-orange-100 dark:bg-orange-950 text-[#FF8A00] flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block">مدیریت پورتال:</span>
                      <span className="text-xs sm:text-sm font-bold text-[#10264B] dark:text-white">امیرحسین مفیدی</span>
                    </div>
                  </div>

                  {/* Phone Direct Action */}
                  <div className="bg-[#EDF1F7]/70 dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block">شماره تماس پشتیبانی:</span>
                        <a
                          href="tel:09307705415"
                          className="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 font-mono direction-ltr inline-block hover:underline"
                        >
                          ۰۹۳۰۷۷۰۵۴۱۵
                        </a>
                      </div>
                    </div>
                    <a
                      href="tel:09307705415"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 transition-colors shadow-2xs"
                    >
                      تماس
                    </a>
                  </div>

                </div>

                {/* Instagram Direct Link Card */}
                <div className="bg-[#EDF1F7]/70 dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#FF8A00] text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Instagram className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-500 dark:text-slate-300 block">صفحه رسمی در اینستاگرام:</span>
                      <span className="text-xs sm:text-sm font-bold text-[#10264B] dark:text-white font-mono">
                        @meshginbama.ir
                      </span>
                    </div>
                  </div>
                  <a
                    href="https://www.instagram.com/meshginbama.ir/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67A00] text-white text-[11px] font-bold shrink-0 transition-colors shadow-2xs"
                  >
                    مشاهده صفحه
                  </a>
                </div>

                {/* Availability Notice */}
                <div className="bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-2.5 flex items-start gap-2 text-slate-700 dark:text-slate-300">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>توجه:</strong> در صورت عدم پاسخگویی یا مشغول بودن خطوط، می‌توانید پیام خود را از طریق دایرکت اینستاگرام یا فرم زیر ارسال فرمایید.
                  </p>
                </div>

              </div>

              {/* Message Form */}
              <div className="pt-2 border-t border-[#E5EAF2] dark:border-[#293B56]">
                <div className="flex items-center gap-1.5 mb-3 text-[#10264B] dark:text-white font-bold text-xs">
                  <MessageSquare className="w-4 h-4 text-[#FF8A00]" />
                  <span>ارسال مستقیم پیام به مدیریت و پشتیبانی</span>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      نام و نام خانوادگی
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="نام کامل خود را وارد کنید"
                      className="w-full text-xs sm:text-sm bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      شماره تماس همراه
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="0914xxxxxxx"
                      className="w-full text-xs sm:text-sm bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono text-left focus:outline-none focus:border-[#FF8A00]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      متن پیام یا درخواست
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="درخواست ثبت کسب‌وکار، به‌روزرسانی اطلاعات یا نظرات خود را بنویسید..."
                      className="w-full text-xs sm:text-sm bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                    />
                  </div>

                  <div className="pt-1 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    >
                      انصراف
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-[#FF8A00] hover:bg-[#E67A00] flex items-center gap-1.5 shadow-md shadow-[#FF8A00]/25 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>ارسال پیام</span>
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
