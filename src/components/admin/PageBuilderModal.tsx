import React, { useState, useEffect } from 'react';
import { 
  X, Plus, Trash2, ArrowUp, ArrowDown, Copy, 
  Smartphone, Monitor, Eye, Save, Settings, 
  Layers, Image as ImageIcon, Type, Layout, Grid, 
  MapPin, Newspaper, Megaphone, Compass, Sparkles,
  ExternalLink, Undo, CheckCircle2, AlertCircle, Palette
} from 'lucide-react';
import { BlockType, PageBlock, PageBuilderData } from '../../types';
import { MediaPickerModal } from './MediaPickerModal';

interface PageBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageId?: string;
  initialTitle: string;
  initialSlug: string;
  initialContent: string;
  initialSeoTitle?: string;
  initialSeoDescription?: string;
  initialIsPublished?: boolean;
  onSave: (data: {
    title: string;
    slug: string;
    content: string;
    seoTitle?: string;
    seoDescription?: string;
    isPublished: boolean;
  }) => Promise<void>;
}

const AVAILABLE_BLOCKS: { type: BlockType; label: string; desc: string; icon: any; category: string }[] = [
  { type: 'hero', label: 'بخش هیرو (Hero Banner)', desc: 'بخش سربرگ بزرگ با عنوان جذاب، دکمه و تصویر شاخص', icon: Sparkles, category: 'طرح‌بندی' },
  { type: 'banner', label: 'بنر اطلاع‌رسانی / تبلیغاتی', desc: 'کادر برجسته اطلاعیه شهری یا تخفیف ویژه', icon: Megaphone, category: 'طرح‌بندی' },
  { type: 'text', label: 'بخش متن و محتوا', desc: 'متن توضیحی، سرتیتر، لیست و مقاله‌های معرفی', icon: Type, category: 'محتوا' },
  { type: 'image', label: 'تک تصویر شاخص', desc: 'نمایش تصویر با زیرنویس و ابعاد سفارشی', icon: ImageIcon, category: 'رسانه' },
  { type: 'gallery', label: 'گالری تصاویر چندگانه', desc: 'مجموعه تصاویر شهری در شبکه ۳ یا ۴ ستونی', icon: Grid, category: 'رسانه' },
  { type: 'categories', label: 'کارت‌های دسته‌بندی مشاغل', desc: 'شبکه آیکون دسته‌بندی‌های خدماتی و صنفی مشگین‌شهر', icon: Layout, category: 'شهری' },
  { type: 'businesses', label: 'کسب‌وکارهای منتخب', desc: 'کارت‌های ویترین اصناف، هتل‌ها و رستوران‌ها', icon: Grid, category: 'شهری' },
  { type: 'attractions', label: 'جاذبه‌های گردشگری سبلان', desc: 'کارت‌های مناطق دیدنی (پل معلق، آبگرم‌ها، قلعه قهقهه)', icon: Compass, category: 'شهری' },
  { type: 'news', label: 'آخرین اخبار و اطلاعیه‌ها', desc: 'ویترین آخرین مقالات و اطلاعیه‌های شهری', icon: Newspaper, category: 'محتوا' },
  { type: 'map', label: 'نقشه و موقعیت شهری', desc: 'کادر راهنما و هدایت نقشه موقعیت مکانی', icon: MapPin, category: 'شهری' },
  { type: 'button', label: 'دکمه اقدام به عمل (CTA)', desc: 'دکمه هدایت به ثبت نام، تماس یا مسیریابی', icon: ExternalLink, category: 'طرح‌بندی' },
  { type: 'ads', label: 'جایگاه آگهی شهری', desc: 'فضای استاندارد نمایش بنر اسپانسر و تبلیغات', icon: Megaphone, category: 'طرح‌بندی' },
];

export const PageBuilderModal: React.FC<PageBuilderModalProps> = ({
  isOpen,
  onClose,
  pageId,
  initialTitle,
  initialSlug,
  initialContent,
  initialSeoTitle,
  initialSeoDescription,
  initialIsPublished = true,
  onSave,
}) => {
  const [title, setTitle] = useState(initialTitle || '');
  const [slug, setSlug] = useState(initialSlug || '');
  const [seoTitle, setSeoTitle] = useState(initialSeoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initialSeoDescription || '');
  const [isPublished, setIsPublished] = useState(initialIsPublished);

  const [blocks, setBlocks] = useState<PageBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isAddBlockOpen, setIsAddBlockOpen] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaTargetField, setMediaTargetField] = useState<'image' | 'gallery'>('image');
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'blocks' | 'settings'>('blocks');

  // Parse existing content if it contains PageBuilder JSON
  useEffect(() => {
    setTitle(initialTitle || '');
    setSlug(initialSlug || '');
    setSeoTitle(initialSeoTitle || '');
    setSeoDescription(initialSeoDescription || '');
    setIsPublished(initialIsPublished);

    if (initialContent && initialContent.trim().startsWith('{"isBuilder":true')) {
      try {
        const parsed = JSON.parse(initialContent) as PageBuilderData;
        if (parsed.sections && Array.isArray(parsed.sections)) {
          setBlocks(parsed.sections);
          if (parsed.sections.length > 0) {
            setSelectedBlockId(parsed.sections[0].id);
          }
          return;
        }
      } catch (e) {
        console.error('Error parsing page builder JSON', e);
      }
    }

    // Default template if brand new or plain text
    if (!initialContent || !initialContent.trim().startsWith('{"isBuilder":true')) {
      const defaultBlocks: PageBlock[] = [
        {
          id: `block_${Date.now()}_1`,
          type: 'hero',
          title: initialTitle || 'به صفحه ویژه مشگین‌باما خوش آمدید',
          subtitle: 'راهنمای جامع، اماکن و خدمات برگزیده شهرستان مشگین‌شهر',
          buttonText: 'مشاهده کسب‌وکارها',
          buttonLink: '/businesses',
          imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80',
          backgroundColor: '#10264B',
          textColor: '#ffffff',
          paddingY: 'large',
          isVisibleOnMobile: true,
          isVisibleOnDesktop: true,
          isActive: true,
        },
        {
          id: `block_${Date.now()}_2`,
          type: 'text',
          title: 'درباره این بخش',
          content: initialContent && !initialContent.startsWith('{') 
            ? initialContent 
            : 'مشگین‌شهر با قدمت تاریخی کهن و موقعیت بی‌نظیر در دامنه سبلان، یکی از قطب‌های برجسته گردشگری شمال‌غرب کشور است.',
          paddingY: 'medium',
          isVisibleOnMobile: true,
          isVisibleOnDesktop: true,
          isActive: true,
        },
        {
          id: `block_${Date.now()}_3`,
          type: 'businesses',
          title: 'کسب‌وکارهای مرتبط و برگزیده',
          subtitle: 'منتخب اصناف و خدمات تایید شده این بخش',
          itemsCount: 4,
          paddingY: 'medium',
          isVisibleOnMobile: true,
          isVisibleOnDesktop: true,
          isActive: true,
        }
      ];
      setBlocks(defaultBlocks);
      setSelectedBlockId(defaultBlocks[0].id);
    }
  }, [isOpen, initialContent, initialTitle, initialSlug]);

  const selectedBlock = blocks.find(b => b.id === selectedBlockId);

  const addBlock = (type: BlockType) => {
    const newBlock: PageBlock = {
      id: `block_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type,
      title: type === 'hero' ? 'سربرگ جدید' : type === 'categories' ? 'دسته‌بندی‌های خدماتی' : type === 'businesses' ? 'کسب‌وکارهای پیشنهادی' : type === 'attractions' ? 'دیدنی‌های مشگین‌شهر' : type === 'news' ? 'اخبار و اطلاعیه‌های شهری' : 'عنوان بخش جدید',
      subtitle: 'توضیحات کوتاه برای این بخش',
      content: type === 'text' ? 'متن کامل بخش خود را اینجا بنویسید...' : undefined,
      imageUrl: type === 'hero' || type === 'image' || type === 'banner' ? 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80' : undefined,
      buttonText: type === 'hero' || type === 'banner' || type === 'button' ? 'اطلاعات بیشتر' : undefined,
      buttonLink: '/',
      paddingY: 'medium',
      isVisibleOnMobile: true,
      isVisibleOnDesktop: true,
      isActive: true,
    };

    setBlocks(prev => [...prev, newBlock]);
    setSelectedBlockId(newBlock.id);
    setIsAddBlockOpen(false);
  };

  const updateBlock = (id: string, updates: Partial<PageBlock>) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const deleteBlock = (id: string) => {
    setBlocks(prev => prev.filter(b => b.id !== id));
    if (selectedBlockId === id) {
      const remaining = blocks.filter(b => b.id !== id);
      setSelectedBlockId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= blocks.length) return;
    const newBlocks = [...blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[newIndex];
    newBlocks[newIndex] = temp;
    setBlocks(newBlocks);
  };

  const duplicateBlock = (block: PageBlock) => {
    const clone: PageBlock = {
      ...block,
      id: `block_${Date.now()}_clone`,
      title: `${block.title || 'بخش'} (کپی)`,
    };
    const index = blocks.findIndex(b => b.id === block.id);
    const newBlocks = [...blocks];
    newBlocks.splice(index + 1, 0, clone);
    setBlocks(newBlocks);
    setSelectedBlockId(clone.id);
  };

  const handleSavePage = async () => {
    if (!title.trim() || !slug.trim()) {
      alert('لطفاً عنوان و نامک (Slug) برگه را مشخص کنید.');
      return;
    }

    setSaving(true);
    try {
      const builderPayload: PageBuilderData = {
        isBuilder: true,
        version: 1,
        sections: blocks,
      };

      await onSave({
        title: title.trim(),
        slug: slug.trim(),
        content: JSON.stringify(builderPayload),
        seoTitle: seoTitle.trim() || undefined,
        seoDescription: seoDescription.trim() || undefined,
        isPublished,
      });

      onClose();
    } catch (err: any) {
      alert(err?.message || 'خطا در ذخیره‌سازی برگه');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900 text-slate-800 animate-fadeIn">
      
      {/* Top Main Navbar */}
      <header className="h-16 bg-slate-950 text-white border-b border-slate-800 flex items-center justify-between px-4 sm:px-6 select-none flex-shrink-0">
        
        {/* Right Info (Persian RTL) */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            title="بستن صفحه‌ساز"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="h-6 w-px bg-slate-800" />

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-sm">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-tight text-white">{title || 'برگه بدون عنوان'}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${isPublished ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                  {isPublished ? 'منتشر شده' : 'پیش‌نویس'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono direction-ltr text-right truncate max-w-[200px]">
                /page/{slug || 'new-page'}
              </p>
            </div>
          </div>
        </div>

        {/* Center: Device Switcher */}
        <div className="hidden md:flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setPreviewMode('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              previewMode === 'desktop' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span>رایانه (دسکتاپ)</span>
          </button>
          <button
            onClick={() => setPreviewMode('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              previewMode === 'mobile' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>گوشی (موبایل)</span>
          </button>
        </div>

        {/* Left Actions: Publish / Save */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-300">وضعیت:</span>
            <select
              value={isPublished ? 'pub' : 'draft'}
              onChange={(e) => setIsPublished(e.target.value === 'pub')}
              className="bg-transparent text-xs text-white font-medium focus:outline-none cursor-pointer"
            >
              <option value="pub" className="bg-slate-900 text-white">انتشار عمومی</option>
              <option value="draft" className="bg-slate-900 text-white">پیش‌نویس محرمانه</option>
            </select>
          </div>

          <button
            onClick={handleSavePage}
            disabled={saving}
            className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-lg shadow-orange-500/25 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'در حال ذخیره...' : 'ذخیره و اعمال تغییرات'}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace: Left Preview & Right Control Panel */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Preview Canvas */}
        <div className="flex-1 bg-slate-950 flex flex-col items-center justify-start p-4 md:p-6 overflow-y-auto">
          <div 
            className={`bg-white rounded-2xl shadow-2xl transition-all duration-300 overflow-hidden flex flex-col ${
              previewMode === 'mobile' 
                ? 'w-[375px] max-w-full min-h-[750px] border-[8px] border-slate-800 rounded-[40px] my-4' 
                : 'w-full max-w-4xl min-h-[600px] border border-slate-800'
            }`}
          >
            {/* Mock Browser/App Bar */}
            <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center justify-between text-xs text-slate-500 select-none">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              </div>
              <span className="font-mono text-[11px] text-slate-400 direction-ltr">meshginbama.ir/page/{slug || 'preview'}</span>
              <span className="text-[10px] text-slate-400">پیش‌نمایش زنده</span>
            </div>

            {/* Rendered Block Stack */}
            <div className="flex-1 overflow-y-auto bg-slate-50 divide-y divide-slate-100">
              {blocks.length === 0 ? (
                <div className="py-24 text-center text-slate-400">
                  <Layers className="w-12 h-12 mx-auto mb-3 stroke-[1.5] text-slate-300" />
                  <p className="text-sm font-medium text-slate-600">هنوز هیچ بلوکی اضافه نشده است</p>
                  <p className="text-xs text-slate-400 mt-1">از پنل سمت راست روی «افزودن بلوک جدید» کلیک کنید.</p>
                </div>
              ) : (
                blocks.map((block) => {
                  const isSelected = selectedBlockId === block.id;

                  return (
                    <div
                      key={block.id}
                      onClick={() => setSelectedBlockId(block.id)}
                      className={`relative cursor-pointer transition-all ${
                        isSelected 
                          ? 'ring-4 ring-orange-500/50 ring-inset shadow-inner' 
                          : 'hover:ring-2 hover:ring-slate-300 ring-inset'
                      }`}
                    >
                      {/* Active Tag Indicator */}
                      {isSelected && (
                        <div className="absolute top-2 right-2 z-20 bg-orange-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow flex items-center gap-1">
                          <span>در حال ویرایش</span>
                        </div>
                      )}

                      {/* --- Block Renderers --- */}
                      {block.type === 'hero' && (
                        <div 
                          className="relative overflow-hidden p-8 sm:p-12 text-center text-white flex flex-col items-center justify-center min-h-[260px]"
                          style={{
                            backgroundColor: block.backgroundColor || '#10264B',
                            backgroundImage: block.imageUrl ? `linear-gradient(rgba(16, 38, 75, 0.75), rgba(16, 38, 75, 0.85)), url(${block.imageUrl})` : undefined,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }}
                        >
                          <h2 className="text-2xl sm:text-3xl font-extrabold mb-3 leading-tight">{block.title}</h2>
                          {block.subtitle && <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto mb-6 leading-relaxed">{block.subtitle}</p>}
                          {block.buttonText && (
                            <button className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg shadow-orange-500/30 transition-all pointer-events-none">
                              {block.buttonText}
                            </button>
                          )}
                        </div>
                      )}

                      {block.type === 'banner' && (
                        <div className="p-6 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-none flex items-center justify-between gap-4">
                          <div>
                            <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider mb-1 inline-block">اطلاعیه ویژه</span>
                            <h3 className="text-lg font-bold">{block.title}</h3>
                            {block.subtitle && <p className="text-xs text-orange-100 mt-1">{block.subtitle}</p>}
                          </div>
                          {block.buttonText && (
                            <button className="bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-xl whitespace-nowrap shadow-sm pointer-events-none">
                              {block.buttonText}
                            </button>
                          )}
                        </div>
                      )}

                      {block.type === 'text' && (
                        <div className="p-6 sm:p-8 bg-white text-slate-800">
                          {block.title && <h3 className="text-xl font-bold text-slate-900 mb-3">{block.title}</h3>}
                          <div className="text-xs sm:text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                            {block.content || 'محتوای متنی برگه در این کادر قرار می‌گیرد.'}
                          </div>
                        </div>
                      )}

                      {block.type === 'image' && (
                        <div className="p-4 bg-white flex flex-col items-center">
                          {block.imageUrl ? (
                            <img src={block.imageUrl} alt={block.title || 'تصویر'} className="rounded-xl max-h-[360px] w-full object-cover shadow-sm" />
                          ) : (
                            <div className="w-full h-48 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 text-xs">
                              <ImageIcon className="w-8 h-8 ml-2 text-slate-300" />
                              تصویری انتخاب نشده است
                            </div>
                          )}
                          {block.title && <p className="text-xs text-slate-500 mt-2 font-medium">{block.title}</p>}
                        </div>
                      )}

                      {block.type === 'categories' && (
                        <div className="p-6 bg-slate-50 text-right">
                          <h4 className="text-base font-bold text-slate-900 mb-1">{block.title || 'دسته‌بندی‌ها'}</h4>
                          <p className="text-xs text-slate-500 mb-4">{block.subtitle || 'دسترسی سریع به اصناف'}</p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {['رستوران و کافه', 'هتل و اقامتگاه', 'آبگرم و استخر', 'پزشکی و سلامت'].map((cat, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 text-center shadow-xs">
                                <div className="w-8 h-8 mx-auto mb-1.5 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center text-xs font-bold">
                                  {idx + 1}
                                </div>
                                <span className="text-xs font-bold text-slate-700">{cat}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {block.type === 'businesses' && (
                        <div className="p-6 bg-white text-right">
                          <h4 className="text-base font-bold text-slate-900 mb-1">{block.title || 'کسب‌وکارهای برگزیده'}</h4>
                          <p className="text-xs text-slate-500 mb-4">{block.subtitle || 'ویترین اصناف مشگین‌شهر'}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {[1, 2].map((i) => (
                              <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50">
                                <div className="w-14 h-14 rounded-lg bg-slate-200 flex-shrink-0 flex items-center justify-center text-slate-400">
                                  <ImageIcon className="w-6 h-6" />
                                </div>
                                <div>
                                  <h5 className="text-xs font-bold text-slate-800">کسب‌وکار نمونه شماره {i}</h5>
                                  <p className="text-[11px] text-slate-500 mt-0.5">مشگین‌شهر، میدان سبلان</p>
                                  <span className="text-[10px] text-orange-600 font-medium">امتیاز ۴.۸ ★</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {block.type === 'attractions' && (
                        <div className="p-6 bg-slate-900 text-white text-right">
                          <h4 className="text-base font-bold text-white mb-1">{block.title || 'جاذبه‌های گردشگری سبلان'}</h4>
                          <p className="text-xs text-slate-300 mb-4">{block.subtitle || 'طبیعت بکر و تاریخ کهن خیاو'}</p>
                          <div className="grid grid-cols-2 gap-3">
                            {['پل معلق مشگین‌شهر', 'شیروان دره‌سی'].map((attr, idx) => (
                              <div key={idx} className="bg-slate-800 p-3 rounded-xl border border-slate-700">
                                <Compass className="w-5 h-5 text-orange-400 mb-1" />
                                <h5 className="text-xs font-bold text-slate-100">{attr}</h5>
                                <p className="text-[10px] text-slate-400 mt-0.5">طبیعی و تاریخی</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {block.type === 'news' && (
                        <div className="p-6 bg-white text-right">
                          <h4 className="text-base font-bold text-slate-900 mb-3">{block.title || 'آخرین اخبار مشگین‌شهر'}</h4>
                          <div className="space-y-2">
                            {['افتتاح جشنواره تابستانی مشگین‌شهر', 'برنامه‌ریزی احداث فاز جدید تفرجگاه خیاوچای'].map((n, idx) => (
                              <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                                <Newspaper className="w-4 h-4 text-orange-500 flex-shrink-0" />
                                <span className="font-medium text-slate-800 truncate">{n}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {block.type === 'button' && (
                        <div className="p-6 bg-white text-center">
                          <button className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3 rounded-xl text-sm shadow-md pointer-events-none">
                            {block.buttonText || 'دکمه اقدام'}
                          </button>
                        </div>
                      )}

                      {block.type === 'map' && (
                        <div className="p-4 bg-slate-100 text-center">
                          <div className="w-full h-32 bg-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-500">
                            <MapPin className="w-8 h-8 text-orange-500 mb-1" />
                            <span className="text-xs font-bold">{block.title || 'نقشه موقعیت شهری مشگین‌شهر'}</span>
                          </div>
                        </div>
                      )}

                      {block.type === 'ads' && (
                        <div className="p-4 bg-amber-50 border border-dashed border-amber-300 text-center m-4 rounded-xl">
                          <span className="text-[10px] text-amber-700 font-bold">جایگاه تبلیغاتی مشگین‌باما</span>
                          <p className="text-xs text-slate-700 font-medium mt-1">{block.title || 'اسپانسر رسمی این صفحه'}</p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Block Navigator & Property Inspector */}
        <aside className="w-full md:w-96 bg-white border-r border-slate-200 flex flex-col overflow-hidden text-right">
          
          {/* Tabs */}
          <div className="flex border-b border-slate-200 bg-slate-50">
            <button
              onClick={() => setActiveTab('blocks')}
              className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition-colors ${
                activeTab === 'blocks' ? 'border-orange-500 text-orange-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              بلوک‌ها و طراحی
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition-colors ${
                activeTab === 'settings' ? 'border-orange-500 text-orange-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              مشخصات و سئو برگه
            </button>
          </div>

          {/* TAB 1: BLOCKS & INSPECTOR */}
          {activeTab === 'blocks' && (
            <div className="flex-1 overflow-y-auto flex flex-col">
              
              {/* Block List Toolbar */}
              <div className="p-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <span className="text-xs font-bold text-slate-700">ساختار بخش‌های برگه ({blocks.length})</span>
                <button
                  onClick={() => setIsAddBlockOpen(true)}
                  className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>افزودن بلوک</span>
                </button>
              </div>

              {/* Block Reorder List */}
              <div className="p-3 space-y-1.5 max-h-48 overflow-y-auto border-b border-slate-100">
                {blocks.map((block, idx) => {
                  const isSelected = selectedBlockId === block.id;
                  return (
                    <div
                      key={block.id}
                      onClick={() => setSelectedBlockId(block.id)}
                      className={`flex items-center justify-between p-2 rounded-xl text-xs transition-colors cursor-pointer border ${
                        isSelected 
                          ? 'bg-orange-50 border-orange-300 text-orange-950 font-medium' 
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-500 flex items-center justify-center text-[10px] font-bold">
                          {idx + 1}
                        </span>
                        <span className="truncate">{block.title || block.type}</span>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => moveBlock(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-20"
                          title="انتقال به بالا"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => moveBlock(idx, 'down')}
                          disabled={idx === blocks.length - 1}
                          className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-20"
                          title="انتقال به پایین"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => duplicateBlock(block)}
                          className="p-1 text-slate-400 hover:text-slate-600"
                          title="تکثیر بلوک"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteBlock(block.id)}
                          className="p-1 text-rose-400 hover:text-rose-600"
                          title="حذف بلوک"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Inspector for Selected Block */}
              {selectedBlock ? (
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Settings className="w-3.5 h-3.5 text-orange-500" />
                      تنظیمات بلوک: {selectedBlock.type}
                    </span>
                    <button
                      onClick={() => deleteBlock(selectedBlock.id)}
                      className="text-[11px] text-rose-600 hover:text-rose-700 font-medium"
                    >
                      حذف این بلوک
                    </button>
                  </div>

                  {/* Title */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">عنوان اصلی بخش</label>
                    <input
                      type="text"
                      value={selectedBlock.title || ''}
                      onChange={(e) => updateBlock(selectedBlock.id, { title: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      placeholder="عنوان بخش..."
                    />
                  </div>

                  {/* Subtitle */}
                  {(selectedBlock.type === 'hero' || selectedBlock.type === 'banner' || selectedBlock.type === 'categories' || selectedBlock.type === 'businesses' || selectedBlock.type === 'attractions') && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">زیرعنوان / متن تکمیلی</label>
                      <input
                        type="text"
                        value={selectedBlock.subtitle || ''}
                        onChange={(e) => updateBlock(selectedBlock.id, { subtitle: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                        placeholder="توضیحات کوتاه..."
                      />
                    </div>
                  )}

                  {/* Rich Text / Content */}
                  {selectedBlock.type === 'text' && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">متن کامل محتوا</label>
                      <textarea
                        rows={6}
                        value={selectedBlock.content || ''}
                        onChange={(e) => updateBlock(selectedBlock.id, { content: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 leading-relaxed"
                        placeholder="متن خود را اینجا تایپ کنید..."
                      />
                    </div>
                  )}

                  {/* Image Field */}
                  {(selectedBlock.type === 'hero' || selectedBlock.type === 'image' || selectedBlock.type === 'banner') && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">تصویر شاخص بخش</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={selectedBlock.imageUrl || ''}
                          onChange={(e) => updateBlock(selectedBlock.id, { imageUrl: e.target.value })}
                          className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-mono direction-ltr"
                          placeholder="https://..."
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setMediaTargetField('image');
                            setIsMediaPickerOpen(true);
                          }}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium transition-colors"
                          title="انتخاب از رسانه"
                        >
                          <ImageIcon className="w-4 h-4" />
                        </button>
                      </div>
                      {selectedBlock.imageUrl && (
                        <div className="mt-2 rounded-lg overflow-hidden border border-slate-200 h-24">
                          <img src={selectedBlock.imageUrl} alt="پیش‌نمایش" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Button Settings */}
                  {(selectedBlock.type === 'hero' || selectedBlock.type === 'banner' || selectedBlock.type === 'button') && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">متن دکمه</label>
                        <input
                          type="text"
                          value={selectedBlock.buttonText || ''}
                          onChange={(e) => updateBlock(selectedBlock.id, { buttonText: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                          placeholder="مثلاً: اطلاعات بیشتر"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">لینک مقصد دکمه</label>
                        <input
                          type="text"
                          value={selectedBlock.buttonLink || ''}
                          onChange={(e) => updateBlock(selectedBlock.id, { buttonLink: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-mono direction-ltr"
                          placeholder="/businesses"
                        />
                      </div>
                    </div>
                  )}

                  {/* Colors & Padding */}
                  <div className="pt-2 border-t border-slate-100 space-y-3">
                    <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <Palette className="w-3.5 h-3.5 text-slate-400" />
                      استایل و فاصله
                    </span>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">رنگ پس‌زمینه</label>
                        <input
                          type="color"
                          value={selectedBlock.backgroundColor || '#ffffff'}
                          onChange={(e) => updateBlock(selectedBlock.id, { backgroundColor: e.target.value })}
                          className="w-full h-8 p-1 rounded-lg border border-slate-200 cursor-pointer"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">فاصله عمودی (Padding)</label>
                        <select
                          value={selectedBlock.paddingY || 'medium'}
                          onChange={(e) => updateBlock(selectedBlock.id, { paddingY: e.target.value as any })}
                          className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                        >
                          <option value="small">کم (Small)</option>
                          <option value="medium">متوسط (Medium)</option>
                          <option value="large">زیاد (Large)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="p-8 text-center text-slate-400 text-xs">
                  یکی از بلوک‌های بالا را برای ویرایش تنظیمات انتخاب کنید.
                </div>
              )}

            </div>
          )}

          {/* TAB 2: PAGE METADATA & SEO */}
          {activeTab === 'settings' && (
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">عنوان برگه (Page Title) *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  placeholder="مثلاً: راهنمای گردشگری پل معلق"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">نامک اینترنتی (Slug) *</label>
                <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-orange-500/20 focus-within:border-orange-500">
                  <span className="bg-slate-100 text-slate-400 px-3 py-2 text-xs font-mono direction-ltr">/page/</span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs font-mono direction-ltr focus:outline-none"
                    placeholder="suspension-bridge-guide"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">آدرس یکتای صفحه در مرورگر کاربران</p>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-800 block mb-2">بهینه‌سازی برای موتورهای جستجو (SEO)</span>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">عنوان سئو (Meta Title)</label>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      placeholder="عنوان ویژه در نتایج گوگل"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">توضیحات متا (Meta Description)</label>
                    <textarea
                      rows={3}
                      value={seoDescription}
                      onChange={(e) => setSeoDescription(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      placeholder="خلاصه‌ای از محتوای برگه در نتایج جستجو..."
                    />
                  </div>
                </div>
              </div>

              {/* Google Preview Snippet */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">پیش‌نمایش در گوگل:</span>
                <p className="text-xs font-bold text-blue-700 truncate">{seoTitle || title || 'عنوان برگه مشگین‌باما'}</p>
                <p className="text-[10px] text-emerald-700 font-mono direction-ltr text-right truncate">https://meshginbama.ir/page/{slug || 'page-slug'}</p>
                <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                  {seoDescription || 'راهنمای جامع اماکن و خدمات شهری مشگین‌شهر با پورتال مشگین‌باما.'}
                </p>
              </div>

            </div>
          )}

        </aside>

      </div>

      {/* Add Block Modal Dialog */}
      {isAddBlockOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden text-right">
            
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">افزودن بلوک جدید به برگه</h3>
                  <p className="text-xs text-slate-500">یکی از اجزای آماده زیر را برای افزودن به برگه انتخاب کنید.</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAddBlockOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AVAILABLE_BLOCKS.map(blockDef => {
                const IconComponent = blockDef.icon;
                return (
                  <button
                    key={blockDef.type}
                    onClick={() => addBlock(blockDef.type)}
                    className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:border-orange-500 hover:bg-orange-50/50 transition-all text-right group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-orange-500 group-hover:text-white text-slate-600 flex items-center justify-center flex-shrink-0 transition-colors">
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 group-hover:text-orange-600 transition-colors">{blockDef.label}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{blockDef.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

          </div>
        </div>
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => {
          if (selectedBlockId) {
            updateBlock(selectedBlockId, { imageUrl: url });
          }
        }}
        title="انتخاب تصویر برای بلوک صفحه‌ساز"
      />

    </div>
  );
};
