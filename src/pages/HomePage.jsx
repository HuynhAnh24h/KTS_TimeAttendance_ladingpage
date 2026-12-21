import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Network,
  Cctv,
  Monitor,
  Fingerprint,
  Database,
  Smartphone,
  Check,
  Layers,
  Wrench,
  Scale,
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Download,
  KeyRound,
  Search,
  RefreshCw
} from 'lucide-react';
import Hero from '../components/Hero';
import { licenseApi } from '../api/client';

const SERVICES = [
  {
    id: 'network',
    icon: Network,
    name: 'IT Network (Hạ tầng mạng)',
    optionValue: 'IT Network / Hạ tầng mạng',
    title: 'Mạng ổn định cho văn phòng và nhà xưởng',
    text: 'Thiết kế sơ đồ mạng, đi dây chuẩn, lắp tủ rack, cấu hình Switch, Router, Firewall và Wi-Fi doanh nghiệp phủ sóng toàn mặt bằng.',
    pts: [
      'Đi dây mạng, bấm đầu & đo kiểm tín hiệu chuẩn',
      'Wi-Fi doanh nghiệp chịu tải cao, phân tách mạng nội bộ & khách',
      'Thiết lập VPN kết nối an toàn giữa các chi nhánh'
    ]
  },
  {
    id: 'camera',
    icon: Cctv,
    name: 'Camera giám sát',
    optionValue: 'Camera giám sát',
    title: 'Quan sát từ xa sắc nét, lưu trữ đáng tin cậy',
    text: 'Tư vấn vị trí lắp đặt tối ưu góc nhìn, thi công gọn gàng và cấu hình đầu ghi để bạn theo dõi mọi lúc trên điện thoại hoặc máy tính.',
    pts: [
      'Camera trong nhà, ngoài trời, ban đêm có màu & AI cảnh báo',
      'Xem trực tiếp & tua lại mượt mà trên điện thoại, máy tính',
      'Lưu trữ ổn định theo đúng thời gian doanh nghiệp yêu cầu'
    ]
  },
  {
    id: 'pc',
    icon: Monitor,
    name: 'Máy tính văn phòng',
    optionValue: 'Máy tính văn phòng',
    title: 'Trang bị máy tính đúng nhu cầu công việc',
    text: 'Cung cấp máy tính để bàn, laptop, máy in và thiết bị ngoại vi chính hãng, kèm cài đặt hệ điều hành, phần mềm và bảo trì định kỳ.',
    pts: [
      'Tư vấn cấu hình chuẩn theo từng bộ phận (kế toán, thiết kế, kho)',
      'Cài đặt đồng loạt, thiết lập bảo mật và chia sẻ máy in nội bộ',
      'Bảo hành tận nơi, nâng cấp & thay thế linh kiện nhanh chóng'
    ]
  },
  {
    id: 'attendance',
    icon: Fingerprint,
    name: 'Chấm công & Máy chấm công',
    optionValue: 'Chấm công & Máy chấm công',
    title: 'Máy chấm công & Phần mềm KTS Attendance đồng bộ',
    text: 'Cung cấp, lắp đặt máy chấm công vân tay, khuôn mặt, thẻ từ (ZKTeco, Ronald Jack, Gigata) kết nối trực tiếp phần mềm KTS Attendance qua LAN 0.7s hoặc Cloud đa chi nhánh.',
    pts: [
      'Vân tay, nhận diện khuôn mặt Face ID, thẻ từ & đẩy dữ liệu Cloud ADMS',
      'Tự động phân ca, tổng hợp đi trễ, về sớm, tăng ca & ca đêm',
      'Xuất bảng công ma trận 31 ngày & tính lương Excel chỉ 1 click'
    ],
    hasSoftwareActions: true
  },
  {
    id: 'erp',
    icon: Database,
    name: 'Phần mềm quản lý ERP',
    optionValue: 'Phần mềm quản lý ERP',
    title: 'Quản lý nhân sự, kho, bán hàng trên một hệ thống',
    text: 'Triển khai và tùy chỉnh phần mềm ERP bám sát quy trình vận hành thực tế của doanh nghiệp, thay thế hoàn toàn các file Excel rời rạc.',
    pts: [
      'Quản lý nhân sự, chấm công, tiền lương, kho hàng & bán hàng tập trung',
      'Phân quyền chi tiết theo từng phòng ban và vai trò nhân viên',
      'Báo cáo và biểu đồ điều hành trực quan theo thời gian thực'
    ]
  },
  {
    id: 'web-app',
    icon: Smartphone,
    name: 'Website, Landing Page & Mobile App',
    optionValue: 'Website, Landing Page & Mobile App',
    title: 'Hiện diện trực tuyến chuyên nghiệp và ứng dụng di động',
    text: 'Thiết kế Website doanh nghiệp, Landing Page tối ưu chuyển đổi và Mobile App (iOS & Android) đồng bộ trực tiếp với hệ thống quản trị nội bộ.',
    pts: [
      'Website & Landing Page chuẩn SEO, tốc độ cao trên mọi thiết bị',
      'Ứng dụng Mobile App iOS & Android tối ưu trải nghiệm người dùng',
      'Tích hợp API kết nối trực tiếp với phần mềm ERP, CRM hoặc chấm công'
    ]
  }
];

const STEPS = [
  {
    num: '1',
    title: 'Khảo sát',
    desc: 'Đến tận nơi đo đạc mặt bằng, lắng nghe nhu cầu và đánh giá hiện trạng hệ thống.'
  },
  {
    num: '2',
    title: 'Đề xuất & báo giá',
    desc: 'Gửi phương án kỹ thuật, danh mục thiết bị/phần mềm và chi phí minh bạch.'
  },
  {
    num: '3',
    title: 'Triển khai',
    desc: 'Thi công lắp đặt, cấu hình hệ thống, cài đặt phần mềm và hướng dẫn sử dụng.'
  },
  {
    num: '4',
    title: 'Bảo hành & hỗ trợ',
    desc: 'Xử lý sự cố nhanh chóng, bảo trì định kỳ và nâng cấp khi doanh nghiệp mở rộng.'
  }
];

export default function HomePage({ plans = [], contact, onSelectPlan }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    need: SERVICES[3].optionValue,
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    document.title = 'KTS Attendance – Giải pháp IT Network, Camera, Chấm công, ERP, Website & Mobile App';
  }, []);

  const currentService = SERVICES[activeIdx];
  const CurrentIcon = currentService.icon;
  const phone = contact?.phone || '0776.980.269';
  const email = contact?.email || 'support@ktstime.vn';
  const cleanPhone = phone.replace(/\D/g, '');
  const defaultProPlan = plans.find((p) => p.id === 'PRO_YEARLY') || plans[0] || null;

  const handleAskService = (serviceOption) => {
    setForm((prev) => ({ ...prev, need: serviceOption }));
    document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!form.name.trim() || !form.phone.trim()) {
      setFormError('Vui lòng nhập họ tên và số điện thoại để chúng tôi liên hệ lại.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await licenseApi.submitContact({
        name: form.name.trim(),
        phone: form.phone.trim(),
        need: form.need,
        message: form.message.trim()
      });
      if (res.success) {
        setFormSuccess(res.message || 'Đã gửi yêu cầu thành công! Kỹ sư KTS Attendance sẽ liên hệ lại sớm nhất.');
        setForm((prev) => ({ ...prev, name: '', phone: '', message: '' }));
      } else {
        setFormError(res.message || 'Không thể gửi yêu cầu, vui lòng thử lại.');
      }
    } catch (err) {
      setFormError(err?.response?.data?.message || 'Có lỗi kết nối, vui lòng gọi trực tiếp hotline ' + phone);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F7FA] text-[#0A1A33]">
      {/* 1. Hero + Live Clock & Check-in Demo */}
      <Hero onOpenOrder={() => onSelectPlan(defaultProPlan)} />

      {/* 2. Interactive 6-Service Showcase */}
      <section id="dich-vu" className="max-w-6xl mx-auto px-5 py-16 md:py-20">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#0B2B5E]">
            Hệ sinh thái giải pháp KTS Attendance
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#0A1A33]">
            Sáu mảng việc, một đội ngũ phụ trách
          </h2>
          <p className="mt-3 text-base text-[#55627A]">
            Chọn một dịch vụ để xem chi tiết giải pháp phần cứng và phần mềm chúng tôi triển khai cho doanh nghiệp.
          </p>
        </div>

        <div className="mt-8 grid md:grid-cols-5 border border-[#DDE3EC] rounded-2xl overflow-hidden bg-[#F5F7FA] shadow-sm">
          {/* Left Tab List */}
          <div role="tablist" aria-label="Danh sách dịch vụ" className="md:col-span-2 md:border-r border-[#DDE3EC]">
            {SERVICES.map((s, idx) => {
              const Icon = s.icon;
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIdx(idx)}
                  className={`w-full text-left flex items-center gap-3.5 px-4 sm:px-5 py-4 border-l-[3px] border-b border-b-[#DDE3EC] last:border-b-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-l-[#0B2B5E] bg-white font-bold text-[#0A1A33]'
                      : 'border-l-transparent text-[#334155] hover:bg-[#DCE7F7]/60'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? 'bg-[#0B2B5E] text-white' : 'bg-white text-[#0B2B5E] border border-[#DDE3EC]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-sm">{s.name}</span>
                </button>
              );
            })}
          </div>

          {/* Right Detail Panel */}
          <div key={currentService.id} role="tabpanel" className="md:col-span-3 p-6 sm:p-9 bg-white animate-fadeIn flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#0B2B5E] text-white flex items-center justify-center shadow-sm">
                <CurrentIcon className="w-6 h-6" />
              </div>

              <h3 className="mt-5 text-xl sm:text-2xl font-extrabold text-[#0A1A33] tracking-tight">
                {currentService.title}
              </h3>

              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#55627A]">
                {currentService.text}
              </p>

              <ul className="mt-6 space-y-3">
                {currentService.pts.map((pt, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-[#0A1A33]">
                    <span className="w-5 h-5 rounded-full bg-[#DCE7F7] text-[#0B2B5E] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-[#DDE3EC] flex flex-wrap items-center gap-3">
              <button
                onClick={() => handleAskService(currentService.optionValue)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold bg-[#0B2B5E] text-white hover:bg-[#103975] transition-colors cursor-pointer"
              >
                Nhận báo giá {currentService.name.split('(')[0].trim()}
              </button>

              {currentService.hasSoftwareActions && (
                <>
                  <button
                    onClick={() => onSelectPlan(defaultProPlan)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-bold bg-[#DCE7F7] text-[#0B2B5E] hover:bg-[#c8daf4] transition-colors cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" /> Mua Key VietQR
                  </button>
                  <Link
                    to="/tai-ve"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#DDE3EC] text-[#0A1A33] hover:bg-[#F5F7FA] transition-colors"
                  >
                    <Download className="w-4 h-4 text-[#0B2B5E]" /> Tải phần mềm
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. 4-Step Clear Implementation Process */}
      <section id="quy-trinh" className="bg-[#DCE7F7]">
        <div className="max-w-6xl mx-auto px-5 py-16 md:py-20">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#0A1A33] max-w-2xl">
            Từ khảo sát đến bảo hành, bốn bước rõ ràng
          </h2>
          <ol className="mt-10 grid sm:grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
            {STEPS.map((st) => (
              <li key={st.num} className="bg-white/80 backdrop-blur-xs border border-white rounded-xl p-5 shadow-2xs">
                <div className="w-10 h-10 rounded-full bg-[#0B2B5E] text-white font-extrabold text-sm grid place-items-center">
                  {st.num}
                </div>
                <h3 className="mt-4 font-bold text-base text-[#0A1A33]">{st.title}</h3>
                <p className="mt-2 text-sm text-[#55627A] leading-relaxed">{st.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Why KTS + Second Logo Showcase & Quick Links */}
      <section className="max-w-6xl mx-auto px-5 py-16 md:py-20 grid md:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Headline + Brand Logo 2 Showcase Card */}
        <div className="md:col-span-5 space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A1A33]">
            Vì sao doanh nghiệp chọn làm việc với KTS Attendance
          </h2>

          {/* New Logo 2 (KTS Clock Monogram) Card */}
          <div className="bg-white border border-[#DDE3EC] rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex justify-center py-2">
              <img
                src="/logo-kts-clock.png"
                alt="KTS Attendance Logo"
                className="h-24 sm:h-28 w-auto object-contain"
              />
            </div>

            <div className="pt-4 border-t border-[#DDE3EC] grid grid-cols-3 gap-2 text-center">
              <Link
                to="/bang-gia"
                className="p-2.5 rounded-lg bg-[#F5F7FA] hover:bg-[#DCE7F7] transition-colors flex flex-col items-center gap-1"
              >
                <KeyRound className="w-4 h-4 text-[#0B2B5E]" />
                <span className="text-[11px] font-bold text-[#0A1A33]">Bảng giá Key</span>
              </Link>
              <Link
                to="/tai-ve"
                className="p-2.5 rounded-lg bg-[#F5F7FA] hover:bg-[#DCE7F7] transition-colors flex flex-col items-center gap-1"
              >
                <Download className="w-4 h-4 text-[#0B2B5E]" />
                <span className="text-[11px] font-bold text-[#0A1A33]">Tải App KTS</span>
              </Link>
              <Link
                to="/tra-cuu"
                className="p-2.5 rounded-lg bg-[#F5F7FA] hover:bg-[#DCE7F7] transition-colors flex flex-col items-center gap-1"
              >
                <Search className="w-4 h-4 text-[#0B2B5E]" />
                <span className="text-[11px] font-bold text-[#0A1A33]">Tra cứu Key</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right: 3 Value Props */}
        <div className="md:col-span-7 space-y-6">
          <div className="flex gap-4 bg-white border border-[#DDE3EC] rounded-xl p-5">
            <div className="w-11 h-11 rounded-lg bg-[#DCE7F7] text-[#0B2B5E] flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#0A1A33]">Phần cứng và phần mềm cùng một nơi</h3>
              <p className="mt-1 text-sm text-[#55627A] leading-relaxed">
                Hệ thống mạng, camera, máy chấm công, phần mềm ERP, Website và Mobile App được thiết kế đồng bộ để chạy cùng nhau, không phải ghép nối từ nhiều nhà cung cấp.
              </p>
            </div>
          </div>

          <div className="flex gap-4 bg-white border border-[#DDE3EC] rounded-xl p-5">
            <div className="w-11 h-11 rounded-lg bg-[#DCE7F7] text-[#0B2B5E] flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#0A1A33]">Kỹ thuật viên hỗ trợ tận nơi & từ xa 24/7</h3>
              <p className="mt-1 text-sm text-[#55627A] leading-relaxed">
                Sự cố mạng, camera hay máy chấm công được xử lý trực tiếp tại văn phòng/nhà xưởng hoặc can thiệp ngay qua UltraView & Zalo kỹ thuật.
              </p>
            </div>
          </div>

          <div className="flex gap-4 bg-white border border-[#DDE3EC] rounded-xl p-5">
            <div className="w-11 h-11 rounded-lg bg-[#DCE7F7] text-[#0B2B5E] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#0A1A33]">Giải pháp vừa vặn với quy mô doanh nghiệp</h3>
              <p className="mt-1 text-sm text-[#55627A] leading-relaxed">
                Từ văn phòng 10 nhân sự đến chuỗi nhiều chi nhánh toàn quốc, chúng tôi tư vấn đúng mức cần thiết, tối ưu chi phí và dễ dàng mở rộng.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Deep Navy Contact & Consultation Section */}
      <section id="lien-he" className="bg-[#071C40] text-white">
        <div className="max-w-6xl mx-auto px-5 py-16 md:py-20 grid md:grid-cols-2 gap-10 lg:gap-12 items-start">
          <div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              Kể cho chúng tôi nhu cầu của bạn
            </h2>
            <p className="mt-4 text-slate-300 text-base max-w-md leading-relaxed">
              Gửi vài dòng về văn phòng, nhà xưởng hoặc phần mềm bạn cần xây dựng. Đội ngũ KTS Attendance sẽ liên hệ ngay để hẹn khảo sát và gửi báo giá chi tiết.
            </p>

            <ul className="mt-8 space-y-4 text-sm">
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-sky-300 shrink-0" />
                <a href={`tel:${cleanPhone}`} className="hover:underline font-semibold text-white">
                  Hotline / Zalo: {phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-sky-300 shrink-0" />
                <a href={`mailto:${email}`} className="hover:underline text-slate-200">
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-sky-300 shrink-0" />
                <span className="text-slate-300">Khảo sát & thi công tận nơi toàn quốc</span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-sky-300 shrink-0" />
                <span className="text-slate-300">Thứ Hai – Thứ Bảy, 8:00 – 17:30</span>
              </li>
            </ul>
          </div>

          {/* Interactive Contact Form -> Saves straight to Cloudflare D1 & notifies Admin */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl p-6 sm:p-8 space-y-4 bg-white text-[#0A1A33] shadow-2xl"
            noValidate
          >
            <div>
              <label htmlFor="contact-name" className="block text-sm font-semibold text-[#0A1A33] mb-1.5">
                Họ tên *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                placeholder="Nguyễn Văn A"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F5F7FA] border border-[#DDE3EC] text-sm text-[#0A1A33] focus:outline-none focus:border-[#0B2B5E] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label htmlFor="contact-phone" className="block text-sm font-semibold text-[#0A1A33] mb-1.5">
                Số điện thoại / Zalo *
              </label>
              <input
                id="contact-phone"
                type="tel"
                required
                placeholder="09xx xxx xxx"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F5F7FA] border border-[#DDE3EC] text-sm text-[#0A1A33] focus:outline-none focus:border-[#0B2B5E] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label htmlFor="contact-need" className="block text-sm font-semibold text-[#0A1A33] mb-1.5">
                Bạn cần giải pháp nào?
              </label>
              <select
                id="contact-need"
                value={form.need}
                onChange={(e) => setForm((prev) => ({ ...prev, need: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F5F7FA] border border-[#DDE3EC] text-sm text-[#0A1A33] focus:outline-none focus:border-[#0B2B5E] focus:bg-white transition-colors"
              >
                {SERVICES.map((s) => (
                  <option key={s.id} value={s.optionValue}>
                    {s.optionValue}
                  </option>
                ))}
                <option value="Gói trọn bộ IT & Phần mềm doanh nghiệp">Gói trọn bộ IT & Phần mềm doanh nghiệp</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-msg" className="block text-sm font-semibold text-[#0A1A33] mb-1.5">
                Mô tả ngắn
              </label>
              <textarea
                id="contact-msg"
                rows={3}
                placeholder="Ví dụ: Văn phòng 40 nhân sự, cần lắp máy chấm công, camera cổng và thi công mạng LAN..."
                value={form.message}
                onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F5F7FA] border border-[#DDE3EC] text-sm text-[#0A1A33] focus:outline-none focus:border-[#0B2B5E] focus:bg-white transition-colors"
              />
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2" role="status">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{formSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg font-bold text-sm bg-[#0B2B5E] hover:bg-[#103975] text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{submitting ? 'Đang gửi yêu cầu...' : 'Gửi yêu cầu tư vấn'}</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
