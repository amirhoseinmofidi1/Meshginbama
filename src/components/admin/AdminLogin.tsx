import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { api, AdminUser } from '../../utils/apiClient';
import { ThemeToggle } from '../ThemeToggle';

interface AdminLoginProps {
  onLoginSuccess: (user: AdminUser) => void;
  onReturnToSite: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onReturnToSite }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMessage('لطفاً نام کاربری و رمز عبور را وارد فرمایید.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const res = await api.login(username.trim(), password.trim());
      if (res.success && res.user) {
        onLoginSuccess(res.user);
      } else {
        setErrorMessage(res.error || 'اطلاعات ورود نادرست است.');
      }
    } catch (err: any) {
      setErrorMessage('خطای اتصال به سرور مدیریت.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#F5F7FC] dark:bg-[#0B1220] transition-colors relative">
      {/* Top Controls: Return to Site & Theme Toggle */}
      <div className="absolute top-5 left-5 right-5 flex items-center justify-between z-10 max-w-5xl mx-auto">
        <button
          onClick={onReturnToSite}
          className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#10264B] dark:text-slate-200 bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] px-4 py-2 rounded-xl shadow-xs hover:border-[#FF8A00] transition-colors"
        >
          <ArrowRight className="w-4 h-4 text-[#FF8A00]" />
          <span>بازگشت به سایت اصلی</span>
        </button>

        <ThemeToggle />
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md bg-white dark:bg-[#172640] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6 text-right">
        {/* Brand & Title */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EDF1F7] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-9 h-9 text-[#FF8A00]" />
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#10264B] dark:text-white">
              سامانه مدیریت محتوای مشگین‌باما
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              ورود امن به پنل مدیریت دایرکتوری و خدمات شهری
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              نام کاربری
            </label>
            <div className="relative">
              <input
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="نام کاربری مدیریت (مثال: admin)"
                className="w-full text-xs sm:text-sm bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl pl-3 pr-10 py-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00] transition-colors"
              />
              <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              کلمه عبور
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="رمز عبور حساب مدیریت"
                className="w-full text-xs sm:text-sm bg-[#F5F7FC] dark:bg-[#20334F] border border-[#E5EAF2] dark:border-[#293B56] rounded-xl pl-10 pr-10 py-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF8A00] transition-colors"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-[#FF8A00] hover:bg-[#e67a00] active:scale-[0.99] transition-all shadow-md shadow-[#FF8A00]/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>در حال اعتبارسنجی...</span>
              </>
            ) : (
              <span>ورود به پنل مدیریت</span>
            )}
          </button>
        </form>

        <div className="pt-2 text-center border-t border-[#E5EAF2] dark:border-[#293B56]">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            ورود به این بخش تنها مختص مدیران تأییدشده مشگین‌باما است. کلیه درخواست‌ها با آدرس IP ثبت و محافظت می‌شوند.
          </p>
        </div>
      </div>
    </div>
  );
};
