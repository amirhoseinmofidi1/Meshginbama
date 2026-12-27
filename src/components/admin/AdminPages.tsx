import React, { useState, useEffect } from 'react';
import { 
  FileText, Plus, Edit2, CheckCircle2, Search, 
  Globe, Eye, Sparkles, ExternalLink 
} from 'lucide-react';
import { CmsPage } from '../../utils/apiClient';

export const AdminPages: React.FC = () => {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<CmsPage | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    seoTitle: '',
    seoDescription: '',
    isPublished: true,
  });

  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const fetchPages = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/pages');
      const data = await res.json();
      if (data.success) {
        setPages(data.pages || []);
      }
    } catch {
      console.error('Failed to load pages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const openCreateModal = () => {
    setEditingPage(null);
    setFormData({
      title: '',
      slug: '',
      content: '',
      seoTitle: '',
      seoDescription: '',
      isPublished: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (page: CmsPage) => {
    setEditingPage(page);
    setFormData({
      title: page.title,
      slug: page.slug,
      content: page.content,
      seoTitle: page.seoTitle || '',
      seoDescription: page.seoDescription || '',
      isPublished: page.isPublished,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.slug.trim()) {
      alert('عنوان و آدرس صفحه الزامی هستند.');
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem('meshgin_admin_token');
      const url = editingPage ? `/api/pages/${editingPage.id}` : '/api/pages';
      const method = editingPage ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        showToast(editingPage ? 'صفحه با موفقیت ویرایش شد.' : 'صفحه جدید با موفقیت ایجاد شد.');
        setIsModalOpen(false);
        fetchPages();
      } else {
        alert('خطا در ذخیره‌سازی صفحه.');
      }
    } catch {
      alert('خطا در برقراری ارتباط با سرور.');
    } finally {
      setSaving(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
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
            <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span>مدیریت صفحات متنی و تنظیمات سئو ({pages.length} صفحه)</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            تعریف صفحات جدید با آدرس مستقل (مانند راهنمای گردشگری، قوانین و...) و بهینه‌سازی کلمات کلیدی سئو
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#FF8A00] hover:bg-[#e67a00] text-white shadow-md shadow-[#FF8A00]/25 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>ساخت صفحه جدید</span>
        </button>
      </div>

      {/* Pages List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pages.map((p) => (
          <div
            key={p.id}
            className="bg-white dark:bg-[#172640] rounded-2xl p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#10264B] dark:text-white">
                  {p.title}
                </span>

                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  p.isPublished 
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' 
                    : 'bg-slate-100 text-slate-500'
                }`}>
                  {p.isPublished ? 'منتشرشده' : 'پیش‌نویس'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400 direction-ltr">
                <span>/{p.slug}</span>
                <Globe className="w-3.5 h-3.5" />
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                {p.content}
              </p>
            </div>

            <div className="pt-3 border-t border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-between text-xs">
              <div className="text-[11px] text-slate-400">
                <span>سئو: </span>
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {p.seoTitle ? 'تنظیم‌شده' : 'پیش‌فرض'}
                </span>
              </div>

              <button
                onClick={() => openEditModal(p)}
                className="flex items-center gap-1.5 text-xs font-bold text-[#FF8A00] hover:underline"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>ویرایش صفحه و متادیتا</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
          <div 
            className="w-full max-w-2xl bg-white dark:bg-[#172640] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-2xl overflow-hidden my-6 text-right max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#E5EAF2] dark:border-[#293B56] bg-[#F5F7FC] dark:bg-[#111D32] flex items-center justify-between">
              <h3 className="font-bold text-base text-[#10264B] dark:text-white">
                {editingPage ? `ویرایش صفحه: ${editingPage.title}` : 'ساخت صفحه مستقل جدید'}
              </h3>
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
                    عنوان صفحه *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="مثال: راهنمای گردشگری سبلان"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    آدرس صفحه (Slug انگلیسی) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                    placeholder="sabalan-guide"
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  محتوای کامل صفحه (متن یا HTML ساده) *
                </label>
                <textarea
                  rows={6}
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="محتوای متنی صفحه را بنویسید..."
                  className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              {/* SEO Block */}
              <div className="p-4 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] space-y-3">
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">
                  تنظیمات سئو و پیش‌نمایش در موتورهای جستجو (Google)
                </span>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    عنوان سئو (Title Tag)
                  </label>
                  <input
                    type="text"
                    value={formData.seoTitle}
                    onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                    placeholder="عنوان در نتایج گوگل | مشگین‌باما"
                    className="w-full bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    توضیحات متا (Meta Description)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.seoDescription}
                    onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                    placeholder="خلاصه ۱۵۰ کاراکتری برای موتورهای جستجو..."
                    className="w-full bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                  className="w-4 h-4 text-[#FF8A00] rounded"
                />
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  انتشار عمومی در وب‌سایت
                </span>
              </label>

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
                  {saving ? 'در حال ذخیره‌سازی...' : 'ذخیره صفحه'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
