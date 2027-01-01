import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, Calendar, User, Eye, Share2, 
  MapPin, CheckCircle2, ChevronRight, Sparkles, 
  Compass, Building2, Newspaper, ExternalLink 
} from 'lucide-react';
import { api, CmsPage } from '../utils/apiClient';
import { PageBlock, PageBuilderData } from '../types';

interface CmsPageViewProps {
  slug: string;
  onNavigateHome: () => void;
  onNavigateToBusiness?: (slug: string) => void;
  onNavigateToCategory?: (slug: string) => void;
}

export const CmsPageView: React.FC<CmsPageViewProps> = ({
  slug,
  onNavigateHome,
  onNavigateToBusiness,
  onNavigateToCategory,
}) => {
  const [page, setPage] = useState<CmsPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPage = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.getPageBySlug(slug);
        if (data) {
          setPage(data);
          // Sync Document Head SEO
          if (data.seoTitle) {
            document.title = `${data.seoTitle} | مشگین‌باما`;
          } else if (data.title) {
            document.title = `${data.title} | پورتال شهری مشگین‌باما`;
          }
        } else {
          setError('برگه مورد نظر یافت نشد.');
        }
      } catch (err: any) {
        setError(err?.message || 'خطا در بارگذاری برگه');
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] flex items-center justify-center text-xs text-slate-400">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p>در حال بارگذاری برگه...</p>
        </div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] flex items-center justify-center p-4 text-right">
        <div className="max-w-md w-full bg-white dark:bg-[#1A2942] rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto text-2xl font-black">
            ۴۰۴
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">برگه مورد نظر یافت نشد</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            احتمالاً این برگه حذف شده یا هنوز به مرحله انتشار عمومی نرسیده است.
          </p>
          <button
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 text-white font-bold text-xs shadow-md shadow-orange-500/20 hover:bg-orange-600 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به صفحه اصلی مشگین‌باما</span>
          </button>
        </div>
      </div>
    );
  }

  // Check if content is PageBuilder Blocks JSON
  let builderData: PageBuilderData | null = null;
  if (page.content && page.content.trim().startsWith('{"isBuilder":true')) {
    try {
      builderData = JSON.parse(page.content) as PageBuilderData;
    } catch (e) {
      console.warn('Could not parse builder json', e);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F7FC] dark:bg-[#0B1220] text-slate-800 dark:text-slate-100 flex flex-col text-right">
      
      {/* Top Breadcrumb Navigation */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#10264B]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-300">
          <button 
            onClick={onNavigateHome}
            className="hover:text-orange-500 transition-colors font-medium cursor-pointer"
          >
            مشگین‌باما
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 rotate-180" />
          <span className="font-bold text-slate-800 dark:text-white truncate max-w-xs">{page.title}</span>
        </div>

        <button
          onClick={onNavigateHome}
          className="flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 transition-colors cursor-pointer"
        >
          <span>صفحه اصلی</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </header>

      {/* Main Body */}
      <main className="flex-1 w-full max-w-5xl mx-auto pb-16">
        
        {/* If Visual Page Builder Blocks */}
        {builderData && builderData.sections && builderData.sections.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/50 shadow-sm bg-white dark:bg-[#14233c] sm:rounded-3xl sm:my-6 overflow-hidden border border-slate-200/70 dark:border-slate-800">
            {builderData.sections.filter(b => b.isActive !== false).map((block: PageBlock) => {
              
              if (block.type === 'hero') {
                return (
                  <div
                    key={block.id}
                    className="relative overflow-hidden p-8 sm:p-16 text-center text-white flex flex-col items-center justify-center min-h-[340px]"
                    style={{
                      backgroundColor: block.backgroundColor || '#10264B',
                      backgroundImage: block.imageUrl ? `linear-gradient(rgba(16, 38, 75, 0.75), rgba(16, 38, 75, 0.90)), url(${block.imageUrl})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    <h1 className="text-2xl sm:text-4xl font-black mb-4 leading-tight max-w-2xl">
                      {block.title}
                    </h1>
                    {block.subtitle && (
                      <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto mb-8 leading-relaxed font-normal">
                        {block.subtitle}
                      </p>
                    )}
                    {block.buttonText && (
                      <a
                        href={block.buttonLink || '/'}
                        className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3 rounded-2xl text-xs sm:text-sm shadow-xl shadow-orange-500/30 transition-all transform hover:-translate-y-0.5"
                      >
                        {block.buttonText}
                      </a>
                    )}
                  </div>
                );
              }

              if (block.type === 'banner') {
                return (
                  <div key={block.id} className="p-6 sm:p-8 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] bg-white/20 px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider mb-2 inline-block">اطلاعیه ویژه</span>
                      <h3 className="text-xl font-bold">{block.title}</h3>
                      {block.subtitle && <p className="text-xs text-orange-100 mt-1 leading-relaxed">{block.subtitle}</p>}
                    </div>
                    {block.buttonText && (
                      <a
                        href={block.buttonLink || '/'}
                        className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-6 py-3 rounded-xl whitespace-nowrap shadow-md transition-colors"
                      >
                        {block.buttonText}
                      </a>
                    )}
                  </div>
                );
              }

              if (block.type === 'text') {
                return (
                  <div key={block.id} className="p-6 sm:p-12 text-slate-800 dark:text-slate-200">
                    {block.title && (
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-4">
                        {block.title}
                      </h2>
                    )}
                    <div className="text-xs sm:text-sm leading-loose text-slate-600 dark:text-slate-300 whitespace-pre-line">
                      {block.content}
                    </div>
                  </div>
                );
              }

              if (block.type === 'image') {
                return (
                  <div key={block.id} className="p-6 sm:p-10 flex flex-col items-center">
                    {block.imageUrl && (
                      <img
                        src={block.imageUrl}
                        alt={block.title || 'تصویر برگه'}
                        className="rounded-2xl max-h-[480px] w-full object-cover shadow-md"
                        loading="lazy"
                      />
                    )}
                    {block.title && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium text-center">
                        {block.title}
                      </p>
                    )}
                  </div>
                );
              }

              if (block.type === 'button') {
                return (
                  <div key={block.id} className="p-8 text-center">
                    <a
                      href={block.buttonLink || '/'}
                      className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3.5 rounded-2xl text-sm shadow-lg shadow-orange-500/25 transition-all"
                    >
                      <span>{block.buttonText || 'دکمه اقدام'}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                );
              }

              return null;
            })}
          </div>
        ) : (
          /* Standard Rich Text Page */
          <div className="bg-white dark:bg-[#14233c] rounded-3xl p-6 sm:p-12 border border-slate-200/70 dark:border-slate-800 shadow-sm mt-6">
            <h1 className="text-2xl sm:text-3xl font-black text-[#10264B] dark:text-white mb-6 leading-tight">
              {page.title}
            </h1>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-loose whitespace-pre-line">
              {page.content}
            </div>
          </div>
        )}

      </main>

    </div>
  );
};
