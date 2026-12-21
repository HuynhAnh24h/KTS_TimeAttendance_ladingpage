import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquareText,
  CheckCircle2,
  Fingerprint,
  ScanFace,
  CreditCard,
  Download,
  KeyRound
} from 'lucide-react';

const DEMO_STAFF = [
  'Nguyễn Văn An',
  'Trần Thị Bình',
  'Lê Hoàng Cường',
  'Phạm Thu Dung',
  'Võ Minh Em',
  'Đặng Quốc Phong'
];

const DEMO_METHODS = [
  { id: 'finger', label: 'Vân tay', Icon: Fingerprint },
  { id: 'face', label: 'Khuôn mặt', Icon: ScanFace },
  { id: 'card', label: 'Thẻ từ', Icon: CreditCard }
];

const pad2 = (n) => String(n).padStart(2, '0');

export default function Hero({ onOpenOrder }) {
  const [now, setNow] = useState(() => new Date());
  const [feed, setFeed] = useState(() => {
    const t = new Date();
    const hm = `${pad2(t.getHours())}:${pad2(t.getMinutes())}`;
    return [
      { id: 3, name: DEMO_STAFF[2], methodIdx: 2, action: 'Vào ca', time: hm },
      { id: 2, name: DEMO_STAFF[1], methodIdx: 1, action: 'Ra ca', time: hm },
      { id: 1, name: DEMO_STAFF[0], methodIdx: 0, action: 'Vào ca', time: hm }
    ];
  });

  // Live ticking clock
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Live demo check-in stream
  useEffect(() => {
    let seq = 3;
    const interval = setInterval(() => {
      const d = new Date();
      const entry = {
        id: Date.now() + seq,
        name: DEMO_STAFF[seq % DEMO_STAFF.length],
        methodIdx: seq % DEMO_METHODS.length,
        action: seq % 2 === 1 ? 'Ra ca' : 'Vào ca',
        time: `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
      };
      seq += 1;
      setFeed((prev) => [entry, ...prev].slice(0, 4));
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const sec = now.getSeconds();
  const min = now.getMinutes();
  const hr = now.getHours() % 12;
  const digitalStr = `${pad2(now.getHours())}:${pad2(min)}:${pad2(sec)}`;
  const dateStr = now.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <section className="relative overflow-hidden text-white bg-[#071C40]">
      {/* Subtle Silver Circuit Backdrop */}
      <svg
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 1200 700"
        fill="none"
        stroke="#A9B0BA"
        strokeWidth="1.5"
      >
        <path d="M40 90H260M260 90V200" />
        <circle cx="40" cy="90" r="7" />
        <circle cx="260" cy="200" r="5" fill="#A9B0BA" />
        <path d="M700 40L860 40L930 110" />
        <circle cx="700" cy="40" r="7" />
        <circle cx="930" cy="110" r="7" />
        <path d="M60 640H300" />
        <circle cx="300" cy="640" r="7" />
        <path d="M1000 660H1160V560" />
        <circle cx="1160" cy="560" r="5" fill="#A9B0BA" />
      </svg>

      <div className="relative max-w-6xl mx-auto px-5 py-14 md:py-20 grid md:grid-cols-2 gap-10 lg:gap-12 items-center">
        {/* Left Copy & CTAs */}
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-sky-200 mb-5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Giải pháp IT & Phần mềm doanh nghiệp trọn gói
          </span>

          <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold leading-[1.15] tracking-tight text-white">
            Hạ tầng IT chạy ổn định, nhân sự chấm công chính xác.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
            <strong className="text-white">KTS Attendance</strong> triển khai mạng IT, camera giám sát, máy tính văn phòng và máy chấm công; đồng thời phát triển phần mềm quản lý ERP, Website Landing Page và Mobile App cho doanh nghiệp.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#lien-he"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-bold text-sm bg-white text-[#0B2B5E] hover:bg-[#DCE7F7] transition-colors shadow-md"
            >
              <MessageSquareText className="w-4 h-4" />
              Nhận tư vấn miễn phí
            </a>

            <a
              href="#dich-vu"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm border border-white/30 text-white hover:bg-white/10 transition-colors"
            >
              Xem 6 dịch vụ
            </a>

            <button
              onClick={onOpenOrder}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg font-semibold text-sm bg-[#0B2B5E] border border-sky-400/35 text-sky-100 hover:bg-[#103975] transition-colors cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-sky-300" />
              Mua Key Chấm Công
            </button>
          </div>

          <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-300">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
              Khảo sát tại chỗ, báo giá rõ ràng
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
              Một đầu mối cả phần cứng & phần mềm
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
              Bảo trì, hỗ trợ kỹ thuật tận nơi
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
              Tích hợp chấm công với bảng lương
            </li>
          </ul>
        </div>

        {/* Right Live Analog/Digital Clock & Check-in Stream */}
        <div
          id="cham-cong"
          className="rounded-2xl p-5 md:p-6 border border-white/15 bg-white/[0.06] backdrop-blur-sm shadow-2xl shadow-black/25"
        >
          <div className="flex items-center gap-5">
            <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28 shrink-0" role="img" aria-label="Đồng hồ trực tiếp">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#A9B0BA" strokeWidth="7" />
              <circle cx="50" cy="50" r="38" fill="#ffffff" />
              <line
                x1="50" y1="50" x2="50" y2="28"
                stroke="#0B2B5E" strokeWidth="4" strokeLinecap="round"
                transform={`rotate(${hr * 30 + min / 2} 50 50)`}
              />
              <line
                x1="50" y1="50" x2="50" y2="18"
                stroke="#0B2B5E" strokeWidth="3" strokeLinecap="round"
                transform={`rotate(${min * 6 + sec / 10} 50 50)`}
              />
              <line
                x1="50" y1="54" x2="50" y2="16"
                stroke="#A9B0BA" strokeWidth="1.5" strokeLinecap="round"
                transform={`rotate(${sec * 6} 50 50)`}
              />
              <circle cx="50" cy="50" r="3.2" fill="#0B2B5E" />
            </svg>

            <div className="min-w-0">
              <div className="text-3xl sm:text-4xl font-extrabold tabular-nums tracking-tight text-white">
                {digitalStr}
              </div>
              <div className="text-slate-300 text-xs sm:text-sm mt-1 capitalize">{dateStr}</div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between text-xs sm:text-sm">
            <span className="font-semibold text-white">Nhật ký chấm công trực tiếp</span>
            <span className="text-slate-400 text-xs">Dữ liệu minh họa</span>
          </div>

          <ul className="mt-2.5 divide-y divide-white/10 text-sm" aria-live="polite">
            {feed.map((item) => {
              const method = DEMO_METHODS[item.methodIdx];
              const Icon = method.Icon;
              return (
                <li key={item.id} className="animate-slideIn flex items-center justify-between py-2.5">
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-sky-300 shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span>
                      <span className="font-semibold text-white block leading-tight">{item.name}</span>
                      <span className="text-xs text-slate-400">
                        {method.label} · {item.action}
                      </span>
                    </span>
                  </span>
                  <span className="tabular-nums text-xs font-mono text-sky-200">{item.time}</span>
                </li>
              );
            })}
          </ul>

          {/* Quick Software Action Bar */}
          <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <Link
              to="/tai-ve"
              className="inline-flex items-center gap-1.5 text-sky-300 hover:text-white font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Tải phần mềm KTS miễn phí
            </Link>
            <Link
              to="/bang-gia"
              className="text-slate-300 hover:text-white font-semibold transition-colors"
            >
              Xem bảng giá bản quyền →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
