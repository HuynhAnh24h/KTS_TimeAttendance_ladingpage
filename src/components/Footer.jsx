import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, PhoneCall, Mail } from 'lucide-react';

export default function Footer({ contact }) {
  const phone = contact?.phone || '0776.980.269';
  const zaloHref = contact?.zalo || `https://zalo.me/${phone.replace(/\D/g, '')}`;
  const email = contact?.email || 'support@ktstime.vn';

  return (
    <footer className="bg-[#071C40] border-t border-white/10 text-slate-300 text-xs">
      <div className="max-w-6xl mx-auto px-5 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-white/10">
          {/* Brand Logo 1 */}
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="inline-flex bg-white rounded-lg px-2.5 py-1.5">
              <img
                src="/logo-ecosystem.png"
                alt="Logo KTS Attendance"
                className="h-8 w-auto object-contain"
              />
            </Link>
            <p className="text-slate-400 max-w-md leading-relaxed">
              Giải pháp trọn gói cho doanh nghiệp: IT Network, Camera giám sát, Máy tính văn phòng, Máy & Phần mềm chấm công, Phần mềm quản lý ERP, Website Landing Page và Mobile App.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">
              Truy Cập Nhanh
            </h4>
            <ul className="space-y-2">
              <li><Link to="/bang-gia" className="hover:text-white transition-colors">Bảng giá bản quyền KTS</Link></li>
              <li><Link to="/tai-ve" className="hover:text-white transition-colors">Tải phần mềm (.exe / .zip)</Link></li>
              <li><Link to="/tra-cuu" className="hover:text-white transition-colors">Tra cứu License Key</Link></li>
              <li><Link to="/thiet-bi" className="hover:text-white transition-colors">Máy chấm công & Thiết bị</Link></li>
              <li><Link to="/huong-dan" className="hover:text-white transition-colors">Hướng dẫn sử dụng</Link></li>
              <li>
                <Link to="/admin" className="inline-flex items-center gap-1.5 text-sky-300 hover:text-white font-semibold transition-colors">
                  <ShieldCheck className="w-3.5 h-3.5" /> Cổng Quản Trị (Admin)
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">
              Liên Hệ Hỗ Trợ
            </h4>
            <ul className="space-y-2.5">
              <li>
                <a
                  href={zaloHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-bold text-sky-300 hover:text-white transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Zalo / Hotline: {phone}</span>
                </a>
              </li>
              <li className="flex items-center gap-2 text-slate-300">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{email}</span>
              </li>
              <li className="text-slate-400">
                Thứ Hai – Thứ Bảy, 8:00 – 17:30
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-400">
          <span>© {new Date().getFullYear()} KTS Attendance. Bảo lưu mọi quyền.</span>
          <span className="text-center sm:text-right">
            IT Network · Camera · Máy tính · Chấm công · ERP · Website · Mobile App
          </span>
        </div>
      </div>
    </footer>
  );
}
