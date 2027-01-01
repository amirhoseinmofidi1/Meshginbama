import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, Search, Newspaper, Calendar, 
  User, Eye, ChevronRight, Tag, ArrowLeft 
} from 'lucide-react';
import { api, Article } from '../utils/apiClient';

interface ArticlesArchivePageProps {
  onNavigateHome: () => void;
  onNavigateToArticle: (slug: string) => void;
}

export const ArticlesArchivePage: React.FC<ArticlesArchivePageProps> = ({
  onNavigateHome,
  onNavigateToArticle,
}) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    document.title = 'اخبار و رویدادهای مشگین‌شهر | پورتال مشگین‌باما';
    loadArticles();
  }, [searchTerm, selectedCategory]);

  const loadArticles = async () => {
    setLoading(true);
    try {
      const res = await api.getArticles({
        search: searchTerm || undefined,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        limit: 50,
      });
      setArticles(res.articles);
    } catch {
      console.error('Failed to load articles');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['همه مطالب', 'اخبار شهری', 'رویدادها و جشنواره‌ها', 'گردشگری و سفر', 'اقتصاد و اصناف', 'اطلاعیه‌های شهرداری'];

  return (
    <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] text-slate-800 dark:text-slate-100 flex flex-col text-right">
      
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#10264B]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-300">
          <button onClick={onNavigateHome} className="hover:text-orange-500 font-medium">مشگین‌باما</button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 rotate-180" />
          <span className="font-bold text-slate-800 dark:text-white">اخبار و رویدادهای مشگین‌شهر</span>
        </div>

        <button
          onClick={onNavigateHome}
          className="flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 transition-colors"
        >
          <span>صفحه اصلی</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </header>

      {/* Hero Header */}
      <div className="bg-gradient-to-l from-[#10264B] to-[#172640] text-white py-12 px-4 sm:px-8 text-center relative overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-3 z-10 relative">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center mx-auto mb-2">
            <Newspaper className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">اخبار، رویدادها و گزارش‌های مشگین‌شهر</h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            آخرین تحولات شهری، راهنمای جاذبه‌های گردشگری سبلان و اطلاعیه‌های اصناف خیاو
          </p>

          {/* Search Box */}
          <div className="max-w-md mx-auto pt-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-4 top-3.5 pointer-events-none" />
              <input
                type="text"
                placeholder="جستجو در بین مقالات و اخبار..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-11 pl-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-8 space-y-6">
        
        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat, idx) => {
            const catKey = cat === 'همه مطالب' ? 'all' : cat;
            const isSelected = selectedCategory === catKey;
            return (
              <button
                key={idx}
                onClick={() => setSelectedCategory(catKey)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                    : 'bg-white dark:bg-[#1A2942] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-orange-500'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Articles Grid */}
        {loading ? (
          <div className="py-24 text-center text-slate-400 text-xs">
            در حال بارگذاری اخبار و مقالات...
          </div>
        ) : articles.length === 0 ? (
          <div className="py-20 text-center bg-white dark:bg-[#1A2942] rounded-3xl border border-slate-200 dark:border-slate-800">
            <Newspaper className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">مطلبی یافت نشد</h3>
            <p className="text-xs text-slate-400 mt-1">عبارت جستجوی دیگری را امتحان فرمایید.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((art) => (
              <article
                key={art.id}
                onClick={() => onNavigateToArticle(art.slug)}
                className="bg-white dark:bg-[#1A2942] rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-orange-500 transition-all cursor-pointer flex flex-col group"
              >
                <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                  {art.featuredImage ? (
                    <img
                      src={art.featuredImage}
                      alt={art.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-slate-500">
                      <Newspaper className="w-8 h-8" />
                    </div>
                  )}
                  <span className="absolute top-3 right-3 bg-orange-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-lg shadow-sm">
                    {art.category}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h2 className="text-sm font-bold text-[#10264B] dark:text-white line-clamp-2 leading-snug group-hover:text-orange-600 transition-colors">
                      {art.title}
                    </h2>
                    {art.excerpt && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {art.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-orange-500" />
                      <span>{new Date(art.createdAt).toLocaleDateString('fa-IR')}</span>
                    </span>

                    <span className="flex items-center gap-1 font-bold text-orange-600 dark:text-orange-400 group-hover:translate-x-[-4px] transition-transform">
                      <span>مطالعه کامل</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

      </main>

    </div>
  );
};
