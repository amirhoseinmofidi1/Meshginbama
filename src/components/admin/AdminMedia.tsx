import React, { useState, useEffect, useRef } from 'react';
import { 
  Image as ImageIcon, Upload, Trash2, Copy, 
  Check, CheckCircle2, AlertCircle, Eye, File 
} from 'lucide-react';
import { MediaItem } from '../../utils/apiClient';

export const AdminMedia: React.FC = () => {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/media');
      const data = await res.json();
      if (data.success) {
        setMediaList(data.media || []);
      }
    } catch {
      console.error('Failed to load media');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (file.size > 10 * 1024 * 1024) {
      alert('حجم فایل نباید بیش از ۱۰ مگابایت باشد.');
      return;
    }

    setUploading(true);
    const reader = new FileReader();

    reader.onload = async () => {
      const base64 = reader.result as string;
      const token = localStorage.getItem('meshgin_admin_token');

      try {
        const res = await fetch('/api/media/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type,
            dataBase64: base64,
            altText: file.name.split('.')[0],
          }),
        });

        const data = await res.json();
        if (data.success) {
          showToast('تصویر با موفقیت در کتابخانه ذخیره شد.');
          fetchMedia();
        } else {
          alert(data.error || 'خطا در بارگذاری تصویر.');
        }
      } catch {
        alert('خطای ارتباط با سرور.');
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };

    reader.readAsDataURL(file);
  };

  const handleCopyUrl = (url: string, id: string) => {
    const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    showToast('آدرس تصویر در کلیپ‌بورد کپی شد.');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`آیا از حذف تصویر «${name}» اطمینان دارید؟`)) {
      const token = localStorage.getItem('meshgin_admin_token');
      try {
        const res = await fetch(`/api/media/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (res.ok) {
          showToast('تصویر با موفقیت حذف شد.');
          fetchMedia();
        }
      } catch {
        alert('خطا در حذف تصویر.');
      }
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast */}
      {toastMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header & Upload Box */}
      <div className="bg-white dark:bg-[#172640] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#10264B] dark:text-white flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-sky-500" />
              <span>کتابخانه چندرسانه‌ای مشگین‌باما ({mediaList.length} فایل)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              آپلود و بایگانی تصاویر مشاغل، جاذبه‌ها و مقالات با لینک دائمی و بهینه‌سازی خودکار
            </p>
          </div>

          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#FF8A00] hover:bg-[#e67a00] text-white shadow-md shadow-[#FF8A00]/25 transition-all cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'در حال بارگذاری...' : 'آپلود تصویر جدید'}</span>
            </button>
          </div>
        </div>

        {/* Drag & Drop Area */}
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-[#E5EAF2] dark:border-[#293B56] hover:border-[#FF8A00] dark:hover:border-[#FF8A00] rounded-2xl p-6 text-center cursor-pointer transition-colors bg-[#F5F7FC]/50 dark:bg-[#111D32]/50"
        >
          <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/40 text-sky-500 flex items-center justify-center mx-auto mb-2 shadow-2xs">
            <Upload className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold text-[#10264B] dark:text-white block">
            برای بارگذاری تصویر کلیک کنید یا فایل را بکشید و اینجا رها کنید
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">
            فرمت‌های مجاز: JPG, PNG, WebP, SVG تا سقف ۱۰ مگابایت
          </span>
        </div>
      </div>

      {/* Media Grid */}
      {mediaList.length === 0 ? (
        <div className="bg-white dark:bg-[#172640] rounded-3xl p-12 text-center border border-[#E5EAF2] dark:border-[#293B56] space-y-2">
          <ImageIcon className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="font-bold text-sm text-[#10264B] dark:text-white">هنوز تصویری آپلود نشده است</h3>
          <p className="text-xs text-slate-400">از دکمه بالا برای افزودن اولین تصویر استفاده فرمایید.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {mediaList.map((m) => (
            <div
              key={m.id}
              className="bg-white dark:bg-[#172640] rounded-2xl border border-[#E5EAF2] dark:border-[#293B56] overflow-hidden shadow-xs hover:border-[#FF8A00] transition-colors flex flex-col justify-between group"
            >
              <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                <img
                  src={m.url}
                  alt={m.altText || m.filename}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </div>

              <div className="p-3 space-y-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate" title={m.filename}>
                  {m.filename}
                </span>

                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>{(m.size / 1024).toFixed(1)} KB</span>
                  <span>{new Date(m.uploadedAt).toLocaleDateString('fa-IR')}</span>
                </div>
              </div>

              <div className="p-2.5 pt-0 flex items-center justify-between border-t border-[#E5EAF2] dark:border-[#293B56] gap-1">
                <button
                  type="button"
                  onClick={() => handleCopyUrl(m.url, m.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#F5F7FC] dark:bg-[#20334F] text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:text-[#FF8A00] transition-colors"
                >
                  {copiedId === m.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-600">کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>کپی لینک</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(m.id, m.filename)}
                  className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 hover:bg-red-100 transition-colors"
                  title="حذف"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
