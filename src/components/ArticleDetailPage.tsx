import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, Calendar, User, Eye, Share2, 
  Tag, Clock, ChevronRight, Newspaper, Bookmark 
} from 'lucide-react';
import { api, Article } from '../utils/apiClient';

interface ArticleDetailPageProps {
  slug: string;
  onNavigateHome: () => void;
  onNavigateToArticles: () => void;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({
  slug,
  onNavigateHome,
  onNavigateToArticles,
}) => {
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.getArticleBySlug(slug);
        if (data) {
          setArticle(data);
          document.title = `${data.seoTitle || data.title} | اخبار و رویدادهای مشگین‌شهر`;
        } else {
          setError('مطلب مورد نظر یافت نشد.');
        }
      } catch (err: any) {
        setError(err?.message || 'خطا در بارگذاری مقاله');
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] flex items-center justify-center text-xs text-slate-400">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p>در حال بارگذاری مقاله...</p>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] flex items-center justify-center p-4 text-right">
        <div className="max-w-md w-full bg-white dark:bg-[#1A2942] rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto text-2xl font-black">
            ۴۰۴
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">مقاله مورد نظر یافت نشد</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            این مطلب ممکن است حذف شده یا آدرس آن تغییر یافته باشد.
          </p>
          <button
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 text-white font-bold text-xs shadow-md shadow-orange-500/20 hover:bg-orange-600 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به صفحه اصلی</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] text-slate-800 dark:text-slate-100 flex flex-col text-right">
      
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#10264B]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-300">
          <button onClick={onNavigateHome} className="hover:text-orange-500 font-medium">مشگین‌باما</button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 rotate-180" />
          <button onClick={onNavigateToArticles} className="hover:text-orange-500 font-medium">اخبار و مقالات</button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 rotate-180" />
          <span className="font-bold text-slate-800 dark:text-white truncate max-w-xs">{article.title}</span>
        </div>

        <button
          onClick={onNavigateToArticles}
          className="flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 transition-colors"
        >
          <span>همه اخبار</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-4xl mx-auto p-4 sm:p-6 my-6">
        <article className="bg-white dark:bg-[#14233c] rounded-3xl overflow-hidden border border-slate-200/70 dark:border-slate-800 shadow-sm">
          
          {/* Featured Image */}
          {article.featuredImage && (
            <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
              <img
                src={article.featuredImage}
                alt={article.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-xl shadow-md backdrop-blur-xs">
                {article.category}
              </div>
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-6">
            
            {/* Title & Metadata */}
            <div className="space-y-3 pb-6 border-b border-slate-100 dark:border-slate-800">
              <h1 className="text-2xl sm:text-3xl font-black text-[#10264B] dark:text-white leading-tight">
                {article.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-orange-500" />
                  <span>نویسنده: <strong>{article.authorName}</strong></span>
                </span>

                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  <span>{new Date(article.createdAt).toLocaleDateString('fa-IR')}</span>
                </span>

                <span className="flex items-center gap-1.5 font-mono">
                  <Eye className="w-4 h-4 text-orange-500" />
                  <span>{article.viewsCount.toLocaleString('fa-IR')} بازدید</span>
                </span>
              </div>
            </div>

            {/* Excerpt */}
            {article.excerpt && (
              <div className="p-4 rounded-2xl bg-orange-50/60 dark:bg-[#20334F]/40 border-r-4 border-orange-500 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                {article.excerpt}
              </div>
            )}

            {/* Article Content */}
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-loose whitespace-pre-line">
              {article.content}
            </div>

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-slate-400" />
                  برچسب‌ها:
                </span>
                {article.tags.map((tag: string, idx: number) => (
                  <span
                    key={idx}
                    className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2.5 py-1 rounded-lg text-xs"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

          </div>

        </article>
      </main>

    </div>
  );
};
