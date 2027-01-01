import React, { useState, useEffect } from 'react';
import { 
  Users, Key, ShieldCheck, UserPlus, CheckCircle2, 
  AlertCircle, Activity, Lock, Eye, EyeOff 
} from 'lucide-react';
import { AdminUser, AuditLog, api } from '../../utils/apiClient';

interface AdminUsersProps {
  currentUser: AdminUser;
}

export const AdminUsers: React.FC<AdminUsersProps> = ({ currentUser }) => {
  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [passMessage, setPassMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Users List (Super Admin)
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // New Admin Form State
  const [newAdmin, setNewAdmin] = useState({
    username: '',
    name: '',
    email: '',
    role: 'admin' as 'admin' | 'editor',
    password: '',
  });
  const [createAdminLoading, setCreateAdminLoading] = useState(false);
  const [createMessage, setCreateMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchUsersAndLogs = async () => {
    if (currentUser.role === 'superadmin') {
      try {
        const token = localStorage.getItem('meshgin_admin_token');
        const res = await fetch('/api/auth/users', {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) {
          setUsers(data.users || []);
        }
      } catch (e) {
        console.error(e);
      }
    }

    try {
      const logs = await api.getAuditLogs(30);
      setAuditLogs(logs);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchUsersAndLogs();
  }, [currentUser]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPassMessage({ type: 'error', text: 'کلمه عبور جدید و تکرار آن یکسان نیستند.' });
      return;
    }

    if (newPassword.length < 6) {
      setPassMessage({ type: 'error', text: 'کلمه عبور جدید باید حداقل دارای ۶ کاراکتر باشد.' });
      return;
    }

    setPassLoading(true);
    setPassMessage(null);

    const res = await api.changePassword(currentPassword, newPassword);
    if (res.success) {
      setPassMessage({ type: 'success', text: 'رمز عبور با موفقیت تغییر یافت.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      fetchUsersAndLogs();
    } else {
      setPassMessage({ type: 'error', text: res.error || 'خطا در تغییر رمز عبور.' });
    }
    setPassLoading(false);
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmin.username || !newAdmin.name || !newAdmin.password) {
      setCreateMessage({ type: 'error', text: 'لطفاً کلیه فیلدهای ستاره‌دار را تکمیل فرمایید.' });
      return;
    }

    setCreateAdminLoading(true);
    setCreateMessage(null);

    try {
      const token = localStorage.getItem('meshgin_admin_token');
      const res = await fetch('/api/auth/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(newAdmin),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCreateMessage({ type: 'success', text: `حساب کاربری جدید برای ${newAdmin.name} ایجاد شد.` });
        setNewAdmin({ username: '', name: '', email: '', role: 'admin', password: '' });
        fetchUsersAndLogs();
      } else {
        setCreateMessage({ type: 'error', text: data.error || 'خطا در ساخت مدیر جدید.' });
      }
    } catch {
      setCreateMessage({ type: 'error', text: 'خطای ارتباط با سرور.' });
    } finally {
      setCreateAdminLoading(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Top Profile Card */}
      <div className="bg-white dark:bg-[#172640] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FF8A00] text-white flex items-center justify-center font-black text-xl shadow-md shadow-[#FF8A00]/25">
            {currentUser.name.slice(0, 1)}
          </div>
          <div>
            <h2 className="text-lg font-black text-[#10264B] dark:text-white">
              {currentUser.name}
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
              <span>نام کاربری: <strong className="font-mono text-[#FF8A00]">@{currentUser.username}</strong></span>
              <span>·</span>
              <span>سطح دسترسی: <strong className="text-emerald-600 dark:text-emerald-400 font-bold">{currentUser.role === 'superadmin' ? 'مدیر ارشد کل سیستم' : 'مدیر محتوا'}</strong></span>
            </div>
          </div>
        </div>

        <div className="text-left font-mono text-xs text-slate-400 bg-[#F5F7FC] dark:bg-[#20334F] px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#293B56]">
          شناسه یکتا: {currentUser.id}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Change Password Form */}
        <div className="bg-white dark:bg-[#172640] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAF2] dark:border-[#293B56]">
            <Key className="w-5 h-5 text-[#FF8A00]" />
            <div>
              <h3 className="font-bold text-sm sm:text-base text-[#10264B] dark:text-white">
                تغییر کلمه عبور اختصاصی
              </h3>
              <p className="text-[11px] text-slate-500">رمز عبور با الگوریتم رمزنگاری هش یک‌طرفه محافظت می‌شود</p>
            </div>
          </div>

          {passMessage && (
            <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
              passMessage.type === 'success' 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200' 
                : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200'
            }`}>
              {passMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{passMessage.text}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                کلمه عبور فعلی *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="رمز عبور فعلی خود را وارد فرمایید"
                className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                کلمه عبور جدید *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="حداقل ۶ کاراکتر"
                className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                تکرار کلمه عبور جدید *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="تکرار رمز عبور جدید"
                className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="rounded text-[#FF8A00]"
                />
                <span>نمایش حروف رمز</span>
              </label>

              <button
                type="submit"
                disabled={passLoading}
                className="px-6 py-2.5 rounded-xl font-bold text-white bg-[#FF8A00] hover:bg-[#e67a00] shadow-md shadow-[#FF8A00]/25 transition-colors cursor-pointer"
              >
                {passLoading ? 'در حال ذخیره...' : 'به‌روزرسانی رمز عبور'}
              </button>
            </div>
          </form>
        </div>

        {/* 2. Create New Admin (Super Admin Feature) */}
        {currentUser.role === 'superadmin' ? (
          <div className="bg-white dark:bg-[#172640] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAF2] dark:border-[#293B56]">
              <UserPlus className="w-5 h-5 text-emerald-500" />
              <div>
                <h3 className="font-bold text-sm sm:text-base text-[#10264B] dark:text-white">
                  تعریف مدیر جدید برای پورتال
                </h3>
                <p className="text-[11px] text-slate-500">منحصراً در اختیار مدیر ارشد سامانه</p>
              </div>
            </div>

            {createMessage && (
              <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                createMessage.type === 'success' 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {createMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{createMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleCreateAdmin} className="space-y-3.5 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    نام و نام خانوادگی *
                  </label>
                  <input
                    type="text"
                    required
                    value={newAdmin.name}
                    onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                    placeholder="مثال: رضا صادقی"
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    نام کاربری انگلیسی *
                  </label>
                  <input
                    type="text"
                    required
                    value={newAdmin.username}
                    onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
                    placeholder="reza_sadeghi"
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    پست الکترونیکی
                  </label>
                  <input
                    type="email"
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                    placeholder="email@example.com"
                    className="w-full font-mono text-left bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    نقش و سطح دسترسی کاربر
                  </label>
                  <select
                    value={newAdmin.role}
                    onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value as any })}
                    className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                  >
                    <option value="admin">مدیر عمومی (Admin)</option>
                    <option value="content_manager">مدیر محتوا و برگه‌ها (Content Manager)</option>
                    <option value="media_manager">مسئول رسانه و تصاویر (Media Manager)</option>
                    <option value="business_manager">مدیر اصناف و اماکن (Business Manager)</option>
                    <option value="business_owner">صاحب کسب‌وکار (Business Owner)</option>
                    <option value="editor">ویرایشگر محتوا (Editor)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  کلمه عبور اولیه *
                </label>
                <input
                  type="password"
                  required
                  value={newAdmin.password}
                  onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                  placeholder="رمز عبور قوی"
                  className="w-full bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00]"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={createAdminLoading}
                  className="px-6 py-2.5 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  {createAdminLoading ? 'در حال ثبت...' : 'ایجاد حساب مدیر'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#172640] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs flex flex-col justify-center text-center space-y-3">
            <ShieldCheck className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
            <h4 className="font-bold text-sm text-[#10264B] dark:text-white">
              مدیریت کاربران منحصراً در اختیار مدیر ارشد است
            </h4>
            <p className="text-xs text-slate-500">
              شما با سطح دسترسی فعلی مجاز به تغییر رمز عبور اختصاصی خود هستید.
            </p>
          </div>
        )}
      </div>

      {/* Audit Logs History */}
      <div className="bg-white dark:bg-[#172640] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-4">
        <h3 className="font-bold text-sm text-[#10264B] dark:text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#FF8A00]" />
          <span>تاریخچه وقایع امنیتی و فعالیت مدیران (Audit Trail)</span>
        </h3>

        <div className="space-y-2 max-h-72 overflow-y-auto">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F7FC] dark:bg-[#20334F] text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="font-bold text-[#10264B] dark:text-white font-mono">
                  {log.action}
                </span>
                <span className="text-slate-600 dark:text-slate-300">
                  توسط <strong>{log.username}</strong>: {log.details}
                </span>
              </div>

              <span className="text-[11px] text-slate-400 font-mono shrink-0">
                {new Date(log.timestamp).toLocaleString('fa-IR')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
