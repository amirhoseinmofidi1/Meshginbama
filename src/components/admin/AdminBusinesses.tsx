import React, { useState } from 'react';
import { 
  Building2, Search, Plus, Edit2, Trash2, RotateCcw, 
  MapPin, CheckCircle2, XCircle, AlertCircle, Phone, 
  ExternalLink, Star, ShieldCheck, Eye, Filter, Sparkles
} from 'lucide-react';
import { Business, Category } from '../../types';
import { toPersianDigits } from '../../utils/persianDate';
import { LocationPickerModal } from './LocationPickerModal';
import { api } from '../../utils/apiClient';

interface AdminBusinessesProps {
  businesses: Business[];
  categories: Category[];
  onRefresh: () => void;
}

export const AdminBusinesses: React.FC<AdminBusinessesProps> = ({
  businesses,
  categories,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showTrash, setShowTrash] = useState(false);

  // Modal State for Create/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBiz, setEditingBiz] = useState<Business | null>(null);

  // Location Picker State
  const [isLocModalOpen, setIsLocModalOpen] = useState(false);
  const [locTargetBiz, setLocTargetBiz] = useState<{ id?: string; name: string; lat: number; lng: number } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    categoryId: categories[0]?.id || 'cat-1',
    managerName: '',
    phone: '',
    secondaryPhone: '',
    address: '',
    neighborhood: '',
    description: '',
    image: '',
    galleryStr: '',
    workingHours: '۰۹:۰۰ الی ۲۱:۰۰',
    isOpenNow: true,
    isVerified: true,
    rating: 5.0,
    reviewCount: 1,
    instagram: '',
    website: '',
    lat: 38.3986,
    lng: 47.6744,
    featuresStr: 'کارت‌خوان, پارکینگ',
    status: 'approved' as 'approved' | 'pending' | 'rejected',
  });

  const [saving, setSaving] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  const openCreateModal = () => {
    setEditingBiz(null);
    setFormData({
      name: '',
      categoryId: categories[0]?.id || 'cat-1',
      managerName: '',
      phone: '',
      secondaryPhone: '',
      address: '',
      neighborhood: 'مرکز شهر (خیابان امام)',
      description: '',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80',
      galleryStr: '',
      workingHours: '۰۹:۰۰ الی ۲۱:۰۰',
      isOpenNow: true,
      isVerified: true,
      rating: 5.0,
      reviewCount: 1,
      instagram: '',
      website: '',
      lat: 38.3986,
      lng: 47.6744,
      featuresStr: 'کارت‌خوان, پارکینگ, ارسال با پیک',
      status: 'approved',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (biz: Business) => {
    setEditingBiz(biz);
    setFormData({
      name: biz.name,
      categoryId: biz.categoryId,
      managerName: biz.managerName || '',
      phone: biz.phone,
      secondaryPhone: biz.secondaryPhone || '',
      address: biz.address,
      neighborhood: biz.neighborhood || '',
      description: biz.description,
      image: biz.image,
      galleryStr: biz.gallery ? biz.gallery.join(', ') : '',
      workingHours: biz.workingHours,
      isOpenNow: biz.isOpenNow,
      isVerified: biz.isVerified,
      rating: biz.rating,
      reviewCount: biz.reviewCount,
      instagram: biz.instagram || '',
      website: biz.website || '',
      lat: biz.lat,
      lng: biz.lng,
      featuresStr: biz.features ? biz.features.join(', ') : '',
      status: biz.status || 'approved',
    });
    setIsModalOpen(true);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      alert('لطفاً نام کسب‌وکار، شماره تماس و آدرس را وارد فرمایید.');
      return;
    }

    setSaving(true);
    const cat = categories.find(c => c.id === formData.categoryId);
    const categoryName = cat ? cat.name : 'سایر مشاغل';
    const slug = formData.name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\u0600-\u06FF-]/g, '') + '-' + Date.now().toString().slice(-4);

    const gallery = formData.galleryStr
      ? formData.galleryStr.split(/[,،]/).map(s => s.trim()).filter(Boolean)
      : [formData.image];

    const features = formData.featuresStr
      ? formData.featuresStr.split(/[,،]/).map(s => s.trim()).filter(Boolean)
      : [];

    const payload: Partial<Business> = {
      name: formData.name.trim(),
      categoryId: formData.categoryId,
      categoryName,
      managerName: formData.managerName.trim() || undefined,
      phone: formData.phone.trim(),
      secondaryPhone: formData.secondaryPhone.trim() || undefined,
      address: formData.address.trim(),
      neighborhood: formData.neighborhood.trim() || 'مشگین‌شهر',
      description: formData.description.trim() || `کسب‌وکار معتبر ${formData.name} در مشگین‌شهر.`,
      image: formData.image.trim() || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80',
      gallery,
      workingHours: formData.workingHours.trim() || '۰۹:۰۰ الی ۲۱:۰۰',
      isOpenNow: formData.isOpenNow,
      isVerified: formData.isVerified,
      rating: Number(formData.rating) || 5.0,
      reviewCount: Number(formData.reviewCount) || 1,
      instagram: formData.instagram.trim() || undefined,
      website: formData.website.trim() || undefined,
      lat: formData.lat,
      lng: formData.lng,
      features,
      status: formData.status,
    };

    try {
      if (editingBiz) {
        await api.updateBusiness(editingBiz.id, payload);
        showMessage('کسب‌وکار با موفقیت ویرایش شد.');
      } else {
        await api.createBusiness({
          ...payload,
          slug,
          isSampleData: false,
        });
        showMessage('کسب‌وکار جدید با موفقیت ثبت شد.');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch {
      alert('خطا در ذخیره‌سازی اطلاعات.');
    } finally {
      setSaving(false);
    }
  };

  const showMessage = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(''), 3500);
  };

  const handleToggleStatus = async (biz: Business, newStatus: 'approved' | 'pending' | 'rejected') => {
    await api.updateBusinessStatus(biz.id, newStatus);
    showMessage(`وضعیت ${biz.name} به ${newStatus === 'approved' ? 'منتشرشده' : newStatus === 'pending' ? 'در انتظار بررسی' : 'رد شده'} تغییر یافت.`);
    onRefresh();
  };

  const handleToggleVerified = async (biz: Business) => {
    await api.updateBusinessStatus(biz.id, biz.status, !biz.isVerified);
    showMessage(`نشان احراز هویت برای ${biz.name} ${!biz.isVerified ? 'فعال' : 'غیرفعال'} شد.`);
    onRefresh();
  };

  const handleDelete = async (biz: Business) => {
    if (confirm(`آیا از انتقال کسب‌وکار «${biz.name}» به سطل زباله اطمینان دارید؟`)) {
      await api.deleteBusiness(biz.id);
      showMessage(`«${biz.name}» با موفقیت حذف موقت شد.`);
      onRefresh();
    }
  };

  const handleRestore = async (biz: Business) => {
    await api.restoreBusiness(biz.id);
    showMessage(`«${biz.name}» با موفقیت بازیابی شد.`);
    onRefresh();
  };

  const openLocationPickerForBiz = (biz: Business) => {
    setLocTargetBiz({
      id: biz.id,
      name: biz.name,
      lat: biz.lat,
      lng: biz.lng,
    });
    setIsLocModalOpen(true);
  };

  const handleConfirmLocation = async (lat: number, lng: number) => {
    if (locTargetBiz && locTargetBiz.id) {
      await api.updateBusinessCoordinates(locTargetBiz.id, lat, lng);
      showMessage(`موقعیت مکانی «${locTargetBiz.name}» با موفقیت به‌روزرسانی شد.`);
      onRefresh();
    } else {
      // In create form
      setFormData(prev => ({ ...prev, lat, lng }));
    }
  };

  // Filter businesses
  const filtered = businesses.filter(b => {
    const isDel = (b as any).isDeleted === true;
    if (showTrash && !isDel) return false;
    if (!showTrash && isDel) return false;

    if (selectedStatus !== 'all' && b.status !== selectedStatus) return false;
    if (selectedCategory !== 'all' && b.categoryId !== selectedCategory) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return (
        b.name.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q) ||
        (b.managerName && b.managerName.toLowerCase().includes(q)) ||
        b.phone.includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {actionMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{actionMessage}</span>
          </div>
        </div>
      )}

      {/* Top Header & Search Bar */}
      <div className="bg-white dark:bg-[#172640] rounded-3xl p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#10264B] dark:text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#FF8A00]" />
              <span>مدیریت کسب‌وکارها و اصناف ({toPersianDigits(filtered.length)} مورد)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ثبت اصناف جدید، بازبینی مدارک، مدیریت اطلاعات تماس و ویرایش مختصات ماهواره‌ای
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => setShowTrash(!showTrash)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                showTrash 
                  ? 'bg-red-500 text-white' 
                  : 'bg-[#F5F7FC] dark:bg-[#20334F] text-slate-700 dark:text-slate-300 hover:text-red-500 border border-[#E5EAF2] dark:border-[#293B56]'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{showTrash ? 'بازگشت به فهرست فعال' : 'سطل زباله'}</span>
            </button>

            <button
              onClick={openCreateModal}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#FF8A00] hover:bg-[#e67a00] text-white shadow-md shadow-[#FF8A00]/25 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن کسب‌وکار جدید</span>
            </button>
          </div>
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E5EAF2] dark:border-[#293B56]">
          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو بر اساس نام، آدرس یا تلفن..."
              className="w-full text-xs bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl pl-3 pr-9 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
            >
              <option value="all">همه دسته‌بندی‌ها</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full text-xs bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="approved">منتشرشده (تأیید نهایی)</option>
              <option value="pending">در انتظار بررسی</option>
              <option value="rejected">رد شده / غیرفعال</option>
            </select>
          </div>
        </div>
      </div>

      {/* Businesses Table / Cards */}
      <div className="bg-white dark:bg-[#172640] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Building2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-[#10264B] dark:text-white">هیچ موردی یافت نشد</h3>
            <p className="text-xs text-slate-500">معیارهای جستجو یا فیلتر را تغییر دهید.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#F5F7FC] dark:bg-[#111D32] text-slate-500 dark:text-slate-400 border-b border-[#E5EAF2] dark:border-[#293B56] font-bold">
                <tr>
                  <th className="p-4">تصویر و عنوان</th>
                  <th className="p-4">دسته‌بندی و محله</th>
                  <th className="p-4">اطلاعات تماس</th>
                  <th className="p-4">وضعیت انتشار</th>
                  <th className="p-4">احراز هویت</th>
                  <th className="p-4 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#293B56]">
                {filtered.map((biz) => {
                  const isDel = (biz as any).isDeleted === true;
                  return (
                    <tr key={biz.id} className="hover:bg-[#F5F7FC]/70 dark:hover:bg-[#20334F]/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={biz.image}
                            alt={biz.name}
                            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#E5EAF2] dark:border-[#293B56]"
                          />
                          <div className="min-w-0">
                            <span className="font-bold text-sm text-[#10264B] dark:text-white block truncate">
                              {biz.name}
                            </span>
                            <span className="text-[11px] text-slate-500 truncate block">
                              مدیریت: {biz.managerName || 'نامشخص'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">
                          {biz.categoryName}
                        </span>
                        <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-[#FF8A00]" />
                          <span>{biz.neighborhood}</span>
                        </span>
                      </td>

                      <td className="p-4">
                        <a 
                          href={`tel:${biz.phone}`} 
                          className="font-mono font-bold text-emerald-600 dark:text-emerald-400 hover:underline block direction-ltr"
                        >
                          {toPersianDigits(biz.phone)}
                        </a>
                        <span className="text-[11px] text-slate-500 line-clamp-1 max-w-[200px]">
                          {biz.address}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          {biz.status === 'approved' && (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              منتشرشده
                            </span>
                          )}
                          {biz.status === 'pending' && (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                              در انتظار تأیید
                            </span>
                          )}
                          {biz.status === 'rejected' && (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800">
                              رد شده
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => handleToggleVerified(biz)}
                          className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl transition-colors cursor-pointer ${
                            biz.isVerified
                              ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                              : 'bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{biz.isVerified ? 'نشان‌دار رسمی' : 'معمولی'}</span>
                        </button>
                      </td>

                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {isDel ? (
                            <button
                              type="button"
                              onClick={() => handleRestore(biz)}
                              className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                              title="بازیابی کسب‌وکار"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => openLocationPickerForBiz(biz)}
                                className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:text-[#FF8A00] transition-colors"
                                title="ثبت موقعیت روی نقشه"
                              >
                                <MapPin className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditModal(biz)}
                                className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:text-blue-600 transition-colors"
                                title="ویرایش اطلاعات"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>

                              {biz.status === 'pending' && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(biz, 'approved')}
                                  className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 hover:bg-emerald-100 transition-colors"
                                  title="تأیید و انتشار"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDelete(biz)}
                                className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 hover:bg-red-100 transition-colors"
                                title="انتقال به سطل زباله"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Create & Edit Business */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
          <div 
            className="w-full max-w-3xl bg-white dark:bg-[#172640] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-2xl overflow-hidden my-6 text-right max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-[#E5EAF2] dark:border-[#293B56] bg-[#F5F7FC] dark:bg-[#111D32] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FF8A00] text-white flex items-center justify-center shadow-xs">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-[#10264B] dark:text-white">
                    {editingBiz ? `ویرایش کسب‌وکار: ${editingBiz.name}` : 'افزودن کسب‌وکار جدید'}
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    تمامی اطلاعات ثبت‌شده مستقیماً در دیتابیس ماندگار و سایت مشگین‌باما اعمال می‌شود.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-300"
              >
                ✕
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveForm} className="p-6 space-y-5 overflow-y-auto flex-1 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    نام کسب‌وکار / صنف *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: کبابی حاج بیوک"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    دسته‌بندی شغلی *
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    نام مدیر یا صاحب امتیاز
                  </label>
                  <input
                    type="text"
                    value={formData.managerName}
                    onChange={(e) => setFormData({ ...formData, managerName: e.target.value })}
                    placeholder="نام و نام خانوادگی"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    شماره تماس اصلی *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0453252... یا 0914..."
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    شماره همراه / رزرو
                  </label>
                  <input
                    type="text"
                    value={formData.secondaryPhone}
                    onChange={(e) => setFormData({ ...formData, secondaryPhone: e.target.value })}
                    placeholder="0914..."
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    محله یا منطقه شهری
                  </label>
                  <input
                    type="text"
                    value={formData.neighborhood}
                    onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                    placeholder="مثال: خیابان امام یا منطقه پل معلق"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    ساعات کاری
                  </label>
                  <input
                    type="text"
                    value={formData.workingHours}
                    onChange={(e) => setFormData({ ...formData, workingHours: e.target.value })}
                    placeholder="مثال: ۰۹:۰۰ الی ۲۱:۰۰"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  آدرس دقیق پستی *
                </label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="مشگین‌شهر، خیابان..."
                  className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              {/* Geolocation Section */}
              <div className="p-4 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#FF8A00]" />
                    <span>موقعیت جغرافیایی روی نقشه</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setLocTargetBiz({
                        name: formData.name || 'کسب‌وکار جدید',
                        lat: formData.lat,
                        lng: formData.lng,
                      });
                      setIsLocModalOpen(true);
                    }}
                    className="flex items-center gap-1 text-xs font-bold text-white bg-[#10264B] dark:bg-[#FF8A00] hover:opacity-90 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                  >
                    <span>تنظیم روی نقشه تعاملی</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono direction-ltr">
                  <div className="bg-white dark:bg-[#172640] p-2.5 rounded-xl border border-[#E5EAF2] dark:border-[#293B56]">
                    <span className="text-[10px] text-slate-400 block">عرض (Lat):</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{formData.lat}</span>
                  </div>
                  <div className="bg-white dark:bg-[#172640] p-2.5 rounded-xl border border-[#E5EAF2] dark:border-[#293B56]">
                    <span className="text-[10px] text-slate-400 block">طول (Lng):</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{formData.lng}</span>
                  </div>
                </div>
              </div>

              {/* Images Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    تصویر اصلی شاخص (URL)
                  </label>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="https://... یا /uploads/..."
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    گالری تصاویر بیشتر (با کاما جدا کنید)
                  </label>
                  <input
                    type="text"
                    value={formData.galleryStr}
                    onChange={(e) => setFormData({ ...formData, galleryStr: e.target.value })}
                    placeholder="https://image1.jpg, https://image2.jpg"
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  توضیحات و معرفی خدمات مجموعه
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="شرح کامل خدمات، منو، ویژگی‌ها و امکانات رفاهی..."
                  className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              {/* Features & Socials */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    امکانات ویژه (جداشده با کاما)
                  </label>
                  <input
                    type="text"
                    value={formData.featuresStr}
                    onChange={(e) => setFormData({ ...formData, featuresStr: e.target.value })}
                    placeholder="پارکینگ, کارت‌خوان, پیک رایگان"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    صفحه اینستاگرام (بدون @)
                  </label>
                  <input
                    type="text"
                    value={formData.instagram}
                    onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                    placeholder="meshgin_business"
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    وضعیت انتشار
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  >
                    <option value="approved">منتشرشده (فعال در سایت)</option>
                    <option value="pending">در انتظار بررسی</option>
                    <option value="rejected">غیرفعال / تعلیق</option>
                  </select>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-[#E5EAF2] dark:border-[#293B56]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isVerified}
                    onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                    className="w-4 h-4 text-[#FF8A00] rounded"
                  />
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    اعطای نشان احراز هویت رسمی (Verified Badge)
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isOpenNow}
                    onChange={(e) => setFormData({ ...formData, isOpenNow: e.target.checked })}
                    className="w-4 h-4 text-[#FF8A00] rounded"
                  />
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    هم‌اکنون فعال و باز است
                  </span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#E5EAF2] dark:border-[#293B56]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl font-bold text-white bg-[#FF8A00] hover:bg-[#e67a00] shadow-md shadow-[#FF8A00]/25 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'در حال ذخیره‌سازی...' : editingBiz ? 'ذخیره تغییرات' : 'ثبت و انتشار کسب‌وکار'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Location Picker Sub-Modal */}
      {isLocModalOpen && locTargetBiz && (
        <LocationPickerModal
          isOpen={isLocModalOpen}
          initialLat={locTargetBiz.lat}
          initialLng={locTargetBiz.lng}
          title={locTargetBiz.name}
          onConfirm={handleConfirmLocation}
          onClose={() => setIsLocModalOpen(false)}
        />
      )}
    </div>
  );
};
