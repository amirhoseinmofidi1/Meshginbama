import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Upload, Image as ImageIcon, Search, Check, 
  ExternalLink, AlertCircle, Loader2 
} from 'lucide-react';
import { api, MediaItem } from '../../utils/apiClient';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string, mediaItem?: MediaItem) => void;
  title?: string;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  title = 'انتخاب یا بارگذاری تصویر از کتابخانه رسانه',
}) => {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUrl, setSelectedUrl] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      loadMedia();
      setSelectedUrl('');
      setSelectedItem(null);
      setError(null);
    }
  }, [isOpen]);

  const loadMedia = async () => {
    setLoading(true);
    try {
      const items = await api.getMedia();
      setMediaList(items);
    } catch {
      setError('خطا در بارگذاری رسانه‌ها.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (file.size > 10 * 1024 * 1024) {
      setError('حجم فایل نباید بیش از ۱۰ مگابایت باشد.');
      return;
    }

    setUploading(true);
    setError(null);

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
          }),
        });

        const data = await res.json();
        if (data.success && data.media) {
          setMediaList(prev => [data.media, ...prev]);
          setSelectedUrl(data.media.url);
          setSelectedItem(data.media);
        } else {
          setError(data.error || 'خطا در بارگذاری فایل');
        }
      } catch {
        setError('خطا در برقراری ارتباط با سرور.');
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };

    reader.onerror = () => {
      setError('خطا در خواندن فایل.');
      setUploading(false);
    };

    reader.readAsDataURL(file);
  };

  const filteredMedia = mediaList.filter(item => 
    !searchTerm || 
    item.filename.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (item.altText && item.altText.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleConfirm = () => {
    if (selectedUrl) {
      onSelect(selectedUrl, selectedItem || undefined);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-right">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">{title}</h3>
              <p className="text-xs text-slate-500">انتخاب تصویر برای برگه، مقاله یا بنر</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
            <input 
              type="text"
              placeholder="جستجو بر اساس نام فایل یا متن جایگزین..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-9 pl-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            />
          </div>

          <div className="flex items-center gap-2">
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
              className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2 rounded-xl text-xs font-medium shadow-sm shadow-orange-500/20 transition-all disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>در حال آپلود...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>آپلود تصویر جدید</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mx-4 mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Media Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin mb-2 text-orange-500" />
              <p className="text-xs">در حال بارگذاری تصاویر...</p>
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl">
              <ImageIcon className="w-12 h-12 text-slate-300 mb-2 stroke-[1.5]" />
              <p className="text-sm font-medium text-slate-600 mb-1">هیچ تصویری یافت نشد</p>
              <p className="text-xs text-slate-400 mb-4">می‌توانید تصویر دلخواه خود را بارگذاری کنید.</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-orange-600 bg-orange-50 px-3 py-1.5 rounded-lg hover:bg-orange-100 transition-colors"
              >
                انتخاب فایل از کامپیوتر
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredMedia.map(item => {
                const isSelected = selectedUrl === item.url;
                return (
                  <div 
                    key={item.id}
                    onClick={() => {
                      setSelectedUrl(item.url);
                      setSelectedItem(item);
                    }}
                    className={`group relative rounded-xl border-2 overflow-hidden cursor-pointer transition-all aspect-square bg-slate-100 ${
                      isSelected 
                        ? 'border-orange-500 ring-2 ring-orange-500/30 shadow-md' 
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <img 
                      src={item.url} 
                      alt={item.altText || item.filename}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />

                    {/* Usage Badge */}
                    {item.usageCount && item.usageCount > 0 ? (
                      <span className="absolute top-1.5 right-1.5 bg-blue-600/90 text-white text-[10px] px-1.5 py-0.5 rounded-md font-medium shadow-sm backdrop-blur-xs">
                        {item.usageCount} بخش
                      </span>
                    ) : null}

                    {/* Selected Overlay Checkmark */}
                    {isSelected && (
                      <div className="absolute inset-0 bg-orange-600/20 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-lg">
                          <Check className="w-5 h-5 stroke-[2.5]" />
                        </div>
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent p-2 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-[11px] font-medium truncate direction-ltr text-right">{item.filename}</p>
                      <p className="text-[9px] text-slate-300 mt-0.5">{(item.size / 1024).toFixed(0)} KB</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            {selectedUrl ? (
              <span className="flex items-center gap-1.5 text-slate-700 font-medium truncate max-w-[320px]">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                تصویر انتخاب شده: <span className="direction-ltr font-mono text-[11px]">{selectedItem?.filename || 'انتخاب شد'}</span>
              </span>
            ) : (
              <span>لطفاً یکی از تصاویر بالا را انتخاب نمایید.</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-200 transition-colors"
            >
              انصراف
            </button>
            <button
              onClick={handleConfirm}
              disabled={!selectedUrl}
              className="px-5 py-2 rounded-xl text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
            >
              تأیید و درج تصویر
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
