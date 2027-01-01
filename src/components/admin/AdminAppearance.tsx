import React, { useState, useEffect } from 'react';
import { 
  Palette, Layout, Menu, Phone, CheckCircle2, 
  Save, Plus, Trash2, ArrowUp, ArrowDown, Globe, 
  Image as ImageIcon, Sparkles, ExternalLink, ShieldCheck, AlertCircle 
} from 'lucide-react';
import { api } from '../../utils/apiClient';
import { SiteSettings, MenuItem } from '../../types';
import { MediaPickerModal } from './MediaPickerModal';

export const AdminAppearance: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'header' | 'menu' | 'footer' | 'theme' | 'seo'>('header');
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<'logo' | 'ogImage'>('logo');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await api.getSiteSettings();
      if (data) {
        setSettings(data);
      }
    } catch {
      console.error('Failed to load site settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await api.updateSiteSettings(settings);
      if (res.success) {
        showToast('تنظیمات ظاهر و چیدمان سایت با موفقیت ذخیره شد.');
      } else {
        alert(res.error || 'خطا در ذخیره تنظیمات');
      }
    } catch {
      alert('خطا در برقراری ارتباط با سرور.');
    } finally {
      setSaving(false);
    }
  };

  // Menu management helpers
  const menuItems: MenuItem[] = settings?.header?.menuItems || [];

  const updateMenuItems = (newItems: MenuItem[]) => {
    setSettings((prev: any) => ({
      ...prev,
      header: {
        ...prev?.header,
        menuItems: newItems,
      },
    }));
  };

  const addMenuItem = () => {
    const newItem: MenuItem = {
      id: `m_${Date.now()}`,
      title: 'پیوند جدید',
      url: '/',
      target: '_self',
      sortOrder: menuItems.length + 1,
    };
    updateMenuItems([...menuItems, newItem]);
  };

  const removeMenuItem = (id: string) => {
    updateMenuItems(menuItems.filter(m => m.id !== id));
  };

  const moveMenuItem = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= menuItems.length) return;
    const items = [...menuItems];
    const temp = items[index];
    items[index] = items[newIndex];
    items[newIndex] = temp;
    updateMenuItems(items);
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-400 text-xs">
        در حال بارگذاری تنظیمات ظاهر و قالب سایت...
      </div>
    );
  }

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
              <Palette className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-[#10264B] dark:text-white">
              تنظیمات ظاهر، چیدمان و منوهای سایت
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            شخصی‌سازی هدر، فوتر، منوی ناوبری، رنگ‌های سازمانی و پیش‌نمایش کارت‌های اشتراک‌گذاری در شبکه‌های اجتماعی
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="flex items-center gap-2 bg-gradient-to-r from-[#FF8A00] to-amber-500 hover:from-[#e67a00] hover:to-amber-600 text-white px-6 py-2.5 rounded-2xl font-bold text-xs shadow-lg shadow-[#FF8A00]/20 transition-all cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'در حال ذخیره‌سازی...' : 'ذخیره تمام تغییرات'}</span>
        </button>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A2942] rounded-2xl p-1 gap-1 overflow-x-auto">
        {[
          { id: 'header', label: 'سربرگ و لوگو (Header)', icon: Layout },
          { id: 'menu', label: 'فهرست و منوهای اصلی (Menu)', icon: Menu },
          { id: 'footer', label: 'پاورقی و اطلاعات تماس (Footer)', icon: Phone },
          { id: 'theme', label: 'رنگ‌بندی و برندینگ (Theme)', icon: Palette },
          { id: 'seo', label: 'سئو عمومی و اشتراک‌گذاری (SEO)', icon: Globe },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HEADER */}
      {activeSubTab === 'header' && (
        <div className="bg-white dark:bg-[#1A2942] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] space-y-5">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            تنظیمات سربرگ و هویت بصری
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">عنوان برند سایت</label>
              <input
                type="text"
                value={settings?.header?.title || ''}
                onChange={(e) => setSettings({
                  ...settings,
                  header: { ...settings.header, title: e.target.value }
                })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">شعار یا زیرعنوان پورتال</label>
              <input
                type="text"
                value={settings?.header?.subtitle || ''}
                onChange={(e) => setSettings({
                  ...settings,
                  header: { ...settings.header, subtitle: e.target.value }
                })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
              />
            </div>
          </div>

          {/* Logo URL */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">لوگوی اختصاصی مشگین‌باما</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings?.header?.logoUrl || ''}
                onChange={(e) => setSettings({
                  ...settings,
                  header: { ...settings.header, logoUrl: e.target.value }
                })}
                placeholder="https://..."
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono direction-ltr text-right"
              />
              <button
                type="button"
                onClick={() => {
                  setMediaTarget('logo');
                  setIsMediaPickerOpen(true);
                }}
                className="px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors"
              >
                انتخاب از رسانه
              </button>
            </div>
          </div>

          {/* Top Announcement Notice */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-slate-800 dark:text-white">نوار اطلاع‌رسانی بالای سایت (Top Notice Bar)</span>
              <label className="flex items-center gap-2 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={Boolean(settings?.header?.topNoticeEnabled)}
                  onChange={(e) => setSettings({
                    ...settings,
                    header: { ...settings.header, topNoticeEnabled: e.target.checked }
                  })}
                  className="w-4 h-4 text-orange-500 rounded"
                />
                <span className="text-slate-700 dark:text-slate-300 font-bold">نمایش در سایت</span>
              </label>
            </div>

            <input
              type="text"
              value={settings?.header?.topNotice || ''}
              onChange={(e) => setSettings({
                ...settings,
                header: { ...settings.header, topNotice: e.target.value }
              })}
              placeholder="متن اعلان بالای صفحه..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
        </div>
      )}

      {/* TAB 2: MENU BUILDER */}
      {activeSubTab === 'menu' && (
        <div className="bg-white dark:bg-[#1A2942] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                سازنده فهرست ناوبری بالای سایت
              </h3>
              <p className="text-xs text-slate-400">پیوندهای منو را مرتب، ویرایش یا اضافه کنید.</p>
            </div>

            <button
              onClick={addMenuItem}
              className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>افزودن آیتم جدید</span>
            </button>
          </div>

          <div className="space-y-2">
            {menuItems.map((item, index) => (
              <div 
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs"
              >
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => moveMenuItem(index, 'up')}
                    disabled={index === 0}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                    title="بالا"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => moveMenuItem(index, 'down')}
                    disabled={index === menuItems.length - 1}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                    title="پایین"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const updated = [...menuItems];
                      updated[index].title = e.target.value;
                      updateMenuItems(updated);
                    }}
                    placeholder="عنوان لینک"
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold"
                  />
                  <input
                    type="text"
                    value={item.url}
                    onChange={(e) => {
                      const updated = [...menuItems];
                      updated[index].url = e.target.value;
                      updateMenuItems(updated);
                    }}
                    placeholder="/page/about"
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono direction-ltr text-right"
                  />
                </div>

                <button
                  onClick={() => removeMenuItem(item.id)}
                  className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                  title="حذف آیتم"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: FOOTER */}
      {activeSubTab === 'footer' && (
        <div className="bg-white dark:bg-[#1A2942] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            تنظیمات پاورقی (Footer) و اطلاعات تماس شهری
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">متن درباره مشگین‌باما در فوتر</label>
            <textarea
              rows={3}
              value={settings?.footer?.aboutText || ''}
              onChange={(e) => setSettings({
                ...settings,
                footer: { ...settings.footer, aboutText: e.target.value }
              })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">تلفن پشتیبانی و هماهنگی</label>
              <input
                type="text"
                value={settings?.footer?.contactPhone || ''}
                onChange={(e) => setSettings({
                  ...settings,
                  footer: { ...settings.footer, contactPhone: e.target.value }
                })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">ایمیل رسمی</label>
              <input
                type="email"
                value={settings?.footer?.contactEmail || ''}
                onChange={(e) => setSettings({
                  ...settings,
                  footer: { ...settings.footer, contactEmail: e.target.value }
                })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono direction-ltr text-right"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">نشانی پورتال شهری</label>
            <input
              type="text"
              value={settings?.footer?.contactAddress || ''}
              onChange={(e) => setSettings({
                ...settings,
                footer: { ...settings.footer, contactAddress: e.target.value }
              })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">متن کپی‌رایت</label>
            <input
              type="text"
              value={settings?.footer?.copyrightText || ''}
              onChange={(e) => setSettings({
                ...settings,
                footer: { ...settings.footer, copyrightText: e.target.value }
              })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
        </div>
      )}

      {/* TAB 4: THEME */}
      {activeSubTab === 'theme' && (
        <div className="bg-white dark:bg-[#1A2942] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            رنگ‌بندی سازمانی و هویت پلتفرم شهری
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
              <label className="block text-xs font-bold text-slate-800 dark:text-white mb-2">رنگ سرمه‌ای تیره برند (Navy / Header)</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={settings?.theme?.primaryColor || '#10264B'}
                  onChange={(e) => setSettings({
                    ...settings,
                    theme: { ...settings.theme, primaryColor: e.target.value }
                  })}
                  className="w-12 h-10 rounded-xl border border-slate-300 cursor-pointer"
                />
                <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                  {settings?.theme?.primaryColor || '#10264B'}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
              <label className="block text-xs font-bold text-slate-800 dark:text-white mb-2">رنگ نارنجی ساوالان (Accent / CTA)</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={settings?.theme?.accentColor || '#FF8A00'}
                  onChange={(e) => setSettings({
                    ...settings,
                    theme: { ...settings.theme, accentColor: e.target.value }
                  })}
                  className="w-12 h-10 rounded-xl border border-slate-300 cursor-pointer"
                />
                <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                  {settings?.theme?.accentColor || '#FF8A00'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SEO & SOCIAL SHARING */}
      {activeSubTab === 'seo' && (
        <div className="bg-white dark:bg-[#1A2942] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            سئوی سراسری و پیش‌نمایش اشتراک‌گذاری در شبکه‌های اجتماعی
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">عنوان پیش‌فرض سایت در گوگل (Meta Title)</label>
            <input
              type="text"
              value={settings?.seo?.defaultTitle || ''}
              onChange={(e) => setSettings({
                ...settings,
                seo: { ...settings.seo, defaultTitle: e.target.value }
              })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">توضیحات پیش‌فرض سئو (Meta Description)</label>
            <textarea
              rows={3}
              value={settings?.seo?.defaultDescription || ''}
              onChange={(e) => setSettings({
                ...settings,
                seo: { ...settings.seo, defaultDescription: e.target.value }
              })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">کلمات کلیدی پورتال مشگین‌شهر</label>
            <input
              type="text"
              value={settings?.seo?.keywords || ''}
              onChange={(e) => setSettings({
                ...settings,
                seo: { ...settings.seo, keywords: e.target.value }
              })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          {/* Social Share Card Preview */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className="block text-xs font-bold text-slate-800 dark:text-white mb-2">پیش‌نمایش کارت اشتراک تلگرام / واتس‌اپ:</span>
            <div className="max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-50 dark:bg-slate-800">
              <div className="h-40 bg-slate-200 overflow-hidden">
                <img 
                  src={settings?.seo?.ogImage || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80'} 
                  alt="OG" 
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="p-3">
                <span className="text-[10px] text-slate-400 font-mono">meshginbama.ir</span>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{settings?.seo?.defaultTitle || 'مشگین‌باما'}</h4>
                <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">{settings?.seo?.defaultDescription || 'راهنمای جامع اماکن گردشگری و خدمات شهری مشگین‌شهر.'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => {
          if (mediaTarget === 'logo') {
            setSettings({ ...settings, header: { ...settings.header, logoUrl: url } });
          } else {
            setSettings({ ...settings, seo: { ...settings.seo, ogImage: url } });
          }
        }}
        title="انتخاب لوگوی سایت"
      />

    </div>
  );
};
