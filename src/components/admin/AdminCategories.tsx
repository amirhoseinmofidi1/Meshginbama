import React, { useState } from 'react';
import { 
  Layers, Plus, Edit2, CheckCircle2, Search, 
  ArrowUpDown, Hash, Sparkles 
} from 'lucide-react';
import { Category } from '../../types';
import { toPersianDigits } from '../../utils/persianDate';
import { api } from '../../utils/apiClient';

interface AdminCategoriesProps {
  categories: Category[];
  onRefresh: () => void;
}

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
      if (editingCat) {
        await api.updateCategory(editingCat.id, {
          name: formData.name.trim(),
          slug: formData.slug.trim(),
          iconName: formData.iconName.trim(),
          description: formData.description.trim(),
          sortOrder: Number(formData.sortOrder) || 1,
        } as any);
        showToast('دسته‌بندی با موفقیت به‌روزرسانی شد.');
      } else {
        await api.createCategory({
          name: formData.name.trim(),
          slug: formData.slug.trim(),
          iconName: formData.iconName.trim(),
          description: formData.description.trim(),
          sortOrder: Number(formData.sortOrder) || 1,
        } as any);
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
            ایجاد گروه شغلی جدید، ویرایش عناوین و توضیحات و تنظیم ترتیب چینش در صفحه اصلی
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
            className="bg-white dark:bg-[#172640] rounded-2xl p-4 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-[#FF8A00] transition-colors flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#EDF1F7] dark:bg-[#20334F] text-[#FF8A00] flex items-center justify-center font-bold text-xs">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#10264B] dark:text-white">
                      {cat.name}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">
                      {cat.slug}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => openEditModal(cat)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:text-[#FF8A00] transition-colors"
                  title="ویرایش"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                {cat.description || 'بدون توضیحات ثبت‌شده.'}
              </p>
            </div>

            <div className="pt-2 border-t border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-between text-xs">
              <span className="text-slate-500">
                واحدهای فعال: <strong className="text-[#FF8A00] font-mono">{toPersianDigits(cat.count || 0)}</strong>
              </span>

              <span className="text-[11px] text-slate-400 font-mono">
                اولویت: {toPersianDigits((cat as any).sortOrder || idx + 1)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div 
            className="w-full max-w-lg bg-white dark:bg-[#172640] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-2xl p-6 text-right space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF2] dark:border-[#293B56]">
              <h3 className="font-bold text-base text-[#10264B] dark:text-white">
                {editingCat ? `ویرایش دسته‌بندی: ${editingCat.name}` : 'افزودن دسته‌بندی جدید'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-500"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نام فارسی دسته‌بندی *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="مثال: رستوران و فست‌فود"
                  className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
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
                  className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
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
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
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
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  توضیحات کوتاه
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="توضیح کوتاه در مورد این صنف و مشاغل مربوطه..."
                  className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#E5EAF2] dark:border-[#293B56]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100"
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
