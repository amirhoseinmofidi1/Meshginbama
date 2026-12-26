import React, { useState } from 'react';
import { 
  X, CheckCircle, Building, User, Phone, MapPin, 
  Clock, Instagram, Globe, Image as ImageIcon, FileText, 
  Sparkles, AlertCircle 
} from 'lucide-react';
import { Business, Category } from '../types';

interface BusinessRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onSubmitRegistration: (newBusiness: Business) => void;
}

export const BusinessRegisterModal: React.FC<BusinessRegisterModalProps> = ({
  isOpen,
  onClose,
  categories,
  onSubmitRegistration
}) => {
  const [formData, setFormData] = useState({
    name: '',
    categoryId: categories[0]?.id || 'cat-1',
    managerName: '',
    phone: '',
    secondaryPhone: '',
    address: '',
    neighborhood: '',
    description: '',
    workingHours: '۰۹:۰۰ الی ۲۱:۰۰',
    instagram: '',
    website: '',
    image: '',
    featuresStr: 'کارت‌خوان, پارکینگ, ارسال با پیک'
  });

  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setErrorMessage('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      setErrorMessage('لطفاً نام کسب‌وکار، شماره تماس و آدرس دقیق را وارد فرمایید.');
      return;
    }

    const selectedCat = categories.find(c => c.id === formData.categoryId);
    const categoryName = selectedCat ? selectedCat.name : 'سایر مشاغل';
    const slug = formData.name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\u0600-\u06FF-]/g, '') + '-' + Date.now().toString().slice(-4);

    const newBusiness: Business = {
      id: `biz-${Date.now()}`,
      slug,
      name: formData.name.trim(),
      categoryId: formData.categoryId,
      categoryName,
      managerName: formData.managerName.trim() || undefined,
      phone: formData.phone.trim(),
      secondaryPhone: formData.secondaryPhone.trim() || undefined,
      address: formData.address.trim(),
      neighborhood: formData.neighborhood.trim() || 'مشگین‌شهر',
      description: formData.description.trim() || `کسب‌وکار معتبر ${formData.name} ارائه‌دهنده خدمات تخصصی در مشگین‌شهر.`,
      image: formData.image.trim() || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80',
      workingHours: formData.workingHours.trim() || '۰۹:۰۰ الی ۲۱:۰۰',
      isOpenNow: true,
      isVerified: false,
      isSampleData: false,
      rating: 5.0,
      reviewCount: 1,
      instagram: formData.instagram.trim() || undefined,
      website: formData.website.trim() || undefined,
      lat: 38.3986 + (Math.random() - 0.5) * 0.02,
      lng: 47.6744 + (Math.random() - 0.5) * 0.02,
      features: formData.featuresStr.split(/[,،]/).map(s => s.trim()).filter(Boolean),
      createdAt: new Date().toISOString(),
      status: 'pending'
    };

    onSubmitRegistration(newBusiness);
    setSubmittedSuccess(true);
  };

  const handleResetAndClose = () => {
    setSubmittedSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-white dark:bg-[#172640] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-[#293B56] text-right my-4 sm:my-8 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#F5F7FC] dark:bg-[#111D32] text-[#10264B] dark:text-white p-4 sm:p-8 flex items-center justify-between border-b border-[#E5EAF2] dark:border-[#293B56]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF8A00] flex items-center justify-center text-white shadow-xs">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black">ثبت رایگان کسب‌وکار در «مشگین با ما»</h2>
              <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5 font-medium">
                مجموعه خود را به هزاران شهروند و گردشگر مشگین‌شهر معرفی کنید
              </p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-2 rounded-full bg-slate-200/80 dark:bg-white/10 text-[#17243A] dark:text-white hover:bg-slate-300 dark:hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 max-h-[calc(85vh-10rem)] overflow-y-auto">
          {submittedSuccess ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                درخواست ثبت با موفقیت دریافت شد!
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                اطلاعات کسب‌وکار شما با موفقیت در صف بررسی مدیران سایت ثبت شد. پس از صحت‌سنجی اطلاعات تماس و آدرس، صفحه اختصاصی مجموعه شما در پرتال مشگین با ما منتشر خواهد شد.
              </p>
              <div className="pt-4">
                <button
                  onClick={handleResetAndClose}
                  className="px-6 py-2.5 bg-[#0A1F44] dark:bg-[#294568] text-white rounded-xl text-xs font-bold hover:bg-[#122b5e]"
                >
                  متوجه شدم، بازگشت به سایت
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {errorMessage && (
                <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-200 text-xs p-3 rounded-xl border border-red-200 dark:border-red-800">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Notice */}
              <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5 rounded-2xl text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  طبق ضوابط پرتال «مشگین با ما»، تمام اطلاعات ثبت‌شده پس از بررسی هویت و تأیید نهایی توسط مدیریت در سایت به نمایش درمی‌آیند.
                </p>
              </div>

              {/* Grid 1: Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    نام کامل کسب‌وکار / فروشگاه *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="مثال: کبابی حاج بیوک سبلان"
                      className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    دسته‌بندی شغلی *
                  </label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id} className="dark:bg-[#172640] dark:text-white">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Grid 2: Owner & Contacts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    نام مدیر یا صاحب امتیاز
                  </label>
                  <input
                    type="text"
                    name="managerName"
                    value={formData.managerName}
                    onChange={handleChange}
                    placeholder="نام و نام خانوادگی"
                    className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    شماره تماس اصلی (ثابت یا همراه) *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="0453252... یا 0914..."
                    className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white font-mono text-left focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    شماره تماس همراه / رزرو
                  </label>
                  <input
                    type="tel"
                    name="secondaryPhone"
                    value={formData.secondaryPhone}
                    onChange={handleChange}
                    placeholder="0914..."
                    className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white font-mono text-left focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              {/* Grid 3: Location */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    محله یا محدوده در مشگین‌شهر
                  </label>
                  <input
                    type="text"
                    name="neighborhood"
                    value={formData.neighborhood}
                    onChange={handleChange}
                    placeholder="مثال: میدان آزادی، خیابان خیام"
                    className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    آدرس دقیق پستی *
                  </label>
                  <input
                    type="text"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="مشگین‌شهر، خیابان... پلاک..."
                    className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              {/* Grid 4: Working hours & Online channels */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    ساعات کاری روزانه
                  </label>
                  <input
                    type="text"
                    name="workingHours"
                    value={formData.workingHours}
                    onChange={handleChange}
                    placeholder="۰۹:۰۰ الی ۲۱:۰۰"
                    className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    آیدی صفحه اینستاگرام
                  </label>
                  <input
                    type="text"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleChange}
                    placeholder="meshgin_business"
                    className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white font-mono text-left focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    لینک تصویر یا لوگو (URL)
                  </label>
                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://..."
                    className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white font-mono text-left focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              {/* Description & Features */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  معرفی و شرح خدمات
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="خدمات ویژه، تاریخچه یا ویژگی‌های برجسته مجموعه خود را بنویسید..."
                  className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  امکانات ویژه (با کاما یا ویرگول جدا کنید)
                </label>
                <input
                  type="text"
                  name="featuresStr"
                  value={formData.featuresStr}
                  onChange={handleChange}
                  placeholder="اینترنت رایگان، پارکینگ، سالن VIP، پیک موتوری"
                  className="w-full text-xs sm:text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-200 dark:border-[#293B56] flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-5 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#FF8A00] hover:bg-[#E67A00] transition-colors shadow-md shadow-[#FF8A00]/25"
                >
                  ارسال درخواست جهت بررسی و تأیید
                </button>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
};
