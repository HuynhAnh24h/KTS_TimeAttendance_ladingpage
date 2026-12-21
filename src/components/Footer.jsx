import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, PhoneCall, Mail, Globe } from 'lucide-react';

export default function Footer({ contact }) {
  const phone = contact?.phone || '0776.980.269';
  const zaloHref = contact?.zalo || `https://zalo.me/${phone.replace(/\D/g, '')}`;
  const email = contact?.email || 'support@ktstime.vn';
  const companyName = contact?.companyName || 'KTS TimeAttendance Enterprise';

  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 py-14 text-slate-400 text-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/app_icon.png"
                alt="KTS Logo"
                className="w-10 h-10 rounded-xl shadow-md shadow-blue-500/20 object-contain"
              />
              <div>
                <span className="font-extrabold text-white text-sm tracking-tight block">
                  KTS TimeAttendance
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Bản Quyền Chính Hãng & Thiết Bị Chấm Công v2.1
                </span>
              </div>
            </div>
            <p className="text-slate-400 max-w-sm leading-relaxed text-xs">
              Giải pháp phần mềm chấm công & tính lương tự động đa chi nhánh (Cloud ADMS & LAN), phân phối máy chấm công Ronald Jack, Gigata, ZKTeco Face ID chính hãng và thi công lắp đặt tận nơi toàn quốc.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Hệ thống cấp phép hoạt động 24/7 trên Cloudflare Edge</span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3.5">
              Điều Hướng
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link to="/tinh-nang" className="hover:text-white transition-colors">
                  Tính năng phần mềm
                </Link>
              </li>
              <li>
                <Link to="/thiet-bi" className="hover:text-white transition-colors font-semibold text-blue-400">
                  Máy & Thi công tận nơi
                </Link>
              </li>
              <li>
                <Link to="/bang-gia" className="hover:text-white transition-colors">
                  Bảng giá bản quyền
                </Link>
              </li>
              <li>
                <Link to="/tai-ve" className="hover:text-white transition-colors">
                  Tải phần mềm (.exe / .zip)
                </Link>
              </li>
              <li>
                <Link to="/huong-dan" className="hover:text-white transition-colors">
                  Hướng dẫn sử dụng
                </Link>
              </li>
              <li>
                <Link to="/tra-cuu" className="hover:text-white transition-colors">
                  Tra cứu bản quyền
                </Link>
              </li>
              <li>
                <Link to="/admin" className="inline-flex items-center gap-1.5 text-indigo-300 hover:text-white font-semibold transition-colors">
                  <ShieldCheck className="w-3.5 h-3.5" /> Cổng Quản Trị (Admin)
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3.5">
              Hỗ Trợ Kỹ Thuật
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href={zaloHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-bold text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Zalo / Hotline: {phone}</span>
                </a>
              </li>
              <li className="flex items-center gap-2 text-slate-300">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>{email}</span>
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                <span>Hỗ trợ UltraView & AnyDesk toàn quốc</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-7 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} {companyName}. Bản quyền đã được bảo hộ.</p>
          <p>Phần mềm chấm công & tính lương thông minh cho doanh nghiệp Việt Nam</p>
        </div>
      </div>
    </footer>
  );
}
