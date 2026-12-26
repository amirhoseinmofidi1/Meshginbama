import React from 'react';
import { Home, Layers, Compass, Mountain, PlusCircle } from 'lucide-react';

interface MobileBottomNavProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenRegister: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeSection,
  onNavigate,
  onOpenRegister
}) => {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#111D32]/95 backdrop-blur-md border-t border-[#E5EAF2] dark:border-[#293B56] px-2 py-2 flex items-center justify-around text-[11px] font-bold text-slate-700 dark:text-slate-300 shadow-2xl transition-colors">
      <button
        onClick={() => onNavigate('hero')}
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeSection === 'hero' ? 'text-[#FF8A00]' : 'text-slate-600 dark:text-slate-400 hover:text-[#10264B] dark:hover:text-white'
        }`}
      >
        <Home className="w-5 h-5" />
        <span>خانه</span>
      </button>

      <button
        onClick={() => onNavigate('categories')}
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeSection === 'categories' ? 'text-[#FF8A00]' : 'text-slate-600 dark:text-slate-400 hover:text-[#0A1F44] dark:hover:text-white'
        }`}
      >
        <Layers className="w-5 h-5" />
        <span>دسته‌ها</span>
      </button>

      <button
        onClick={() => onOpenRegister()}
        className="flex flex-col items-center gap-1 text-white bg-[#FF8A00] px-3 py-1.5 rounded-xl shadow-md shadow-[#FF8A00]/30 -mt-3"
      >
        <PlusCircle className="w-5 h-5" />
        <span className="text-[10px]">ثبت کسب‌وکار</span>
      </button>

      <button
        onClick={() => onNavigate('tourism')}
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeSection === 'tourism' ? 'text-[#FF8A00]' : 'text-slate-600 dark:text-slate-400 hover:text-[#0A1F44] dark:hover:text-white'
        }`}
      >
        <Mountain className="w-5 h-5" />
        <span>گردشگری</span>
      </button>

      <button
        onClick={() => onNavigate('map')}
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeSection === 'map' ? 'text-[#FF8A00]' : 'text-slate-600 dark:text-slate-400 hover:text-[#0A1F44] dark:hover:text-white'
        }`}
      >
        <Compass className="w-5 h-5" />
        <span>نقشه</span>
      </button>
    </div>
  );
};
