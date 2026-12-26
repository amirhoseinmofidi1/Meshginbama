import React, { useState, useEffect } from 'react';
import { Menu, X, PlusCircle, ShieldCheck, Home, Building2, Mountain, Compass, Info, PhoneCall } from 'lucide-react';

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
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          isScrolled
            ? 'bg-[#0A1F44]/98 backdrop-blur-md shadow-md py-2.5 sm:py-3 text-white'
            : 'bg-[#0A1F44] py-3 sm:py-4 text-white'
        }`}
      >
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-4 md:gap-8 w-full">
            
            {/* Right Side: Brand Lockup (Logo + Title + Tagline) */}
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('hero');
              }}
              className="flex items-center gap-2 sm:gap-3 shrink-0 group focus:outline-none"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#FF8A00] to-[#FFA033] flex items-center justify-center text-white shadow-sm font-black text-base sm:text-xl shrink-0">
                م
              </div>
              <div className="flex flex-col text-right">
                <span className="text-base sm:text-lg md:text-xl font-black tracking-tight text-white group-hover:text-[#FF8A00] transition-colors leading-tight whitespace-nowrap">
                  مشگین با ما
                </span>
                <span className="text-[10px] sm:text-[11px] text-slate-300 font-medium leading-tight whitespace-nowrap mt-0.5">
                  همه شهر، در یک نگاه
                </span>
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

            {/* Left Side: Register Business CTA & Hamburger Menu */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              
              {/* Desktop Admin Link */}
              <button
                onClick={onOpenAdmin}
                title="ورود به پنل مدیریت شهر"
                className="hidden md:flex relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="پنل مدیریت"
              >
                <ShieldCheck className="w-5 h-5 text-slate-300 hover:text-[#FF8A00]" />
                {pendingApprovalsCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FF8A00] animate-pulse" />
                )}
              </button>

              {/* Primary CTA: Register Business */}
              <button
                onClick={onOpenRegister}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#FF8A00] hover:bg-[#E67A00] active:scale-[0.98] transition-all shadow-md shadow-[#FF8A00]/25 whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>ثبت رایگان کسب‌وکار</span>
              </button>

              {/* Mobile Menu Hamburger Trigger */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-1.5 sm:p-2 rounded-xl text-white hover:bg-white/10 active:bg-white/20 transition-colors shrink-0 focus:outline-none"
                aria-label="منوی ناوبری سایت"
              >
                <Menu className="w-6 h-6 text-white" />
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
          <aside className="fixed top-0 right-0 bottom-0 w-[290px] max-w-[85vw] bg-[#0A1F44] text-white p-5 flex flex-col z-50 shadow-2xl border-l border-white/10 animate-in slide-in-from-right duration-200 overflow-y-auto">
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FF8A00] flex items-center justify-center font-black text-sm">
                  م
                </div>
                <div className="flex flex-col text-right">
                  <span className="font-black text-sm text-white">مشگین با ما</span>
                  <span className="text-[10px] text-slate-300">همه شهر، در یک نگاه</span>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors"
                aria-label="بستن منو"
              >
                <X className="w-5 h-5" />
              </button>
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
                        : 'text-slate-200 hover:bg-white/10'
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

              <div className="my-2 border-t border-white/10" />

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAbout();
                }}
                className="text-right py-3 px-3.5 rounded-xl hover:bg-white/10 text-slate-200 transition-colors flex items-center gap-2.5"
              >
                <Info className="w-4 h-4 text-slate-300" />
                <span>درباره مشگین با ما</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenContact();
                }}
                className="text-right py-3 px-3.5 rounded-xl hover:bg-white/10 text-slate-200 transition-colors flex items-center gap-2.5"
              >
                <PhoneCall className="w-4 h-4 text-slate-300" />
                <span>تماس و پشتیبانی</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="text-right py-3 px-3.5 rounded-xl hover:bg-white/10 text-slate-200 transition-colors flex items-center justify-between"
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
            <div className="mt-auto pt-4 border-t border-white/10 flex flex-col gap-2.5">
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
              <p className="text-[11px] text-slate-400 text-center leading-normal">
                پورتال رسمی و دایرکتوری جامع شهری مشگین‌شهر
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
