import React, { useState, useEffect } from 'react';
import { 
  Newspaper, Plus, Edit2, Trash2, Search, 
  Eye, Calendar, User, Tag, Image as ImageIcon, 
  CheckCircle2, AlertCircle, ExternalLink, Clock, X, Filter
} from 'lucide-react';
import { api, Article } from '../../utils/apiClient';
import { MediaPickerModal } from './MediaPickerModal';

export const AdminArticles: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featuredImage: '',
    category: 'اخبار شهری',
    tagsString: '',
    authorName: '',
    status: 'published' as 'published' | 'draft' | 'scheduled',
    scheduledAt: '',
    seoTitle: '',
    seoDescription: '',
  });

  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const res = await api.getArticles({
        search: searchTerm || undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        limit: 100,
      });
      setArticles(res.articles);
    } catch {
      console.error('Failed to load articles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [searchTerm, statusFilter, categoryFilter]);

  const openCreateModal = () => {
    setEditingArticle(null);
    const currentUser = JSON.parse(localStorage.getItem('meshgin_admin_user') || '{}');
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      featuredImage: '',
      category: 'اخبار شهری',
      tagsString: '',
      authorName: currentUser.name || currentUser.username || 'تحریریه مشگین‌باما',
      status: 'published',
      scheduledAt: '',
      seoTitle: '',
      seoDescription: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (article: Article) => {
    setEditingArticle(article);
    setFormData({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt || '',
      content: article.content,
      featuredImage: article.featuredImage || '',
      category: article.category,
      tagsString: (article.tags || []).join('، '),
      authorName: article.authorName,
      status: article.status,
      scheduledAt: article.scheduledAt ? article.scheduledAt.substring(0, 16) : '',
      seoTitle: article.seoTitle || '',
      seoDescription: article.seoDescription || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('عنوان مقاله الزامی است.');
      return;
    }

    setSaving(true);
    try {
      const tags = formData.tagsString
        .split(/[،,]/)
        .map(t => t.trim())
        .filter(Boolean);

      const payload = {
        title: formData.title.trim(),
        slug: formData.slug.trim() || undefined,
        excerpt: formData.excerpt.trim() || undefined,
        content: formData.content,
        featuredImage: formData.featuredImage.trim() || undefined,
        category: formData.category,
        tags,
        authorName: formData.authorName.trim(),
        status: formData.status,
        scheduledAt: formData.status === 'scheduled' && formData.scheduledAt ? new Date(formData.scheduledAt).toISOString() : undefined,
        seoTitle: formData.seoTitle.trim() || undefined,
        seoDescription: formData.seoDescription.trim() || undefined,
      };

      if (editingArticle) {
        const res = await api.updateArticle(editingArticle.id, payload);
        if (res.success) {
          showToast('مقاله با موفقیت به‌روزرسانی شد.');
          setIsModalOpen(false);
          fetchArticles();
        } else {
          alert(res.error || 'خطا در ویرایش مقاله');
        }
      } else {
        const res = await api.createArticle(payload);
        if (res.success) {
          showToast('مقاله با موفقیت منتشر یا ذخیره شد.');
          setIsModalOpen(false);
          fetchArticles();
        } else {
          alert(res.error || 'خطا در ایجاد مقاله');
        }
      }
    } catch {
      alert('خطا در برقراری ارتباط با سرور.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (article: Article) => {
    if (!window.confirm(`آیا از حذف مقاله «${article.title}» اطمینان دارید؟`)) return;

    try {
      const res = await api.deleteArticle(article.id);
      if (res.success) {
        showToast('مقاله با موفقیت حذف شد.');
        fetchArticles();
      } else {
        alert(res.error || 'خطا در حذف مقاله');
      }
    } catch {
      alert('خطا در برقراری ارتباط با سرور.');
    }
  };

  const categories = ['همه دسته‌ها', 'اخبار شهری', 'رویدادها و جشنواره‌ها', 'گردشگری و سفر', 'اقتصاد و اصناف', 'اطلاعیه‌های شهرداری'];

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
              <Newspaper className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-[#10264B] dark:text-white">
              سامانه مدیریت اخبار و مقالات شهری
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            انتشار اخبار، رویدادها، جاذبه‌ها و مقالات جامع مشگین‌شهر با قابلیت زمان‌بندی و مدیریت دسته‌ها
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-gradient-to-r from-[#FF8A00] to-amber-500 hover:from-[#e67a00] hover:to-amber-600 text-white px-5 py-2.5 rounded-2xl font-bold text-xs shadow-lg shadow-[#FF8A00]/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>انتشار مقاله یا خبر جدید</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#1A2942] p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#293B56]">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          
          {/* Search */}
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="جستجو در عنوان یا متن مقاله..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FF8A00]/20"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="published">منتشر شده</option>
            <option value="draft">پیش‌نویس</option>
            <option value="scheduled">زمان‌بندی شده</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            {categories.map((cat, i) => (
              <option key={i} value={cat === 'همه دسته‌ها' ? 'all' : cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="text-xs text-slate-500">
          تعداد: <strong className="text-slate-800 dark:text-white">{articles.length}</strong> مقاله
        </div>
      </div>

      {/* Articles Grid / Table */}
      <div className="bg-white dark:bg-[#1A2942] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-xs">در حال بارگذاری مقالات...</div>
        ) : articles.length === 0 ? (
          <div className="py-20 text-center text-slate-400">
            <Newspaper className="w-12 h-12 mx-auto mb-3 stroke-[1.5] text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">هیچ مقاله‌ای یافت نشد</p>
            <p className="text-xs text-slate-400 mt-1 mb-4">برای انتشار اولین خبر یا مطلب شهری روی دکمه بالا کلیک کنید.</p>
            <button
              onClick={openCreateModal}
              className="text-xs text-orange-600 font-bold bg-orange-50 px-4 py-2 rounded-xl hover:bg-orange-100 transition-colors"
            >
              افزودن مطلب جدید
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#F5F7FC] dark:bg-[#111D32] text-slate-500 dark:text-slate-400 border-b border-[#E5EAF2] dark:border-[#293B56]">
                <tr>
                  <th className="py-3.5 px-4 font-bold">عنوان مطلب</th>
                  <th className="py-3.5 px-4 font-bold">دسته‌بندی</th>
                  <th className="py-3.5 px-4 font-bold">نویسنده</th>
                  <th className="py-3.5 px-4 font-bold">وضعیت</th>
                  <th className="py-3.5 px-4 font-bold">بازدید</th>
                  <th className="py-3.5 px-4 font-bold">تاریخ ایجاد</th>
                  <th className="py-3.5 px-4 font-bold text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#293B56]">
                {articles.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-50/80 dark:hover:bg-[#20334F]/40 transition-colors">
                    
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-3">
                        {art.featuredImage ? (
                          <img src={art.featuredImage} alt={art.title} className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center flex-shrink-0">
                            <Newspaper className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <span className="block truncate max-w-xs">{art.title}</span>
                          <span className="text-[10px] text-slate-400 font-mono direction-ltr text-right">/article/{art.slug}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 px-2.5 py-1 rounded-lg text-[10px] font-medium">
                        {art.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{art.authorName}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {art.status === 'published' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          منتشر شده
                        </span>
                      ) : art.status === 'scheduled' ? (
                        <span className="inline-flex items-center gap-1 text-blue-600 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                          <Clock className="w-3 h-3" />
                          زمان‌بندی
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                          پیش‌نویس
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 font-mono">
                      {art.viewsCount.toLocaleString('fa-IR')}
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 text-[11px] direction-ltr text-right">
                      {new Date(art.createdAt).toLocaleDateString('fa-IR')}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => openEditModal(art)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                          title="ویرایش مقاله"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <a
                          href={`/article/${art.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="مشاهده در سایت"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <button
                          onClick={() => handleDelete(art)}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="حذف مقاله"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Article Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-[#1A2942] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden text-right">
            
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-sm text-slate-800 dark:text-white">
                {editingArticle ? `ویرایش مطلب: ${editingArticle.title}` : 'انتشار خبر یا مقاله جدید'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">عنوان مقاله *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="مثلاً: افتتاح فاز جدید تله‌سیژ سبلان"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">نامک اینترنتی (Slug انگلیسی/فارسی)</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="sabalan-chairlift-phase"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono direction-ltr text-right focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              {/* Category, Status & Author */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">دسته‌بندی مطلب</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  >
                    {categories.filter(c => c !== 'همه دسته‌ها').map((cat, i) => (
                      <option key={i} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">وضعیت انتشار</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  >
                    <option value="published">انتشار عمومی آنی</option>
                    <option value="draft">پیش‌نویس ذخیره</option>
                    <option value="scheduled">زمان‌بندی انتشار</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">نام نویسنده</label>
                  <input
                    type="text"
                    value={formData.authorName}
                    onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              {/* Scheduled Date if chosen */}
              {formData.status === 'scheduled' && (
                <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl">
                  <label className="block font-bold text-blue-900 dark:text-blue-200 mb-1">تاریخ و ساعت انتشار خودکار</label>
                  <input
                    type="datetime-local"
                    value={formData.scheduledAt}
                    onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-blue-300 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              )}

              {/* Featured Image */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">تصویر شاخص خبر</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.featuredImage}
                    onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono direction-ltr text-right"
                  />
                  <button
                    type="button"
                    onClick={() => setIsMediaPickerOpen(true)}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-xs font-medium transition-colors"
                  >
                    انتخاب از کتابخانه رسانه
                  </button>
                </div>
                {formData.featuredImage && (
                  <div className="mt-2 h-24 w-40 rounded-xl overflow-hidden border border-slate-200">
                    <img src={formData.featuredImage} alt="شاخص" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Excerpt */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">چکیده / مقدمه کوتاه خبر</label>
                <textarea
                  rows={2}
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="خلاصه ۲ خطی از موضوع خبر..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              {/* Full Content */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">متن کامل مقاله *</label>
                <textarea
                  rows={7}
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="متن کامل خبر، مصاحبه یا مقاله..."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white leading-relaxed focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">برچسب‌ها (با ویرگول جدا کنید)</label>
                <input
                  type="text"
                  value={formData.tagsString}
                  onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
                  placeholder="مشگین‌شهر، سبلان، گردشگری، آبگرم"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              {/* SEO Tags */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <span className="font-bold text-slate-800 dark:text-white block">بهینه‌سازی سئو برای این مقاله</span>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">عنوان سئو (Google Title)</label>
                  <input
                    type="text"
                    value={formData.seoTitle}
                    onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                    placeholder="عنوان برای موتورهای جستجو"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">توضیحات متای گوگل</label>
                  <textarea
                    rows={2}
                    value={formData.seoDescription}
                    onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                    placeholder="توضیحات کوتاه سئو..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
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
                  className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold shadow-md shadow-orange-500/20 disabled:opacity-50"
                >
                  {saving ? 'در حال ذخیره‌سازی...' : editingArticle ? 'به‌روزرسانی مطلب' : 'انتشار مطلب'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => setFormData(prev => ({ ...prev, featuredImage: url }))}
        title="انتخاب تصویر شاخص برای مقاله"
      />

    </div>
  );
};
