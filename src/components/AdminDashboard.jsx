import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  CheckCircle2,
  Clock,
  Coins,
  ShieldCheck,
  Search,
  Plus,
  RefreshCw,
  Copy,
  Check,
  Trash2,
  RotateCcw,
  Ban,
  ArrowLeft,
  KeyRound,
  ExternalLink,
  Sparkles,
  Download,
  Send,
  AlertCircle,
  FileText,
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  Mail,
  MessageSquare,
  X,
  Cloud,
  Lock,
  CheckCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { adminApi, updatesApi } from '../api/client';

// Phát âm thanh "Ting" nhẹ bằng Web Audio API khi có đơn chờ cấp License mới
function playNotificationSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  } catch (_) {}
}

function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateInput).getTime()) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} ngày trước`;
}

function buildCustomerNoticeMessage(lic) {
  if (!lic) return '';
  const expText = lic.expireDate === 'PERPETUAL' ? 'Vĩnh viễn trọn đời' : lic.expireDate;
  const cloudText = lic.hasCloud ? 'Có mở khóa Cloud & Đa Chi Nhánh (Pro)' : 'Bản Tiêu Chuẩn Nội Bộ (LAN)';
  return [
    `Kính gửi Anh/Chị ${lic.customerName}${lic.company ? ` - ${lic.company}` : ''},`,
    ``,
    `Bản quyền phần mềm KTS TimeAttendance v2.0 của Anh/Chị đã được CẤP PHÁT thành công!`,
    `- Mã đơn hàng: ${lic.orderCode}`,
    `- Gói bản quyền: ${lic.packageType} (${cloudText})`,
    `- Mã máy tính (HWID): ${lic.machineId}`,
    `- Thời hạn sử dụng: ${expText}`,
    ``,
    `🔑 MÃ KÍCH HOẠT (LICENSE KEY):`,
    `${lic.licenseKey}`,
    ``,
    `📌 Hướng dẫn kích hoạt:`,
    `1. Mở phần mềm KTS TimeAttendance -> chọn mục "Bản Quyền".`,
    `2. Dán toàn bộ chuỗi mã KTS-LIC... ở trên vào ô nhập Key và bấm "Kích Hoạt".`,
    ``,
    `Trân trọng cảm ơn Anh/Chị đã tin tưởng sử dụng KTS TimeAttendance!`
  ].join('\n');
}

export default function AdminDashboard({ onBackToHome, onLogout }) {
  const [activeTab, setActiveTab] = useState('licenses'); // 'licenses' | 'releases'
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    lifetime: 0,
    totalRevenue: 0
  });
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [copiedKey, setCopiedKey] = useState('');

  // Release Management State
  const [releaseInfo, setReleaseInfo] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [releaseForm, setReleaseForm] = useState({
    version: '2.0.2',
    title: 'KTS TimeAttendance v2.0.2 - Nâng cấp tính năng & bảo mật',
    notes: 'Tự động quét mạng LAN 0.7s nhận diện máy chấm công\nKhóa F12 DevTools và bảo vệ bản quyền phần cứng\nTính năng 1-Click Local Update trực tiếp trong ứng dụng\nXuất báo cáo ma trận 31 ngày chuẩn Luật Lao Động 2026',
    download_url_setup: 'https://github.com/HuynhAnh24h/KTS_TimeAttendance_ladingpage/releases/download/v2.0/KTS_TimeAttendance_Commercial_Setup_v2.0.exe',
    download_url_portable: 'https://github.com/HuynhAnh24h/KTS_TimeAttendance_ladingpage/releases/download/v2.0/KTS_TimeAttendance_Portable_v2.0.zip',
    is_critical: false
  });

  const loadReleaseData = async () => {
    try {
      const [res, hist] = await Promise.all([
        updatesApi.check().catch(() => null),
        updatesApi.getHistory().catch(() => null)
      ]);
      if (res) {
        setReleaseInfo({ ...res, history: hist?.history || [] });
        if (res.latest_version) {
          const parts = res.latest_version.split('.');
          const nextPatch = parts.length === 3 ? `${parts[0]}.${parts[1]}.${parseInt(parts[2], 10) + 1}` : '2.0.2';
          setReleaseForm(prev => ({
            ...prev,
            version: nextPatch,
            title: `KTS TimeAttendance v${nextPatch} - Bản Cập Nhật Mới`
          }));
        }
      }
    } catch (e) {
      console.error('Lỗi tải release info:', e);
    }
  };

  // Create Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newLicenseData, setNewLicenseData] = useState({
    customerName: '',
    phone: '',
    email: '',
    company: '',
    machineId: '',
    packageType: 'PRO_YEARLY',
    amount: 2490000,
    edition: 'Pro Multi-Branch Edition',
    notes: ''
  });
  const [creating, setCreating] = useState(false);

  // Notification Center & License Issuance Alert State
  const [notifications, setNotifications] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toastAlert, setToastAlert] = useState(null); // { type, title, message, order }
  const [issuedLicenseModal, setIssuedLicenseModal] = useState(null); // License object vừa cấp phát
  const [copiedNotice, setCopiedNotice] = useState(false);
  const notifRef = useRef(null);
  const prevPendingIdsRef = useRef(null);
  const soundEnabledRef = useRef(true);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Đóng dropdown thông báo khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showToast = (toastObj) => {
    setToastAlert(toastObj);
  };

  useEffect(() => {
    if (!toastAlert) return;
    const t = setTimeout(() => setToastAlert(null), 8000);
    return () => clearTimeout(t);
  }, [toastAlert]);

  const loadNotifications = async (isPoll = false) => {
    try {
      const res = await adminApi.getNotifications();
      if (!res?.success) return;

      const list = res.notifications || [];
      const pending = res.pendingOrders || [];
      setNotifications(list);
      setPendingOrders(pending);
      setUnreadCount(res.unreadCount || 0);

      const currentPendingIds = new Set(pending.map(p => p._id));
      if (prevPendingIdsRef.current !== null && isPoll) {
        const newlyArrived = pending.filter(p => !prevPendingIdsRef.current.has(p._id));
        if (newlyArrived.length > 0) {
          const newest = newlyArrived[0];
          if (soundEnabledRef.current) {
            playNotificationSound();
          }
          showToast({
            type: 'warning',
            title: `🔔 Có ${newlyArrived.length} đơn đăng ký mới cần cấp License!`,
            message: `${newest.customerName}${newest.company ? ` (${newest.company})` : ''} • Gói ${newest.packageType} • ${Number(newest.amount || 0).toLocaleString('vi-VN')}đ`,
            order: newest
          });
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`Đơn chờ cấp License: ${newest.orderCode}`, {
              body: `${newest.customerName} đăng ký gói ${newest.packageType} (${Number(newest.amount || 0).toLocaleString('vi-VN')}đ)`
            });
          }
          // Làm mới bảng dữ liệu để đơn mới hiện ra ngay
          loadData(true);
        }
      }
      prevPendingIdsRef.current = currentPendingIds;
    } catch (err) {
      console.error('Lỗi tải thông báo admin:', err);
    }
  };

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [statsRes, listRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getLicenses({
          search,
          status: statusFilter,
          paymentStatus: paymentFilter
        })
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (listRes.success) setLicenses(listRes.licenses);
    } catch (err) {
      console.error('Lỗi tải dữ liệu admin:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    loadNotifications(false);
  }, [statusFilter, paymentFilter]);

  // Tự động kiểm tra đơn đăng ký mới mỗi 15 giây
  useEffect(() => {
    const timer = setInterval(() => {
      loadNotifications(true);
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await adminApi.markAllNotificationsRead();
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleApprove = async (id, name) => {
    if (!window.confirm(`Xác nhận duyệt thanh toán và cấp License Key cho khách hàng "${name}"?`)) return;
    try {
      const res = await adminApi.approveLicense(id);
      if (res.success) {
        confetti({ particleCount: 75, spread: 80, origin: { y: 0.5 } });
        setNotifOpen(false);
        if (res.license) {
          setIssuedLicenseModal({
            ...res.license,
            modalHeading: 'Cấp Phát License Key Thành Công!'
          });
        }
        showToast({
          type: 'success',
          title: 'Đã cấp phát License Key thành công!',
          message: `Khách hàng ${name} đã sẵn sàng kích hoạt phần mềm.`
        });
        loadData();
        loadNotifications(false);
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Lỗi duyệt & cấp Key',
        message: err.response?.data?.message || err.message
      });
    }
  };

  const handleRevoke = async (id, name) => {
    if (!window.confirm(`Bạn có chắc muốn THU HỒI bản quyền của "${name}"?`)) return;
    try {
      await adminApi.revokeLicense(id);
      showToast({
        type: 'warning',
        title: 'Đã thu hồi bản quyền',
        message: `Bản quyền của ${name} đã được chuyển sang trạng thái THU HỒI.`
      });
      loadData();
      loadNotifications(false);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Lỗi thu hồi',
        message: err.response?.data?.message || err.message
      });
    }
  };

  const handleRenew = async (id, name) => {
    const choice = window.prompt(`Chọn thời gian gia hạn cho "${name}":\n1: Thêm 1 năm (Standard)\n2: Nâng cấp Vĩnh Viễn (Standard)\n3: Gia hạn Pro Cloud 1 Năm\n4: Nâng cấp Pro Cloud Vĩnh Viễn\nNhập 1, 2, 3 hoặc 4:`, '3');
    if (!choice) return;

    try {
      let res;
      if (choice === '1') {
        res = await adminApi.renewLicense(id, { months: 12, newPackageType: 'STANDARD_YEARLY' });
      } else if (choice === '2') {
        res = await adminApi.renewLicense(id, { newPackageType: 'STANDARD_LIFETIME' });
      } else if (choice === '3') {
        res = await adminApi.renewLicense(id, { months: 12, newPackageType: 'PRO_YEARLY' });
      } else if (choice === '4') {
        res = await adminApi.renewLicense(id, { newPackageType: 'PRO_LIFETIME' });
      } else {
        return;
      }
      if (res?.success && res.license) {
        setIssuedLicenseModal({
          ...res.license,
          modalHeading: 'Gia Hạn & Cấp Lại License Thành Công!'
        });
      }
      showToast({
        type: 'success',
        title: 'Gia hạn bản quyền thành công!',
        message: `Đã cập nhật thời hạn và sinh Key mới cho ${name}.`
      });
      loadData();
      loadNotifications(false);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Lỗi gia hạn',
        message: err.response?.data?.message || err.message
      });
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa vĩnh viễn bản ghi "${name}" khỏi cơ sở dữ liệu?`)) return;
    try {
      await adminApi.deleteLicense(id);
      loadData();
      loadNotifications(false);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Lỗi xóa bản ghi',
        message: err.response?.data?.message || err.message
      });
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await adminApi.createLicense(newLicenseData);
      if (res.success) {
        confetti({ particleCount: 75, spread: 80, origin: { y: 0.5 } });
        setCreateModalOpen(false);
        if (res.license) {
          setIssuedLicenseModal({
            ...res.license,
            modalHeading: 'Tạo & Cấp Phát License Key Thành Công!'
          });
        }
        showToast({
          type: 'success',
          title: 'Tạo & cấp phát Key thành công!',
          message: `Đã cấp mã bản quyền cho ${newLicenseData.customerName}.`
        });
        setNewLicenseData({
          customerName: '',
          phone: '',
          email: '',
          company: '',
          machineId: '',
          packageType: 'PRO_YEARLY',
          amount: 2490000,
          edition: 'Pro Multi-Branch Edition',
          notes: ''
        });
        loadData();
        loadNotifications(false);
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Lỗi tạo key',
        message: err.response?.data?.message || err.message
      });
    } finally {
      setCreating(false);
    }
  };

  const copyKey = (key) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2500);
  };

  const copyCustomerNotice = (lic) => {
    navigator.clipboard.writeText(buildCustomerNoticeMessage(lic));
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2500);
  };

  const badgeCount = pendingOrders.length > 0 ? pendingOrders.length : unreadCount;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-8 animate-fadeIn">
      {/* Floating Toast Alert */}
      {toastAlert && (
        <div className="fixed top-5 right-5 z-[60] max-w-md w-full animate-fadeIn">
          <div
            className={`p-4 rounded-2xl shadow-2xl border flex items-start gap-3 ${
              toastAlert.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : toastAlert.type === 'warning'
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {toastAlert.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : toastAlert.type === 'warning' ? (
                <BellRing className="w-5 h-5 text-amber-600 animate-bounce" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600" />
              )}
            </div>
            <div className="flex-1 text-xs space-y-1">
              <p className="font-bold">{toastAlert.title}</p>
              <p className="opacity-85 leading-relaxed">{toastAlert.message}</p>
              {toastAlert.order && (
                <div className="pt-1.5 flex items-center gap-2">
                  <button
                    onClick={() => {
                      const ord = toastAlert.order;
                      setToastAlert(null);
                      handleApprove(ord._id, ord.customerName);
                    }}
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer shadow-sm"
                  >
                    Duyệt & Cấp Key Ngay
                  </button>
                  <button
                    onClick={() => {
                      setStatusFilter('PENDING');
                      setActiveTab('licenses');
                      setToastAlert(null);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 font-semibold text-[11px] cursor-pointer"
                  >
                    Xem danh sách chờ
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={() => setToastAlert(null)}
              className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
            >
              <X className="w-4 h-4 opacity-60" />
            </button>
          </div>
        </div>
      )}

      {/* Top Navbar */}
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHome}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shadow-sm cursor-pointer"
            title="Quay lại trang chủ"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-purple-600" /> Bảng Điều Khiển Quản Trị License
            </h1>
            <p className="text-xs text-slate-500">Hệ thống tạo, thông báo & cấp phát bản quyền KTS TimeAttendance</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Nút bật/tắt âm thanh thông báo */}
          <button
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) {
                playNotificationSound();
                if ('Notification' in window && Notification.permission === 'default') {
                  Notification.requestPermission().catch(() => {});
                }
              }
            }}
            className={`p-2 rounded-xl border text-xs transition-colors shadow-sm cursor-pointer ${
              soundEnabled
                ? 'bg-white border-slate-200 text-purple-600 hover:bg-purple-50'
                : 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200'
            }`}
            title={soundEnabled ? 'Âm thanh thông báo đơn mới: Đang BẬT (nhấn để tắt)' : 'Âm thanh thông báo đơn mới: Đang TẮT (nhấn để bật)'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Chuông Thông Báo Cấp Phát License */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => {
                setNotifOpen(prev => !prev);
                if (!notifOpen) loadNotifications(false);
              }}
              className={`relative px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer ${
                badgeCount > 0
                  ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
              title="Trung tâm thông báo cấp phát License"
            >
              {badgeCount > 0 ? (
                <BellRing className="w-4 h-4 text-amber-600 animate-pulse" />
              ) : (
                <Bell className="w-4 h-4 text-slate-600" />
              )}
              <span className="hidden sm:inline">Thông báo</span>
              {badgeCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                  {badgeCount > 99 ? '99+' : badgeCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-[360px] sm:w-[410px] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-fadeIn">
                {/* Header Dropdown */}
                <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BellRing className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold">Thông Báo Cấp Phát License</span>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Đã đọc tất cả
                    </button>
                  )}
                </div>

                <div className="max-h-[440px] overflow-y-auto divide-y divide-slate-100">
                  {/* Phần 1: Đơn chờ cấp phát ngay */}
                  {pendingOrders.length > 0 && (
                    <div className="p-3 bg-amber-50/70 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-amber-900">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          Đang chờ cấp phát Key ({pendingOrders.length})
                        </span>
                        <button
                          onClick={() => {
                            setStatusFilter('PENDING');
                            setActiveTab('licenses');
                            setNotifOpen(false);
                          }}
                          className="text-amber-700 hover:underline cursor-pointer"
                        >
                          Lọc xem tất cả
                        </button>
                      </div>

                      {pendingOrders.slice(0, 5).map(ord => (
                        <div
                          key={ord._id}
                          className="p-2.5 rounded-xl bg-white border border-amber-200 shadow-2xs space-y-1.5 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-slate-900">
                                {ord.customerName}
                                <span className="ml-1.5 font-mono text-[10px] text-blue-600">#{ord.orderCode}</span>
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {ord.company ? `${ord.company} • ` : ''}{ord.phone}
                              </p>
                            </div>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {formatRelativeTime(ord.createdAt)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[11px] font-bold text-purple-700">
                              {ord.packageType} • {Number(ord.amount || 0).toLocaleString('vi-VN')}đ
                            </span>
                            <button
                              onClick={() => handleApprove(ord._id, ord.customerName)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer shadow-xs"
                            >
                              Duyệt & Cấp Key
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Phần 2: Lịch sử thông báo cấp phát */}
                  <div className="p-2">
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Nhật ký cấp phát & sự kiện gần đây
                    </div>
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-400">
                        Chưa có thông báo nào.
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n._id}
                          onClick={() => {
                            if (!n.isRead) {
                              adminApi.markNotificationRead(n._id).catch(() => {});
                              setNotifications(prev => prev.map(item => (item._id === n._id ? { ...item, isRead: true } : item)));
                              setUnreadCount(prev => Math.max(0, prev - 1));
                            }
                            if (n.licenseKey) {
                              setIssuedLicenseModal({
                                orderCode: n.orderCode,
                                customerName: n.customerName,
                                company: n.company,
                                phone: n.phone,
                                machineId: n.machineId,
                                packageType: n.packageType,
                                licenseKey: n.licenseKey,
                                hasCloud: ['PRO_YEARLY', 'PRO_LIFETIME', 'ENTERPRISE'].includes((n.packageType || '').toUpperCase()),
                                expireDate: 'Xem trong bảng License',
                                modalHeading: 'Thông Tin Cấp Phát License Key'
                              });
                              setNotifOpen(false);
                            }
                          }}
                          className={`p-2.5 rounded-xl mb-1 text-xs cursor-pointer transition-colors ${
                            !n.isRead ? 'bg-blue-50/70 hover:bg-blue-50' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`font-bold ${
                                n.type === 'NEW_ORDER'
                                  ? 'text-amber-700'
                                  : n.type === 'LICENSE_ISSUED'
                                    ? 'text-emerald-700'
                                    : n.type === 'LICENSE_REVOKED'
                                      ? 'text-rose-700'
                                      : 'text-blue-700'
                              }`}
                            >
                              {n.title}
                            </span>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {formatRelativeTime(n.createdAt)}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              loadData();
              loadNotifications(false);
            }}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Làm mới
          </button>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-bold text-white shadow-md shadow-purple-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tạo Key Bản Quyền
          </button>

          <button
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-6 space-y-6">
        {/* Banner Thông Báo Đơn Đang Chờ Cấp Phát License */}
        {pendingOrders.length > 0 && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-300 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                <BellRing className="w-5 h-5 animate-pulse" />
              </div>
              <div className="text-xs space-y-1">
                <p className="font-extrabold text-amber-950 text-sm">
                  Có {pendingOrders.length} đơn đăng ký đang chờ bạn duyệt & cấp phát License Key!
                </p>
                <p className="text-amber-800">
                  Mới nhất: <strong>{pendingOrders[0].customerName}</strong>
                  {pendingOrders[0].company ? ` (${pendingOrders[0].company})` : ''} — Gói{' '}
                  <strong className="font-mono">{pendingOrders[0].packageType}</strong> (
                  {Number(pendingOrders[0].amount || 0).toLocaleString('vi-VN')}đ) • SĐT: {pendingOrders[0].phone}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleApprove(pendingOrders[0]._id, pendingOrders[0].customerName)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                Duyệt & Cấp Key Đơn Mới Nhất
              </button>
              <button
                onClick={() => {
                  setStatusFilter('PENDING');
                  setActiveTab('licenses');
                }}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold cursor-pointer"
              >
                Xem tất cả ({pendingOrders.length})
              </button>
            </div>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 block mb-1">Tổng số đơn</span>
            <span className="text-2xl font-black text-slate-900">{stats.total}</span>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-xs text-emerald-600 font-medium block mb-1">Đang kích hoạt</span>
            <span className="text-2xl font-black text-emerald-600">{stats.active}</span>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-xs text-amber-600 font-medium block mb-1">Chờ duyệt thanh toán</span>
            <span className="text-2xl font-black text-amber-600">{stats.pending}</span>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-xs text-blue-600 font-medium block mb-1">Gói Vĩnh Viễn</span>
            <span className="text-2xl font-black text-blue-600">{stats.lifetime}</span>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm col-span-2 sm:col-span-1">
            <span className="text-xs text-purple-600 font-medium block mb-1">Doanh thu đã thu</span>
            <span className="text-xl font-black text-purple-700">
              {Number(stats.totalRevenue).toLocaleString('vi-VN')}đ
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveTab('licenses')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'licenses'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Quản Lý Bản Quyền ({licenses.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('releases');
              loadReleaseData();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'releases'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Phát Hành Cập Nhật (Release Center)</span>
            {releaseInfo?.latest_version && (
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-purple-100 text-purple-800 font-mono font-bold">
                v{releaseInfo.latest_version}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'licenses' ? (
          <>
            {/* Filters and search bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[240px] flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Tìm theo tên, SĐT, mã đơn, Machine ID..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-purple-500 focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-xs font-semibold text-white cursor-pointer shadow-sm"
                >
                  Tìm
                </button>
              </form>

              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:bg-white"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  <option value="ACTIVE">Đang hoạt động</option>
                  <option value="PENDING">Chờ xử lý</option>
                  <option value="EXPIRED">Hết hạn</option>
                  <option value="REVOKED">Đã thu hồi</option>
                </select>

                <select
                  value={paymentFilter}
                  onChange={e => setPaymentFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:bg-white"
                >
                  <option value="ALL">Tất cả thanh toán</option>
                  <option value="PAID">Đã thanh toán (PAID)</option>
                  <option value="UNPAID">Chưa thanh toán (UNPAID)</option>
                </select>
              </div>
            </div>

            {/* License Table */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Khách hàng & SĐT</th>
                      <th className="py-3 px-4 font-semibold">Mã máy tính (HWID)</th>
                      <th className="py-3 px-4 font-semibold">Gói & Số tiền</th>
                      <th className="py-3 px-4 font-semibold">Thanh toán</th>
                      <th className="py-3 px-4 font-semibold">Trạng thái & Hạn</th>
                      <th className="py-3 px-4 font-semibold">Mã License Key</th>
                      <th className="py-3 px-4 font-semibold text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {licenses.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="py-8 text-center text-slate-400">
                          Không có bản ghi nào.
                        </td>
                      </tr>
                    ) : (
                      licenses.map(lic => (
                        <tr key={lic._id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4">
                            <strong className="text-slate-900 block">{lic.customerName}</strong>
                            <span className="text-[11px] text-slate-500 font-mono">{lic.phone}</span>
                            {lic.company && <span className="block text-[10px] text-slate-400">{lic.company}</span>}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                            {lic.machineId}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-blue-600 block">{lic.packageType}</span>
                            <span className="text-[11px] text-slate-500">
                              {Number(lic.amount).toLocaleString('vi-VN')}đ
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {lic.paymentStatus === 'PAID' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                ĐÃ TRẢ
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                CHƯA TRẢ
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              {lic.status === 'ACTIVE' && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  ACTIVE
                                </span>
                              )}
                              {lic.status === 'PENDING' && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                  CHỜ DUYỆT
                                </span>
                              )}
                              {lic.status === 'EXPIRED' && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                  HẾT HẠN
                                </span>
                              )}
                              {lic.status === 'REVOKED' && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                  THU HỒI
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500">
                              {lic.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : lic.expireDate}
                            </span>
                          </td>
                          <td className="py-3 px-4 max-w-[200px]">
                            {lic.licenseKey ? (
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] text-amber-900 truncate max-w-[130px] block bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                  {lic.licenseKey}
                                </span>
                                <button
                                  onClick={() => copyKey(lic.licenseKey)}
                                  className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                                  title="Sao chép Key"
                                >
                                  {copiedKey === lic.licenseKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">Chưa cấp Key</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {lic.status === 'PENDING' && (
                                <button
                                  onClick={() => handleApprove(lic._id, lic.customerName)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors cursor-pointer shadow-sm"
                                  title="Duyệt đơn và sinh mã Key"
                                >
                                  Duyệt & Cấp Key
                                </button>
                              )}
                              {lic.status === 'ACTIVE' && lic.licenseKey && (
                                <button
                                  onClick={() =>
                                    setIssuedLicenseModal({
                                      ...lic,
                                      modalHeading: 'Gửi Thông Báo Cấp Phát License Cho Khách'
                                    })
                                  }
                                  className="p-1.5 rounded-lg text-purple-600 hover:text-purple-800 hover:bg-purple-50 cursor-pointer"
                                  title="Xem & Gửi thông báo cấp phát Key cho khách (Zalo / Email)"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => handleRenew(lic._id, lic.customerName)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                                title="Gia hạn"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                              {lic.status === 'ACTIVE' && (
                                <button
                                  onClick={() => handleRevoke(lic._id, lic.customerName)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
                                  title="Thu hồi"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => handleDelete(lic._id, lic.customerName)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                title="Xóa"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          /* RELEASE MANAGEMENT TAB */
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Form to publish new release */}
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Phát Hành Bản Cập Nhật Phần Mềm Mới</h3>
                    <p className="text-[11px] text-slate-500">Tất cả máy Desktop của khách hàng sẽ nhận được thông báo nâng cấp tự động</p>
                  </div>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!releaseForm.version || !releaseForm.title) {
                      alert('Vui lòng nhập đầy đủ phiên bản và tiêu đề bản phát hành');
                      return;
                    }
                    setPublishing(true);
                    try {
                      const res = await updatesApi.publishRelease(releaseForm);
                      if (res.success) {
                        confetti({ particleCount: 80, spread: 90, origin: { y: 0.5 } });
                        alert(res.message || 'Đã phát hành phiên bản mới thành công!');
                        loadReleaseData();
                      }
                    } catch (err) {
                      alert('Lỗi phát hành bản cập nhật: ' + (err.response?.data?.message || err.message));
                    } finally {
                      setPublishing(false);
                    }
                  }}
                  className="space-y-4 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Số Phiên Bản Mới (SemVer)</label>
                      <input
                        type="text"
                        placeholder="Ví dụ: 2.0.2 hoặc 2.1.0"
                        value={releaseForm.version}
                        onChange={e => setReleaseForm({ ...releaseForm, version: e.target.value })}
                        required
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono font-bold focus:bg-white focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Loại cập nhật</label>
                      <label className="flex items-center gap-2 mt-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={releaseForm.is_critical}
                          onChange={e => setReleaseForm({ ...releaseForm, is_critical: e.target.checked })}
                          className="w-4 h-4 rounded text-purple-600"
                        />
                        <span className="text-slate-700 font-medium">Bản cập nhật khẩn cấp (Critical)</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Tiêu Đề Bản Phát Hành</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: KTS TimeAttendance v2.0.2 - Nâng cấp tính năng & bảo mật"
                      value={releaseForm.title}
                      onChange={e => setReleaseForm({ ...releaseForm, title: e.target.value })}
                      required
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:bg-white focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Các Cải Tiến & Tính Năng Mới (Mỗi dòng là một tính năng)
                    </label>
                    <textarea
                      rows={5}
                      value={releaseForm.notes}
                      onChange={e => setReleaseForm({ ...releaseForm, notes: e.target.value })}
                      placeholder="- Tự động quét mạng LAN 0.7s&#10;- Hỗ trợ nâng cấp 1-Click phía local&#10;- Báo cáo ma trận 31 ngày..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 leading-relaxed focus:bg-white focus:border-purple-500 font-sans"
                    />
                  </div>

                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Link Tải Bộ Cài Đặt Setup (.exe)</label>
                      <input
                        type="url"
                        value={releaseForm.download_url_setup}
                        onChange={e => setReleaseForm({ ...releaseForm, download_url_setup: e.target.value })}
                        required
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-mono text-[11px] focus:bg-white focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Link Tải Bản Portable (.zip)</label>
                      <input
                        type="url"
                        value={releaseForm.download_url_portable}
                        onChange={e => setReleaseForm({ ...releaseForm, download_url_portable: e.target.value })}
                        required
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-mono text-[11px] focus:bg-white focus:border-purple-500"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={publishing}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-purple-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      <span>{publishing ? 'Đang phát hành...' : 'Phát Hành Bản Cập Nhật Mới (Gửi Tới Máy Trạm Desktop)'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column: Live Status & Past Releases */}
              <div className="lg:col-span-5 space-y-4">
                
                {/* Current Active Release Card */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Phiên Bản Đang Hoạt Động
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800">
                      LIVE v{releaseInfo?.latest_version || '2.0.1'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <p className="font-bold text-slate-900">{releaseInfo?.release_title}</p>
                    <p className="text-[11px] text-slate-500">Ngày phát hành: {releaseInfo?.release_date}</p>
                    <div className="pt-1.5 border-t border-slate-200 space-y-1">
                      <p className="font-semibold text-slate-700 text-[11px]">Nội dung cập nhật:</p>
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-600">
                        {releaseInfo?.release_notes?.map((n, i) => (
                          <li key={i}>{n}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                    <span>Cổng API: <code>/api/updates/check</code></span>
                    <span className="text-emerald-600 font-semibold">● Đang phát sóng</span>
                  </div>
                </div>

                {/* History Log */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-slate-600" /> Lịch Sử Các Bản Phát Hành
                  </h4>

                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {releaseInfo?.history?.length > 0 ? (
                      releaseInfo.history.map((h, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-purple-700 font-mono">v{h.version}</span>
                            <span className="text-[10px] text-slate-400">{h.release_date}</span>
                          </div>
                          <p className="font-medium text-slate-800 text-[11px] mb-1">{h.title}</p>
                          <ul className="list-disc pl-4 text-[10px] text-slate-500 space-y-0.5">
                            {h.notes?.slice(0, 3).map((note, i) => (
                              <li key={i}>{note}</li>
                            ))}
                          </ul>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 text-center py-4">Chưa có lịch sử phát hành bổ sung.</p>
                    )}
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}
      </div>

      {/* Modal: Tạo Key Mới */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-purple-600" /> Tạo Key Bản Quyền Mới
            </h3>
            <form onSubmit={handleCreateSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Tên khách hàng *</label>
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Văn A"
                    value={newLicenseData.customerName}
                    onChange={e => setNewLicenseData({ ...newLicenseData, customerName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:bg-white focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Số điện thoại</label>
                  <input
                    type="text"
                    placeholder="0912345678"
                    value={newLicenseData.phone}
                    onChange={e => setNewLicenseData({ ...newLicenseData, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:bg-white focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Mã Máy Tính (Machine ID) *</label>
                <input
                  type="text"
                  required
                  placeholder="KTS-XXXX-XXXX-XXXX-XXXX (hoặc * cho Master Key)"
                  value={newLicenseData.machineId}
                  onChange={e => setNewLicenseData({ ...newLicenseData, machineId: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 uppercase focus:bg-white focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Gói bản quyền</label>
                    <select
                    value={newLicenseData.packageType}
                    onChange={e => {
                      const val = e.target.value;
                      const priceMap = {
                        MONTHLY: { amount: 99000, edition: 'Standard Edition' },
                        STANDARD_YEARLY: { amount: 890000, edition: 'Standard Edition' },
                        STANDARD_LIFETIME: { amount: 1890000, edition: 'Standard Edition' },
                        PRO_YEARLY: { amount: 2490000, edition: 'Pro Multi-Branch Edition' },
                        PRO_LIFETIME: { amount: 4890000, edition: 'Pro Multi-Branch Edition' },
                        ENTERPRISE: { amount: 8900000, edition: 'Enterprise Edition' }
                      };
                      const cfg = priceMap[val] || { amount: 890000, edition: 'Standard Edition' };
                      setNewLicenseData({ ...newLicenseData, packageType: val, amount: cfg.amount, edition: cfg.edition });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:bg-white focus:border-purple-500"
                  >
                    <option value="PRO_YEARLY">Pro Đa Chi Nhánh - 1 Năm (2.490k) [Cloud]</option>
                    <option value="PRO_LIFETIME">Pro Đa Chi Nhánh - Vĩnh Viễn (4.890k) [Cloud]</option>
                    <option value="STANDARD_YEARLY">Tiêu Chuẩn - 1 Năm (890k)</option>
                    <option value="STANDARD_LIFETIME">Tiêu Chuẩn - Vĩnh Viễn (1.890k)</option>
                    <option value="ENTERPRISE">Enterprise Trọn Gói (8.900k) [Cloud]</option>
                    <option value="MONTHLY">Dùng Thử 1 Tháng (99k)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Số tiền (VNĐ)</label>
                  <input
                    type="number"
                    value={newLicenseData.amount}
                    onChange={e => setNewLicenseData({ ...newLicenseData, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:bg-white focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs text-white font-bold disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {creating ? 'Đang tạo...' : 'Tạo & Cấp Key Ngay'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Thông Báo Cấp Phát License Thành Công & Gửi Cho Khách Hàng */}
      {issuedLicenseModal && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl my-6">
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">{issuedLicenseModal.modalHeading || 'Cấp Phát License Key Thành Công!'}</h3>
                  <p className="text-xs text-emerald-100">
                    Mã đơn: <strong className="font-mono">{issuedLicenseModal.orderCode}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIssuedLicenseModal(null)}
                className="p-1.5 rounded-xl hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-400 text-[11px] block">Khách hàng / Công ty</span>
                  <strong className="text-slate-900 block">{issuedLicenseModal.customerName}</strong>
                  {issuedLicenseModal.company && (
                    <span className="text-slate-600 text-[11px]">{issuedLicenseModal.company}</span>
                  )}
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Mã Máy Tính (HWID)</span>
                  <span className="font-mono font-bold text-slate-800">{issuedLicenseModal.machineId}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Gói & Quyền Cloud</span>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="font-bold text-blue-700">{issuedLicenseModal.packageType}</span>
                    {issuedLicenseModal.hasCloud ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
                        <Cloud className="w-3 h-3" /> Cloud Pro
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                        <Lock className="w-3 h-3" /> Offline LAN
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Hạn sử dụng</span>
                  <strong className="text-emerald-700">
                    {issuedLicenseModal.expireDate === 'PERPETUAL' ? 'Vĩnh viễn trọn đời' : issuedLicenseModal.expireDate}
                  </strong>
                </div>
              </div>

              {/* License Key Box */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-amber-600" /> Mã Kích Hoạt Bản Quyền (License Key)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={issuedLicenseModal.licenseKey || ''}
                    className="flex-1 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-300 font-mono text-[11px] text-amber-950 select-all focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => copyKey(issuedLicenseModal.licenseKey)}
                    className="px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm"
                  >
                    {copiedKey === issuedLicenseModal.licenseKey ? (
                      <>
                        <Check className="w-4 h-4" /> Đã chép
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Chép Key
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Mẫu tin nhắn gửi thông báo cho khách hàng */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-purple-600" /> Mẫu Tin Nhắn Thông Báo Cấp Phát Gửi Khách Hàng
                </label>
                <textarea
                  readOnly
                  rows={7}
                  value={buildCustomerNoticeMessage(issuedLicenseModal)}
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-700 font-mono leading-relaxed focus:outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyCustomerNotice(issuedLicenseModal)}
                    className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    {copiedNotice ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedNotice ? 'Đã sao chép mẫu tin!' : 'Sao chép gửi Zalo'}</span>
                  </button>

                  {issuedLicenseModal.phone && (
                    <a
                      href={`https://zalo.me/${String(issuedLicenseModal.phone).replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Mở Zalo Khách
                    </a>
                  )}

                  {issuedLicenseModal.email && (
                    <a
                      href={`mailto:${encodeURIComponent(issuedLicenseModal.email)}?subject=${encodeURIComponent(`[KTS TimeAttendance] Thông báo cấp phát bản quyền - Đơn ${issuedLicenseModal.orderCode}`)}&body=${encodeURIComponent(buildCustomerNoticeMessage(issuedLicenseModal))}`}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <Mail className="w-3.5 h-3.5" /> Gửi Email
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIssuedLicenseModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
