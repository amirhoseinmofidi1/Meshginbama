import React, { useState } from 'react';
import { 
  Mountain, Plus, Edit2, Trash2, MapPin, 
  CheckCircle2, Search, ExternalLink, Sparkles 
} from 'lucide-react';
import { Attraction } from '../../types';
import { LocationPickerModal } from './LocationPickerModal';
import { api } from '../../utils/apiClient';

interface AdminAttractionsProps {
  attractions: Attraction[];
  onRefresh: () => void;
}

export const AdminAttractions: React.FC<AdminAttractionsProps> = ({
  attractions,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAttr, setEditingAttr] = useState<Attraction | null>(null);

  // Map Picker State
  const [isLocModalOpen, setIsLocModalOpen] = useState(false);
  const [locTitle, setLocTitle] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    category: 'طبیعی' as 'طبیعی' | 'تاریخی' | 'تفریحی' | 'آبگرم',
    image: '',
    description: '',
    fullStory: '',
    address: '',
    lat: 38.3986,
    lng: 47.6744,
    highlightsStr: '',
    bestSeason: 'بهار و تابستان',
  });

  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const openCreateModal = () => {
    setEditingAttr(null);
    setFormData({
      name: '',
      category: 'طبیعی',
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
      description: '',
      fullStory: '',
      address: 'مشگین‌شهر',
      lat: 38.3812,
      lng: 47.6534,
      highlightsStr: 'طبیعت بکر, چشم‌انداز سبلان',
      bestSeason: 'بهار و تابستان (اردیبهشت تا شهریور)',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (attr: Attraction) => {
    setEditingAttr(attr);
    setFormData({
      name: attr.name,
      category: attr.category,
      image: attr.image,
      description: attr.description,
      fullStory: attr.fullStory || '',
      address: attr.address,
      lat: attr.lat,
      lng: attr.lng,
      highlightsStr: attr.highlights ? attr.highlights.join(', ') : '',
      bestSeason: attr.bestSeason || 'بهار و تابستان',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.description.trim()) {
      alert('نام جاذبه و توضیحات آن الزامی هستند.');
      return;
    }

    setSaving(true);
    const highlights = formData.highlightsStr
      ? formData.highlightsStr.split(/[,،]/).map(s => s.trim()).filter(Boolean)
      : [];

    const payload = {
      name: formData.name.trim(),
      category: formData.category,
      image: formData.image.trim(),
      description: formData.description.trim(),
      fullStory: formData.fullStory.trim() || formData.description.trim(),
      address: formData.address.trim(),
      lat: formData.lat,
      lng: formData.lng,
      highlights,
      bestSeason: formData.bestSeason.trim(),
    };

    try {
      if (editingAttr) {
        await api.updateAttraction(editingAttr.id, payload as any);
        showToast('جاذبه گردشگری با موفقیت به‌روزرسانی شد.');
      } else {
        await api.createAttraction(payload as any);
        showToast('جاذبه گردشگری جدید با موفقیت ثبت شد.');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch {
      alert('خطا در ذخیره‌سازی اطلاعات.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (attr: Attraction) => {
    if (confirm(`آیا از حذف جاذبه گردشگری «${attr.name}» اطمینان دارید؟`)) {
      await api.deleteAttraction(attr.id);
      showToast(`«${attr.name}» با موفقیت حذف شد.`);
      onRefresh();
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const filtered = attractions.filter(a => 
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.category.includes(searchQuery)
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
            <Mountain className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>مدیریت جاذبه‌های گردشگری، تاریخی و آبگرم‌ها ({attractions.length} مورد)</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            معرفی مقاصد توریستی، روایت‌های تاریخی، آبگرم‌های معدنی و تنظیم مختصات دقیق روی نقشه
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#FF8A00] hover:bg-[#e67a00] text-white shadow-md shadow-[#FF8A00]/25 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>ثبت جاذبه گردشگری جدید</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="جستجو در جاذبه‌های گردشگری..."
          className="w-full text-xs bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl pl-3 pr-9 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((attr) => (
          <div
            key={attr.id}
            className="bg-white dark:bg-[#172640] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-xs overflow-hidden flex flex-col justify-between group"
          >
            <div>
              <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                <img
                  src={attr.image}
                  alt={attr.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/60 text-white backdrop-blur-md text-[11px] font-bold">
                  {attr.category}
                </span>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-bold text-sm text-[#10264B] dark:text-white line-clamp-1">
                  {attr.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {attr.description}
                </p>
                <div className="text-[11px] text-slate-400 flex items-center gap-1 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#FF8A00]" />
                  <span className="truncate">{attr.address}</span>
                </div>
              </div>
            </div>

            <div className="p-4 pt-2 border-t border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono">
                {attr.lat.toFixed(3)}, {attr.lng.toFixed(3)}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEditModal(attr)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:text-blue-600 transition-colors"
                  title="ویرایش اطلاعات"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(attr)}
                  className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 hover:bg-red-100 transition-colors"
                  title="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Create & Edit Attraction */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
          <div 
            className="w-full max-w-2xl bg-white dark:bg-[#172640] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-2xl overflow-hidden my-6 text-right max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#E5EAF2] dark:border-[#293B56] bg-[#F5F7FC] dark:bg-[#111D32] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mountain className="w-5 h-5 text-[#FF8A00]" />
                <h3 className="font-bold text-base text-[#10264B] dark:text-white">
                  {editingAttr ? `ویرایش جاذبه: ${editingAttr.name}` : 'ثبت جاذبه گردشگری جدید'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-300"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    نام کامل جاذبه گردشگری *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: پل معلق مشگین‌شهر"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    نوع دسته‌بندی
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  >
                    <option value="طبیعی">طبیعی و کوهستانی</option>
                    <option value="تاریخی">تاریخی و میراث فرهنگی</option>
                    <option value="تفریحی">تفریحی و گردشگری</option>
                    <option value="آبگرم">آبگرم‌های معدنی و درمانی</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  آدرس و مسیر دسترسی
                </label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="مشگین‌شهر، جاده کمربندی..."
                  className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              {/* Map Location Row */}
              <div className="p-3.5 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                    مختصات روی نقشه
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    Lat: {formData.lat} · Lng: {formData.lng}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setLocTitle(formData.name || 'جاذبه گردشگری');
                    setIsLocModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#10264B] dark:bg-[#FF8A00] text-white text-xs font-bold"
                >
                  تغییر موقعیت روی نقشه
                </button>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  آدرس تصویر شاخص (URL)
                </label>
                <input
                  type="text"
                  required
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://... یا /uploads/..."
                  className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  توضیح کوتاه و جذاب *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="شرح کوتاه برای کارت گردشگری..."
                  className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  روایت کامل و تاریخچه جاذبه
                </label>
                <textarea
                  rows={4}
                  value={formData.fullStory}
                  onChange={(e) => setFormData({ ...formData, fullStory: e.target.value })}
                  placeholder="روایت مفصل، امکانات، تاریخچه و نکات مهم برای گردشگران..."
                  className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    ویژگی‌های شاخص (جداشده با کاما)
                  </label>
                  <input
                    type="text"
                    value={formData.highlightsStr}
                    onChange={(e) => setFormData({ ...formData, highlightsStr: e.target.value })}
                    placeholder="طول ۳۶۵ متر, زیپ‌لاین, پیست کارتینگ"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    بهترین فصل سفر
                  </label>
                  <input
                    type="text"
                    value={formData.bestSeason}
                    onChange={(e) => setFormData({ ...formData, bestSeason: e.target.value })}
                    placeholder="بهار و تابستان (اردیبهشت تا شهریور)"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-[#E5EAF2] dark:border-[#293B56]">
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
                  className="px-6 py-2.5 rounded-xl font-bold text-white bg-[#FF8A00] hover:bg-[#e67a00] shadow-md shadow-[#FF8A00]/25 transition-colors cursor-pointer"
                >
                  {saving ? 'در حال ذخیره‌سازی...' : 'ذخیره جاذبه گردشگری'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Location Picker Sub-Modal */}
      {isLocModalOpen && (
        <LocationPickerModal
          isOpen={isLocModalOpen}
          initialLat={formData.lat}
          initialLng={formData.lng}
          title={locTitle}
          onConfirm={(lat, lng) => setFormData(prev => ({ ...prev, lat, lng }))}
          onClose={() => setIsLocModalOpen(false)}
        />
      )}
    </div>
  );
};
