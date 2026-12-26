import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`relative inline-flex items-center justify-center p-2 sm:p-2.5 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#FF8A00]/50 shrink-0 cursor-pointer ${
        isDark
          ? 'bg-[#172640] hover:bg-[#20334F] text-[#FFAA35] border border-[#293B56] shadow-sm'
          : 'bg-[#EDF1F7] hover:bg-[#E5EAF2] text-[#10264B] border border-[#E5EAF2] shadow-xs'
      } ${className}`}
      aria-label={isDark ? 'تغییر به حالت روز (Light Mode)' : 'تغییر به حالت شب (Dark Mode)'}
      title={isDark ? 'تغییر به حالت روز' : 'تغییر به حالت شب'}
    >
      <div className="relative w-5 h-5 flex items-center justify-center">
        {/* Sun Icon: Visible in Dark Mode */}
        <Sun
          className={`w-4 h-4 transition-all duration-300 transform ${
            isDark
              ? 'scale-100 opacity-100 rotate-0 text-[#FFAA35]'
              : 'scale-0 opacity-0 -rotate-90 text-[#10264B] absolute'
          }`}
        />
        {/* Moon Icon: Visible in Light Mode */}
        <Moon
          className={`w-4 h-4 transition-all duration-300 transform ${
            isDark
              ? 'scale-0 opacity-0 rotate-90 text-[#FFAA35] absolute'
              : 'scale-100 opacity-100 rotate-0 text-[#10264B]'
          }`}
        />
      </div>
    </button>
  );
};
