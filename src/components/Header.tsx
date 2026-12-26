import React, { useState, useEffect } from 'react';
import { Menu, X, PlusCircle, ShieldCheck } from 'lucide-react';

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
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'hero', label: 'خانه' },
    { id: 'businesses', label: 'کسب‌وکارها' },
    { id: 'tourism', label: 'گردشگری' },
    { id: 'map', label: 'نقشه شهر' },
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          isScrolled
            ? 'bg-[#0A1F44]/95 backdrop-blur-md shadow-md py-3 text-white'
            : 'bg-[#0A1F44] py-4 text-white'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Bar 3-Zone Contract: Brand — 4-5 Nav Links — 1 Primary Action */}
          <div className="flex items-center justify-between gap-8">
            {/* Zone 1: Single Brand Element */}
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('hero');
              }}
              className="flex items-center gap-3 whitespace-nowrap shrink-0 group focus:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF8A00] to-[#FFA033] flex items-center justify-center text-white shadow-sm font-black text-xl tracking-tight">
                م
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight text-white group-hover:text-[#FF8A00] transition-colors">
                  مشگین با ما
                </span>
                <span className="text-[11px] text-slate-300 font-medium">
                  همه شهر، در یک نگاه
                </span>
              </div>
            </a>

            {/* Zone 2: Single-line Navigation Links */}
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                    activeSection === link.id
                      ? 'text-[#FF8A00] font-bold'
                      : 'text-slate-200 hover:text-white'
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
                className="whitespace-nowrap shrink-0 text-slate-200 hover:text-white transition-colors"
              >
                درباره ما
              </button>
              <button
                onClick={onOpenContact}
                className="whitespace-nowrap shrink-0 text-slate-200 hover:text-white transition-colors"
              >
                تماس با ما
              </button>
            </nav>

            {/* Zone 3: Primary Action */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Discrete Admin Link */}
              <button
                onClick={onOpenAdmin}
                title="ورود به پنل مدیریت شهر"
                className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="پنل مدیریت"
              >
                <ShieldCheck className="w-5 h-5 text-slate-300 hover:text-[#FF8A00]" />
                {pendingApprovalsCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FF8A00] animate-pulse" />
                )}
              </button>

              {/* Primary CTA Button */}
              <button
                onClick={onOpenRegister}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#FF8A00] hover:bg-[#E67A00] active:scale-[0.98] transition-all shadow-md shadow-[#FF8A00]/25 whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>ثبت رایگان کسب‌وکار</span>
              </button>

              {/* Mobile Menu Trigger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10 focus:outline-none"
                aria-label="منوی موبایل"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col bg-[#0A1F44] text-white p-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#FF8A00] flex items-center justify-center font-bold text-lg">
                م
              </div>
              <span className="font-bold text-lg">مشگین با ما</span>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg bg-white/10 text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex flex-col gap-4 py-8 text-base font-medium">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className="text-right py-3 px-4 rounded-xl hover:bg-white/10 transition-colors flex items-center justify-between"
              >
                <span>{link.label}</span>
                {activeSection === link.id && (
                  <span className="w-2 h-2 rounded-full bg-[#FF8A00]" />
                )}
              </button>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAbout();
              }}
              className="text-right py-3 px-4 rounded-xl hover:bg-white/10 transition-colors"
            >
              درباره مشگین با ما
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContact();
              }}
              className="text-right py-3 px-4 rounded-xl hover:bg-white/10 transition-colors"
            >
              تماس و پشتیبانی
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="text-right py-3 px-4 rounded-xl hover:bg-white/10 text-slate-300 flex items-center justify-between"
            >
              <span>ورود به پنل مدیریت</span>
              <ShieldCheck className="w-4 h-4 text-[#FF8A00]" />
            </button>
          </nav>

          <div className="mt-auto pt-6 border-t border-white/10 flex flex-col gap-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenRegister();
              }}
              className="w-full py-3 px-4 rounded-xl bg-[#FF8A00] text-white font-bold text-center flex items-center justify-center gap-2 shadow-lg shadow-[#FF8A00]/30"
            >
              <PlusCircle className="w-5 h-5" />
              <span>ثبت کسب‌وکار جدید</span>
            </button>
            <p className="text-xs text-slate-400 text-center">
              پورتال جامع شهری و راهنمای مشاغل مشگین‌شهر
            </p>
          </div>
        </div>
      )}
    </>
  );
};
