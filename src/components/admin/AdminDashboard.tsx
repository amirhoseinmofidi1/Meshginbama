import React, { useEffect, useState } from 'react';
import { 
  Building2, Clock, CheckCircle2, Layers, 
  Mountain, FileText, Image as ImageIcon, ArrowLeft,
  Activity, ShieldCheck, Database, Plus, RefreshCw,
  Newspaper, Palette, Cloud, Sparkles, AlertCircle
} from 'lucide-react';
import { api, ApiStats, AuditLog } from '../../utils/apiClient';
import { toPersianDigits } from '../../utils/persianDate';
import { AdminTab } from './AdminLayout';

interface AdminDashboardProps {
  onNavigateTab: (tab: AdminTab) => void;
  onRefreshData: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateTab, onRefreshData }) => {
  const [stats, setStats] = useState<ApiStats | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsData, logsData] = await Promise.all([
        api.getStats(),
        api.getAuditLogs(10),
      ]);
      setStats(statsData);
      setLogs(logsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn text-right">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-l from-[#10264B] via-[#142d55] to-[#10264B] rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2 max-w-xl z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-bold backdrop-blur-xs text-[#FF8A00]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>سیستم مدیریت محتوای شهری مشگین‌باما</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            خوش آمدید؛ مرکز مدیریت جامع و حرفه‌ای پورتال شهری
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            مدیریت کامل برگه‌های دیداری، مقالات، کسب‌وکارهای شهری، رسانه‌های ابری Cloudinary و گزارش‌های سیستمی در یک پیشخوان یکپارچه.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 z-10">
          <button
            onClick={() => onNavigateTab('pages')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#FF8A00] hover:bg-[#e67a00] text-white shadow-lg shadow-[#FF8A00]/25 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>صفحه‌ساز دیداری</span>
          </button>

          <button
            onClick={() => onNavigateTab('articles')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-white backdrop-blur-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>مطلب جدید</span>
          </button>

          <button
            onClick={() => {
              fetchDashboardData();
              onRefreshData();
            }}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="به‌روزرسانی آمار"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="absolute left-[-20px] bottom-[-20px] w-56 h-56 bg-[#FF8A00]/15 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Primary KPI Grid (6 Cards for full CMS coverage) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        
        {/* Total Businesses */}
        <div 
          onClick={() => onNavigateTab('businesses')}
          className="bg-white dark:bg-[#172640] rounded-2xl p-4 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-[#FF8A00] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">کسب‌وکارها</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#10264B] dark:text-white font-mono">
            {stats ? toPersianDigits(stats.totalBusinesses) : '...'}
          </div>
          <div className="mt-1.5 text-[10px] text-slate-400">
            {stats ? `${toPersianDigits(stats.verifiedCount)} تایید شده` : ''}
          </div>
        </div>

        {/* Pending Businesses */}
        <div 
          onClick={() => onNavigateTab('businesses')}
          className="bg-white dark:bg-[#172640] rounded-2xl p-4 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-amber-500 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">در انتظار تایید</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
            {stats ? toPersianDigits(stats.pendingCount) : '...'}
          </div>
          <div className="mt-1.5 text-[10px] text-amber-600 font-medium">
            {stats && stats.pendingCount > 0 ? 'نیاز به بررسی' : 'همه بررسی شدند'}
          </div>
        </div>

        {/* CMS Pages */}
        <div 
          onClick={() => onNavigateTab('pages')}
          className="bg-white dark:bg-[#172640] rounded-2xl p-4 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-purple-500 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">برگه‌ها و لندینگ‌ها</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400 font-mono">
            {stats ? toPersianDigits(stats.totalPages) : '...'}
          </div>
          <div className="mt-1.5 text-[10px] text-slate-400">
            {stats?.publishedPages !== undefined ? `${toPersianDigits(stats.publishedPages)} منتشر شده` : 'صفحه‌ساز'}
          </div>
        </div>

        {/* Articles & News */}
        <div 
          onClick={() => onNavigateTab('articles')}
          className="bg-white dark:bg-[#172640] rounded-2xl p-4 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-rose-500 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">اخبار و مقالات</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Newspaper className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400 font-mono">
            {stats ? toPersianDigits(stats.totalArticles ?? 0) : '...'}
          </div>
          <div className="mt-1.5 text-[10px] text-slate-400">
            {stats?.publishedArticles !== undefined ? `${toPersianDigits(stats.publishedArticles)} منتشر شده` : 'نشریه'}
          </div>
        </div>

        {/* Attractions */}
        <div 
          onClick={() => onNavigateTab('attractions')}
          className="bg-white dark:bg-[#172640] rounded-2xl p-4 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-emerald-500 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">نقاط گردشگری</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Mountain className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {stats ? toPersianDigits(stats.totalAttractions) : '...'}
          </div>
          <div className="mt-1.5 text-[10px] text-slate-400">
            اماکن سبلان و خیاو
          </div>
        </div>

        {/* Media Library */}
        <div 
          onClick={() => onNavigateTab('media')}
          className="bg-white dark:bg-[#172640] rounded-2xl p-4 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-sky-500 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">فایل‌های رسانه</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <ImageIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-sky-600 dark:text-sky-400 font-mono">
            {stats ? toPersianDigits(stats.totalMedia) : '...'}
          </div>
          <div className="mt-1.5 text-[10px] text-slate-400">
            تصاویر آپلود شده
          </div>
        </div>

      </div>

      {/* Middle Grid: Quick Actions & Database Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Quick Actions Panel */}
        <div className="bg-white dark:bg-[#172640] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-[#10264B] dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#FF8A00]" />
            <span>میانبرهای سریع مدیریت</span>
          </h3>

          <div className="grid grid-cols-1 gap-2.5">
            <button
              onClick={() => onNavigateTab('pages')}
              className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] hover:bg-[#EDF1F7] dark:hover:bg-[#294568] transition-colors text-xs font-bold text-right cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <span>طراحی برگه با صفحه‌ساز دیداری</span>
              </div>
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateTab('articles')}
              className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] hover:bg-[#EDF1F7] dark:hover:bg-[#294568] transition-colors text-xs font-bold text-right cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Newspaper className="w-4 h-4 text-rose-500" />
                <span>انتشار خبر یا گزارش شهری</span>
              </div>
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateTab('businesses')}
              className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] hover:bg-[#EDF1F7] dark:hover:bg-[#294568] transition-colors text-xs font-bold text-right cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-[#FF8A00]" />
                <span>بررسی و تایید اصناف جدید</span>
              </div>
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateTab('appearance')}
              className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] hover:bg-[#EDF1F7] dark:hover:bg-[#294568] transition-colors text-xs font-bold text-right cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Palette className="w-4 h-4 text-emerald-500" />
                <span>شخصی‌سازی ظاهر، منوها و قالب</span>
              </div>
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateTab('media')}
              className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] hover:bg-[#EDF1F7] dark:hover:bg-[#294568] transition-colors text-xs font-bold text-right cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <ImageIcon className="w-4 h-4 text-sky-500" />
                <span>کتابخانه و مدیریت رسانه‌ها</span>
              </div>
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Database & System Integrity Info */}
        <div className="lg:col-span-2 bg-white dark:bg-[#172640] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-sm text-[#10264B] dark:text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-[#FF8A00]" />
              <span>وضعیت سلامت و زیرساخت ابری پورتال</span>
            </h3>

            <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>کلیه سرویس‌ها متصل و پایدار</span>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56]">
              <span className="text-[10px] text-slate-400 block font-bold">پایگاه داده توزیع‌شده</span>
              <span className="text-xs font-bold text-[#10264B] dark:text-white mt-1 block">Cloudflare D1 SQL</span>
            </div>

            <div className="p-3 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56]">
              <span className="text-[10px] text-slate-400 block font-bold">ذخیره‌سازی تصاویر</span>
              <span className="text-xs font-bold text-[#10264B] dark:text-white mt-1 block">
                {stats?.storageProvider || 'Cloudinary CDN'}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56]">
              <span className="text-[10px] text-slate-400 block font-bold">احراز هویت و رمزنگاری</span>
              <span className="text-xs font-bold text-[#10264B] dark:text-white mt-1 block">WebCrypto + PBKDF2</span>
            </div>

            <div className="p-3 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56]">
              <span className="text-[10px] text-slate-400 block font-bold">نقشه سایت پویا</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-1 block font-mono">/sitemap.xml</span>
            </div>
          </div>

          {/* Audit Activity List */}
          <div className="pt-2">
            <h4 className="font-bold text-xs text-slate-600 dark:text-slate-300 mb-2.5 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#FF8A00]" />
              <span>آخرین رویدادهای امنیتی و تغییرات محتوا (Audit Logs)</span>
            </h4>

            {logs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">هنوز رویدادی ثبت نشده است.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {logs.map((log) => (
                  <div 
                    key={log.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#F5F7FC] dark:bg-[#20334F] text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-bold text-[#10264B] dark:text-slate-200 shrink-0">{log.username}:</span>
                      <span className="text-slate-600 dark:text-slate-300 truncate">{log.details}</span>
                    </div>

                    <span className="text-[10px] text-slate-400 font-mono shrink-0 direction-ltr">
                      {new Date(log.timestamp).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
