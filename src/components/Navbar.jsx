import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Menu, X, PhoneCall, KeyRound } from 'lucide-react';

export default function Navbar({ onOpenOrder, contact }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const phone = contact?.phone || '0776.980.269';
  const zaloHref = contact?.zalo || `https://zalo.me/${phone.replace(/\D/g, '')}`;

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  const handleHashNav = (e, hash) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#071C40] border-b border-white/10 shadow-md shadow-[#071C40]/20">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo (New Logo 1: Horizontal Ecosystem) */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2.5 shrink-0 group"
          aria-label="KTS Attendance - về đầu trang"
        >
          <span className="bg-white rounded-lg px-2.5 py-1 flex items-center shadow-sm group-hover:bg-[#F5F7FA] transition-colors">
            <img
              src="/logo-ecosystem.png"
              alt="Logo KTS Attendance"
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </span>
        </Link>

        {/* Clean Concise Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-slate-200" aria-label="Điều hướng chính">
          <a
            href="/#dich-vu"
            onClick={(e) => handleHashNav(e, 'dich-vu')}
            className="hover:text-white transition-colors"
          >
            Dịch vụ
          </a>
          <Link
            to="/bang-gia"
            className={`transition-colors ${
              location.pathname === '/bang-gia' ? 'text-white font-bold' : 'hover:text-white'
            }`}
          >
            Bảng giá phần mềm
          </Link>
          <Link
            to="/tai-ve"
            className={`transition-colors ${
              location.pathname === '/tai-ve' ? 'text-white font-bold' : 'hover:text-white'
            }`}
          >
            Tải phần mềm
          </Link>
          <Link
            to="/tra-cuu"
            className={`transition-colors ${
              location.pathname === '/tra-cuu' ? 'text-white font-bold' : 'hover:text-white'
            }`}
          >
            Tra cứu Key
          </Link>
          <a
            href="/#quy-trinh"
            onClick={(e) => handleHashNav(e, 'quy-trinh')}
            className="hover:text-white transition-colors"
          >
            Quy trình
          </a>
          <a
            href="/#lien-he"
            onClick={(e) => handleHashNav(e, 'lien-he')}
            className="hover:text-white transition-colors"
          >
            Liên hệ
          </a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-200 border border-white/20 hover:bg-white/10 hover:text-white transition-colors"
            title="Cổng Quản Trị Hệ Thống"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-sky-300" />
            <span>Quản trị</span>
          </Link>

          <button
            onClick={onOpenOrder}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-[#0B2B5E] border border-sky-400/35 text-white hover:bg-[#103975] transition-colors cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-sky-300" />
            <span>Mua Key</span>
          </button>

          <a
            href="/#lien-he"
            onClick={(e) => handleHashNav(e, 'lien-he')}
            className="inline-flex items-center justify-center px-3.5 sm:px-4 py-2 rounded-lg text-xs font-bold bg-white text-[#0B2B5E] hover:bg-[#DCE7F7] transition-colors"
          >
            Nhận báo giá
          </a>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Mở menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav className="lg:hidden bg-[#071C40] border-t border-white/10 px-5 pb-5 pt-2 text-sm text-slate-100 flex flex-col gap-1 animate-fadeIn">
          <a href="/#dich-vu" onClick={(e) => handleHashNav(e, 'dich-vu')} className="py-2.5 border-b border-white/10">
            Dịch vụ doanh nghiệp
          </a>
          <Link to="/bang-gia" onClick={() => setMobileMenuOpen(false)} className="py-2.5 border-b border-white/10">
            Bảng giá phần mềm chấm công
          </Link>
          <Link to="/tai-ve" onClick={() => setMobileMenuOpen(false)} className="py-2.5 border-b border-white/10">
            Tải phần mềm KTS (.exe / .zip)
          </Link>
          <Link to="/tra-cuu" onClick={() => setMobileMenuOpen(false)} className="py-2.5 border-b border-white/10">
            Tra cứu bản quyền (License Key)
          </Link>
          <a href="/#quy-trinh" onClick={(e) => handleHashNav(e, 'quy-trinh')} className="py-2.5 border-b border-white/10">
            Quy trình triển khai
          </a>
          <a href="/#lien-he" onClick={(e) => handleHashNav(e, 'lien-he')} className="py-2.5 border-b border-white/10">
            Liên hệ khảo sát
          </a>

          <div className="pt-3 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenOrder?.();
              }}
              className="w-full py-2.5 rounded-lg bg-white text-[#0B2B5E] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" /> Mua Bản Quyền Phần Mềm
            </button>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={zaloHref}
                target="_blank"
                rel="noreferrer"
                className="py-2 rounded-lg border border-white/20 text-center text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5 text-sky-300" /> {phone}
              </a>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 rounded-lg border border-white/20 text-center text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-sky-300" /> Quản trị
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
