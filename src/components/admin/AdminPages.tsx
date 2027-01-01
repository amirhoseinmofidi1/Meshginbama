import React, { useState, useEffect } from 'react';
import { 
  FileText, Plus, Edit2, CheckCircle2, Search, 
  Globe, Eye, Sparkles, ExternalLink, Trash2, 
  History, RotateCcw, AlertCircle, Layers, X
} from 'lucide-react';
import { api, CmsPage } from '../../utils/apiClient';
import { PageRevision } from '../../types';
import { PageBuilderModal } from './PageBuilderModal';

export const AdminPages: React.FC = () => {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Page Builder Modal State
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [builderTargetPage, setBuilderTargetPage] = useState<CmsPage | null>(null);

  // Quick Meta Edit Modal State
  const [isQuickEditOpen, setIsQuickEditOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<CmsPage | null>(null);
  const [quickForm, setQuickForm] = useState({
    title: '',
    slug: '',
    seoTitle: '',
    seoDescription: '',
    isPublished: true,
  });

  // Revisions Modal State
  const [isRevisionsOpen, setIsRevisionsOpen] = useState(false);
  const [selectedPageForRevs, setSelectedPageForRevs] = useState<CmsPage | null>(null);
  const [revisions, setRevisions] = useState<PageRevision[]>([]);
  const [loadingRevisions, setLoadingRevisions] = useState(false);

  // Feedback Toast
  const [toastMessage, setToastMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const fetchPages = async () => {
    setLoading(true);
    try {
      const data = await api.getPages(true);
      setPages(data);
    } catch {
      console.error('Failed to load pages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const openNewPageBuilder = () => {
    setBuilderTargetPage(null);
    setIsBuilderOpen(true);
  };

  const openExistingPageBuilder = (page: CmsPage) => {
    setBuilderTargetPage(page);
    setIsBuilderOpen(true);
  };

  const openQuickEdit = (page: CmsPage) => {
    setEditingPage(page);
    setQuickForm({
      title: page.title,
      slug: page.slug,
      seoTitle: page.seoTitle || '',
      seoDescription: page.seoDescription || '',
      isPublished: page.isPublished,
    });
    setIsQuickEditOpen(true);
  };

  const openRevisionsModal = async (page: CmsPage) => {
    setSelectedPageForRevs(page);
    setIsRevisionsOpen(true);
    setLoadingRevisions(true);
    try {
      const revs = await api.getPageRevisions(page.id);
      setRevisions(revs);
    } catch {
      console.error('Failed to load revisions');
    } finally {
      setLoadingRevisions(false);
    }
  };

  const handleRestoreRevision = async (revId: string) => {
    if (!selectedPageForRevs) return;
    if (!window.confirm('آیا از بازگردانی محتوای برگه به این نسخه اطمینان دارید؟')) return;

    try {
      const res = await api.restorePageRevision(selectedPageForRevs.id, revId);
      if (res.success) {
        showToast('برگه با موفقیت به نسخه انتخابی بازگردانی شد.');
        setIsRevisionsOpen(false);
        fetchPages();
      } else {
        alert(res.error || 'خطا در بازگردانی نسخه.');
      }
    } catch {
      alert('خطا در برقراری ارتباط با سرور.');
    }
  };

  const handleDeletePage = async (page: CmsPage) => {
    if (!window.confirm(`آیا از حذف دائمی برگه «${page.title}» اطمینان دارید؟ تمامی تاریخچه‌های این برگه حذف خواهند شد.`)) {
      return;
    }

    try {
      const res = await api.deletePage(page.id);
      if (res.success) {
        showToast('برگه با موفقیت حذف شد.');
        fetchPages();
      } else {
        alert(res.error || 'خطا در حذف برگه.');
      }
    } catch {
      alert('خطا در حذف برگه.');
    }
  };

  const handleSaveFromBuilder = async (data: {
    title: string;
    slug: string;
    content: string;
    seoTitle?: string;
    seoDescription?: string;
    isPublished: boolean;
  }) => {
    if (builderTargetPage) {
      const res = await api.updatePage(builderTargetPage.id, data);
      if (res.success) {
        showToast('برگه با موفقیت ذخیره و به‌روزرسانی شد.');
        fetchPages();
      } else {
        throw new Error(res.error || 'خطا در ویرایش برگه');
      }
    } else {
      const res = await api.createPage(data);
      if (res.success) {
        showToast('برگه جدید با موفقیت ایجاد و منتشر شد.');
        fetchPages();
      } else {
        throw new Error(res.error || 'خطا در ساخت برگه');
      }
    }
  };

  const handleQuickEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage) return;

    setSaving(true);
    try {
      const res = await api.updatePage(editingPage.id, {
        title: quickForm.title.trim(),
        slug: quickForm.slug.trim(),
        seoTitle: quickForm.seoTitle.trim() || undefined,
        seoDescription: quickForm.seoDescription.trim() || undefined,
        isPublished: quickForm.isPublished,
      });

      if (res.success) {
        showToast('مشخصات برگه با موفقیت به‌روزرسانی شد.');
        setIsQuickEditOpen(false);
        fetchPages();
      } else {
        alert(res.error || 'خطا در به‌روزرسانی.');
      }
    } catch {
      alert('خطا در برقراری ارتباط با سرور.');
    } finally {
      setSaving(false);
    }
  };

  const filteredPages = pages.filter(p =>
    !searchTerm ||
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 text-right animate-fadeIn">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-bold animate-bounce">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#1A2942] p-6 rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-orange-100 text-[#FF8A00] dark:bg-[#FF8A00]/20">
              <Layers className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-[#10264B] dark:text-white">
              مدیریت برگه‌ها و صفحه‌ساز دیداری
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            طراحی صفحات لندینگ، راهنماهای شهری و مقالات ویژه با بلوک‌های بصری بدون نیاز به کدنویسی
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openNewPageBuilder}
            className="flex items-center gap-2 bg-gradient-to-r from-[#FF8A00] to-amber-500 hover:from-[#e67a00] hover:to-amber-600 text-white px-5 py-2.5 rounded-2xl font-bold text-xs shadow-lg shadow-[#FF8A00]/20 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>ساخت برگه با صفحه‌ساز دیداری</span>
          </button>
        </div>
      </div>

      {/* Search & Stats Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#1A2942] p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#293B56]">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="جستجو در عنوان یا نامک برگه‌ها..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-10 pl-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FF8A00]/20"
          />
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>کل برگه‌ها: <strong className="text-slate-800 dark:text-slate-200">{pages.length}</strong></span>
          <span>•</span>
          <span>منتشر شده: <strong className="text-emerald-600">{pages.filter(p => p.isPublished).length}</strong></span>
          <span>•</span>
          <span>پیش‌نویس: <strong className="text-amber-600">{pages.filter(p => !p.isPublished).length}</strong></span>
        </div>
      </div>

      {/* Pages Table */}
      <div className="bg-white dark:bg-[#1A2942] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-xs">
            در حال بارگذاری لیست برگه‌ها...
          </div>
        ) : filteredPages.length === 0 ? (
          <div className="py-20 text-center text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-3 stroke-[1.5] text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">هیچ برگه‌ای یافت نشد</p>
            <p className="text-xs text-slate-400 mt-1 mb-4">برای ساخت اولین برگه از دکمه «ساخت برگه با صفحه‌ساز دیداری» استفاده کنید.</p>
            <button
              onClick={openNewPageBuilder}
              className="text-xs text-orange-600 font-bold bg-orange-50 px-4 py-2 rounded-xl hover:bg-orange-100 transition-colors"
            >
              ایجاد برگه جدید
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#F5F7FC] dark:bg-[#111D32] text-slate-500 dark:text-slate-400 border-b border-[#E5EAF2] dark:border-[#293B56]">
                <tr>
                  <th className="py-3.5 px-4 font-bold">عنوان برگه</th>
                  <th className="py-3.5 px-4 font-bold">نوع محتوا</th>
                  <th className="py-3.5 px-4 font-bold">آدرس (Slug)</th>
                  <th className="py-3.5 px-4 font-bold">وضعیت انتشار</th>
                  <th className="py-3.5 px-4 font-bold">آخرین ویرایش</th>
                  <th className="py-3.5 px-4 font-bold text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#293B56]">
                {filteredPages.map((page) => {
                  const isBuilder = page.content && page.content.startsWith('{"isBuilder":true');
                  return (
                    <tr 
                      key={page.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-[#20334F]/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-[#FF8A00] flex-shrink-0" />
                          <span>{page.title}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {isBuilder ? (
                          <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-purple-200 dark:border-purple-800">
                            <Sparkles className="w-3 h-3 text-purple-500" />
                            صفحه‌ساز دیداری
                          </span>
                        ) : (
                          <span className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 px-2 py-0.5 rounded-md text-[10px] font-medium">
                            متن استاندارد
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 direction-ltr text-right">
                        /page/{page.slug}
                      </td>

                      <td className="py-3.5 px-4">
                        {page.isPublished ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            منتشر شده
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                            پیش‌نویس
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 text-[11px] direction-ltr text-right">
                        {new Date(page.updatedAt).toLocaleDateString('fa-IR')}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Visual Builder Action */}
                          <button
                            onClick={() => openExistingPageBuilder(page)}
                            className="flex items-center gap-1 bg-orange-50 hover:bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors"
                            title="طراحی و ویرایش با صفحه‌ساز دیداری"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>صفحه‌ساز</span>
                          </button>

                          {/* Quick Meta Edit */}
                          <button
                            onClick={() => openQuickEdit(page)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                            title="ویرایش مشخصات و سئو"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Revisions History */}
                          <button
                            onClick={() => openRevisionsModal(page)}
                            className="p-1.5 rounded-lg text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 transition-colors"
                            title="تاریخچه نسخه‌ها و بازگردانی"
                          >
                            <History className="w-3.5 h-3.5" />
                          </button>

                          {/* External Link */}
                          <a
                            href={`/page/${page.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="مشاهده صفحه در سایت"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          {/* Delete Page */}
                          <button
                            onClick={() => handleDeletePage(page)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title="حذف دائمی برگه"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* Page Builder Modal */}
      <PageBuilderModal
        isOpen={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
        pageId={builderTargetPage?.id}
        initialTitle={builderTargetPage?.title || ''}
        initialSlug={builderTargetPage?.slug || ''}
        initialContent={builderTargetPage?.content || ''}
        initialSeoTitle={builderTargetPage?.seoTitle}
        initialSeoDescription={builderTargetPage?.seoDescription}
        initialIsPublished={builderTargetPage ? builderTargetPage.isPublished : true}
        onSave={handleSaveFromBuilder}
      />

      {/* Quick Meta Edit Modal */}
      {isQuickEditOpen && editingPage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-[#1A2942] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden text-right">
            
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-sm text-slate-800 dark:text-white">
                ویرایش مشخصات برگه: {editingPage.title}
              </h3>
              <button 
                onClick={() => setIsQuickEditOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleQuickEditSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">عنوان برگه *</label>
                <input
                  type="text"
                  required
                  value={quickForm.title}
                  onChange={(e) => setQuickForm({ ...quickForm, title: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">نامک اینترنتی (Slug) *</label>
                <input
                  type="text"
                  required
                  value={quickForm.slug}
                  onChange={(e) => setQuickForm({ ...quickForm, slug: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono direction-ltr text-right focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">عنوان سئو (Google Title)</label>
                <input
                  type="text"
                  value={quickForm.seoTitle}
                  onChange={(e) => setQuickForm({ ...quickForm, seoTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  placeholder="عنوان ویژه در نتایج جستجو"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">توضیحات متای سئو</label>
                <textarea
                  rows={2}
                  value={quickForm.seoDescription}
                  onChange={(e) => setQuickForm({ ...quickForm, seoDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  placeholder="خلاصه‌ای برای گوگل..."
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="pub-check"
                  checked={quickForm.isPublished}
                  onChange={(e) => setQuickForm({ ...quickForm, isPublished: e.target.checked })}
                  className="w-4 h-4 text-orange-500 rounded"
                />
                <label htmlFor="pub-check" className="font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  انتشار عمومی در وب‌سایت
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsQuickEditOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold shadow-md shadow-orange-500/20 disabled:opacity-50"
                >
                  {saving ? 'در حال ذخیره...' : 'به‌روزرسانی مشخصات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Revisions History Modal */}
      {isRevisionsOpen && selectedPageForRevs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-[#1A2942] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden text-right">
            
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-800 dark:text-white">
                    تاریخچه نسخه‌ها و بازگردانی
                  </h3>
                  <p className="text-xs text-slate-400">برگه: {selectedPageForRevs.title}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsRevisionsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-2 text-xs">
              {loadingRevisions ? (
                <div className="py-12 text-center text-slate-400">در حال دریافت نسخه‌های قبلی...</div>
              ) : revisions.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p>هیچ نسخه بازنگری ثبت‌شده‌ای برای این برگه وجود ندارد.</p>
                </div>
              ) : (
                revisions.map((rev, idx) => (
                  <div 
                    key={rev.id}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-slate-800 dark:text-white">نسخه {revisions.length - idx}</span>
                        <span className="text-[10px] text-slate-400 bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-md">
                          {rev.savedBy}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 direction-ltr text-right">
                        {new Date(rev.createdAt).toLocaleString('fa-IR')}
                      </p>
                    </div>

                    <button
                      onClick={() => handleRestoreRevision(rev.id)}
                      className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>بازگردانی این نسخه</span>
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
              <button
                onClick={() => setIsRevisionsOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200"
              >
                بستن
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
