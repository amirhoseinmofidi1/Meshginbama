import React, { useState } from 'react';
import { 
  LayoutDashboard, Building2, Layers, Mountain, 
  FileText, Image as ImageIcon, Users, LogOut, 
  ExternalLink, Menu, X, ShieldCheck, ChevronLeft,
  Bell, Sparkles, RefreshCw, Newspaper, Palette
} from 'lucide-react';
import { AdminUser } from '../../utils/apiClient';
import { ThemeToggle } from '../ThemeToggle';

export type AdminTab = 
  | 'dashboard' 
  | 'businesses' 
  | 'categories' 
  | 'attractions' 
  | 'pages' 
  | 'articles' 
  | 'media' 
  | 'appearance' 
  | 'users';

interface AdminLayoutProps {
  user: AdminUser;
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  onLogout: () => void;
  onReturnToSite: () => void;
  pendingCount?: number;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  user,
  activeTab,
  onTabChange,
  onLogout,
  onReturnToSite,
  pendingCount = 0,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Role-based visibility
  const role = user?.role || 'admin';

  const allMenuItems: { id: AdminTab; label: string; icon: any; badge?: number; roles: string[] }[] = [
    { id: 'dashboard', label: 'داشبورد مدیریتی', icon: LayoutDashboard, roles: ['superadmin', 'admin', 'editor', 'content_manager', 'business_manager'] },
    { id: 'pages', label: 'برگه‌ها و صفحه‌ساز', icon: FileText, roles: ['superadmin', 'admin', 'editor', 'content_manager'] },
    { id: 'articles', label: 'اخبار و مقالات شهری', icon: Newspaper, roles: ['superadmin', 'admin', 'editor', 'content_manager'] },
    { id: 'businesses', label: 'مدیریت کسب‌وکارها', icon: Building2, badge: pendingCount > 0 ? pendingCount : undefined, roles: ['superadmin', 'admin', 'business_manager', 'business_owner'] },
    { id: 'categories', label: 'مدیریت دسته‌بندی‌ها', icon: Layers, roles: ['superadmin', 'admin', 'business_manager'] },
    { id: 'attractions', label: 'جاذبه‌های گردشگری', icon: Mountain, roles: ['superadmin', 'admin', 'business_manager', 'content_manager'] },
    { id: 'media', label: 'کتابخانه رسانه', icon: ImageIcon, roles: ['superadmin', 'admin', 'editor', 'content_manager', 'media_manager'] },
    { id: 'appearance', label: 'ظاهر و قالب سایت', icon: Palette, roles: ['superadmin', 'admin'] },
    { id: 'users', label: 'کاربران و سطوح دسترسی', icon: Users, roles: ['superadmin', 'admin'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(role));

  const handleSelectTab = (tab: AdminTab) => {
    onTabChange(tab);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen w-full flex bg-[#F5F7FC] dark:bg-[#0B1220] text-[#17243A] dark:text-[#F1F5FC] transition-colors relative">
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 bottom-0 right-0 z-50 w-72 bg-white dark:bg-[#111D32] border-l border-[#E5EAF2] dark:border-[#293B56]
        flex flex-col justify-between transition-transform duration-300 ease-in-out shadow-xl lg:shadow-none
        ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="p-5 border-b border-[#E5EAF2] dark:border-[#293B56]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF8A00] text-white flex items-center justify-center shadow-md shadow-[#FF8A00]/25">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-black text-base text-[#10264B] dark:text-white leading-tight">
                  پنل مدیریت
                </h2>
                <span className="text-[11px] text-[#FF8A00] font-bold">مشگین‌باما CMS</span>
              </div>
            </div>

            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto p-3.5 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FF8A00] text-white shadow-md shadow-[#FF8A00]/25'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-[#EDF1F7] dark:hover:bg-[#172640] hover:text-[#10264B] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                    isActive
                      ? 'bg-white text-[#FF8A00]'
                      : 'bg-red-500 text-white'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: User Info & Actions */}
        <div className="p-4 border-t border-[#E5EAF2] dark:border-[#293B56] space-y-3 bg-[#F5F7FC]/50 dark:bg-[#172640]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#10264B] dark:bg-[#20334F] text-[#FF8A00] flex items-center justify-center font-black text-sm shrink-0">
              {user.name.slice(0, 1)}
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-bold text-[#10264B] dark:text-white truncate">
                {user.name}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                نقش: {user.role === 'superadmin' ? 'مدیر ارشد' : 'مدیر محتوا'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={onReturnToSite}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-[#FF8A00] transition-colors shadow-2xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>مشاهده سایت</span>
            </button>

            <button
              onClick={onLogout}
              className="p-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors"
              title="خروج از حساب مدیریت"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:mr-72">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#111D32]/90 backdrop-blur-md border-b border-[#E5EAF2] dark:border-[#293B56] px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#EDF1F7] dark:bg-[#172640] text-[#10264B] dark:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <h1 className="text-sm sm:text-base font-black text-[#10264B] dark:text-white">
                {menuItems.find(m => m.id === activeTab)?.label}
              </h1>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                پورتال جامع مشگین‌باما · نسخه ۱.۰
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4">
            <button
              onClick={onReturnToSite}
              className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-[#10264B] dark:text-slate-200 bg-[#EDF1F7] dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] px-3 py-1.5 rounded-xl hover:border-[#FF8A00] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#FF8A00]" />
              <span>مشاهده سایت اصلی</span>
            </button>

            <ThemeToggle />
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
