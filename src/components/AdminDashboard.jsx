import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  KeyRound,
  Users,
  Sparkles,
  History,
  Settings,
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
  ExternalLink,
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
  Unlock,
  CheckCheck,
  UserPlus,
  Edit3,
  LogOut,
  Menu,
  TrendingUp,
  Activity,
  CreditCard,
  Shield,
  QrCode,
  Key
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { adminApi, updatesApi } from '../api/client';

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
  } catch {}
}

function formatRelativeTime(dateInput) {
  if (!dateInput) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateInput).getTime()) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  return `${Math.floor(diffHour / 24)} ngày trước`;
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

const ROLE_META = {
  superadmin: {
    label: 'Super Admin',
    desc: 'Toàn quyền hệ thống, người dùng, cài đặt & bản quyền',
    badge: 'bg-purple-100 text-purple-800 border-purple-200'
  },
  admin: {
    label: 'Quản Trị Viên',
    desc: 'Quản lý người dùng, cấp/thu hồi Key, cài đặt & phát hành',
    badge: 'bg-blue-100 text-blue-800 border-blue-200'
  },
  sales: {
    label: 'Kinh Doanh (Sales)',
    desc: 'Tạo đơn, duyệt & cấp phát Key, gia hạn, chăm sóc khách',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200'
  },
  support: {
    label: 'Hỗ Trợ (Support)',
    desc: 'Tra cứu đơn, gửi lại Key cho khách, xem nhật ký hệ thống',
    badge: 'bg-slate-100 text-slate-700 border-slate-200'
  }
};

const BANK_OPTIONS = [
  { id: 'MB', name: 'MB Bank (Quân Đội)' },
  { id: 'VCB', name: 'Vietcombank' },
  { id: 'TCB', name: 'Techcombank' },
  { id: 'ACB', name: 'ACB (Á Châu)' },
  { id: 'BIDV', name: 'BIDV' },
  { id: 'ICB', name: 'VietinBank' },
  { id: 'VPB', name: 'VPBank' },
  { id: 'TPB', name: 'TPBank' },
  { id: 'STB', name: 'Sacombank' }
];

const PACKAGE_PRICES = {
  PRO_YEARLY: { amount: 2490000, edition: 'Pro Multi-Branch Edition', hasCloud: true, label: 'Pro Đa Chi Nhánh - 1 Năm' },
  PRO_LIFETIME: { amount: 4890000, edition: 'Pro Multi-Branch Edition', hasCloud: true, label: 'Pro Đa Chi Nhánh - Vĩnh Viễn' },
  STANDARD_YEARLY: { amount: 890000, edition: 'Standard Edition', hasCloud: false, label: 'Tiêu Chuẩn LAN - 1 Năm' },
  STANDARD_LIFETIME: { amount: 1890000, edition: 'Standard Edition', hasCloud: false, label: 'Tiêu Chuẩn LAN - Vĩnh Viễn' },
  ENTERPRISE: { amount: 8900000, edition: 'Enterprise Edition', hasCloud: true, label: 'Enterprise Trọn Gói' },
  MONTHLY: { amount: 99000, edition: 'Standard Edition', hasCloud: false, label: 'Dùng Thử 1 Tháng' }
};

export default function AdminDashboard({ onBackToHome, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview'); // overview | licenses | users | releases | audit | settings
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    lifetime: 0,
    cloudActive: 0,
    totalRevenue: 0,
    totalUsers: 0,
    activeUsers: 0
  });
  const [analytics, setAnalytics] = useState({
    monthlySeries: [],
    packageBreakdown: [],
    cloudSplit: { cloudCount: 0, offlineCount: 0 },
    recentAudits: []
  });

  // Licenses state
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [packageFilter, setPackageFilter] = useState('ALL');
  const [copiedKey, setCopiedKey] = useState('');

  // Users state
  const [users, setUsers] = useState([]);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
    username: '',
    fullName: '',
    email: '',
    phone: '',
    role: 'sales',
    password: '',
    isActive: true
  });
  const [savingUser, setSavingUser] = useState(false);

  // Change own password modal
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  // Edit license modal
  const [editingLicense, setEditingLicense] = useState(null);

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditActionFilter, setAuditActionFilter] = useState('ALL');

  // Settings state
  const [sysSettings, setSysSettings] = useState({
    bankId: 'MB',
    accountNo: '0987654321',
    accountName: 'NGUYEN HUYNH ANH',
    template: 'compact2',
    companyName: 'KTS Software Enterprise',
    hotline: '0776 980 269',
    zaloPhone: '0776980269',
    supportEmail: 'support@kts-attendance.vn'
  });
  const [integrations, setIntegrations] = useState({ telegramConfigured: false, discordConfigured: false });
  const [savingSettings, setSavingSettings] = useState(false);

  // Release Center state
  const [releaseInfo, setReleaseInfo] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [verifyingUrls, setVerifyingUrls] = useState(false);
  const [urlHealth, setUrlHealth] = useState(null);
  const [releaseForm, setReleaseForm] = useState({
    version: '2.0.3',
    title: 'KTS TimeAttendance v2.0.3 - Bản Cập Nhật Mới',
    notes: 'Tự động quét mạng LAN 0.7s nhận diện máy chấm công\nHỗ trợ đa ngôn ngữ 100% (VI / EN / 简体 / 繁體)\nKhóa/Mở Cloud Pro theo License Key\nXuất báo cáo ma trận 31 ngày chuẩn Luật Lao Động 2026',
    download_url_setup: 'https://github.com/HuynhAnh24h/KTS_TimeAttendance_ladingpage/releases/download/v2.0/KTS_TimeAttendance_Commercial_Setup_v2.0.exe',
    download_url_portable: 'https://github.com/HuynhAnh24h/KTS_TimeAttendance_ladingpage/releases/download/v2.0/KTS_TimeAttendance_Portable_v2.0.zip',
    is_critical: false
  });

  // Create License Modal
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
    hasCloud: true,
    customExpireDate: '',
    notes: ''
  });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  // Notification Center & Toast
  const [notifications, setNotifications] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toastAlert, setToastAlert] = useState(null);
  const [issuedLicenseModal, setIssuedLicenseModal] = useState(null);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const notifRef = useRef(null);
  const prevPendingIdsRef = useRef(null);
  const soundEnabledRef = useRef(true);

  const isSuperOrAdmin = currentUser ? ['superadmin', 'admin'].includes(currentUser.role) : true;
  const canIssueLicense = currentUser ? ['superadmin', 'admin', 'sales'].includes(currentUser.role) : true;

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!toastAlert) return;
    const t = setTimeout(() => setToastAlert(null), 7000);
    return () => clearTimeout(t);
  }, [toastAlert]);

  const showToast = (obj) => setToastAlert(obj);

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
          if (soundEnabledRef.current) playNotificationSound();
          showToast({
            type: 'warning',
            title: `🔔 Có ${newlyArrived.length} đơn đăng ký mới chờ cấp License!`,
            message: `${newest.customerName}${newest.company ? ` (${newest.company})` : ''} • ${newest.packageType} • ${Number(newest.amount || 0).toLocaleString('vi-VN')}đ`,
            order: newest
          });
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`Đơn chờ cấp License: ${newest.orderCode}`, {
              body: `${newest.customerName} đăng ký ${newest.packageType}`
            });
          }
          loadCoreData(true);
        }
      }
      prevPendingIdsRef.current = currentPendingIds;
    } catch (err) {
      console.error('Lỗi tải thông báo:', err);
    }
  };

  const loadCoreData = async (silent = false, filterOverrides = null) => {
    if (!silent) setLoading(true);
    setLoadError('');
    const q = {
      search: filterOverrides?.search !== undefined ? filterOverrides.search : search,
      status: filterOverrides?.status !== undefined ? filterOverrides.status : statusFilter,
      paymentStatus: filterOverrides?.paymentStatus !== undefined ? filterOverrides.paymentStatus : paymentFilter,
      packageType: filterOverrides?.packageType !== undefined ? filterOverrides.packageType : packageFilter
    };
    try {
      const [meRes, statsRes, listRes, analyticsRes] = await Promise.all([
        adminApi.getMe().catch(() => null),
        adminApi.getStats().catch(() => null),
        adminApi.getLicenses(q),
        adminApi.getAnalytics().catch(() => null)
      ]);
      if (meRes?.success && meRes.user) setCurrentUser(meRes.user);
      if (statsRes?.success) setStats(statsRes.stats);
      if (listRes?.success) {
        setLicenses(listRes.licenses || []);
      } else {
        setLoadError(listRes?.message || 'Không tải được danh sách bản quyền.');
      }
      if (analyticsRes?.success) setAnalytics(analyticsRes);
    } catch (err) {
      console.error('Lỗi tải dữ liệu:', err);
      const msg = err?.response?.data?.message || err?.message || 'Không thể kết nối máy chủ quản trị';
      setLoadError(msg);
      if (!silent) {
        showToast({ type: 'error', title: 'Lỗi tải dữ liệu bản quyền', message: msg });
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await adminApi.getUsers();
      if (res?.success) setUsers(res.users || []);
    } catch (err) {
      showToast({ type: 'error', title: 'Không thể tải danh sách người dùng', message: err.response?.data?.message || err.message });
    }
  };

  const loadAuditLogs = async (action = auditActionFilter) => {
    try {
      const res = await adminApi.getAuditLogs({ action, limit: 60 });
      if (res?.success) setAuditLogs(res.logs || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadSettings = async () => {
    try {
      const res = await adminApi.getSettings();
      if (res?.success && res.settings) {
        setSysSettings(res.settings);
        if (res.integrations) setIntegrations(res.integrations);
      }
    } catch (err) {
      console.error(err);
    }
  };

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
          const nextPatch = parts.length === 3 ? `${parts[0]}.${parts[1]}.${parseInt(parts[2], 10) + 1}` : '2.0.3';
          setReleaseForm(prev => ({
            ...prev,
            version: nextPatch,
            title: `KTS TimeAttendance v${nextPatch} - Bản Cập Nhật Mới`
          }));
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadCoreData();
    loadNotifications(false);
  }, [statusFilter, paymentFilter, packageFilter]);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'audit') loadAuditLogs();
    if (activeTab === 'settings') loadSettings();
    if (activeTab === 'releases') loadReleaseData();
  }, [activeTab]);

  useEffect(() => {
    const timer = setInterval(() => loadNotifications(true), 15000);
    return () => clearInterval(timer);
  }, []);

  // License actions
  const handleApprove = async (id, name) => {
    if (!window.confirm(`Xác nhận duyệt thanh toán và cấp License Key cho khách hàng "${name}"?`)) return;
    try {
      const res = await adminApi.approveLicense(id);
      if (res.success) {
        try { confetti({ particleCount: 75, spread: 80, origin: { y: 0.5 } }); } catch {}
        setNotifOpen(false);
        if (res.license) {
          setIssuedLicenseModal({ ...res.license, modalHeading: 'Cấp Phát License Key Thành Công!' });
          setLicenses(prev => prev.map(item => (item._id === res.license._id ? res.license : item)));
        }
        showToast({ type: 'success', title: 'Đã cấp phát License Key!', message: `Khách hàng ${name} đã sẵn sàng kích hoạt phần mềm.` });
        loadCoreData(true);
        loadNotifications(false);
      } else {
        showToast({ type: 'error', title: 'Không thể duyệt đơn', message: res.message || 'Vui lòng thử lại' });
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi duyệt đơn', message: err.response?.data?.message || err.message });
    }
  };

  const handleRevoke = async (id, name) => {
    if (!window.confirm(`Bạn có chắc muốn THU HỒI bản quyền của "${name}"?`)) return;
    try {
      await adminApi.revokeLicense(id);
      showToast({ type: 'warning', title: 'Đã thu hồi bản quyền', message: `Bản quyền của ${name} đã chuyển sang trạng thái THU HỒI.` });
      loadCoreData();
      loadNotifications(false);
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi thu hồi', message: err.response?.data?.message || err.message });
    }
  };

  const handleRenew = async (id, name) => {
    const choice = window.prompt(
      `Chọn gói gia hạn cho "${name}":\n1: Tiêu Chuẩn LAN - 1 Năm\n2: Tiêu Chuẩn LAN - Vĩnh Viễn\n3: Pro Cloud Đa Chi Nhánh - 1 Năm\n4: Pro Cloud Đa Chi Nhánh - Vĩnh Viễn\nNhập 1, 2, 3 hoặc 4:`,
      '3'
    );
    if (!choice) return;
    const map = {
      '1': { months: 12, newPackageType: 'STANDARD_YEARLY' },
      '2': { newPackageType: 'STANDARD_LIFETIME' },
      '3': { months: 12, newPackageType: 'PRO_YEARLY' },
      '4': { newPackageType: 'PRO_LIFETIME' }
    };
    if (!map[choice]) return;
    try {
      const res = await adminApi.renewLicense(id, map[choice]);
      if (res?.success && res.license) {
        setIssuedLicenseModal({ ...res.license, modalHeading: 'Gia Hạn & Cấp Lại License Thành Công!' });
      }
      showToast({ type: 'success', title: 'Gia hạn thành công!', message: `Đã cập nhật hạn dùng và sinh Key mới cho ${name}.` });
      loadCoreData();
      loadNotifications(false);
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi gia hạn', message: err.response?.data?.message || err.message });
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa vĩnh viễn đơn hàng của "${name}" khỏi cơ sở dữ liệu?`)) return;
    try {
      await adminApi.deleteLicense(id);
      showToast({ type: 'info', title: 'Đã xóa bản ghi', message: `Đơn của ${name} đã được xóa.` });
      loadCoreData();
      loadNotifications(false);
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi xóa', message: err.response?.data?.message || err.message });
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateError('');
    if (!newLicenseData.customerName.trim()) {
      setCreateError('Vui lòng nhập tên khách hàng!');
      return;
    }
    setCreating(true);
    try {
      const payload = {
        ...newLicenseData,
        customerName: newLicenseData.customerName.trim(),
        machineId: (newLicenseData.machineId || '*').trim().toUpperCase() || '*',
        amount: Number(newLicenseData.amount || 0)
      };
      const res = await adminApi.createLicense(payload);
      if (res?.success && res.license) {
        try { confetti({ particleCount: 75, spread: 80, origin: { y: 0.5 } }); } catch {}
        setCreateModalOpen(false);
        setCreateError('');
        // Hiển thị ngay bản quyền vừa tạo ở đầu bảng và chuyển sang tab Bản quyền
        setSearch('');
        setStatusFilter('ALL');
        setPaymentFilter('ALL');
        setPackageFilter('ALL');
        setActiveTab('licenses');
        setLicenses(prev => [res.license, ...prev.filter(x => x._id !== res.license._id)]);
        setIssuedLicenseModal({ ...res.license, modalHeading: 'Tạo & Cấp Phát License Key Thành Công!' });
        showToast({
          type: 'success',
          title: 'Tạo & cấp phát Key thành công!',
          message: `Đã cấp mã ${res.license.orderCode} cho ${res.license.customerName}.`
        });
        setNewLicenseData({
          customerName: '', phone: '', email: '', company: '', machineId: '',
          packageType: 'PRO_YEARLY', amount: 2490000, edition: 'Pro Multi-Branch Edition',
          hasCloud: true, customExpireDate: '', notes: ''
        });
        loadCoreData(true, { search: '', status: 'ALL', paymentStatus: 'ALL', packageType: 'ALL' });
        loadNotifications(false);
      } else {
        const msg = res?.message || 'Không thể tạo bản quyền, vui lòng thử lại.';
        setCreateError(msg);
        showToast({ type: 'error', title: 'Lỗi tạo Key', message: msg });
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Lỗi kết nối máy chủ khi tạo Key';
      setCreateError(msg);
      showToast({ type: 'error', title: 'Lỗi tạo Key', message: msg });
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEditLicense = async (e) => {
    e.preventDefault();
    if (!editingLicense) return;
    try {
      const res = await adminApi.updateLicense(editingLicense.id || editingLicense._id, {
        customerName: editingLicense.customerName,
        company: editingLicense.company,
        phone: editingLicense.phone,
        email: editingLicense.email,
        machineId: editingLicense.machineId,
        amount: Number(editingLicense.amount || 0),
        notes: editingLicense.notes
      });
      if (res.success) {
        setEditingLicense(null);
        showToast({ type: 'success', title: 'Đã cập nhật đơn hàng!', message: res.message });
        loadCoreData();
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi cập nhật', message: err.response?.data?.message || err.message });
    }
  };

  const handleExportCsv = () => {
    const header = ['MaDon', 'KhachHang', 'CongTy', 'SDT', 'Email', 'MachineID', 'Goi', 'Cloud', 'SoTien', 'ThanhToan', 'TrangThai', 'HanDung', 'NgayTao'];
    const rows = licenses.map(l => [
      l.orderCode, l.customerName, l.company, l.phone, l.email, l.machineId,
      l.packageType, l.hasCloud ? 'Cloud Pro' : 'Offline', l.amount, l.paymentStatus, l.status, l.expireDate, l.createdAt
    ]);
    const csv = '\uFEFF' + [header, ...rows].map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KTS_Licenses_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // User CRUD handlers
  const openCreateUserModal = () => {
    setEditingUser(null);
    setUserForm({ username: '', fullName: '', email: '', phone: '', role: 'sales', password: '', isActive: true });
    setUserModalOpen(true);
  };

  const openEditUserModal = (u) => {
    setEditingUser(u);
    setUserForm({
      username: u.username,
      fullName: u.fullName || '',
      email: u.email || '',
      phone: u.phone || '',
      role: u.role || 'sales',
      password: '',
      isActive: u.isActive !== false
    });
    setUserModalOpen(true);
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setSavingUser(true);
    try {
      if (editingUser) {
        const payload = {
          fullName: userForm.fullName,
          email: userForm.email,
          phone: userForm.phone,
          role: userForm.role,
          isActive: userForm.isActive
        };
        if (userForm.password.trim()) payload.password = userForm.password.trim();
        const res = await adminApi.updateUser(editingUser.id, payload);
        showToast({ type: 'success', title: 'Cập nhật tài khoản thành công!', message: res.message });
      } else {
        const res = await adminApi.createUser(userForm);
        showToast({ type: 'success', title: 'Đã tạo người dùng mới!', message: res.message });
      }
      setUserModalOpen(false);
      loadUsers();
      loadCoreData(true);
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi lưu tài khoản', message: err.response?.data?.message || err.message });
    } finally {
      setSavingUser(false);
    }
  };

  const handleToggleUserActive = async (u) => {
    try {
      await adminApi.updateUser(u.id, { isActive: !u.isActive });
      showToast({
        type: 'info',
        title: u.isActive ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
        message: `Tài khoản "${u.username}" hiện ${u.isActive ? 'tạm ngừng hoạt động' : 'đang hoạt động'}.`
      });
      loadUsers();
      loadCoreData(true);
    } catch (err) {
      showToast({ type: 'error', title: 'Không thể cập nhật', message: err.response?.data?.message || err.message });
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Xác nhận xóa vĩnh viễn tài khoản "${u.username}" (${u.fullName})?`)) return;
    try {
      await adminApi.deleteUser(u.id);
      showToast({ type: 'info', title: 'Đã xóa người dùng', message: `Tài khoản "${u.username}" đã bị xóa.` });
      loadUsers();
      loadCoreData(true);
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi xóa người dùng', message: err.response?.data?.message || err.message });
    }
  };

  const handleChangeMyPassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast({ type: 'error', title: 'Mật khẩu không khớp', message: 'Mật khẩu xác nhận phải giống mật khẩu mới.' });
      return;
    }
    setSavingPw(true);
    try {
      const res = await adminApi.changeMyPassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      });
      showToast({ type: 'success', title: 'Đổi mật khẩu thành công!', message: res.message });
      setPwModalOpen(false);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi đổi mật khẩu', message: err.response?.data?.message || err.message });
    } finally {
      setSavingPw(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await adminApi.updateSettings(sysSettings);
      if (res.success) {
        setSysSettings(res.settings);
        showToast({ type: 'success', title: 'Đã lưu cấu hình hệ thống!', message: 'Thông tin ngân hàng VietQR và liên hệ đã có hiệu lực ngay.' });
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi lưu cài đặt', message: err.response?.data?.message || err.message });
    } finally {
      setSavingSettings(false);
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
  const maxMonthlyRev = Math.max(1, ...analytics.monthlySeries.map(m => m.revenue));
  const totalCloudOffline = Math.max(1, (analytics.cloudSplit?.cloudCount || 0) + (analytics.cloudSplit?.offlineCount || 0));
  const cloudPercent = Math.round(((analytics.cloudSplit?.cloudCount || 0) / totalCloudOffline) * 100);

  const navItems = [
    { id: 'overview', label: 'Tổng Quan & Biểu Đồ', icon: LayoutDashboard },
    { id: 'licenses', label: 'Quản Lý Bản Quyền', icon: KeyRound, badge: pendingOrders.length || null },
    ...(isSuperOrAdmin ? [{ id: 'users', label: 'Người Dùng & Phân Quyền', icon: Users }] : []),
    { id: 'releases', label: 'Phát Hành Cập Nhật', icon: Sparkles },
    { id: 'audit', label: 'Nhật Ký Quản Trị', icon: History },
    ...(isSuperOrAdmin ? [{ id: 'settings', label: 'Cài Đặt & VietQR', icon: Settings }] : [])
  ];

  const previewQrUrl = `https://img.vietqr.io/image/${(sysSettings.bankId || 'MB').toUpperCase()}-${sysSettings.accountNo || '0987654321'}-${sysSettings.template || 'compact2'}.png?amount=2490000&addInfo=${encodeURIComponent('KTS DEMO 8888')}&accountName=${encodeURIComponent(sysSettings.accountName || '')}`;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex">
      {/* Floating Toast Alert */}
      {toastAlert && (
        <div className="fixed top-5 right-5 z-[70] max-w-md w-full animate-fadeIn">
          <div
            className={`p-4 rounded-2xl shadow-2xl border flex items-start gap-3 ${
              toastAlert.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : toastAlert.type === 'warning'
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : toastAlert.type === 'info'
                    ? 'bg-blue-50 border-blue-300 text-blue-950'
                    : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {toastAlert.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : toastAlert.type === 'warning' ? (
                <BellRing className="w-5 h-5 text-amber-600 animate-bounce" />
              ) : toastAlert.type === 'info' ? (
                <Activity className="w-5 h-5 text-blue-600" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600" />
              )}
            </div>
            <div className="flex-1 text-xs space-y-1">
              <p className="font-bold">{toastAlert.title}</p>
              <p className="opacity-85 leading-relaxed">{toastAlert.message}</p>
              {toastAlert.order && canIssueLicense && (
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
            <button onClick={() => setToastAlert(null)} className="p-1 rounded-lg hover:bg-black/5 cursor-pointer">
              <X className="w-4 h-4 opacity-60" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* ================================================================= */}
      {/* LEFT SIDEBAR (Enterprise Dark Navigation)                         */}
      {/* ================================================================= */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#071C40] text-slate-200 flex flex-col border-r border-white/10 transition-transform duration-200 shrink-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand (New Logo 1) */}
        <div className="px-4 h-16 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="bg-white rounded-lg px-2 py-1 flex items-center">
              <img src="/logo-ecosystem.png" alt="KTS Attendance" className="h-7 w-auto object-contain" />
            </span>
          </div>
          <button onClick={() => setMobileNavOpen(false)} className="lg:hidden p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Quản Trị Hệ Thống
          </p>
          {navItems.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-950">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Current User Card & Actions */}
        <div className="p-3 border-t border-slate-800/80 space-y-2 bg-slate-900/60">
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0">
              {(currentUser?.fullName || currentUser?.username || 'A').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{currentUser?.fullName || 'Quản Trị Viên'}</p>
              <p className="text-[10px] text-slate-400 font-mono truncate">
                @{currentUser?.username || 'admin'} • {ROLE_META[currentUser?.role]?.label || 'Admin'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setPwModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <Key className="w-3 h-3" /> Đổi MK
            </button>
            <button
              onClick={onBackToHome}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3 h-3" /> Trang chủ
            </button>
          </div>
          <button
            onClick={onLogout}
            className="w-full py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Đăng xuất phiên
          </button>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* MAIN CONTENT AREA                                                 */}
      {/* ================================================================= */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                {navItems.find(n => n.id === activeTab)?.label || 'Bảng Điều Khiển'}
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Quản lý bản quyền, người dùng & phát hành KTS TimeAttendance v2.0
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Sound Toggle */}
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
              className={`p-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                soundEnabled ? 'bg-white border-slate-200 text-blue-600 hover:bg-blue-50' : 'bg-slate-100 border-slate-200 text-slate-400'
              }`}
              title={soundEnabled ? 'Âm báo đơn mới: Đang BẬT' : 'Âm báo đơn mới: Đang TẮT'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => {
                  setNotifOpen(p => !p);
                  if (!notifOpen) loadNotifications(false);
                }}
                className={`relative px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  badgeCount > 0
                    ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {badgeCount > 0 ? <BellRing className="w-4 h-4 text-amber-600 animate-pulse" /> : <Bell className="w-4 h-4 text-slate-600" />}
                <span className="hidden sm:inline">Thông báo</span>
                {badgeCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">
                    {badgeCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[360px] sm:w-[410px] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-fadeIn">
                  <div className="px-4 py-3 bg-slate-950 text-white flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <BellRing className="w-4 h-4 text-amber-400" /> Trung Tâm Thông Báo Cấp Key
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={async () => {
                          await adminApi.markAllNotificationsRead();
                          setUnreadCount(0);
                          setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                        }}
                        className="text-[11px] text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Đọc hết
                      </button>
                    )}
                  </div>
                  <div className="max-h-[430px] overflow-y-auto divide-y divide-slate-100">
                    {pendingOrders.length > 0 && (
                      <div className="p-3 bg-amber-50/70 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-amber-900">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-amber-600" /> Chờ duyệt cấp Key ({pendingOrders.length})
                          </span>
                          <button
                            onClick={() => {
                              setStatusFilter('PENDING');
                              setActiveTab('licenses');
                              setNotifOpen(false);
                            }}
                            className="text-amber-700 hover:underline cursor-pointer"
                          >
                            Xem tất cả
                          </button>
                        </div>
                        {pendingOrders.slice(0, 5).map(ord => (
                          <div key={ord._id} className="p-2.5 rounded-xl bg-white border border-amber-200 text-xs space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-bold text-slate-900">
                                  {ord.customerName} <span className="font-mono text-[10px] text-blue-600">#{ord.orderCode}</span>
                                </p>
                                <p className="text-[11px] text-slate-500">{ord.company ? `${ord.company} • ` : ''}{ord.phone}</p>
                              </div>
                              <span className="text-[10px] text-slate-400">{formatRelativeTime(ord.createdAt)}</span>
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[11px] font-bold text-indigo-700">
                                {ord.packageType} • {Number(ord.amount || 0).toLocaleString('vi-VN')}đ
                              </span>
                              {canIssueLicense && (
                                <button
                                  onClick={() => handleApprove(ord._id, ord.customerName)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  Duyệt & Cấp Key
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="p-2">
                      <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Sự kiện gần đây
                      </p>
                      {notifications.length === 0 ? (
                        <p className="py-8 text-center text-xs text-slate-400">Chưa có thông báo nào.</p>
                      ) : (
                        notifications.map(n => (
                          <div
                            key={n._id}
                            onClick={() => {
                              if (!n.isRead) {
                                adminApi.markNotificationRead(n._id).catch(() => {});
                                setNotifications(prev => prev.map(x => (x._id === n._id ? { ...x, isRead: true } : x)));
                                setUnreadCount(prev => Math.max(0, prev - 1));
                              }
                              if (n.licenseKey) {
                                setIssuedLicenseModal({
                                  orderCode: n.orderCode, customerName: n.customerName, company: n.company,
                                  phone: n.phone, machineId: n.machineId, packageType: n.packageType,
                                  licenseKey: n.licenseKey,
                                  hasCloud: ['PRO_YEARLY', 'PRO_LIFETIME', 'ENTERPRISE'].includes((n.packageType || '').toUpperCase()),
                                  expireDate: 'Xem bảng License', modalHeading: 'Thông Tin Cấp Phát License Key'
                                });
                                setNotifOpen(false);
                              }
                            }}
                            className={`p-2.5 rounded-xl mb-1 text-xs cursor-pointer transition-colors ${!n.isRead ? 'bg-blue-50/70' : 'hover:bg-slate-50'}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className={`font-bold ${n.type === 'NEW_ORDER' ? 'text-amber-700' : n.type === 'LICENSE_ISSUED' ? 'text-emerald-700' : n.type === 'LICENSE_REVOKED' ? 'text-rose-700' : 'text-blue-700'}`}>
                                {n.title}
                              </span>
                              <span className="text-[10px] text-slate-400 shrink-0">{formatRelativeTime(n.createdAt)}</span>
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
                loadCoreData();
                loadNotifications(false);
                if (activeTab === 'users') loadUsers();
                if (activeTab === 'audit') loadAuditLogs();
              }}
              disabled={loading}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Làm mới dữ liệu"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {canIssueLicense && (
              <button
                onClick={() => setCreateModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Cấp Key Mới</span>
              </button>
            )}
          </div>
        </header>

        {/* Body Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {/* Global Pending Banner */}
          {pendingOrders.length > 0 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-300 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <BellRing className="w-5 h-5 animate-pulse" />
                </div>
                <div className="text-xs space-y-0.5">
                  <p className="font-extrabold text-amber-950 text-sm">
                    Có {pendingOrders.length} đơn đang chờ duyệt & cấp phát License Key!
                  </p>
                  <p className="text-amber-800">
                    Đơn mới nhất: <strong>{pendingOrders[0].customerName}</strong> ({pendingOrders[0].packageType} — {Number(pendingOrders[0].amount || 0).toLocaleString('vi-VN')}đ) • SĐT: {pendingOrders[0].phone}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {canIssueLicense && (
                  <button
                    onClick={() => handleApprove(pendingOrders[0]._id, pendingOrders[0].customerName)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    Duyệt & Cấp Key Ngay
                  </button>
                )}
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

          {/* =============================================================== */}
          {/* TAB 1: VISUAL OVERVIEW & ANALYTICS                              */}
          {/* =============================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fadeIn">
              {/* 4 Visual KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500">Doanh Thu Đã Thu</span>
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Coins className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">
                    {Number(stats.totalRevenue || 0).toLocaleString('vi-VN')}đ
                  </p>
                  <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" /> Tổng {stats.total} đơn đăng ký
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500">Bản Quyền Đang Chạy</span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-emerald-600">{stats.active}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    <strong className="text-indigo-600">{stats.cloudActive || 0}</strong> Cloud Pro • <strong>{stats.lifetime}</strong> Vĩnh viễn
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500">Chờ Duyệt Cấp Key</span>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-amber-600">{stats.pending}</p>
                  <button
                    onClick={() => { setStatusFilter('PENDING'); setActiveTab('licenses'); }}
                    className="text-[11px] text-amber-700 hover:underline font-semibold mt-1 cursor-pointer"
                  >
                    Xử lý ngay →
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500">Tài Khoản Quản Trị</span>
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-blue-600">{stats.activeUsers || 1} <span className="text-sm font-semibold text-slate-400">/ {stats.totalUsers || 1}</span></p>
                  <button
                    onClick={() => isSuperOrAdmin && setActiveTab('users')}
                    className="text-[11px] text-blue-600 hover:underline font-semibold mt-1 cursor-pointer"
                  >
                    Quản lý phân quyền →
                  </button>
                </div>
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* 6-Month Revenue Bar Chart */}
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">Biểu Đồ Doanh Thu & Đơn Hàng (6 Tháng)</h3>
                      <p className="text-[11px] text-slate-500">Tổng hợp thời gian thực trực tiếp từ Cloudflare D1</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold">Live Data</span>
                  </div>

                  <div className="h-56 flex items-end justify-between gap-3 pt-4 border-b border-slate-100 pb-2">
                    {(analytics.monthlySeries || []).map((m, idx) => {
                      const heightPct = m.revenue > 0 ? Math.max(12, Math.round((m.revenue / maxMonthlyRev) * 100)) : 6;
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                          <div className="text-[10px] font-bold text-slate-600 opacity-80 group-hover:opacity-100 text-center">
                            {m.revenue > 0 ? `${(m.revenue / 1000000).toFixed(1)}tr` : '0đ'}
                          </div>
                          <div className="w-full max-w-[48px] bg-slate-100 rounded-t-xl h-40 flex items-end overflow-hidden">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full rounded-t-xl transition-all duration-500 ${
                                m.revenue > 0
                                  ? 'bg-gradient-to-t from-blue-600 to-indigo-500 group-hover:from-blue-700 group-hover:to-indigo-600'
                                  : 'bg-slate-200'
                              }`}
                              title={`${m.label}: ${m.orders} đơn • ${m.revenue.toLocaleString('vi-VN')}đ`}
                            />
                          </div>
                          <div className="text-[11px] font-bold text-slate-700">{m.label}</div>
                          <div className="text-[10px] text-slate-400">{m.orders} đơn</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cloud vs Offline Breakdown + Package Distribution */}
                <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-5">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 mb-1">Tỷ Lệ Cloud Pro vs Offline LAN</h3>
                    <p className="text-[11px] text-slate-500 mb-4">Phân bổ loại bản quyền đã đăng ký</p>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-indigo-700"><Cloud className="w-4 h-4" /> Cloud Pro / Enterprise</span>
                        <span>{analytics.cloudSplit?.cloudCount || 0} ({cloudPercent}%)</span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
                        <div style={{ width: `${cloudPercent}%` }} className="bg-gradient-to-r from-indigo-600 to-blue-500 h-full transition-all" />
                        <div style={{ width: `${100 - cloudPercent}%` }} className="bg-slate-300 h-full transition-all" />
                      </div>
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                        <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Offline LAN Tiêu Chuẩn</span>
                        <span>{analytics.cloudSplit?.offlineCount || 0} ({100 - cloudPercent}%)</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Top Gói Bản Quyền</p>
                    {analytics.packageBreakdown?.length > 0 ? (
                      analytics.packageBreakdown.slice(0, 4).map((p, i) => (
                        <div key={i} className="flex items-center justify-between text-xs py-1">
                          <span className="font-semibold text-slate-700 font-mono text-[11px]">{p.packageType}</span>
                          <span className="text-slate-500">
                            <strong className="text-slate-900">{p.count}</strong> đơn • {Number(p.revenue).toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">Chưa có dữ liệu gói bán ra.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Latest Customer Licenses Card on Overview */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-blue-600" /> Khách Hàng & License Mới Nhất ({licenses.length})
                    </h3>
                    <p className="text-[11px] text-slate-500">Hiển thị trực tiếp khách hàng đã cấp Key và đơn chờ duyệt</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {canIssueLicense && (
                      <button
                        onClick={() => { setCreateError(''); setCreateModalOpen(true); }}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Cấp Key Mới
                      </button>
                    )}
                    <button
                      onClick={() => setActiveTab('licenses')}
                      className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      Quản lý toàn bộ →
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                      <tr>
                        <th className="py-2.5 px-4 font-bold">Đơn hàng & Khách hàng</th>
                        <th className="py-2.5 px-4 font-bold">Gói & Hạn</th>
                        <th className="py-2.5 px-4 font-bold">Trạng thái</th>
                        <th className="py-2.5 px-4 font-bold">License Key</th>
                        <th className="py-2.5 px-4 font-bold text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {licenses.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="py-8 text-center text-slate-400">
                            Chưa có đơn đăng ký bản quyền nào. Bấm "Cấp Key Mới" để tạo bản quyền đầu tiên.
                          </td>
                        </tr>
                      ) : (
                        licenses.slice(0, 6).map(lic => (
                          <tr key={lic._id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-4">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{lic.orderCode}</span>
                                <strong className="text-slate-900">{lic.customerName}</strong>
                              </div>
                              <p className="text-[11px] text-slate-500">{lic.phone}{lic.company ? ` • ${lic.company}` : ''}</p>
                            </td>
                            <td className="py-2.5 px-4">
                              <span className="font-bold text-blue-700">{lic.packageType}</span>
                              <p className="text-[11px] text-slate-500">{lic.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : lic.expireDate}</p>
                            </td>
                            <td className="py-2.5 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                lic.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800'
                                  : lic.status === 'PENDING' ? 'bg-amber-100 text-amber-800'
                                    : 'bg-slate-200 text-slate-600'
                              }`}>{lic.status}</span>
                            </td>
                            <td className="py-2.5 px-4">
                              {lic.licenseKey ? (
                                <div className="flex items-center gap-1">
                                  <span className="font-mono text-[10px] text-amber-900 truncate max-w-[140px] block bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                    {lic.licenseKey}
                                  </span>
                                  <button onClick={() => copyKey(lic.licenseKey)} className="p-1 rounded hover:bg-slate-100 cursor-pointer" title="Sao chép Key">
                                    {copiedKey === lic.licenseKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-400 italic">Chưa cấp</span>
                              )}
                            </td>
                            <td className="py-2.5 px-4 text-right">
                              {lic.status === 'PENDING' && canIssueLicense ? (
                                <button
                                  onClick={() => handleApprove(lic._id, lic.customerName)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                                >
                                  Duyệt & Cấp
                                </button>
                              ) : lic.licenseKey ? (
                                <button
                                  onClick={() => setIssuedLicenseModal({ ...lic, modalHeading: 'Thông Tin License Key & Gửi Khách' })}
                                  className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-[11px] cursor-pointer"
                                >
                                  Xem & Gửi Key
                                </button>
                              ) : null}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Audit Activity */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-600" /> Hoạt Động Quản Trị Gần Đây
                  </h3>
                  <button
                    onClick={() => setActiveTab('audit')}
                    className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                  >
                    Xem toàn bộ nhật ký →
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {analytics.recentAudits?.length > 0 ? (
                    analytics.recentAudits.map(log => (
                      <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-bold shrink-0">
                            {log.action}
                          </span>
                          <span className="text-slate-800 truncate">{log.summary}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 shrink-0">
                          <strong>{log.actorUsername}</strong> • {formatRelativeTime(log.createdAt)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 py-4 text-center">Chưa có nhật ký hoạt động.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 2: LICENSES MANAGEMENT                                      */}
          {/* =============================================================== */}
          {activeTab === 'licenses' && (
            <div className="space-y-4 animate-fadeIn">
              {loadError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span><strong>Không thể tải danh sách bản quyền:</strong> {loadError}</span>
                  </div>
                  <button
                    onClick={() => loadCoreData(false)}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer shrink-0"
                  >
                    Thử lại
                  </button>
                </div>
              )}
              {/* Filter Bar */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <form
                  onSubmit={(e) => { e.preventDefault(); loadCoreData(); }}
                  className="flex-1 min-w-[240px] flex items-center gap-2"
                >
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Tìm tên khách, công ty, SĐT, mã đơn, HWID..."
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-blue-500 focus:bg-white"
                    />
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">
                    Tìm
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700"
                  >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="ACTIVE">Đang hoạt động</option>
                    <option value="PENDING">Chờ duyệt</option>
                    <option value="EXPIRED">Hết hạn</option>
                    <option value="REVOKED">Đã thu hồi</option>
                  </select>

                  <select
                    value={paymentFilter}
                    onChange={e => setPaymentFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700"
                  >
                    <option value="ALL">Tất cả thanh toán</option>
                    <option value="PAID">Đã trả (PAID)</option>
                    <option value="UNPAID">Chưa trả (UNPAID)</option>
                  </select>

                  <select
                    value={packageFilter}
                    onChange={e => setPackageFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700"
                  >
                    <option value="ALL">Tất cả gói</option>
                    <option value="PRO_YEARLY">Pro Cloud 1 Năm</option>
                    <option value="PRO_LIFETIME">Pro Cloud Vĩnh Viễn</option>
                    <option value="STANDARD_YEARLY">Tiêu Chuẩn 1 Năm</option>
                    <option value="STANDARD_LIFETIME">Tiêu Chuẩn Vĩnh Viễn</option>
                    <option value="ENTERPRISE">Enterprise</option>
                    <option value="MONTHLY">Dùng thử 1 Tháng</option>
                  </select>

                  <button
                    onClick={handleExportCsv}
                    className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Xuất CSV
                  </button>
                </div>
              </div>

              {/* Licenses Table */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-3.5 px-4 font-bold">Đơn hàng & Khách hàng</th>
                        <th className="py-3.5 px-4 font-bold">Mã Máy (HWID)</th>
                        <th className="py-3.5 px-4 font-bold">Gói & Quyền Cloud</th>
                        <th className="py-3.5 px-4 font-bold">Thanh toán</th>
                        <th className="py-3.5 px-4 font-bold">Trạng thái & Hạn</th>
                        <th className="py-3.5 px-4 font-bold">License Key</th>
                        <th className="py-3.5 px-4 font-bold text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {licenses.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="py-12 text-center text-slate-400">
                            Không có đơn đăng ký nào khớp bộ lọc.
                          </td>
                        </tr>
                      ) : (
                        licenses.map(lic => (
                          <tr key={lic._id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                  {lic.orderCode}
                                </span>
                                <strong className="text-slate-900">{lic.customerName}</strong>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {lic.phone}{lic.company ? ` • ${lic.company}` : ''}
                              </p>
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-slate-700">{lic.machineId}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-blue-700">{lic.packageType}</span>
                                {lic.hasCloud ? (
                                  <span className="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold bg-indigo-100 text-indigo-800 inline-flex items-center gap-0.5">
                                    <Cloud className="w-2.5 h-2.5" /> CLOUD
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 text-slate-500">
                                    LAN
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-500 font-semibold">
                                {Number(lic.amount).toLocaleString('vi-VN')}đ
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              {lic.paymentStatus === 'PAID' ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">ĐÃ TRẢ</span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">CHƯA TRẢ</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-block mb-0.5 ${
                                lic.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800'
                                  : lic.status === 'PENDING' ? 'bg-amber-100 text-amber-800'
                                    : lic.status === 'EXPIRED' ? 'bg-rose-100 text-rose-800'
                                      : 'bg-slate-200 text-slate-600'
                              }`}>
                                {lic.status}
                              </span>
                              <p className="text-[11px] text-slate-500">
                                {lic.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : lic.expireDate}
                              </p>
                            </td>
                            <td className="py-3 px-4 max-w-[180px]">
                              {lic.licenseKey ? (
                                <div className="flex items-center gap-1">
                                  <span className="font-mono text-[10px] text-amber-900 truncate max-w-[120px] block bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                    {lic.licenseKey}
                                  </span>
                                  <button onClick={() => copyKey(lic.licenseKey)} className="p-1 rounded hover:bg-slate-100 cursor-pointer" title="Sao chép Key">
                                    {copiedKey === lic.licenseKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-400 italic">Chưa cấp</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                {lic.status === 'PENDING' && canIssueLicense && (
                                  <button
                                    onClick={() => handleApprove(lic._id, lic.customerName)}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                                  >
                                    Duyệt & Cấp
                                  </button>
                                )}
                                {lic.status === 'ACTIVE' && lic.licenseKey && (
                                  <button
                                    onClick={() => setIssuedLicenseModal({ ...lic, modalHeading: 'Gửi Thông Báo Cấp Phát License Cho Khách' })}
                                    className="p-1.5 rounded-lg text-purple-600 hover:bg-purple-50 cursor-pointer"
                                    title="Gửi thông báo Key (Zalo / Email)"
                                  >
                                    <Send className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {canIssueLicense && (
                                  <>
                                    <button
                                      onClick={() => setEditingLicense({ ...lic })}
                                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                                      title="Chỉnh sửa thông tin đơn"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleRenew(lic._id, lic.customerName)}
                                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                                      title="Gia hạn / Đổi gói"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                {lic.status === 'ACTIVE' && isSuperOrAdmin && (
                                  <button
                                    onClick={() => handleRevoke(lic._id, lic.customerName)}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
                                    title="Thu hồi bản quyền"
                                  >
                                    <Ban className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {isSuperOrAdmin && (
                                  <button
                                    onClick={() => handleDelete(lic._id, lic.customerName)}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                    title="Xóa đơn"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 3: USER MANAGEMENT & RBAC                                   */}
          {/* =============================================================== */}
          {activeTab === 'users' && isSuperOrAdmin && (
            <div className="space-y-6 animate-fadeIn">
              {/* Role Guide Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {Object.entries(ROLE_META).map(([key, meta]) => (
                  <div key={key} className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border inline-block ${meta.badge}`}>
                      {meta.label}
                    </span>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{meta.desc}</p>
                  </div>
                ))}
              </div>

              {/* Users Header & Table */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">Danh Sách Tài Khoản Hệ Thống ({users.length})</h3>
                    <p className="text-[11px] text-slate-500">Phân quyền chi tiết cho nhân viên kinh doanh, kỹ thuật và quản trị</p>
                  </div>
                  <button
                    onClick={openCreateUserModal}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" /> Thêm Người Dùng
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-bold">Người dùng</th>
                        <th className="py-3 px-4 font-bold">Liên hệ</th>
                        <th className="py-3 px-4 font-bold">Vai trò (RBAC)</th>
                        <th className="py-3 px-4 font-bold">Trạng thái</th>
                        <th className="py-3 px-4 font-bold">Đăng nhập gần nhất</th>
                        <th className="py-3 px-4 font-bold text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map(u => {
                        const meta = ROLE_META[u.role] || ROLE_META.support;
                        const isSelf = currentUser && u.id === currentUser.id;
                        return (
                          <tr key={u.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-slate-900 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                                  {(u.fullName || u.username).slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-900">
                                    {u.fullName}
                                    {isSelf && <span className="ml-1.5 text-[10px] text-blue-600 font-semibold">(Bạn)</span>}
                                  </p>
                                  <p className="text-[11px] text-slate-500 font-mono">@{u.username}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-slate-600">
                              <p>{u.email || '—'}</p>
                              <p className="text-[11px] text-slate-400">{u.phone || ''}</p>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badge}`}>
                                {meta.label}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              {u.isActive ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" /> Hoạt động
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                                  <Lock className="w-2.5 h-2.5" /> Đã khóa
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-slate-500 text-[11px]">
                              {u.lastLoginAt ? formatRelativeTime(u.lastLoginAt) : 'Chưa đăng nhập'}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => openEditUserModal(u)}
                                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-semibold text-[11px] cursor-pointer"
                                >
                                  Sửa / Đổi MK
                                </button>
                                {!isSelf && (
                                  <>
                                    <button
                                      onClick={() => handleToggleUserActive(u)}
                                      className={`p-1.5 rounded-lg cursor-pointer ${u.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                                      title={u.isActive ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                                    >
                                      {u.isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                                    </button>
                                    <button
                                      onClick={() => handleDeleteUser(u)}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                      title="Xóa tài khoản"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 4: RELEASE CENTER                                           */}
          {/* =============================================================== */}
          {activeTab === 'releases' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">Phát Hành Bản Cập Nhật Desktop Mới</h3>
                    <p className="text-[11px] text-slate-500">Toàn bộ App Desktop của khách sẽ tự nhận thông báo cập nhật ngay</p>
                  </div>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setPublishing(true);
                    try {
                      const res = await updatesApi.publishRelease(releaseForm);
                      if (res.success) {
                        confetti({ particleCount: 80, spread: 90, origin: { y: 0.5 } });
                        showToast({ type: 'success', title: 'Phát hành thành công!', message: res.message });
                        loadReleaseData();
                      }
                    } catch (err) {
                      showToast({ type: 'error', title: 'Lỗi phát hành', message: err.response?.data?.message || err.message });
                    } finally {
                      setPublishing(false);
                    }
                  }}
                  className="space-y-4 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Phiên bản mới (SemVer)</label>
                      <input
                        type="text"
                        required
                        value={releaseForm.version}
                        onChange={e => setReleaseForm({ ...releaseForm, version: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold"
                      />
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={releaseForm.is_critical}
                          onChange={e => setReleaseForm({ ...releaseForm, is_critical: e.target.checked })}
                          className="w-4 h-4 rounded text-blue-600"
                        />
                        <span className="font-semibold text-slate-700">Bản cập nhật khẩn cấp (Critical)</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Tiêu đề bản phát hành</label>
                    <input
                      type="text"
                      required
                      value={releaseForm.title}
                      onChange={e => setReleaseForm({ ...releaseForm, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Ghi chú tính năng mới (mỗi dòng 1 ý)</label>
                    <textarea
                      rows={5}
                      value={releaseForm.notes}
                      onChange={e => setReleaseForm({ ...releaseForm, notes: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 leading-relaxed"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-slate-700">Link tải bộ cài Setup (.exe)</label>
                      {urlHealth?.setup && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${urlHealth.setup.ok ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>
                          {urlHealth.setup.ok ? `✓ Sống${urlHealth.setup.sizeMb ? ` (${urlHealth.setup.sizeMb} MB)` : ''}` : `✗ ${urlHealth.setup.message}`}
                        </span>
                      )}
                    </div>
                    <input
                      type="url"
                      required
                      value={releaseForm.download_url_setup}
                      onChange={e => { setReleaseForm({ ...releaseForm, download_url_setup: e.target.value }); setUrlHealth(null); }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px]"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-slate-700">Link tải bản Portable (.zip)</label>
                      {urlHealth?.portable && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${urlHealth.portable.ok ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>
                          {urlHealth.portable.ok ? `✓ Sống${urlHealth.portable.sizeMb ? ` (${urlHealth.portable.sizeMb} MB)` : ''}` : `✗ ${urlHealth.portable.message}`}
                        </span>
                      )}
                    </div>
                    <input
                      type="url"
                      required
                      value={releaseForm.download_url_portable}
                      onChange={e => { setReleaseForm({ ...releaseForm, download_url_portable: e.target.value }); setUrlHealth(null); }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px]"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      disabled={verifyingUrls || !isSuperOrAdmin}
                      onClick={async () => {
                        setVerifyingUrls(true);
                        try {
                          const res = await updatesApi.verifyUrls({
                            download_url_setup: releaseForm.download_url_setup,
                            download_url_portable: releaseForm.download_url_portable
                          });
                          if (res?.success) {
                            setUrlHealth({ setup: res.setup, portable: res.portable });
                            if (!res.setup?.ok && !res.portable?.ok) {
                              showToast({ type: 'warning', title: 'Cảnh báo link tải chưa tồn tại!', message: 'Cả 2 link đều trả lỗi (404). Hãy upload file lên GitHub Releases trước khi phát hành.' });
                            } else {
                              showToast({ type: 'success', title: 'Kiểm tra link hoàn tất!', message: 'Link tải hợp lệ và sẵn sàng phục vụ cập nhật 1-Click.' });
                            }
                          }
                        } catch (err) {
                          showToast({ type: 'error', title: 'Lỗi kiểm tra link', message: err.response?.data?.message || err.message });
                        } finally {
                          setVerifyingUrls(false);
                        }
                      }}
                      className="sm:w-auto px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw className={`w-4 h-4 ${verifyingUrls ? 'animate-spin' : ''}`} />
                      <span>{verifyingUrls ? 'Đang kiểm tra...' : 'Kiểm Tra Link Tải'}</span>
                    </button>
                    <button
                      type="submit"
                      disabled={publishing || !isSuperOrAdmin}
                      className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold shadow-md disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" /> {publishing ? 'Đang phát hành...' : 'Phát Hành Ngay Lên Cloudflare D1'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Phiên Bản Đang Phát Sóng
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800">
                      LIVE v{releaseInfo?.latest_version || '2.0.2'}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <p className="font-bold text-slate-900">{releaseInfo?.release_title}</p>
                    <p className="text-[11px] text-slate-500">Ngày: {releaseInfo?.release_date}</p>
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-600 pt-1">
                      {releaseInfo?.release_notes?.map((n, i) => <li key={i}>{n}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-slate-600" /> Lịch Sử Phát Hành
                  </h4>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {releaseInfo?.history?.length > 0 ? (
                      releaseInfo.history.map((h, i) => (
                        <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                          <div className="flex justify-between font-bold">
                            <span className="text-blue-700 font-mono">v{h.version}</span>
                            <span className="text-[10px] text-slate-400">{h.release_date}</span>
                          </div>
                          <p className="text-[11px] text-slate-700 mt-0.5">{h.title}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 text-center py-4">Chưa có lịch sử phát hành mới.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 5: AUDIT LOGS                                               */}
          {/* =============================================================== */}
          {activeTab === 'audit' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden animate-fadeIn">
              <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Nhật Ký Hoạt Động Quản Trị (Audit Logs)</h3>
                  <p className="text-[11px] text-slate-500">Ghi nhận minh bạch toàn bộ thao tác cấp phát, sửa đổi và bảo mật</p>
                </div>
                <select
                  value={auditActionFilter}
                  onChange={e => {
                    setAuditActionFilter(e.target.value);
                    loadAuditLogs(e.target.value);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <option value="ALL">Tất cả hành động</option>
                  <option value="LOGIN">Đăng nhập</option>
                  <option value="APPROVE_LICENSE">Duyệt & Cấp Key</option>
                  <option value="CREATE_LICENSE">Tạo Key trực tiếp</option>
                  <option value="RENEW_LICENSE">Gia hạn</option>
                  <option value="REVOKE_LICENSE">Thu hồi</option>
                  <option value="CREATE_USER">Tạo người dùng</option>
                  <option value="UPDATE_USER">Sửa người dùng</option>
                  <option value="UPDATE_SETTINGS">Cập nhật cài đặt</option>
                </select>
              </div>
              <div className="divide-y divide-slate-100">
                {auditLogs.length === 0 ? (
                  <p className="py-12 text-center text-xs text-slate-400">Chưa có bản ghi nhật ký nào.</p>
                ) : (
                  auditLogs.map(log => (
                    <div key={log.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs hover:bg-slate-50">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-bold shrink-0">
                          {log.action}
                        </span>
                        <span className="text-slate-800">{log.summary}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 shrink-0">
                        <strong className="text-slate-700">{log.actorUsername}</strong> ({log.actorRole}) • {new Date(log.createdAt).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 6: SYSTEM SETTINGS & LIVE VIETQR CONFIG                     */}
          {/* =============================================================== */}
          {activeTab === 'settings' && isSuperOrAdmin && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
              <form onSubmit={handleSaveSettings} className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-5 text-xs">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">Cấu Hình Thanh Toán VietQR & Liên Hệ</h3>
                    <p className="text-[11px] text-slate-500">Thay đổi có hiệu lực ngay lập tức trên trang đặt mua bản quyền</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Ngân hàng nhận chuyển khoản</label>
                    <select
                      value={sysSettings.bankId}
                      onChange={e => setSysSettings({ ...sysSettings, bankId: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                    >
                      {BANK_OPTIONS.map(b => <option key={b.id} value={b.id}>{b.name} ({b.id})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Số tài khoản</label>
                    <input
                      type="text"
                      required
                      value={sysSettings.accountNo}
                      onChange={e => setSysSettings({ ...sysSettings, accountNo: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Tên chủ tài khoản (IN HOA không dấu)</label>
                    <input
                      type="text"
                      required
                      value={sysSettings.accountName}
                      onChange={e => setSysSettings({ ...sysSettings, accountName: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold uppercase"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tên đơn vị phát hành</label>
                    <input
                      type="text"
                      value={sysSettings.companyName}
                      onChange={e => setSysSettings({ ...sysSettings, companyName: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Hotline hỗ trợ</label>
                    <input
                      type="text"
                      value={sysSettings.hotline}
                      onChange={e => setSysSettings({ ...sysSettings, hotline: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Số Zalo CSKH</label>
                    <input
                      type="text"
                      value={sysSettings.zaloPhone}
                      onChange={e => setSysSettings({ ...sysSettings, zaloPhone: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email hỗ trợ</label>
                    <input
                      type="email"
                      value={sysSettings.supportEmail}
                      onChange={e => setSysSettings({ ...sysSettings, supportEmail: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {savingSettings ? 'Đang lưu...' : 'Lưu Cấu Hình Hệ Thống'}
                </button>
              </form>

              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs text-center space-y-3">
                  <p className="text-xs font-extrabold text-slate-900 flex items-center justify-center gap-1.5">
                    <QrCode className="w-4 h-4 text-blue-600" /> Xem Trước Mã VietQR Tự Động
                  </p>
                  <img
                    src={previewQrUrl}
                    alt="VietQR Preview"
                    className="w-56 h-auto mx-auto rounded-2xl border border-slate-200 shadow-sm bg-white p-2"
                  />
                  <p className="text-[11px] text-slate-500">
                    {sysSettings.bankId} • <strong className="font-mono text-slate-800">{sysSettings.accountNo}</strong> • {sysSettings.accountName}
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs text-xs space-y-2.5">
                  <p className="font-extrabold text-slate-900 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-emerald-600" /> Trạng Thái Kênh Cảnh Báo Ngoài
                  </p>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-slate-600">Telegram Bot Alert</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${integrations.telegramConfigured ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                      {integrations.telegramConfigured ? 'Đã kết nối' : 'Chưa cấu hình Secret'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-slate-600">Discord Webhook</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${integrations.discordConfigured ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                      {integrations.discordConfigured ? 'Đã kết nối' : 'Chưa cấu hình Secret'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================================================================= */}
      {/* MODAL 1: TẠO KEY BẢN QUYỀN MỚI                                    */}
      {/* ================================================================= */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-blue-600" /> Cấp Phát Key Bản Quyền Mới
              </h3>
              <button onClick={() => setCreateModalOpen(false)} className="p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              {createError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{createError}</span>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tên khách hàng *</label>
                  <input type="text" required placeholder="Nguyễn Văn A" value={newLicenseData.customerName} onChange={e => setNewLicenseData({ ...newLicenseData, customerName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Số điện thoại / Zalo</label>
                  <input type="text" placeholder="09xx xxx xxx" value={newLicenseData.phone} onChange={e => setNewLicenseData({ ...newLicenseData, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tên công ty</label>
                  <input type="text" placeholder="Công ty TNHH..." value={newLicenseData.company} onChange={e => setNewLicenseData({ ...newLicenseData, company: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input type="email" placeholder="email@congty.vn" value={newLicenseData.email} onChange={e => setNewLicenseData({ ...newLicenseData, email: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Mã Máy Tính (Machine ID / HWID)</label>
                  <button
                    type="button"
                    onClick={() => setNewLicenseData({ ...newLicenseData, machineId: '*' })}
                    className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                  >
                    Dùng cho mọi máy (*)
                  </button>
                </div>
                <input type="text" placeholder="KTS-XXXX-XXXX-XXXX-XXXX (để trống = * mọi máy)" value={newLicenseData.machineId} onChange={e => setNewLicenseData({ ...newLicenseData, machineId: e.target.value.toUpperCase() })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono uppercase" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Gói bản quyền</label>
                  <select
                    value={newLicenseData.packageType}
                    onChange={e => {
                      const val = e.target.value;
                      const cfg = PACKAGE_PRICES[val] || PACKAGE_PRICES.PRO_YEARLY;
                      setNewLicenseData({ ...newLicenseData, packageType: val, amount: cfg.amount, edition: cfg.edition, hasCloud: cfg.hasCloud });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    {Object.entries(PACKAGE_PRICES).map(([k, v]) => (
                      <option key={k} value={k}>{v.label} ({(v.amount / 1000).toLocaleString('vi-VN')}k){v.hasCloud ? ' [Cloud]' : ''}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Số tiền (VNĐ)</label>
                  <input type="number" value={newLicenseData.amount} onChange={e => setNewLicenseData({ ...newLicenseData, amount: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono" />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hạn sử dụng tùy chọn (để trống tự tính theo gói)</label>
                <input type="text" placeholder="YYYY-MM-DD hoặc PERPETUAL" value={newLicenseData.customExpireDate || ''} onChange={e => setNewLicenseData({ ...newLicenseData, customExpireDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono" />
              </div>
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200 cursor-pointer">
                <input type="checkbox" checked={newLicenseData.hasCloud} onChange={e => setNewLicenseData({ ...newLicenseData, hasCloud: e.target.checked })} className="w-4 h-4 rounded text-indigo-600" />
                <span className="font-bold text-indigo-900">Mở khóa tính năng Cloud & Đa Chi Nhánh trong Key này</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-semibold cursor-pointer">Hủy</button>
                <button type="submit" disabled={creating} className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:opacity-50 cursor-pointer">
                  {creating ? 'Đang tạo...' : 'Tạo & Cấp Key Ngay'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 2: CHỈNH SỬA ĐƠN HÀNG                                       */}
      {/* ================================================================= */}
      {editingLicense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Chỉnh Sửa Đơn {editingLicense.orderCode}</h3>
              <button onClick={() => setEditingLicense(null)} className="p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveEditLicense} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Khách hàng</label>
                  <input type="text" required value={editingLicense.customerName} onChange={e => setEditingLicense({ ...editingLicense, customerName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">SĐT / Zalo</label>
                  <input type="text" value={editingLicense.phone} onChange={e => setEditingLicense({ ...editingLicense, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Công ty</label>
                  <input type="text" value={editingLicense.company || ''} onChange={e => setEditingLicense({ ...editingLicense, company: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input type="email" value={editingLicense.email || ''} onChange={e => setEditingLicense({ ...editingLicense, email: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Machine ID</label>
                  <input type="text" value={editingLicense.machineId} onChange={e => setEditingLicense({ ...editingLicense, machineId: e.target.value.toUpperCase() })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono uppercase" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Số tiền (VNĐ)</label>
                  <input type="number" value={editingLicense.amount} onChange={e => setEditingLicense({ ...editingLicense, amount: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono" />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ghi chú</label>
                <input type="text" value={editingLicense.notes || ''} onChange={e => setEditingLicense({ ...editingLicense, notes: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingLicense(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-semibold cursor-pointer">Hủy</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer">Lưu Thay Đổi</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 3: THÊM / SỬA NGƯỜI DÙNG QUẢN TRỊ                           */}
      {/* ================================================================= */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" /> {editingUser ? `Chỉnh Sửa: @${editingUser.username}` : 'Thêm Tài Khoản Quản Trị Mới'}
              </h3>
              <button onClick={() => setUserModalOpen(false)} className="p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleUserSubmit} className="space-y-3 text-xs">
              {!editingUser && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tên đăng nhập (username) *</label>
                  <input type="text" required placeholder="vd: sale_hcm" value={userForm.username} onChange={e => setUserForm({ ...userForm, username: e.target.value.toLowerCase() })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono" />
                </div>
              )}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Họ và tên hiển thị *</label>
                <input type="text" required value={userForm.fullName} onChange={e => setUserForm({ ...userForm, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input type="email" value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Số điện thoại</label>
                  <input type="text" value={userForm.phone} onChange={e => setUserForm({ ...userForm, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vai trò phân quyền (RBAC)</label>
                <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold">
                  {currentUser?.role === 'superadmin' && <option value="superadmin">Super Admin (Toàn quyền)</option>}
                  <option value="admin">Quản Trị Viên (Admin)</option>
                  <option value="sales">Kinh Doanh (Sales - Duyệt & Cấp Key)</option>
                  <option value="support">Hỗ Trợ (Support - Xem & Gửi Key)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {editingUser ? 'Đặt mật khẩu mới (để trống nếu giữ nguyên)' : 'Mật khẩu khởi tạo * (tối thiểu 6 ký tự)'}
                </label>
                <input type="password" required={!editingUser} minLength={editingUser ? undefined : 6} placeholder="••••••••" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setUserModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-semibold cursor-pointer">Hủy</button>
                <button type="submit" disabled={savingUser} className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:opacity-50 cursor-pointer">
                  {savingUser ? 'Đang lưu...' : editingUser ? 'Cập Nhật' : 'Tạo Tài Khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 4: TỰ ĐỔI MẬT KHẨU                                          */}
      {/* ================================================================= */}
      {pwModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Key className="w-5 h-5 text-blue-600" /> Đổi Mật Khẩu Đăng Nhập
              </h3>
              <button onClick={() => setPwModalOpen(false)} className="p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleChangeMyPassword} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mật khẩu hiện tại</label>
                <input type="password" required value={pwForm.currentPassword} onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mật khẩu mới (tối thiểu 6 ký tự)</label>
                <input type="password" required minLength={6} value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nhập lại mật khẩu mới</label>
                <input type="password" required minLength={6} value={pwForm.confirmPassword} onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setPwModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-semibold cursor-pointer">Hủy</button>
                <button type="submit" disabled={savingPw} className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer">
                  {savingPw ? 'Đang lưu...' : 'Cập Nhật Mật Khẩu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 5: THÔNG BÁO CẤP PHÁT LICENSE KEY & GỬI KHÁCH               */}
      {/* ================================================================= */}
      {issuedLicenseModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn overflow-y-auto">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl my-6">
            <div className="px-6 py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">{issuedLicenseModal.modalHeading || 'Cấp Phát License Key Thành Công!'}</h3>
                  <p className="text-xs text-emerald-100">Mã đơn: <strong className="font-mono">{issuedLicenseModal.orderCode}</strong></p>
                </div>
              </div>
              <button onClick={() => setIssuedLicenseModal(null)} className="p-1.5 rounded-xl hover:bg-white/20 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-400 text-[11px] block">Khách hàng / Công ty</span>
                  <strong className="text-slate-900 block">{issuedLicenseModal.customerName}</strong>
                  {issuedLicenseModal.company && <span className="text-slate-600 text-[11px]">{issuedLicenseModal.company}</span>}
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
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800"><Cloud className="w-3 h-3" /> Cloud Pro</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700"><Lock className="w-3 h-3" /> Offline LAN</span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Hạn sử dụng</span>
                  <strong className="text-emerald-700">{issuedLicenseModal.expireDate === 'PERPETUAL' ? 'Vĩnh viễn trọn đời' : issuedLicenseModal.expireDate}</strong>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-amber-600" /> Mã Kích Hoạt Bản Quyền (License Key)
                </label>
                <div className="flex items-center gap-2">
                  <input type="text" readOnly value={issuedLicenseModal.licenseKey || ''} className="flex-1 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-300 font-mono text-[11px] text-amber-950 select-all" />
                  <button onClick={() => copyKey(issuedLicenseModal.licenseKey)} className="px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold flex items-center gap-1.5 shrink-0 cursor-pointer">
                    {copiedKey === issuedLicenseModal.licenseKey ? <><Check className="w-4 h-4" /> Đã chép</> : <><Copy className="w-4 h-4" /> Chép Key</>}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-purple-600" /> Mẫu Tin Nhắn Thông Báo Cấp Phát Gửi Khách Hàng
                </label>
                <textarea readOnly rows={7} value={buildCustomerNoticeMessage(issuedLicenseModal)} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-700 font-mono leading-relaxed" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <button onClick={() => copyCustomerNotice(issuedLicenseModal)} className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center gap-1.5 cursor-pointer">
                    {copiedNotice ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedNotice ? 'Đã sao chép mẫu tin!' : 'Sao chép gửi Zalo'}</span>
                  </button>
                  {issuedLicenseModal.phone && (
                    <a href={`https://zalo.me/${String(issuedLicenseModal.phone).replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5" /> Mở Zalo Khách
                    </a>
                  )}
                  {issuedLicenseModal.email && (
                    <a href={`mailto:${encodeURIComponent(issuedLicenseModal.email)}?subject=${encodeURIComponent(`[KTS TimeAttendance] Thông báo cấp phát bản quyền - Đơn ${issuedLicenseModal.orderCode}`)}&body=${encodeURIComponent(buildCustomerNoticeMessage(issuedLicenseModal))}`} className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" /> Gửi Email
                    </a>
                  )}
                </div>
                <button onClick={() => setIssuedLicenseModal(null)} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer">Đóng</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
