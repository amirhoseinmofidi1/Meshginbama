import React, { useEffect, useState } from 'react';
import { 
  Building2, Clock, CheckCircle2, Layers, 
  Mountain, FileText, Image as ImageIcon, ArrowLeft,
  Activity, ShieldCheck, Database, Plus, RefreshCw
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
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-l from-[#10264B] to-[#172640] rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2 max-w-xl z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-bold backdrop-blur-xs text-[#FF8A00]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>مرکز فرماندهی پورتال مشگین‌باما</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            خوش آمدید؛ مدیریت جامع شهری در یک نگاه
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            از این بخش می‌توانید تمامی اطلاعات اصناف، جاذبه‌های گردشگری، صفحات محتوایی، رسانه‌ها و کاربران سامانه را به‌صورت زنده مدیریت فرمایید.
          </p>
        </div>

        <div className="flex items-center gap-3 z-10">
          <button
            onClick={() => onNavigateTab('businesses')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#FF8A00] hover:bg-[#e67a00] text-white shadow-lg shadow-[#FF8A00]/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت کسب‌وکار جدید</span>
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

        <div className="absolute left-[-20px] bottom-[-20px] w-48 h-48 bg-[#FF8A00]/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {/* Total Businesses */}
        <div 
          onClick={() => onNavigateTab('businesses')}
          className="bg-white dark:bg-[#172640] rounded-2xl p-4 sm:p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-[#FF8A00] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">کل کسب‌وکارها</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#10264B] dark:text-white font-mono">
            {stats ? toPersianDigits(stats.totalBusinesses) : '...'}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1 group-hover:text-[#FF8A00] transition-colors">
            <span>مدیریت فهرست اصناف</span>
            <ArrowLeft className="w-3 h-3" />
          </div>
        </div>

        {/* Pending Approvals */}
        <div 
          onClick={() => onNavigateTab('businesses')}
          className="bg-white dark:bg-[#172640] rounded-2xl p-4 sm:p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-[#FF8A00] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">در انتظار بررسی</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 font-mono">
            {stats ? toPersianDigits(stats.pendingCount) : '...'}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1 group-hover:text-[#FF8A00] transition-colors">
            <span>بررسی ثبت‌نام‌های جدید</span>
            <ArrowLeft className="w-3 h-3" />
          </div>
        </div>

        {/* Categories */}
        <div 
          onClick={() => onNavigateTab('categories')}
          className="bg-white dark:bg-[#172640] rounded-2xl p-4 sm:p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-[#FF8A00] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">دسته‌بندی‌های فعال</span>
            <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-[#FF8A00] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#10264B] dark:text-white font-mono">
            {stats ? toPersianDigits(stats.totalCategories) : '...'}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1 group-hover:text-[#FF8A00] transition-colors">
            <span>ویرایش و اولویت‌بندی</span>
            <ArrowLeft className="w-3 h-3" />
          </div>
        </div>

        {/* Attractions */}
        <div 
          onClick={() => onNavigateTab('attractions')}
          className="bg-white dark:bg-[#172640] rounded-2xl p-4 sm:p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs hover:border-[#FF8A00] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">جاذبه‌های گردشگری</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Mountain className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {stats ? toPersianDigits(stats.totalAttractions) : '...'}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1 group-hover:text-[#FF8A00] transition-colors">
            <span>ثبت و ویرایش نقاط دیدنی</span>
            <ArrowLeft className="w-3 h-3" />
          </div>
        </div>
      </div>

      {/* Middle Grid: Quick Actions & Database Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Quick Actions Panel */}
        <div className="bg-white dark:bg-[#172640] rounded-2xl p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-[#10264B] dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#FF8A00]" />
            <span>دسترسی‌های سریع</span>
          </h3>

          <div className="grid grid-cols-1 gap-2.5">
            <button
              onClick={() => onNavigateTab('businesses')}
              className="flex items-center justify-between p-3 rounded-xl bg-[#F5F7FC] dark:bg-[#20334F] hover:bg-[#EDF1F7] dark:hover:bg-[#294568] transition-colors text-xs font-bold text-right cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-[#FF8A00]" />
                <span>مدیریت و ثبت کسب‌وکار</span>
              </div>
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateTab('media')}
              className="flex items-center justify-between p-3 rounded-xl bg-[#F5F7FC] dark:bg-[#20334F] hover:bg-[#EDF1F7] dark:hover:bg-[#294568] transition-colors text-xs font-bold text-right cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <ImageIcon className="w-4 h-4 text-sky-500" />
                <span>آپلود در کتابخانه رسانه</span>
              </div>
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateTab('pages')}
              className="flex items-center justify-between p-3 rounded-xl bg-[#F5F7FC] dark:bg-[#20334F] hover:bg-[#EDF1F7] dark:hover:bg-[#294568] transition-colors text-xs font-bold text-right cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-purple-500" />
                <span>مدیریت صفحات متنی و سئو</span>
              </div>
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigateTab('users')}
              className="flex items-center justify-between p-3 rounded-xl bg-[#F5F7FC] dark:bg-[#20334F] hover:bg-[#EDF1F7] dark:hover:bg-[#294568] transition-colors text-xs font-bold text-right cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>تغییر رمز عبور و امنیت</span>
              </div>
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Database & System Integrity Info */}
        <div className="lg:col-span-2 bg-white dark:bg-[#172640] rounded-2xl p-5 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#10264B] dark:text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-[#FF8A00]" />
              <span>وضعیت سلامت و پایداری پایگاه‌داده</span>
            </h3>

            <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>متصل و فعال</span>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56]">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">پایگاه داده ماندگار</span>
              <span className="text-xs font-bold text-[#10264B] dark:text-white mt-1 block">JSON اتمیک با پشتیبان</span>
            </div>

            <div className="p-3 rounded-xl bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56]">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">موتور احراز هویت</span>
              <span className="text-xs font-bold text-[#10264B] dark:text-white mt-1 block">scrypt + Salt هشینگ</span>
            </div>

            <div className="p-3 rounded-xl bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56]">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">نسخه سیستم مدیریت</span>
              <span className="text-xs font-bold text-[#10264B] dark:text-white mt-1 block font-mono">v1.0.0-meshgin</span>
            </div>
          </div>

          {/* Audit Activity List */}
          <div className="pt-2 border-t border-[#E5EAF2] dark:border-[#293B56]">
            <h4 className="font-bold text-xs text-slate-600 dark:text-slate-300 mb-2.5 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#FF8A00]" />
              <span>آخرین فعالیت‌های ثبت‌شده در سیستم (Audit Logs)</span>
            </h4>

            {logs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">هنوز رویدادی ثبت نشده است.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {logs.map((log) => (
                  <div 
                    key={log.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#F5F7FC] dark:bg-[#20334F] text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#10264B] dark:text-slate-200">{log.username}:</span>
                      <span className="text-slate-600 dark:text-slate-300">{log.details}</span>
                    </div>

                    <span className="text-[10px] text-slate-400 font-mono shrink-0">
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
