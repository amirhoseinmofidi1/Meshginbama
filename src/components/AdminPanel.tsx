import React, { useState } from 'react';
import { 
  X, ShieldCheck, CheckCircle2, XCircle, Trash2, 
  Plus, Edit2, Lock, Building, Layers, Eye, RefreshCw 
} from 'lucide-react';
import { Business, Category, Attraction } from '../types';
import { toPersianDigits } from '../utils/persianDate';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  businesses: Business[];
  pendingBusinesses: Business[];
  categories: Category[];
  attractions: Attraction[];
  onApproveBusiness: (id: string) => void;
  onRejectBusiness: (id: string) => void;
  onDeleteBusiness: (id: string) => void;
  onToggleVerified: (id: string) => void;
  onToggleSampleData: (id: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  businesses,
  pendingBusinesses,
  categories,
  attractions,
  onApproveBusiness,
  onRejectBusiness,
  onDeleteBusiness,
  onToggleVerified,
  onToggleSampleData
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'businesses' | 'categories' | 'stats'>('pending');

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'admin' || passwordInput === 'meshgin1405' || passwordInput === '1234') {
      setIsAuthenticated(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const handleDemoBypass = () => {
    setIsAuthenticated(true);
    setAuthError(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 text-right my-4 sm:my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-[#0A1F44] text-white p-4 sm:p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF8A00] flex items-center justify-center text-white">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black">پنل اختصاصی مدیریت «مشگین با ما»</h2>
              <span className="text-xs text-slate-300">
                سامانه نظارت بر دایرکتوری مشاغل، گردشگری و تأیید ثبت‌نام‌ها
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Gate */}
        {!isAuthenticated ? (
          <div className="p-8 sm:p-12 max-w-md mx-auto text-center space-y-6">
            <div className="w-14 h-14 bg-slate-100 text-[#0A1F44] rounded-2xl flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">
                ورود به محدوده مدیران سامانه
              </h3>
              <p className="text-xs text-slate-500">
                جهت نظارت بر درخواست‌های ثبت و تغییر اطلاعات، لطفاً رمز عبور مدیریت را وارد کنید.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setAuthError(false);
                  }}
                  placeholder="رمز عبور مدیریت (رمز پیش‌فرض: admin)"
                  className="w-full text-center text-sm bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-slate-900 font-mono focus:outline-none focus:border-[#FF8A00]"
                />
                {authError && (
                  <p className="text-xs text-red-600 mt-1">رمز عبور نادرست است.</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-[#FF8A00] text-white rounded-xl text-xs font-bold hover:bg-[#E67A00] transition-colors shadow-md shadow-[#FF8A00]/25"
                >
                  ورود به پنل
                </button>
                <button
                  type="button"
                  onClick={handleDemoBypass}
                  className="text-xs text-slate-500 hover:text-slate-800 underline py-1"
                >
                  ورود سریع آزمایشی (بدون رمز)
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard View */
          <div>
            {/* Tabs Bar */}
            <div className="flex items-center gap-2 px-6 pt-4 border-b border-slate-200 bg-slate-50 overflow-x-auto text-xs font-bold">
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'pending'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>درخواست‌های ثبت جدید</span>
                {pendingBusinesses.length > 0 && (
                  <span className="bg-[#FF8A00] text-white px-2 py-0.5 rounded-full text-[10px] font-mono">
                    {toPersianDigits(pendingBusinesses.length)}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('businesses')}
                className={`py-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'businesses'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>مدیریت کسب‌وکارهای منتشرشده</span>
                <span className="text-slate-400 font-mono">({toPersianDigits(businesses.length)})</span>
              </button>

              <button
                onClick={() => setActiveTab('categories')}
                className={`py-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'categories'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>دسته‌بندی‌ها و گردشگری</span>
              </button>

              <button
                onClick={() => setActiveTab('stats')}
                className={`py-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'stats'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>آمار پورتال</span>
              </button>
            </div>

            {/* Tab Contents */}
            <div className="p-6 max-h-[calc(80vh-12rem)] overflow-y-auto">
              
              {/* 1. Pending Registrations Tab */}
              {activeTab === 'pending' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm text-slate-900">
                      درخواست‌های در انتظار بررسی ({toPersianDigits(pendingBusinesses.length)} مورد)
                    </h3>
                  </div>

                  {pendingBusinesses.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                      <p className="text-xs text-slate-600 font-bold">
                        تمامی درخواست‌ها بررسی شده‌اند. درخواست معلقی در صف وجود ندارد.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingBusinesses.map((item) => (
                        <div
                          key={item.id}
                          className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 rounded-xl bg-slate-200 overflow-hidden shrink-0">
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-sm text-slate-900">{item.name}</h4>
                                <span className="text-[11px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md">
                                  {item.categoryName}
                                </span>
                              </div>
                              <div className="text-xs text-slate-600 mt-1 space-y-0.5">
                                <p>مدیریت: {item.managerName || 'نامشخص'} | تلفن: <span className="font-mono">{toPersianDigits(item.phone)}</span></p>
                                <p>آدرس: {item.address}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                            <button
                              onClick={() => onApproveBusiness(item.id)}
                              className="flex-1 sm:flex-none px-3.5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 flex items-center justify-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>تأیید و انتشار</span>
                            </button>
                            <button
                              onClick={() => onRejectBusiness(item.id)}
                              className="flex-1 sm:flex-none px-3 py-2 bg-red-100 text-red-700 rounded-xl text-xs font-bold hover:bg-red-200 flex items-center justify-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>رد</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 2. Published Businesses Tab */}
              {activeTab === 'businesses' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-500">
                      فهرست کسب‌وکارهای فعال در دایرکتوری مشگین با ما
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                    {businesses.map((biz) => (
                      <div key={biz.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50 gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                            <img src={biz.image} alt={biz.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs sm:text-sm text-slate-900">{biz.name}</span>
                              <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                {biz.categoryName}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 font-mono block">
                              {toPersianDigits(biz.phone)} · {biz.neighborhood}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {/* Toggle Verified */}
                          <button
                            onClick={() => onToggleVerified(biz.id)}
                            title={biz.isVerified ? 'حذف نشان تأیید' : 'اعطای نشان تأیید رسمی'}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                              biz.isVerified 
                                ? 'bg-sky-100 text-sky-800 hover:bg-sky-200' 
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {biz.isVerified ? 'تأییدشده ✓' : 'تأیید نشده'}
                          </button>

                          {/* Toggle Sample Tag */}
                          <button
                            onClick={() => onToggleSampleData(biz.id)}
                            title="تغییر وضعیت برچسب اطلاعات آزمایشی"
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                              biz.isSampleData 
                                ? 'bg-amber-100 text-amber-800' 
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {biz.isSampleData ? 'آزمایشی' : 'واقعی'}
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => {
                              if (confirm(`آیا از حذف کسب‌وکار «${biz.name}» اطمینان دارید؟`)) {
                                onDeleteBusiness(biz.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                            title="حذف از سایت"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Categories & Attractions Overview */}
              {activeTab === 'categories' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 mb-3">
                      دسته‌بندی‌های فعال (۲۰ دسته اصلی):
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {categories.map((c) => (
                        <div key={c.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                          <span className="font-medium text-slate-800">{c.name}</span>
                          <span className="font-mono text-slate-500">{c.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-xs text-slate-900 mb-3">
                      جاذبه‌های گردشگری ثبت‌شده:
                    </h4>
                    <div className="space-y-2">
                      {attractions.map((a) => (
                        <div key={a.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                          <div>
                            <span className="font-bold text-slate-900 block">{a.name}</span>
                            <span className="text-slate-500">{a.address}</span>
                          </div>
                          <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-1 rounded-md">
                            فعال در نقشه
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. Stats Tab */}
              {activeTab === 'stats' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-2xl font-black text-[#0A1F44] font-mono">{toPersianDigits(businesses.length)}</span>
                    <span className="block text-xs text-slate-500 mt-1">کسب‌وکار منتشرشده</span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-2xl font-black text-[#FF8A00] font-mono">{toPersianDigits(pendingBusinesses.length)}</span>
                    <span className="block text-xs text-slate-500 mt-1">در صف بررسی</span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-2xl font-black text-emerald-600 font-mono">
                      {toPersianDigits(businesses.filter(b => b.isVerified).length)}
                    </span>
                    <span className="block text-xs text-slate-500 mt-1">تأییدشده رسمی</span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-2xl font-black text-[#0A1F44] font-mono">
                      {toPersianDigits(attractions.length)}
                    </span>
                    <span className="block text-xs text-slate-500 mt-1">جاذبه گردشگری</span>
                  </div>
                </div>
              )}

            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                سیستم مدیریت داده‌های شهری مشگین‌شهر
              </span>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-200 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-300"
              >
                بستن پنل
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
