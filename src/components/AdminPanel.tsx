import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { 
  X, ShieldCheck, CheckCircle2, XCircle, Trash2, 
  Plus, Edit2, Lock, Building, Layers, Eye, RefreshCw,
  MapPin, Navigation, Check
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
  onUpdateCoordinates?: (id: string, lat: number, lng: number) => void;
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
  onToggleSampleData,
  onUpdateCoordinates
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'businesses' | 'categories' | 'stats' | 'locations'>('pending');

  // Location management state
  const [selectedBizForLoc, setSelectedBizForLoc] = useState<Business | null>(businesses[0] || null);
  const [locSearchQuery, setLocSearchQuery] = useState('');
  const [editLat, setEditLat] = useState<number>(selectedBizForLoc?.lat || 38.3986);
  const [editLng, setEditLng] = useState<number>(selectedBizForLoc?.lng || 47.6744);
  const [locSavedSuccess, setLocSavedSuccess] = useState(false);

  const miniMapRef = useRef<HTMLDivElement>(null);
  const miniMapInstanceRef = useRef<L.Map | null>(null);
  const miniMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (selectedBizForLoc) {
      setEditLat(selectedBizForLoc.lat);
      setEditLng(selectedBizForLoc.lng);
    }
  }, [selectedBizForLoc]);

  useEffect(() => {
    if (activeTab === 'locations' && miniMapRef.current && selectedBizForLoc) {
      if (!miniMapInstanceRef.current) {
        const map = L.map(miniMapRef.current, {
          center: [selectedBizForLoc.lat, selectedBizForLoc.lng],
          zoom: 15,
          zoomControl: true,
        });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
        }).addTo(map);

        const marker = L.marker([selectedBizForLoc.lat, selectedBizForLoc.lng], {
          draggable: true
        }).addTo(map);

        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          setEditLat(Number(pos.lat.toFixed(6)));
          setEditLng(Number(pos.lng.toFixed(6)));
        });

        map.on('click', (e) => {
          marker.setLatLng(e.latlng);
          setEditLat(Number(e.latlng.lat.toFixed(6)));
          setEditLng(Number(e.latlng.lng.toFixed(6)));
        });

        miniMarkerRef.current = marker;
        miniMapInstanceRef.current = map;
      } else {
        const map = miniMapInstanceRef.current;
        const marker = miniMarkerRef.current;
        map.setView([selectedBizForLoc.lat, selectedBizForLoc.lng], 15);
        if (marker) {
          marker.setLatLng([selectedBizForLoc.lat, selectedBizForLoc.lng]);
        }
      }
    }

    return () => {
      if (activeTab !== 'locations' && miniMapInstanceRef.current) {
        miniMapInstanceRef.current.remove();
        miniMapInstanceRef.current = null;
        miniMarkerRef.current = null;
      }
    };
  }, [activeTab, selectedBizForLoc]);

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

  const handleSaveCoordinates = () => {
    if (!selectedBizForLoc) return;
    onUpdateCoordinates?.(selectedBizForLoc.id, editLat, editLng);
    setLocSavedSuccess(true);
    setTimeout(() => setLocSavedSuccess(false), 3000);
  };

  const filteredBusinessesForLoc = businesses.filter(b => 
    b.name.toLowerCase().includes(locSearchQuery.toLowerCase()) ||
    b.categoryName.toLowerCase().includes(locSearchQuery.toLowerCase()) ||
    b.address.toLowerCase().includes(locSearchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-4xl bg-white dark:bg-[#172640] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-[#293B56] text-right my-4 sm:my-8 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-[#F5F7FC] dark:bg-[#111D32] text-[#10264B] dark:text-white p-4 sm:p-6 flex items-center justify-between border-b border-[#E5EAF2] dark:border-[#293B56]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF8A00] flex items-center justify-center text-white shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black">پنل اختصاصی مدیریت «مشگین با ما»</h2>
              <span className="text-xs text-slate-500 dark:text-slate-300">
                سامانه نظارت بر دایرکتوری مشاغل، گردشگری و مدیریت مختصات جغرافیایی
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-200/80 dark:bg-white/10 text-[#17243A] dark:text-white hover:bg-slate-300 dark:hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Gate */}
        {!isAuthenticated ? (
          <div className="p-8 sm:p-12 max-w-md mx-auto text-center space-y-6">
            <div className="w-14 h-14 bg-slate-100 dark:bg-[#20334F] text-[#0A1F44] dark:text-[#FFAA35] rounded-2xl flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                ورود به محدوده مدیران سامانه
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                جهت نظارت بر درخواست‌های ثبت، ویرایش مختصات نقشه و مدیریت داده‌ها، رمز عبور را وارد کنید.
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
                  className="w-full text-center text-sm bg-slate-50 dark:bg-[#20334F] border border-slate-300 dark:border-[#293B56] rounded-xl px-4 py-3 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#FF8A00]"
                />
                {authError && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">رمز عبور نادرست است.</p>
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
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white underline py-1"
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
            <div className="flex items-center gap-2 px-6 pt-4 border-b border-slate-200 dark:border-[#293B56] bg-slate-50 dark:bg-[#111D32] overflow-x-auto text-xs font-bold">
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'pending'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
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
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>مدیریت کسب‌وکارها</span>
                <span className="text-slate-400 font-mono">({toPersianDigits(businesses.length)})</span>
              </button>

              <button
                onClick={() => setActiveTab('locations')}
                className={`py-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'locations'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <MapPin className="w-4 h-4 text-[#FF8A00]" />
                <span>مدیریت موقعیت مکانی</span>
              </button>

              <button
                onClick={() => setActiveTab('categories')}
                className={`py-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'categories'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>دسته‌بندی‌ها و گردشگری</span>
              </button>

              <button
                onClick={() => setActiveTab('stats')}
                className={`py-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'stats'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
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
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      درخواست‌های در انتظار بررسی ({toPersianDigits(pendingBusinesses.length)} مورد)
                    </h3>
                  </div>

                  {pendingBusinesses.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 dark:bg-[#20334F] rounded-2xl border border-dashed border-slate-300 dark:border-[#293B56]">
                      <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-bold">هیچ درخواست ثبت جدیدی در صف انتظار نیست.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pendingBusinesses.map((biz) => (
                        <div key={biz.id} className="bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900 dark:text-white">{biz.name}</span>
                              <span className="text-[10px] bg-orange-100 dark:bg-orange-950 text-[#FF8A00] px-2 py-0.5 rounded font-bold">
                                {biz.categoryName}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300">آدرس: {biz.address}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">تلفن: {biz.phone} · مدیر: {biz.managerName || 'نامشخص'}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => onApproveBusiness(biz.id)}
                              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>تأیید و انتشار</span>
                            </button>
                            <button
                              onClick={() => onRejectBusiness(biz.id)}
                              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs"
                            >
                              <XCircle className="w-4 h-4" />
                              <span>رد درخواست</span>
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
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      فهرست کسب‌وکارهای منتشرشده ({toPersianDigits(businesses.length)})
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {businesses.map((biz) => (
                      <div key={biz.id} className="bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl p-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">{biz.name}</span>
                            {biz.isVerified && (
                              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded font-bold">تأییدشده</span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">{biz.categoryName} · {biz.neighborhood}</span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => onToggleVerified(biz.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                              biz.isVerified ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300'
                            }`}
                          >
                            {biz.isVerified ? 'نشان تأیید: فعال' : 'تأیید رسمی'}
                          </button>
                          <button
                            onClick={() => onDeleteBusiness(biz.id)}
                            className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 hover:bg-rose-200 transition-colors"
                            title="حذف کسب‌وکار"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Location Management Tab (New!) */}
              {activeTab === 'locations' && (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-[#293B56]">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                        مدیریت دقیق مختصات جغرافیایی کسب‌وکارها روی نقشه
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        کسب‌وکار موردنظر را انتخاب کنید، سپس با کلیک یا کشیدن نشانگر روی نقشه، موقعیت دقیق آن را تنظیم و ذخیره کنید.
                      </p>
                    </div>
                  </div>

                  {locSavedSuccess && (
                    <div className="bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 p-3 rounded-xl text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>موقعیت مکانی جدید کسب‌وکار با موفقیت در دیتابیس ذخیره شد!</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left/Sidebar: Business Search & Selection List */}
                    <div className="space-y-3">
                      <div>
                        <input
                          type="text"
                          value={locSearchQuery}
                          onChange={(e) => setLocSearchQuery(e.target.value)}
                          placeholder="جست‌وجوی کسب‌وکار برای ویرایش موقعیت..."
                          className="w-full text-xs bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-xl px-3.5 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                        />
                      </div>

                      <div className="max-h-80 overflow-y-auto space-y-1.5 border border-slate-200 dark:border-[#293B56] rounded-xl p-2 bg-slate-50 dark:bg-[#111D32]">
                        {filteredBusinessesForLoc.map(biz => {
                          const isSelected = selectedBizForLoc?.id === biz.id;
                          return (
                            <button
                              key={biz.id}
                              type="button"
                              onClick={() => setSelectedBizForLoc(biz)}
                              className={`w-full text-right p-2.5 rounded-lg transition-colors flex flex-col gap-0.5 ${
                                isSelected
                                  ? 'bg-[#0A1F44] dark:bg-[#294568] text-white font-bold'
                                  : 'bg-white dark:bg-[#20334F] hover:bg-slate-100 dark:hover:bg-[#294568] text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-[#293B56]'
                              }`}
                            >
                              <span className="text-xs truncate w-full">{biz.name}</span>
                              <span className={`text-[10px] ${isSelected ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                                {biz.categoryName} · {biz.neighborhood}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right: Map & Coordinates Editor */}
                    <div className="lg:col-span-2 space-y-4">
                      {selectedBizForLoc ? (
                        <div className="bg-slate-50 dark:bg-[#20334F] border border-slate-200 dark:border-[#293B56] rounded-2xl p-4 space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-bold text-sm text-slate-900 dark:text-white">{selectedBizForLoc.name}</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{selectedBizForLoc.address}</p>
                            </div>
                            <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 rounded-md text-[10px] font-mono">
                              {selectedBizForLoc.categoryName}
                            </span>
                          </div>

                          {/* Mini Map */}
                          <div className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-[#293B56] h-64 w-full bg-slate-200">
                            <div ref={miniMapRef} className="w-full h-full z-0" />
                          </div>

                          {/* Lat / Lng Inputs */}
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">عرض جغرافیایی (Latitude)</label>
                              <input
                                type="number"
                                step="0.000001"
                                value={editLat}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value);
                                  setEditLat(val);
                                  if (miniMarkerRef.current && miniMapInstanceRef.current && !isNaN(val)) {
                                    miniMarkerRef.current.setLatLng([val, editLng]);
                                    miniMapInstanceRef.current.setView([val, editLng]);
                                  }
                                }}
                                className="w-full font-mono text-xs bg-white dark:bg-[#172640] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">طول جغرافیایی (Longitude)</label>
                              <input
                                type="number"
                                step="0.000001"
                                value={editLng}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value);
                                  setEditLng(val);
                                  if (miniMarkerRef.current && miniMapInstanceRef.current && !isNaN(val)) {
                                    miniMarkerRef.current.setLatLng([editLat, val]);
                                    miniMapInstanceRef.current.setView([editLat, val]);
                                  }
                                }}
                                className="w-full font-mono text-xs bg-white dark:bg-[#172640] border border-slate-200 dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end pt-2">
                            <button
                              type="button"
                              onClick={handleSaveCoordinates}
                              className="px-6 py-2.5 bg-[#FF8A00] hover:bg-[#E67A00] text-white rounded-xl text-xs font-bold shadow-md shadow-[#FF8A00]/25 transition-colors flex items-center gap-1.5"
                            >
                              <Check className="w-4 h-4" />
                              <span>ذخیره مختصات جدید روی نقشه</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#20334F] rounded-2xl border border-slate-200 dark:border-[#293B56]">
                          لطفاً یک کسب‌وکار را از فهرست سمت راست انتخاب کنید.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Categories & Tourism Tab */}
              {activeTab === 'categories' && (
                <div className="space-y-4">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-2">اطلاعات اصناف و جاذبه‌ها</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {categories.map(cat => (
                      <div key={cat.id} className="p-3 bg-slate-50 dark:bg-[#20334F] rounded-xl border border-slate-200 dark:border-[#293B56] flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">{cat.name}</span>
                        <span className="text-xs text-[#FF8A00] font-mono font-bold">{toPersianDigits(cat.count)} کسب‌وکار</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stats Tab */}
              {activeTab === 'stats' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div className="p-4 bg-slate-50 dark:bg-[#20334F] rounded-2xl border border-slate-200 dark:border-[#293B56]">
                    <span className="text-2xl font-black text-[#0A1F44] dark:text-white font-mono">{toPersianDigits(businesses.length)}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">کسب‌وکار منتشرشده</span>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-[#20334F] rounded-2xl border border-slate-200 dark:border-[#293B56]">
                    <span className="text-2xl font-black text-[#FF8A00] font-mono">{toPersianDigits(pendingBusinesses.length)}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">در صف بررسی</span>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-[#20334F] rounded-2xl border border-slate-200 dark:border-[#293B56]">
                    <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                      {toPersianDigits(businesses.filter(b => b.isVerified).length)}
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">تأییدشده رسمی</span>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-[#20334F] rounded-2xl border border-slate-200 dark:border-[#293B56]">
                    <span className="text-2xl font-black text-[#0A1F44] dark:text-white font-mono">
                      {toPersianDigits(attractions.length)}
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">جاذبه گردشگری</span>
                  </div>
                </div>
              )}

            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 dark:bg-[#111D32] border-t border-slate-200 dark:border-[#293B56] flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                سیستم مدیریت داده‌های شهری مشگین‌شهر
              </span>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-200 dark:bg-[#20334F] text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-slate-300 dark:hover:bg-[#294568]"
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
