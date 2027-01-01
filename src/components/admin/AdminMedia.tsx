import React, { useState, useEffect, useRef } from 'react';
import { 
  Image as ImageIcon, Upload, Trash2, Copy, 
  Check, CheckCircle2, AlertCircle, Eye, Search, 
  ExternalLink, ShieldAlert, Link as LinkIcon 
} from 'lucide-react';
import { api, MediaItem } from '../../utils/apiClient';

export const AdminMedia: React.FC = () => {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMediaDetail, setSelectedMediaDetail] = useState<MediaItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const items = await api.getMedia();
      setMediaList(items);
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
      const token = api.getToken();

      try {
        const res = await fetch(api.resolveUrl('/api/media/upload'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type || 'image/jpeg',
            dataBase64: base64,
            altText: file.name.split('.')[0],
          }),
        });

        const data = await res.json();
        if (data.success) {
          showToast('تصویر با موفقیت در فضای ابری ذخیره شد.');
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
    showToast('آدرس عمومی تصویر کپی شد.');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDelete = async (item: MediaItem) => {
    if (item.usageCount && item.usageCount > 0) {
      alert(
        `امکان حذف این تصویر وجود ندارد!\n\nاین تصویر در ${item.usageCount} بخش سایت در حال استفاده است:\n` +
        (item.usedIn ? item.usedIn.slice(0, 5).join('\n') : '') +
        '\n\nابتدا تصویر را از بخش‌های مربوطه خارج نمایید.'
      );
      return;
    }

    if (confirm(`آیا از حذف تصویر «${item.filename}» اطمینان دارید؟`)) {
      try {
        const res = await api.deleteMedia(item.id);
        if (res.success) {
          showToast('تصویر با موفقیت حذف شد.');
          fetchMedia();
        } else {
          alert(res.error || 'خطا در حذف تصویر.');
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

  const filteredMedia = mediaList.filter(m =>
    !searchTerm ||
    m.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (m.altText && m.altText.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 text-right animate-fadeIn">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-bold animate-bounce">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header & Upload Box */}
      <div className="bg-white dark:bg-[#1A2942] rounded-3xl p-6 border border-[#E5EAF2] dark:border-[#293B56] shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-2 rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950/40">
                <ImageIcon className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-[#10264B] dark:text-white">
                کتابخانه چندرسانه‌ای ابری ({mediaList.length} فایل)
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              بارگذاری، بایگانی ابری و ردیابی استفاده تصاویر در کسب‌وکارها، برگه‌ها، مقالات و جاذبه‌های گردشگری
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
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm bg-[#FF8A00] hover:bg-[#e67a00] text-white shadow-lg shadow-[#FF8A00]/25 transition-all cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'در حال بارگذاری...' : 'آپلود تصویر جدید'}</span>
            </button>
          </div>
        </div>

        {/* Search & Drag Drop Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="جستجو در بین نام تصاویر و برچسب‌ها..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FF8A00]/20"
            />
          </div>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full sm:w-auto px-5 py-2 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-orange-500 rounded-xl text-center cursor-pointer transition-colors text-xs text-slate-500 hover:text-orange-600 whitespace-nowrap"
          >
            <span>یا فایل را اینجا رها کنید (تا ۱۰ مگابایت)</span>
          </div>
        </div>
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs">در حال بارگذاری تصاویر...</div>
      ) : filteredMedia.length === 0 ? (
        <div className="bg-white dark:bg-[#1A2942] rounded-3xl p-16 text-center border border-[#E5EAF2] dark:border-[#293B56] space-y-2">
          <ImageIcon className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="font-bold text-sm text-[#10264B] dark:text-white">هیچ تصویری یافت نشد</h3>
          <p className="text-xs text-slate-400">برای بارگذاری اولین تصویر از دکمه «آپلود تصویر جدید» استفاده فرمایید.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredMedia.map((m) => {
            const isUsed = Boolean(m.usageCount && m.usageCount > 0);
            return (
              <div
                key={m.id}
                className="bg-white dark:bg-[#1A2942] rounded-2xl border border-[#E5EAF2] dark:border-[#293B56] overflow-hidden shadow-xs hover:border-[#FF8A00] transition-colors flex flex-col justify-between group"
              >
                <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                  <img
                    src={m.url}
                    alt={m.altText || m.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    loading="lazy"
                  />

                  {/* Usage Badge */}
                  {isUsed ? (
                    <span 
                      onClick={() => setSelectedMediaDetail(m)}
                      className="absolute top-2 right-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm backdrop-blur-xs cursor-pointer flex items-center gap-1"
                      title="مشاهده بخش‌های استفاده شده"
                    >
                      <LinkIcon className="w-2.5 h-2.5" />
                      <span>استفاده در {m.usageCount} بخش</span>
                    </span>
                  ) : (
                    <span className="absolute top-2 right-2 bg-slate-800/80 text-slate-300 text-[10px] font-medium px-2 py-0.5 rounded-md backdrop-blur-xs">
                      آزاد (استفاده نشده)
                    </span>
                  )}
                </div>

                <div className="p-3 space-y-1.5">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate" title={m.filename}>
                    {m.filename}
                  </span>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>{(m.size / 1024).toFixed(1)} KB</span>
                    <span>{new Date(m.uploadedAt).toLocaleDateString('fa-IR')}</span>
                  </div>
                </div>

                <div className="p-2.5 pt-0 flex items-center justify-between border-t border-[#E5EAF2] dark:border-[#293B56] gap-1.5">
                  {/* Copy URL */}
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

                  {/* Public Link Preview */}
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="مشاهده مستقیم تصویر"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => handleDelete(m)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isUsed 
                        ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' 
                        : 'bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/40 cursor-pointer'
                    }`}
                    title={isUsed ? 'این تصویر در سایت در حال استفاده است و قابل حذف نیست' : 'حذف تصویر'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Usage Detail Modal */}
      {selectedMediaDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-[#1A2942] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden text-right p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <ShieldAlert className="w-5 h-5 text-blue-500" />
              <h3 className="font-bold text-sm text-slate-800 dark:text-white">
                بخش‌های استفاده کننده از این تصویر
              </h3>
            </div>

            <p className="text-xs text-slate-500">
              این فایل در بخش‌های زیر درج شده است و برای جلوگیری از شکستن پیوندهای سایت، حذف آن مسدود شده است:
            </p>

            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {selectedMediaDetail.usedIn && selectedMediaDetail.usedIn.length > 0 ? (
                selectedMediaDetail.usedIn.map((ref, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200">
                    • {ref}
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-400">اطلاعاتی یافت نشد.</div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedMediaDetail(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
              >
                متوجه شدم
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
