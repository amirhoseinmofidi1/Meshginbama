import React, { useState } from 'react';
import { 
  Building2, Search, Plus, Edit2, Trash2, RotateCcw, 
  MapPin, CheckCircle2, Phone, ExternalLink, 
  ShieldCheck, Eye, Sparkles, Tag, Calendar, 
  ShoppingBag, Utensils, Scissors, Hotel, Stethoscope, 
  Image as ImageIcon, Link2, Copy, Check, AlertCircle, ArrowUpRight
} from 'lucide-react';
import { Business, Category, PromotionInfo, ServicesConfig } from '../../types';
import { toPersianDigits } from '../../utils/persianDate';
import { LocationPickerModal } from './LocationPickerModal';
import { api } from '../../utils/apiClient';

interface AdminBusinessesProps {
  businesses: Business[];
  categories: Category[];
  onRefresh: () => void;
}

// Curated city presets for quick image selection
const BIZ_IMAGE_PRESETS = [
  { label: 'رستوران و کباب', url: '/assets/aistudio/IMG_1470_b065070f.jpeg' },
  { label: 'کافه و نوشیدنی', url: '/assets/aistudio/IMG_1471_6c0e2983.jpeg' },
  { label: 'فروشگاه و بازار', url: '/assets/aistudio/IMG_1472_be960b27.jpeg' },
  { label: 'هتل و اقامتگاه', url: '/assets/aistudio/IMG_1473_25313a7a.jpeg' },
  { label: 'هایپرمارکت', url: '/assets/aistudio/IMG_1474_dde1d335.jpeg' },
  { label: 'پوشاک و مد', url: '/assets/aistudio/IMG_1475_b9e4a38e.jpeg' },
  { label: 'خدمات خودرو', url: '/assets/aistudio/IMG_1476_a4c311a3.jpeg' },
  { label: 'املاک و مسکن', url: '/assets/aistudio/IMG_1477_58318e98.jpeg' },
  { label: 'مطب و درمانگاه', url: '/assets/aistudio/IMG_1478_93a9f832.jpeg' },
  { label: 'داروخانه', url: '/assets/aistudio/IMG_1479_2472a1fd.jpeg' },
];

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
    slug: '',
    categoryId: categories[0]?.id || 'cat-1',
    managerName: '',
    phone: '',
    secondaryPhone: '',
    address: '',
    neighborhood: '',
    description: '',
    image: '',
    gallery: [] as string[],
    newGalleryItem: '',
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

    // Promotion / Offers
    promoActive: false,
    promoTitle: '',
    promoDesc: '',
    promoDiscount: 0,
    promoBadge: 'تخفیف ویژه',
    promoValidUntil: '',

    // Future Services Configuration
    serviceType: 'none' as 'none' | 'medical_appointment' | 'food_ordering' | 'retail_shop' | 'salon_booking' | 'hotel_reservation',
    serviceEnabled: false,
    serviceNote: '',
  });

  const [saving, setSaving] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'info' | 'media' | 'promo' | 'services'>('info');

  const slugify = (text: string) => {
    return text
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9\u0600-\u06FF-]/g, '')
      .replace(/--+/g, '-');
  };

  const openCreateModal = () => {
    setEditingBiz(null);
    setActiveTab('info');
    setFormData({
      name: '',
      slug: '',
      categoryId: categories[0]?.id || 'cat-1',
      managerName: '',
      phone: '',
      secondaryPhone: '',
      address: '',
      neighborhood: 'مرکز شهر (خیابان امام)',
      description: '',
      image: '/assets/aistudio/IMG_1470_b065070f.jpeg',
      gallery: ['/assets/aistudio/IMG_1470_b065070f.jpeg'],
      newGalleryItem: '',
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

      promoActive: false,
      promoTitle: '',
      promoDesc: '',
      promoDiscount: 0,
      promoBadge: 'تخفیف ویژه',
      promoValidUntil: '',

      serviceType: 'none',
      serviceEnabled: false,
      serviceNote: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (biz: Business) => {
    setEditingBiz(biz);
    setActiveTab('info');
    
    // Normalize gallery
    let galleryArr: string[] = [];
    if (biz.gallery && Array.isArray(biz.gallery) && biz.gallery.length > 0) {
      galleryArr = [...biz.gallery];
    } else if (biz.image) {
      galleryArr = [biz.image];
    }

    setFormData({
      name: biz.name,
      slug: biz.slug || slugify(biz.name),
      categoryId: biz.categoryId,
      managerName: biz.managerName || '',
      phone: biz.phone,
      secondaryPhone: biz.secondaryPhone || '',
      address: biz.address,
      neighborhood: biz.neighborhood || '',
      description: biz.description,
      image: biz.image,
      gallery: galleryArr,
      newGalleryItem: '',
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

      promoActive: !!biz.promotion?.isActive,
      promoTitle: biz.promotion?.title || '',
      promoDesc: biz.promotion?.description || '',
      promoDiscount: biz.promotion?.discountPercent || 0,
      promoBadge: biz.promotion?.badgeText || 'تخفیف ویژه',
      promoValidUntil: biz.promotion?.validUntil || '',

      serviceType: biz.servicesConfig?.type || 'none',
      serviceEnabled: !!biz.servicesConfig?.enabled,
      serviceNote: biz.servicesConfig?.bookingNote || '',
    });
    setIsModalOpen(true);
  };

  // Check slug uniqueness
  const currentCleanSlug = formData.slug.trim().toLowerCase();
  const slugConflictBiz = currentCleanSlug
    ? businesses.find(b => b.slug?.toLowerCase() === currentCleanSlug && b.id !== editingBiz?.id)
    : null;

  const handleAddGalleryItem = () => {
    if (!formData.newGalleryItem.trim()) return;
    const item = formData.newGalleryItem.trim();
    if (!formData.gallery.includes(item)) {
      setFormData(prev => ({
        ...prev,
        gallery: [...prev.gallery, item],
        newGalleryItem: '',
      }));
    } else {
      setFormData(prev => ({ ...prev, newGalleryItem: '' }));
    }
  };

  const handleRemoveGalleryItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index),
    }));
  };

  const handleSetPrimaryImage = (url: string) => {
    setFormData(prev => ({
      ...prev,
      image: url,
    }));
    showMessage('تصویر شاخص تغییر کرد.');
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      alert('لطفاً نام کسب‌وکار، شماره تماس و آدرس را وارد فرمایید.');
      return;
    }

    if (slugConflictBiz) {
      alert(`شناسه «${formData.slug}» تکراری است و قبلاً برای کسب‌وکار «${slugConflictBiz.name}» استفاده شده است.`);
      return;
    }

    setSaving(true);
    const cat = categories.find(c => c.id === formData.categoryId);
    const categoryName = cat ? cat.name : 'سایر مشاغل';
    
    // Determine slug
    let finalSlug = formData.slug.trim();
    if (!finalSlug) {
      finalSlug = slugify(formData.name) || `biz-${Date.now().toString().slice(-6)}`;
    }

    const features = formData.featuresStr
      ? formData.featuresStr.split(/[,،]/).map(s => s.trim()).filter(Boolean)
      : [];

    // Ensure gallery has at least main image
    let finalGallery = formData.gallery.filter(Boolean);
    if (finalGallery.length === 0 && formData.image) {
      finalGallery = [formData.image];
    } else if (formData.image && !finalGallery.includes(formData.image)) {
      finalGallery = [formData.image, ...finalGallery];
    }

    // Prepare Promotion object
    const promotion: PromotionInfo | undefined = formData.promoActive ? {
      isActive: true,
      title: formData.promoTitle.trim() || 'پیشنهاد ویژه این کسب‌وکار',
      description: formData.promoDesc.trim() || undefined,
      discountPercent: Number(formData.promoDiscount) || undefined,
      badgeText: formData.promoBadge.trim() || 'تخفیف ویژه',
      validUntil: formData.promoValidUntil.trim() || undefined,
    } : { isActive: false, title: '' };

    // Prepare ServicesConfig object
    const servicesConfig: ServicesConfig | undefined = formData.serviceEnabled && formData.serviceType !== 'none' ? {
      type: formData.serviceType,
      enabled: true,
      title: getServiceName(formData.serviceType),
      bookingNote: formData.serviceNote.trim() || undefined,
    } : { type: 'none', enabled: false };

    const payload: Partial<Business> = {
      name: formData.name.trim(),
      slug: finalSlug,
      categoryId: formData.categoryId,
      categoryName,
      managerName: formData.managerName.trim() || undefined,
      phone: formData.phone.trim(),
      secondaryPhone: formData.secondaryPhone.trim() || undefined,
      address: formData.address.trim(),
      neighborhood: formData.neighborhood.trim() || 'مشگین‌شهر',
      description: formData.description.trim() || `کسب‌وکار معتبر ${formData.name} در مشگین‌شهر.`,
      image: formData.image.trim() || '/assets/aistudio/IMG_1470_b065070f.jpeg',
      gallery: finalGallery,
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
      promotion,
      servicesConfig,
    };

    try {
      if (editingBiz) {
        const res = await api.updateBusiness(editingBiz.id, payload);
        if (res.success) {
          showMessage('کسب‌وکار با موفقیت ویرایش شد.');
        } else {
          alert(res.error || 'خطا در ویرایش کسب‌وکار.');
          return;
        }
      } else {
        const res = await api.createBusiness({
          ...payload,
          isSampleData: false,
        });
        if (res.success) {
          showMessage('کسب‌وکار جدید با موفقیت ثبت شد.');
        } else {
          alert(res.error || 'خطا در ثبت کسب‌وکار.');
          return;
        }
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

  const getServiceName = (type: string) => {
    switch (type) {
      case 'medical_appointment': return 'نوبت‌دهی آنلاین مطب و پزشک';
      case 'food_ordering': return 'سفارش آنلاین منوی غذا';
      case 'retail_shop': return 'فروشگاه آنلاین محصولات';
      case 'salon_booking': return 'رزرو آنلاین سالن زیبایی';
      case 'hotel_reservation': return 'رزرو آنلاین اقامتگاه و هتل';
      default: return 'سرویس عمومی';
    }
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
        (b.slug && b.slug.toLowerCase().includes(q)) ||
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
              <span>مدیریت کسب‌وکارها، صفحات اختصاصی و تبلیغات ({toPersianDigits(filtered.length)} مورد)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              مدیریت آدرس یکتا (Slug)، تصاویر شاخص و گالری، پیشنهادات تخفیف‌دار و زیرساخت نوبت‌دهی و فروش آنلاین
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
              <span>{showTrash ? 'فهرست فعال' : 'سطل زباله'}</span>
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
              placeholder="جستجو در نام، آدرس، تلفن یا شناسه..."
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
                  <th className="p-4">تصویر، عنوان و آدرس یکتا</th>
                  <th className="p-4">دسته‌بندی و ویژگی‌ها</th>
                  <th className="p-4">اطلاعات تماس</th>
                  <th className="p-4">وضعیت انتشار</th>
                  <th className="p-4">احراز هویت</th>
                  <th className="p-4 text-center">صفحه و عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#293B56]">
                {filtered.map((biz) => {
                  const isDel = (biz as any).isDeleted === true;
                  const bizSlug = biz.slug || biz.id;
                  const hasPromo = biz.promotion?.isActive;
                  const hasService = biz.servicesConfig?.enabled && biz.servicesConfig?.type !== 'none';

                  return (
                    <tr key={biz.id} className="hover:bg-[#F5F7FC]/70 dark:hover:bg-[#20334F]/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={biz.image}
                            alt={biz.name}
                            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#E5EAF2] dark:border-[#293B56]"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/assets/aistudio/IMG_1470_b065070f.jpeg';
                            }}
                          />
                          <div className="min-w-0">
                            <span className="font-bold text-sm text-[#10264B] dark:text-white block truncate">
                              {biz.name}
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[11px] font-mono text-slate-500 truncate block">
                                /business/{bizSlug}
                              </span>
                              {hasPromo && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                                  <Sparkles className="w-2.5 h-2.5" />
                                  <span>تخفیف</span>
                                </span>
                              )}
                              {hasService && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                                  <Tag className="w-2.5 h-2.5" />
                                  <span>خدمت آنلاین</span>
                                </span>
                              )}
                            </div>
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
                          {/* Direct view link */}
                          <a
                            href={`/business/${bizSlug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition-colors"
                            title="مشاهده صفحه عمومی اختصاصی کسب‌وکار"
                          >
                            <Eye className="w-4 h-4" />
                          </a>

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
                                title="ویرایش کامل اطلاعات و تبلیغات"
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
            className="w-full max-w-4xl bg-white dark:bg-[#172640] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-2xl overflow-hidden my-6 text-right max-h-[92vh] flex flex-col"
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
                    {editingBiz ? `ویرایش کسب‌وکار: ${editingBiz.name}` : 'افزودن کسب‌وکار جدید با صفحه اختصاصی'}
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    تمامی اطلاعات ثبت‌شده مستقیماً در دیتابیس Cloudflare D1 و صفحه اختصاصی اعمال می‌شود.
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

            {/* Modal Tabs Bar */}
            <div className="px-6 pt-3 border-b border-[#E5EAF2] dark:border-[#293B56] flex items-center gap-2 bg-slate-50/50 dark:bg-[#142036]">
              <button
                type="button"
                onClick={() => setActiveTab('info')}
                className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'info'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                اطلاعات اصلی و آدرس یکتا
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('media')}
                className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'media'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>تصویر اصلی و گالری ({toPersianDigits(formData.gallery.length)})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('promo')}
                className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'promo'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>تبلیغات و پیشنهادات ویژه {formData.promoActive && '•'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'services'
                    ? 'border-[#FF8A00] text-[#FF8A00]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                <span>خدمات تخصصی آنلاین {formData.serviceEnabled && '•'}</span>
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveForm} className="p-6 space-y-5 overflow-y-auto flex-1 text-xs sm:text-sm">
              
              {/* TAB 1: INFO & SLUG */}
              {activeTab === 'info' && (
                <div className="space-y-4">
                  {/* Name and Category */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        نام کسب‌وکار / صنف *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData(prev => ({
                            ...prev,
                            name: val,
                            slug: prev.slug ? prev.slug : slugify(val),
                          }));
                        }}
                        placeholder="مثال: رستوران سنتی شیخ صفی"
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

                  {/* Dedicated Slug Configuration Box */}
                  <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/60 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="block font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs">
                        <Link2 className="w-4 h-4 text-[#FF8A00]" />
                        <span>آدرس اختصاصی و شناسه یکتا (Slug)</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, slug: slugify(prev.name) }))}
                        className="text-[11px] font-bold text-[#FF8A00] hover:underline cursor-pointer"
                      >
                        تولید خودکار از نام
                      </button>
                    </div>

                    <div className="relative">
                      <div className="flex items-center bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl overflow-hidden focus-within:border-[#FF8A00]">
                        <span className="px-3 py-2.5 text-slate-400 font-mono text-xs bg-slate-100 dark:bg-slate-800 border-l border-[#E5EAF2] dark:border-[#293B56] select-none direction-ltr">
                          https://meshginbama.ir/business/
                        </span>
                        <input
                          type="text"
                          value={formData.slug}
                          onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                          placeholder="restaurant-sheikh-safi"
                          className="flex-1 font-mono text-xs px-3 py-2.5 text-slate-900 dark:text-white bg-transparent focus:outline-none direction-ltr"
                        />
                      </div>
                    </div>

                    {/* Uniqueness feedback */}
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      {slugConflictBiz ? (
                        <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 font-bold">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>این آدرس قبلاً برای کسب‌وکار «{slugConflictBiz.name}» ثبت شده است و یکتا نیست.</span>
                        </div>
                      ) : formData.slug ? (
                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>آدرس یکتا و معتبر است. صفحه کسب‌وکار در این آدرس قرار خواهد گرفت.</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">
                          در صورت خالی ماندن، شناسه به صورت خودکار از نام کسب‌وکار ساخته می‌شود.
                        </span>
                      )}

                      {editingBiz && (
                        <a
                          href={`/business/${editingBiz.slug || editingBiz.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-bold hover:underline"
                        >
                          <span>پیش‌نمایش صفحه</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Manager and Phones */}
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

                  {/* Neighborhood and Hours */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        محله یا منطقه شهری
                      </label>
                      <input
                        type="text"
                        value={formData.neighborhood}
                        onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                        placeholder="مثال: میدان نماز یا بلوار پل معلق"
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

                  {/* Exact Address */}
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
                        <span>موقعیت جغرافیایی روی نقشه ماهواره‌ای</span>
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
                        <span>انتخاب و تصحیح روی نقشه تعاملی</span>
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

                  {/* Description */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      توضیحات و معرفی خدمات مجموعه
                    </label>
                    <textarea
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="شرح کامل خدمات، کیفیت محصولات، سابقه فعالیت و ویژگی‌های متمایز..."
                      className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                    />
                  </div>

                  {/* Socials & Features */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        امکانات رفاهی (جداشده با کاما)
                      </label>
                      <input
                        type="text"
                        value={formData.featuresStr}
                        onChange={(e) => setFormData({ ...formData, featuresStr: e.target.value })}
                        placeholder="پارکینگ, کارت‌خوان, اینترنت رایگان"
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
                        وب‌سایت اختصاصی
                      </label>
                      <input
                        type="text"
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        placeholder="https://example.ir"
                        className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                      />
                    </div>
                  </div>

                  {/* Status & Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E5EAF2] dark:border-[#293B56]">
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.isVerified}
                          onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                          className="w-4 h-4 text-[#FF8A00] rounded"
                        />
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          نشان احراز هویت رسمی (Verified)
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

                    <div>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                        className="bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                      >
                        <option value="approved">وضعیت: منتشرشده (فعال در سایت)</option>
                        <option value="pending">وضعیت: در انتظار بررسی</option>
                        <option value="rejected">وضعیت: غیرفعال / تعلیق</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: MEDIA & GALLERY */}
              {activeTab === 'media' && (
                <div className="space-y-6">
                  {/* Primary Image Card */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#111D32] border border-[#E5EAF2] dark:border-[#293B56] space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs">
                        <ImageIcon className="w-4 h-4 text-[#FF8A00]" />
                        <span>تصویر شاخص اصلی (کاور کارت و سربرگ صفحه)</span>
                      </label>
                      <span className="text-[11px] text-slate-400">
                        بهترین ابعاد: ۱۶:۹ یا ۴:۳ افقی با کیفیت مناسب
                      </span>
                    </div>

                    {/* Preview + Input */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                      <div className="relative h-32 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
                        {formData.image ? (
                          <img
                            src={formData.image}
                            alt="پیش‌نمایش تصویر شاخص"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/assets/aistudio/IMG_1470_b065070f.jpeg';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                            <ImageIcon className="w-6 h-6 opacity-40 mb-1" />
                            <span>بدون تصویر</span>
                          </div>
                        )}
                        <span className="absolute bottom-1 right-1 px-2 py-0.5 rounded text-[10px] font-bold bg-black/60 text-white backdrop-blur-xs">
                          تصویر شاخص اصلی
                        </span>
                      </div>

                      <div className="sm:col-span-2 space-y-2">
                        <input
                          type="text"
                          value={formData.image}
                          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                          placeholder="آدرس اینترنتی تصویر اصلی (URL مستقیم یا مسیر لوکال)..."
                          className="w-full font-mono text-xs text-left bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                        />
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          می‌توانید از تصاویر آماده زیر انتخاب کنید یا لینک مستقیم تصویر دلخواه را قرار دهید.
                        </p>
                      </div>
                    </div>

                    {/* Quick City Presets */}
                    <div>
                      <span className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#FF8A00]" />
                        <span>تصاویر آماده متناسب با اصناف مشگین‌شهر:</span>
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-h-36 overflow-y-auto p-1 bg-white/60 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                        {BIZ_IMAGE_PRESETS.map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSetPrimaryImage(preset.url)}
                            className={`p-1.5 rounded-xl border text-right transition flex flex-col items-center text-[10px] cursor-pointer ${
                              formData.image === preset.url
                                ? 'border-[#FF8A00] bg-[#FF8A00]/10 text-[#FF8A00] font-bold'
                                : 'border-transparent hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <img src={preset.url} alt={preset.label} className="w-16 h-10 object-cover rounded-lg mb-1" />
                            <span className="truncate w-full text-center">{preset.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Business Gallery Management (business_media) */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#111D32] border border-[#E5EAF2] dark:border-[#293B56] space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs">
                          <ImageIcon className="w-4 h-4 text-[#FF8A00]" />
                          <span>گالری تصاویر اختصاصی کسب‌وکار ({toPersianDigits(formData.gallery.length)} تصویر)</span>
                        </label>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          تصاویر محیط، فضای داخلی، منو یا نمونه محصولات برای نمایش در صفحه اختصاصی
                        </p>
                      </div>
                    </div>

                    {/* Add URL to Gallery */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.newGalleryItem}
                        onChange={(e) => setFormData({ ...formData, newGalleryItem: e.target.value })}
                        placeholder="آدرس اینترنتی تصویر جدید را برای افزودن به گالری وارد کنید..."
                        className="flex-1 font-mono text-xs text-left bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                      />
                      <button
                        type="button"
                        onClick={handleAddGalleryItem}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FF8A00] text-white hover:bg-[#e67a00] transition-colors cursor-pointer shrink-0"
                      >
                        افزودن به گالری
                      </button>
                    </div>

                    {/* Gallery Grid */}
                    {formData.gallery.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 bg-white dark:bg-[#172640] rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                        <span className="text-xs">هنوز تصویری در گالری ثبت نشده است. تصویر اصلی به عنوان گالری استفاده خواهد شد.</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {formData.gallery.map((imgUrl, idx) => (
                          <div 
                            key={idx}
                            className={`group relative rounded-xl overflow-hidden border bg-white dark:bg-[#172640] shadow-xs ${
                              formData.image === imgUrl ? 'border-[#FF8A00] ring-2 ring-[#FF8A00]/20' : 'border-[#E5EAF2] dark:border-[#293B56]'
                            }`}
                          >
                            <img
                              src={imgUrl}
                              alt={`گالری ${idx + 1}`}
                              className="w-full h-24 object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/assets/aistudio/IMG_1470_b065070f.jpeg';
                              }}
                            />
                            
                            {formData.image === imgUrl && (
                              <span className="absolute top-1.5 right-1.5 bg-[#FF8A00] text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                                تصویر شاخص
                              </span>
                            )}

                            {/* Hover Actions */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-2">
                              {formData.image !== imgUrl && (
                                <button
                                  type="button"
                                  onClick={() => handleSetPrimaryImage(imgUrl)}
                                  className="text-[10px] font-bold text-white bg-slate-800 hover:bg-[#FF8A00] px-2 py-1 rounded transition cursor-pointer"
                                >
                                  انتخاب به عنوان شاخص
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveGalleryItem(idx)}
                                className="text-[10px] font-bold text-red-200 hover:text-white bg-red-600/80 hover:bg-red-600 px-2 py-1 rounded transition cursor-pointer flex items-center gap-1"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>حذف از گالری</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: PROMOTION & OFFERS */}
              {activeTab === 'promo' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        <div>
                          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                            بنر تخفیف، تبلیغات و پیشنهاد ویژه
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            این بخش به عنوان یک کارت برجسته در بالای صفحه اختصاصی کسب‌وکار و بر روی کارت آن نمایش داده می‌شود.
                          </p>
                        </div>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.promoActive}
                          onChange={(e) => setFormData({ ...formData, promoActive: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF8A00]"></div>
                        <span className="mr-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                          {formData.promoActive ? 'فعال' : 'غیرفعال'}
                        </span>
                      </label>
                    </div>

                    {formData.promoActive && (
                      <div className="space-y-4 pt-3 border-t border-amber-200 dark:border-amber-800 animate-in fade-in duration-200">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                              عنوان پیشنهاد یا کمپین تبلیغاتی *
                            </label>
                            <input
                              type="text"
                              value={formData.promoTitle}
                              onChange={(e) => setFormData({ ...formData, promoTitle: e.target.value })}
                              placeholder="مثال: ۲۰٪ تخفیف ویژه مشتریان مشگین‌باما"
                              className="w-full bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                                درصد تخفیف (عددی)
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={formData.promoDiscount}
                                onChange={(e) => setFormData({ ...formData, promoDiscount: Number(e.target.value) })}
                                placeholder="20"
                                className="w-full font-mono text-left bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                                متن برچسب ویژه
                              </label>
                              <input
                                type="text"
                                value={formData.promoBadge}
                                onChange={(e) => setFormData({ ...formData, promoBadge: e.target.value })}
                                placeholder="تخفیف ویژه"
                                className="w-full bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                              متن توضیحات و شرایط تخفیف
                            </label>
                            <input
                              type="text"
                              value={formData.promoDesc}
                              onChange={(e) => setFormData({ ...formData, promoDesc: e.target.value })}
                              placeholder="مثال: با مراجعه حضوری و ذکر نام سامانه مشگین‌باما از تخفیف بهره‌مند شوید."
                              className="w-full bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                              مهلت اعتبار پیشنهاد
                            </label>
                            <input
                              type="text"
                              value={formData.promoValidUntil}
                              onChange={(e) => setFormData({ ...formData, promoValidUntil: e.target.value })}
                              placeholder="مثال: تا پایان ماه یا پایان فصل"
                              className="w-full bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                            />
                          </div>
                        </div>

                        {/* Live Offer Preview Card */}
                        <div className="p-3 bg-white dark:bg-[#172640] rounded-xl border border-amber-300 dark:border-amber-700 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="w-10 h-10 rounded-lg bg-amber-500 text-white font-black text-sm flex items-center justify-center shadow-xs">
                              {formData.promoDiscount ? `%${toPersianDigits(formData.promoDiscount)}` : 'ویژه'}
                            </span>
                            <div>
                              <span className="font-bold text-xs text-slate-900 dark:text-white block">
                                {formData.promoTitle || 'عنوان پیشنهاد تخفیف'}
                              </span>
                              <span className="text-[11px] text-slate-500 block">
                                {formData.promoDesc || 'توضیحات و شرایط پیشنهاد...'}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
                            {formData.promoBadge || 'پیشنهاد داغ'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: SERVICES EXPANSION */}
              {activeTab === 'services' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Tag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <div>
                          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                            ساختار توسعه خدمات آنلاین و تخصصی اصناف
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            زیرساخت اختصاصی نوبت‌دهی آنلاین پزشکان، سفارش آنلاین غذا، فروش کالا یا رزرو خدمات
                          </p>
                        </div>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.serviceEnabled}
                          onChange={(e) => setFormData({ ...formData, serviceEnabled: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF8A00]"></div>
                        <span className="mr-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                          {formData.serviceEnabled ? 'فعال' : 'غیرفعال'}
                        </span>
                      </label>
                    </div>

                    {formData.serviceEnabled && (
                      <div className="space-y-4 pt-3 border-t border-blue-200 dark:border-blue-800 animate-in fade-in duration-200">
                        <div>
                          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                            نوع خدمت تخصصی صنف
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {[
                              { id: 'medical_appointment', label: 'نوبت‌دهی آنلاین پزشکان و مطب', icon: Stethoscope },
                              { id: 'food_ordering', label: 'سفارش آنلاین منوی رستوران و کافه', icon: Utensils },
                              { id: 'retail_shop', label: 'فروشگاه آنلاین کالا و محصولات', icon: ShoppingBag },
                              { id: 'salon_booking', label: 'رزرو نوبت سالن زیبایی و آرایشگاه', icon: Scissors },
                              { id: 'hotel_reservation', label: 'رزرو اقامتگاه، هتل و سوئیت', icon: Hotel },
                            ].map((srv) => {
                              const SrvIcon = srv.icon;
                              const isSelected = formData.serviceType === srv.id;
                              return (
                                <button
                                  key={srv.id}
                                  type="button"
                                  onClick={() => setFormData({ ...formData, serviceType: srv.id as any })}
                                  className={`p-3 rounded-xl border text-right transition flex items-center gap-2.5 cursor-pointer ${
                                    isSelected
                                      ? 'border-[#FF8A00] bg-white dark:bg-[#172640] text-[#FF8A00] font-bold shadow-xs'
                                      : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                                  }`}
                                >
                                  <SrvIcon className="w-4 h-4 shrink-0 text-[#FF8A00]" />
                                  <span className="text-xs">{srv.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                            راهنما و توضیحات نوبت‌دهی / سفارش آنلاین
                          </label>
                          <textarea
                            rows={2}
                            value={formData.serviceNote}
                            onChange={(e) => setFormData({ ...formData, serviceNote: e.target.value })}
                            placeholder="مثال: نوبت‌دهی روزهای زوج از ساعت ۱۶ با هماهنگی قبلی / سفارش تلفنی غذا همراه با پیک سریع..."
                            className="w-full bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="pt-4 flex items-center justify-between border-t border-[#E5EAF2] dark:border-[#293B56]">
                <div className="text-xs text-slate-500">
                  {editingBiz ? (
                    <span>در حال ویرایش شناسه: <code className="font-mono text-slate-700 dark:text-slate-300">{editingBiz.id}</code></span>
                  ) : (
                    <span>کسب‌وکار جدید پس از ذخیره مستقیماً در صفحه اختصاصی قابل مشاهده خواهد بود.</span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    انصراف
                  </button>

                  <button
                    type="submit"
                    disabled={saving || !!slugConflictBiz}
                    className="px-6 py-2.5 rounded-xl font-bold text-white bg-[#FF8A00] hover:bg-[#e67a00] shadow-md shadow-[#FF8A00]/25 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {saving ? 'در حال ذخیره‌سازی...' : editingBiz ? 'ذخیره تغییرات کسب‌وکار' : 'ثبت و انتشار کسب‌وکار'}
                  </button>
                </div>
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
