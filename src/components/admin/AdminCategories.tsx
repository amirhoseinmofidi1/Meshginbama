import React, { useState } from 'react';
import { 
  Layers, Plus, Edit2, CheckCircle2, Search, 
  ImageIcon, Trash2, ExternalLink, Sparkles, HelpCircle, Eye
} from 'lucide-react';
import { Category } from '../../types';
import { toPersianDigits } from '../../utils/persianDate';
import { api } from '../../utils/apiClient';

interface AdminCategoriesProps {
  categories: Category[];
  onRefresh: () => void;
}

// Curated 3D and photography presets for city categories
const CATEGORY_PRESETS = [
  { label: 'رستوران و غذاخوری', slug: 'restaurants', url: '/assets/aistudio/IMG_1470_b065070f.jpeg' },
  { label: 'کافی‌شاپ و قنادی', slug: 'cafes', url: '/assets/aistudio/IMG_1471_6c0e2983.jpeg' },
  { label: 'فروشگاه و بازار', slug: 'shops', url: '/assets/aistudio/IMG_1472_be960b27.jpeg' },
  { label: 'هتل و اقامتگاه', slug: 'hotels', url: '/assets/aistudio/IMG_1473_25313a7a.jpeg' },
  { label: 'سوپرمارکت و هایپر', slug: 'supermarkets', url: '/assets/aistudio/IMG_1474_dde1d335.jpeg' },
  { label: 'پوشاک و مد', slug: 'fashion', url: '/assets/aistudio/IMG_1475_b9e4a38e.jpeg' },
  { label: 'خدمات خودرو و مکانیکی', slug: 'automotive', url: '/assets/aistudio/IMG_1476_a4c311a3.jpeg' },
  { label: 'املاک و مستغلات', slug: 'real-estate', url: '/assets/aistudio/IMG_1477_58318e98.jpeg' },
  { label: 'پزشکی و سلامت', slug: 'medical', url: '/assets/aistudio/IMG_1478_93a9f832.jpeg' },
  { label: 'داروخانه و بهداشت', slug: 'pharmacy', url: '/assets/aistudio/IMG_1479_2472a1fd.jpeg' },
  { label: 'زیبایی و آرایشی', slug: 'beauty', url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80' },
  { label: 'ساختمان و ابزار', slug: 'construction', url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80' },
  { label: 'خدمات فنی و تاسیسات', slug: 'repairs', url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=900&q=80' },
  { label: 'آموزش و پژوهش', slug: 'education', url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80' },
  { label: 'سوغات و صنایع دستی', slug: 'souvenirs', url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80' },
];

export const AdminCategories: React.FC<AdminCategoriesProps> = ({
  categories,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    iconName: 'Layers',
    description: '',
    sortOrder: 1,
    imageUrl: '',
  });

  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const openCreateModal = () => {
    setEditingCat(null);
    setFormData({
      name: '',
      slug: '',
      iconName: 'Layers',
      description: '',
      sortOrder: categories.length + 1,
      imageUrl: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCat(cat);
    setFormData({
      name: cat.name,
      slug: cat.slug,
      iconName: cat.iconName || 'Layers',
      description: cat.description || '',
      sortOrder: (cat as any).sortOrder || 1,
      imageUrl: cat.imageUrl || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.slug.trim()) {
      alert('نام و شناسه انگلیسی دسته‌بندی الزامی هستند.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        iconName: formData.iconName.trim(),
        description: formData.description.trim(),
        sortOrder: Number(formData.sortOrder) || 1,
        imageUrl: formData.imageUrl ? formData.imageUrl.trim() : null,
      };

      if (editingCat) {
        await api.updateCategory(editingCat.id, payload as any);
        showToast('دسته‌بندی با موفقیت به‌روزرسانی شد.');
      } else {
        await api.createCategory(payload as any);
        showToast('دسته‌بندی جدید با موفقیت ایجاد شد.');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch {
      alert('خطا در ذخیره اطلاعات دسته‌بندی.');
    } finally {
      setSaving(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const filtered = categories.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast */}
      {toastMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white dark:bg-[#172640] rounded-3xl p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-black text-[#10264B] dark:text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#FF8A00]" />
            <span>مدیریت دسته‌بندی‌های مشاغل و اصناف ({toPersianDigits(categories.length)} دسته)</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            ایجاد گروه شغلی جدید، مدیریت تصویر اختصاصی، ویرایش عناوین و توضیحات و تنظیم ترتیب چینش
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#FF8A00] hover:bg-[#e67a00] text-white shadow-md shadow-[#FF8A00]/25 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>ایجاد دسته‌بندی جدید</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="جستجو در دسته‌بندی‌ها..."
          className="w-full text-xs bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl pl-3 pr-9 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((cat, idx) => (
          <div
            key={cat.id}
            className="bg-white dark:bg-[#172640] rounded-2xl overflow-hidden border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-[#FF8A00] transition-colors flex flex-col justify-between"
          >
            {/* Category Card Header with Image */}
            <div className="relative h-28 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              {cat.imageUrl ? (
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400 bg-slate-100 dark:bg-slate-800/80">
                  <ImageIcon className="w-6 h-6 opacity-40" />
                  <span className="text-[10px]">بدون تصویر اختصاصی</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              
              <div className="absolute bottom-2.5 right-3 left-3 flex items-center justify-between text-white">
                <span className="text-xs font-bold truncate drop-shadow-sm">{cat.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-black/40 backdrop-blur-xs rounded-full">
                  {cat.slug}
                </span>
              </div>
            </div>

            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    آیکون: <code className="text-[#FF8A00] font-mono">{cat.iconName || 'Layers'}</code>
                  </span>

                  <div className="flex items-center gap-1">
                    <a
                      href={`/category/${cat.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition-colors"
                      title="مشاهده صفحه عمومی دسته‌بندی"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => openEditModal(cat)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:text-[#FF8A00] transition-colors"
                      title="ویرایش و مدیریت تصویر"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {cat.description || 'بدون توضیحات ثبت‌شده.'}
                </p>
              </div>

              <div className="pt-2.5 border-t border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  واحدهای فعال: <strong className="text-[#FF8A00] font-mono">{toPersianDigits(cat.count || 0)}</strong>
                </span>

                <span className="text-[11px] text-slate-400 font-mono">
                  اولویت: {toPersianDigits((cat as any).sortOrder || idx + 1)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div 
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#172640] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-2xl p-6 text-right space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF2] dark:border-[#293B56]">
              <h3 className="font-bold text-base text-[#10264B] dark:text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#FF8A00]" />
                <span>{editingCat ? `ویرایش دسته‌بندی: ${editingCat.name}` : 'افزودن دسته‌بندی جدید'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    نام فارسی دسته‌بندی *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: رستوران و غذاخوری"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    شناسه انگلیسی یکتا (Slug) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="مثال: restaurants"
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              {/* IMAGE MANAGEMENT SECTION */}
              <div className="p-3.5 bg-slate-50 dark:bg-[#111D32] rounded-2xl border border-[#E5EAF2] dark:border-[#293B56] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs">
                    <ImageIcon className="w-4 h-4 text-[#FF8A00]" />
                    <span>تصویر اختصاصی دسته‌بندی</span>
                  </label>
                  {formData.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, imageUrl: '' })}
                      className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 font-bold transition"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>حذف تصویر</span>
                    </button>
                  )}
                </div>

                {/* Live Image Preview */}
                <div className="relative h-32 w-full rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 flex items-center justify-center">
                  {formData.imageUrl ? (
                    <img
                      src={formData.imageUrl}
                      alt="پیش‌نمایش تصویر"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80';
                      }}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1 text-slate-400">
                      <ImageIcon className="w-8 h-8 opacity-40" />
                      <span className="text-xs">پیش‌نمایش تصویر (در حال حاضر تصویری ثبت نشده است)</span>
                    </div>
                  )}
                </div>

                {/* Direct URL input */}
                <div>
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="آدرس اینترنتی تصویر (URL مستقیم یا مسیر داخلی مانند /assets/...)"
                    className="w-full text-xs font-mono text-left bg-white dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    تصاویر به شکل آدرس URL معتبر ثبت می‌شوند (بدون وابستگی به فضای R2).
                  </p>
                </div>

                {/* Quick Presets Picker */}
                <div>
                  <span className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#FF8A00]" />
                    <span>یا یکی از تصاویر آماده شهری را انتخاب کنید:</span>
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 max-h-32 overflow-y-auto p-1 bg-white/60 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                    {CATEGORY_PRESETS.map((preset) => (
                      <button
                        key={preset.slug}
                        type="button"
                        onClick={() => setFormData({ ...formData, imageUrl: preset.url })}
                        className={`p-1 rounded-lg border text-right transition flex flex-col items-center text-[10px] cursor-pointer ${
                          formData.imageUrl === preset.url
                            ? 'border-[#FF8A00] bg-[#FF8A00]/10 text-[#FF8A00] font-bold'
                            : 'border-transparent hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <img src={preset.url} alt={preset.label} className="w-10 h-7 object-cover rounded-md mb-0.5" />
                        <span className="truncate w-full text-center">{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    نام آیکون (Lucide)
                  </label>
                  <input
                    type="text"
                    value={formData.iconName}
                    onChange={(e) => setFormData({ ...formData, iconName: e.target.value })}
                    placeholder="UtensilsCrossed"
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    اولویت نمایش (ترتیب)
                  </label>
                  <input
                    type="number"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) })}
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  توضیحات معرفی دسته‌بندی
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="توضیح کوتاه و جذاب در مورد این صنف و مشاغل مربوطه..."
                  className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#E5EAF2] dark:border-[#293B56]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl font-bold text-white bg-[#FF8A00] hover:bg-[#e67a00] shadow-md shadow-[#FF8A00]/25 transition-colors cursor-pointer"
                >
                  {saving ? 'در حال ذخیره...' : 'ذخیره دسته‌بندی'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
