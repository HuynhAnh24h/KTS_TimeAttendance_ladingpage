import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  User,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
  Eye,
  EyeOff,
  Globe,
  Users,
  Activity,
  KeyRound,
  CheckCircle2
} from 'lucide-react';
import AdminDashboard from '../components/AdminDashboard';
import { adminApi } from '../api/client';

export default function AdminPage() {
  const navigate = useNavigate();
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'KTS Admin Console | Quản Trị Hệ Thống & Bản Quyền';
    const token = localStorage.getItem('kts_admin_token');
    if (token) {
      setIsAdminLoggedIn(true);
    }

    const handleUnauthorized = () => {
      localStorage.removeItem('kts_admin_token');
      setIsAdminLoggedIn(false);
      setError('Phiên đăng nhập quản trị đã hết hạn hoặc tài khoản bị khóa. Vui lòng đăng nhập lại!');
    };

    window.addEventListener('kts:admin-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('kts:admin-unauthorized', handleUnauthorized);
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await adminApi.login({ username: username.trim(), password });
      if (res.success && res.token) {
        localStorage.setItem('kts_admin_token', res.token);
        setIsAdminLoggedIn(true);
      } else {
        setError(res.message || 'Đăng nhập không thành công');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Tài khoản hoặc mật khẩu không chính xác');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('kts_admin_token');
    setIsAdminLoggedIn(false);
  };

  if (isAdminLoggedIn) {
    return (
      <AdminDashboard
        onBackToHome={() => navigate('/')}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 grid grid-cols-1 lg:grid-cols-12 animate-fadeIn">
      {/* Left Enterprise Brand Panel */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-slate-950 bg-grid-dark text-white p-12 flex-col justify-between border-r border-slate-800/80">
        {/* Ambient Glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[420px] h-[420px] bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/app_icon.png"
              alt="KTS Logo"
              className="w-10 h-10 rounded-xl shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform"
            />
            <div>
              <span className="font-black text-base tracking-tight text-white block leading-none">
                KTS TimeAttendance
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Enterprise License & Cloud Console
              </span>
            </div>
          </Link>

          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Cloudflare Edge 24/7
          </span>
        </div>

        {/* Center Hero Copy & Capabilities */}
        <div className="relative z-10 max-w-xl space-y-7 my-auto py-10">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-blue-400">
              <ShieldCheck className="w-4 h-4" /> Trung Tâm Điều Hành Toàn Diện
            </span>
            <h1 className="text-4xl font-black tracking-tight leading-tight text-white">
              Quản Trị Bản Quyền, <br />
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                Người Dùng & Doanh Thu
              </span>
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Vận hành không gián đoạn trên hạ tầng Cloudflare Workers & D1 APAC. Duyệt đơn VietQR 1-Click, phân quyền nhân viên theo vai trò RBAC và giám sát nhật ký hệ thống theo thời gian thực.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              {
                icon: KeyRound,
                color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
                title: 'Cấp Key HMAC & Cloud Flag',
                desc: 'Duyệt đơn tự động, bật/tắt quyền Đa Chi Nhánh và gửi thông báo Zalo/Email ngay.'
              },
              {
                icon: Users,
                color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
                title: 'Phân Quyền 4 Vai Trò RBAC',
                desc: 'Super Admin, Admin, Kinh Doanh (Sales) & Kỹ Thuật (Support) tách biệt rõ ràng.'
              },
              {
                icon: Activity,
                color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                title: 'Biểu Đồ Doanh Thu & Audit Log',
                desc: 'Thống kê doanh thu 6 tháng, tỉ lệ gói Cloud Pro và truy vết 100% thao tác quản trị.'
              },
              {
                icon: Globe,
                color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
                title: 'Cấu Hình VietQR & OTA Động',
                desc: 'Cập nhật tài khoản ngân hàng, hotline và phát hành bản cập nhật Desktop tức thì.'
              }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 transition-colors space-y-2"
                >
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${item.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold text-white">{item.title}</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Trust Strip */}
        <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-500 pt-6 border-t border-slate-800/80">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-slate-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Mã hóa PBKDF2-SHA256
            </span>
            <span className="flex items-center gap-1.5 text-slate-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Phiên JWT 30 ngày
            </span>
          </div>
          <span>KTS Enterprise v2.1</span>
        </div>
      </div>

      {/* Right Crisp Login Panel */}
      <div className="lg:col-span-6 xl:col-span-5 bg-slate-50 flex flex-col justify-center px-6 py-12 sm:px-12 relative">
        <div className="w-full max-w-md mx-auto space-y-7">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Trang Chủ
            </Link>
          </div>

          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/25">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight pt-1">
              Đăng Nhập Quản Trị
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Dành cho Ban Quản Trị, Kinh Doanh và Kỹ Thuật viên được cấp tài khoản trên hệ thống KTS.
            </p>
          </div>

          <div className="bg-white p-7 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-900/5 space-y-5">
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tên đăng nhập
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    autoFocus
                    autoComplete="username"
                    placeholder="Nhập tài khoản quản trị..."
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-lg shadow-blue-600/25 active:scale-[0.99]"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                <span>{loading ? 'Đang xác thực...' : 'Vào Cổng Quản Trị'}</span>
              </button>
            </form>
          </div>

          <p className="text-center text-[11px] text-slate-400">
            Mọi truy cập và thao tác đều được ghi nhận trong Nhật ký hệ thống (Audit Log).
          </p>
        </div>
      </div>
    </div>
  );
}
