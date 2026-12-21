import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  Sparkles,
  PhoneCall,
  Menu,
  X,
  ChevronDown,
  Cpu,
  Download,
  BookOpen,
  Search
} from 'lucide-react';

export default function Navbar({ onOpenOrder, contact }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null); // 'software' | 'support' | null
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const dropdownTimeoutRef = useRef(null);

  const phone = contact?.phone || '0776.980.269';
  const zaloHref = contact?.zalo || `https://zalo.me/${phone.replace(/\D/g, '')}`;

  const handleMouseEnter = (menu) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setActiveDropdown(menu);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => setActiveDropdown(null), 160);
  };

  useEffect(() => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isSoftwareActive = ['/tinh-nang', '/tai-ve'].some((p) => location.pathname.startsWith(p));
  const isSupportActive = ['/huong-dan', '/tra-cuu'].some((p) => location.pathname.startsWith(p));
  const isProductsActive = location.pathname.startsWith('/thiet-bi');
  const isPricingActive = location.pathname.startsWith('/bang-gia');

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        scrolled
          ? 'backdrop-blur-xl bg-white/92 border-b border-slate-200/90 shadow-sm shadow-slate-900/5'
          : 'backdrop-blur-md bg-white/80 border-b border-slate-200/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="relative">
            <img
              src="/app_icon.png"
              alt="KTS Logo"
              className="w-9 h-9 rounded-xl object-contain shadow-sm shadow-blue-600/20 group-hover:scale-105 transition-transform duration-200"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight">
                KTS TimeAttendance
              </span>
              <span className="px-1.5 py-0.5 text-[9px] font-extrabold rounded-md bg-blue-50 text-blue-700 border border-blue-200/80">
                v2.1
              </span>
            </div>
            <p className="text-[10px] text-slate-500 hidden sm:block leading-none mt-0.5">
              Phần Mềm Chấm Công & Thiết Bị Chính Hãng
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 text-xs font-semibold text-slate-700">
          <Link
            to="/"
            className={`px-3 py-2 rounded-xl transition-all ${
              location.pathname === '/'
                ? 'text-blue-700 bg-blue-50 font-bold'
                : 'hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            Trang Chủ
          </Link>

          {/* Dropdown: Phần Mềm */}
          <div
            className="relative"
            onMouseEnter={() => handleMouseEnter('software')}
            onMouseLeave={handleMouseLeave}
          >
            <button
              onClick={() => setActiveDropdown(activeDropdown === 'software' ? null : 'software')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1 cursor-pointer ${
                isSoftwareActive || activeDropdown === 'software'
                  ? 'text-blue-700 bg-blue-50 font-bold'
                  : 'hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>Phần Mềm</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  activeDropdown === 'software' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {activeDropdown === 'software' && (
              <div className="absolute top-full left-0 mt-1.5 w-76 rounded-2xl bg-white border border-slate-200/90 shadow-2xl shadow-slate-900/10 p-2 animate-fadeIn space-y-1 z-50">
                <Link
                  to="/tinh-nang"
                  className="p-2.5 rounded-xl hover:bg-blue-50/70 transition-colors flex items-start gap-3 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100 group-hover:scale-105 transition-transform">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      Tính Năng & Giải Pháp
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      Radar LAN 0.7s, Cloud ADMS, Tự động tính lương
                    </p>
                  </div>
                </Link>

                <Link
                  to="/tai-ve"
                  className="p-2.5 rounded-xl hover:bg-blue-50/70 transition-colors flex items-start gap-3 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100 group-hover:scale-105 transition-transform">
                    <Download className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      Tải Bản Cài Đặt (Windows)
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      Bản Setup (.exe) & Portable (.zip) dùng thử 30 ngày
                    </p>
                  </div>
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/thiet-bi"
            className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
              isProductsActive
                ? 'text-blue-700 bg-blue-50 font-bold'
                : 'hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <span>Máy & Thi Công</span>
            <span className="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase bg-emerald-600 text-white">
              Tận nơi
            </span>
          </Link>

          <Link
            to="/bang-gia"
            className={`px-3 py-2 rounded-xl transition-all ${
              isPricingActive
                ? 'text-blue-700 bg-blue-50 font-bold'
                : 'hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            Bảng Giá
          </Link>

          {/* Dropdown: Hỗ Trợ */}
          <div
            className="relative"
            onMouseEnter={() => handleMouseEnter('support')}
            onMouseLeave={handleMouseLeave}
          >
            <button
              onClick={() => setActiveDropdown(activeDropdown === 'support' ? null : 'support')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1 cursor-pointer ${
                isSupportActive || activeDropdown === 'support'
                  ? 'text-blue-700 bg-blue-50 font-bold'
                  : 'hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>Hỗ Trợ</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  activeDropdown === 'support' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {activeDropdown === 'support' && (
              <div className="absolute top-full left-0 mt-1.5 w-76 rounded-2xl bg-white border border-slate-200/90 shadow-2xl shadow-slate-900/10 p-2 animate-fadeIn space-y-1 z-50">
                <Link
                  to="/huong-dan"
                  className="p-2.5 rounded-xl hover:bg-blue-50/70 transition-colors flex items-start gap-3 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 border border-teal-100 group-hover:scale-105 transition-transform">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      Hướng Dẫn Sử Dụng
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      Cẩm nang 12 chuyên đề chi tiết từ A-Z
                    </p>
                  </div>
                </Link>

                <Link
                  to="/tra-cuu"
                  className="p-2.5 rounded-xl hover:bg-blue-50/70 transition-colors flex items-start gap-3 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100 group-hover:scale-105 transition-transform">
                    <Search className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      Tra Cứu Bản Quyền
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      Kiểm tra mã License Key & trạng thái đơn hàng
                    </p>
                  </div>
                </Link>

                <a
                  href={zaloHref}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl hover:bg-blue-50/70 transition-colors flex items-start gap-3 group border-t border-slate-100"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100 group-hover:scale-105 transition-transform">
                    <PhoneCall className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      Hỗ Trợ Kỹ Thuật UltraView
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      Zalo kỹ sư KTS: {phone} (24/7)
                    </p>
                  </div>
                </a>
              </div>
            )}
          </div>
        </nav>

        {/* Right Action Group */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={zaloHref}
            target="_blank"
            rel="noreferrer"
            className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors"
            title="Tư vấn lắp đặt & báo giá"
          >
            <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
            <span>{phone}</span>
          </a>

          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all shadow-2xs"
            title="Cổng Quản Trị Viên & Phân Quyền"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Quản Trị</span>
          </Link>

          <button
            onClick={onOpenOrder}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20 hover:from-blue-700 hover:to-indigo-700 transition-all active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Mua Bản Quyền</span>
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            aria-label="Mở menu di động"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 p-4 space-y-3 animate-fadeIn shadow-xl">
          <nav className="space-y-1 text-xs font-semibold">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 rounded-xl text-slate-800 hover:bg-slate-100 font-bold"
            >
              Trang Chủ
            </Link>

            <div className="pt-2 pb-1 text-[10px] font-extrabold uppercase text-slate-400 tracking-wider px-2.5">
              Phần Mềm Chấm Công
            </div>
            <Link
              to="/tinh-nang"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 pl-4"
            >
              • Tính Năng & Giải Pháp Đa Chi Nhánh
            </Link>
            <Link
              to="/tai-ve"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 pl-4"
            >
              • Tải Bản Cài Đặt (.exe / .zip)
            </Link>

            <div className="pt-2 pb-1 text-[10px] font-extrabold uppercase text-slate-400 tracking-wider px-2.5">
              Thiết Bị & Bảng Giá
            </div>
            <Link
              to="/thiet-bi"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between p-2.5 rounded-xl text-slate-800 hover:bg-slate-100 font-bold pl-4"
            >
              <span>Máy Chấm Công & Thi Công</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-600 text-white">
                Tận nơi
              </span>
            </Link>
            <Link
              to="/bang-gia"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 rounded-xl text-slate-800 hover:bg-slate-100 font-bold pl-4"
            >
              Bảng Giá Bản Quyền
            </Link>

            <div className="pt-2 pb-1 text-[10px] font-extrabold uppercase text-slate-400 tracking-wider px-2.5">
              Hỗ Trợ & Cẩm Nang
            </div>
            <Link
              to="/huong-dan"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 pl-4"
            >
              • Cẩm Nang Hướng Dẫn Sử Dụng
            </Link>
            <Link
              to="/tra-cuu"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 pl-4"
            >
              • Tra Cứu License Key Online
            </Link>
          </nav>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <a
              href={zaloHref}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-100 text-slate-800 text-center flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-4 h-4 text-emerald-600" />
              <span>Hotline / Zalo: {phone}</span>
            </a>

            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-900 text-white text-center flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>Cổng Quản Trị Hệ Thống (Admin)</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
