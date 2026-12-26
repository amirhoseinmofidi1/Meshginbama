import React, { useState, useEffect } from 'react';
import { Menu, X, PlusCircle, ShieldCheck, Home, Building2, Mountain, Compass, Info, PhoneCall } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  onOpenRegister: () => void;
  onOpenAdmin: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  pendingApprovalsCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenRegister,
  onOpenAdmin,
  onOpenAbout,
  onOpenContact,
  activeSection,
  onNavigate,
  pendingApprovalsCount = 0
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { id: 'hero', label: 'خانه', icon: Home },
    { id: 'businesses', label: 'کسب‌وکارها', icon: Building2 },
    { id: 'tourism', label: 'گردشگری', icon: Mountain },
    { id: 'map', label: 'نقشه شهر', icon: Compass },
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 dark:bg-[#111D32]/98 backdrop-blur-md shadow-sm py-2.5 sm:py-3 text-[#17243A] dark:text-[#F1F5FC] border-b border-[#E5EAF2] dark:border-[#293B56]'
            : 'bg-white dark:bg-[#111D32] py-3 sm:py-4 text-[#17243A] dark:text-[#F1F5FC] border-b border-[#E5EAF2] dark:border-[#293B56]'
        }`}
      >
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-4 md:gap-8 w-full">
            
            {/* Right Side: Official Brand Logo */}
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('hero');
              }}
              className="flex items-center shrink-0 group focus:outline-none"
              title="مشگین با ما - همه شهر، در یک نگاه"
            >
              <div className="bg-[#EDF1F7]/80 dark:bg-white/95 hover:bg-[#EDF1F7] dark:hover:bg-white rounded-xl px-2 py-1 sm:px-2.5 sm:py-1.5 shadow-2xs border border-[#E5EAF2] dark:border-transparent transition-all flex items-center">
                <img
                  src="/images/logo.png"
                  alt="لوگوی رسمی مشگین با ما"
                  className="h-7 sm:h-8 md:h-9 w-auto object-contain shrink-0"
                />
              </div>
            </a>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                    activeSection === link.id
                      ? 'text-[#FF8A00] font-bold'
                      : 'text-[#17243A] dark:text-slate-200 hover:text-[#FF8A00] dark:hover:text-white'
                  }`}
                >
                  {link.label}
                  {activeSection === link.id && (
                    <span className="absolute bottom-0 right-0 left-0 h-0.5 bg-[#FF8A00] rounded-full" />
                  )}
                </button>
              ))}
              <button
                onClick={onOpenAbout}
                className="whitespace-nowrap shrink-0 text-[#17243A] dark:text-slate-200 hover:text-[#FF8A00] dark:hover:text-white transition-colors"
              >
                درباره ما
              </button>
              <button
                onClick={onOpenContact}
                className="whitespace-nowrap shrink-0 text-[#17243A] dark:text-slate-200 hover:text-[#FF8A00] dark:hover:text-white transition-colors"
              >
                تماس با ما
              </button>
            </nav>

            {/* Left Side: Theme Toggle, Register Business CTA & Hamburger Menu */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              
              {/* Theme Toggle Button */}
              <ThemeToggle />

              {/* Desktop Admin Link */}
              <button
                onClick={onOpenAdmin}
                title="ورود به پنل مدیریت شهر"
                className="hidden md:flex relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-[#FF8A00] dark:hover:text-[#FFAA35] hover:bg-[#EDF1F7] dark:hover:bg-white/10 transition-colors"
                aria-label="پنل مدیریت"
              >
                <ShieldCheck className="w-5 h-5 text-slate-600 dark:text-slate-300 hover:text-[#FF8A00] dark:hover:text-[#FFAA35]" />
                {pendingApprovalsCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FF8A00] animate-pulse" />
                )}
              </button>

              {/* Primary CTA: Register Business */}
              <button
                onClick={onOpenRegister}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#FF8A00] hover:bg-[#E67A00] active:scale-[0.98] transition-all shadow-md shadow-[#FF8A00]/25 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>ثبت رایگان کسب‌وکار</span>
              </button>

              {/* Mobile Menu Hamburger Trigger */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-1.5 sm:p-2 rounded-xl text-[#10264B] dark:text-white hover:bg-[#EDF1F7] dark:hover:bg-white/10 active:bg-slate-200 dark:active:bg-white/20 transition-colors shrink-0 focus:outline-none cursor-pointer"
                aria-label="منوی ناوبری سایت"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Mobile Drawer Backdrop & Menu (RTL Right-to-Left Sliding) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Right-aligned drawer */}
          <aside className="fixed top-0 right-0 bottom-0 w-[290px] max-w-[85vw] bg-white dark:bg-[#111D32] text-[#17243A] dark:text-white p-5 flex flex-col z-50 shadow-2xl border-l border-[#E5EAF2] dark:border-[#293B56] animate-in slide-in-from-right duration-200 overflow-y-auto">
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E5EAF2] dark:border-[#293B56]">
              <div className="bg-[#EDF1F7]/80 dark:bg-white/95 rounded-xl px-2.5 py-1.5 shadow-2xs border border-[#E5EAF2] dark:border-transparent">
                <img
                  src="/images/logo.png"
                  alt="مشگین با ما"
                  className="h-7 w-auto object-contain"
                />
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-white hover:bg-slate-200 dark:hover:bg-white/20 transition-colors"
                  aria-label="بستن منو"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Drawer Navigation Links */}
            <nav className="flex flex-col gap-1 py-5 text-sm font-medium">
              {navLinks.map((link) => {
                const IconComponent = link.icon;
                const isActive = activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => handleNavClick(link.id)}
                    className={`text-right py-3 px-3.5 rounded-xl transition-colors flex items-center justify-between ${
                      isActive
                        ? 'bg-[#FF8A00] text-white font-bold'
                        : 'text-[#17243A] dark:text-slate-200 hover:bg-[#EDF1F7] dark:hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <IconComponent className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#FF8A00]'}`} />
                      <span>{link.label}</span>
                    </div>
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-white" />
                    )}
                  </button>
                );
              })}

              <div className="my-2 border-t border-[#E5EAF2] dark:border-white/10" />

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAbout();
                }}
                className="text-right py-3 px-3.5 rounded-xl hover:bg-[#EDF1F7] dark:hover:bg-white/10 text-[#17243A] dark:text-slate-200 transition-colors flex items-center gap-2.5"
              >
                <Info className="w-4 h-4 text-[#FF8A00]" />
                <span>درباره مشگین با ما</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenContact();
                }}
                className="text-right py-3 px-3.5 rounded-xl hover:bg-[#EDF1F7] dark:hover:bg-white/10 text-[#17243A] dark:text-slate-200 transition-colors flex items-center gap-2.5"
              >
                <PhoneCall className="w-4 h-4 text-[#FF8A00]" />
                <span>تماس و پشتیبانی</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="text-right py-3 px-3.5 rounded-xl hover:bg-[#EDF1F7] dark:hover:bg-white/10 text-[#17243A] dark:text-slate-200 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#FF8A00]" />
                  <span>ورود به پنل مدیریت</span>
                </div>
                {pendingApprovalsCount > 0 && (
                  <span className="bg-[#FF8A00] text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                    {pendingApprovalsCount}
                  </span>
                )}
              </button>
            </nav>

            {/* Drawer Bottom Actions */}
            <div className="mt-auto pt-4 border-t border-[#E5EAF2] dark:border-white/10 flex flex-col gap-2.5">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenRegister();
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#FF8A00] text-white font-bold text-xs sm:text-sm text-center flex items-center justify-center gap-2 shadow-lg shadow-[#FF8A00]/30"
              >
                <PlusCircle className="w-4 h-4" />
                <span>ثبت کسب‌وکار جدید</span>
              </button>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center leading-normal">
                پورتال رسمی و دایرکتوری جامع شهری مشگین‌شهر
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
