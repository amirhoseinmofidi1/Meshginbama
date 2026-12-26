import React, { useState } from 'react';
import { X, Phone, Mail, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { toPersianDigits } from '../utils/persianDate';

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
        className="relative w-full max-w-xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 text-right my-4 sm:my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0A1F44] text-white p-4 sm:p-8 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black">تماس با تیم «مشگین با ما»</h2>
            <p className="text-xs text-slate-300 mt-1">ارتباط مستقیم با مدیران، پیشنهادات و پشتیبانی فنی</p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {sent ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900">پیام شما با موفقیت ثبت شد</h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                از همراهی شما سپاسگزاریم. کارشناسان ما به زودی با شماره تماس اعلام‌شده تماس حاصل خواهند کرد.
              </p>
              <button
                onClick={handleClose}
                className="mt-4 px-6 py-2.5 bg-[#0A1F44] text-white rounded-xl text-xs font-bold"
              >
                بستن
              </button>
            </div>
          ) : (
            <>
              {/* Direct Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-[#FF8A00] shrink-0" />
                  <span>تلفن دفتر: <strong className="font-mono">{toPersianDigits('04532520000')}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-4 h-4 text-[#FF8A00] shrink-0" />
                  <span className="font-mono">info@meshginbama.ir</span>
                </div>
                <div className="sm:col-span-2 flex items-center gap-2 text-slate-700 pt-1">
                  <MapPin className="w-4 h-4 text-[#FF8A00] shrink-0" />
                  <span>مشگین‌شهر، میدان آزادی، مجتمع اداری ساوالان، واحد ۴</span>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    نام و نام خانوادگی
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: علی رضایی"
                    className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    شماره تماس
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0914..."
                    className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 font-mono text-left focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    متن پیام یا گزارش
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="پیشنهاد، گزارش تغییر اطلاعات یا درخواست همکاری خود را بنویسید..."
                    className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-[#FF8A00] hover:bg-[#E67A00] flex items-center gap-1.5 shadow-md shadow-[#FF8A00]/25"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>ارسال پیام</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
