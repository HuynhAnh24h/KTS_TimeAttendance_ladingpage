import crypto from 'node:crypto';
import zlib from 'node:zlib';

// =========================================================================
// Pricing Plans & Defaults
// =========================================================================
const PRICING_PLANS = {
  STANDARD_YEARLY: {
    id: 'STANDARD_YEARLY',
    name: 'Gói Tiêu Chuẩn (1 Năm)',
    tier: 'standard',
    edition: 'Standard Edition',
    price: 890000,
    formattedPrice: '890.000đ',
    period: '/năm',
    description: 'Dành cho văn phòng hoặc nhà máy 1 địa điểm trong cùng mạng LAN',
    features: [
      'Đầy đủ tính năng chấm công & tính lương',
      'Quét Radar LAN tự động trong 0.7 giây',
      'Hỗ trợ mọi máy Ronald Jack, Gigata, ZKTeco (UDP 4370)',
      'Không giới hạn nhân viên & máy chấm công nội bộ',
      'Bảng công ma trận 31 ngày & Bảng lương tự động',
      'Hỗ trợ kỹ thuật qua Zalo / UltraView 24/7'
    ]
  },
  STANDARD_LIFETIME: {
    id: 'STANDARD_LIFETIME',
    name: 'Gói Tiêu Chuẩn (Vĩnh Viễn)',
    tier: 'standard',
    edition: 'Standard Edition',
    price: 1890000,
    formattedPrice: '1.890.000đ',
    period: '/trọn đời',
    description: 'Bản quyền vĩnh viễn 1 địa điểm, thanh toán 1 lần dùng mãi mãi',
    features: [
      'Toàn bộ tính năng của Gói Tiêu Chuẩn 1 Năm',
      'Sở hữu vĩnh viễn, không phí duy trì hàng năm',
      'Miễn phí cập nhật phiên bản mới trọn đời',
      'Hỗ trợ cấp lại mã khi đổi máy tính (tối đa 3 lần)',
      'Ưu tiên hỗ trợ kỹ thuật trực tiếp từ đội ngũ KTS'
    ]
  },
  PRO_YEARLY: {
    id: 'PRO_YEARLY',
    name: 'Gói Pro Đa Chi Nhánh (1 Năm)',
    tier: 'pro',
    edition: 'Pro Multi-Branch Edition',
    price: 2490000,
    formattedPrice: '2.490.000đ',
    period: '/năm',
    isPopular: true,
    discountBadge: 'Bán Chạy Nhất',
    description: 'Chấm công chuỗi chi nhánh toàn quốc, tự động đẩy dữ liệu qua Internet (ZKTeco ADMS)',
    features: [
      'Mở khóa toàn bộ tính năng Đa Chi Nhánh',
      'ZKTeco Native ADMS Cloud Push: Xuyên tường lửa / NAT không cần IP tĩnh',
      'KTS Edge Sync Agent cho các máy đời cũ',
      'Quản lý không giới hạn chi nhánh (HN, HCM, Bình Dương...)',
      'Lọc bảng công & tính lương riêng từng chi nhánh',
      'Hỗ trợ kỹ sư KTS cấu hình từ xa tận nơi'
    ]
  },
  PRO_LIFETIME: {
    id: 'PRO_LIFETIME',
    name: 'Gói Pro Đa Chi Nhánh (Vĩnh Viễn)',
    tier: 'pro',
    edition: 'Pro Multi-Branch Edition',
    price: 4890000,
    formattedPrice: '4.890.000đ',
    period: '/trọn đời',
    isBestValue: true,
    discountBadge: 'Khuyên Dùng Cho Chuỗi',
    description: 'Giải pháp Đa Chi Nhánh trọn đời, tối ưu chi phí vận hành cho doanh nghiệp chuỗi',
    features: [
      'Bản quyền Đa Chi Nhánh vĩnh viễn theo máy chủ',
      'ZKTeco ADMS Cloud Push & Edge Sync không giới hạn',
      'Không bao giờ phát sinh phí duy trì máy chủ hay hàng năm',
      'Miễn phí nâng cấp tất cả tính năng tương lai',
      'Hỗ trợ chuyển đổi máy chủ server linh hoạt',
      'Đội ngũ kỹ sư hỗ trợ riêng VIP 24/7'
    ]
  },
  ENTERPRISE: {
    id: 'ENTERPRISE',
    name: 'Gói Doanh Nghiệp (Enterprise)',
    tier: 'enterprise',
    edition: 'Enterprise Edition',
    price: 8900000,
    formattedPrice: '8.900.000đ',
    period: '/trọn gói',
    discountBadge: 'Tập Đoàn / Nhà Máy',
    description: 'Tùy biến sâu theo yêu cầu, tích hợp ERP / Phần mềm kế toán MISA, Bravo, SAP',
    features: [
      'Toàn bộ tính năng cao cấp nhất của Gói Pro',
      'Triển khai Cloud Server hoặc On-Premise riêng biệt',
      'Kết nối API hai chiều với hệ thống ERP / HRM / CRM',
      'Tùy chỉnh công thức lương, phụ cấp theo quy chế công ty',
      'Kỹ sư KTS đến trực tiếp nhà máy khảo sát & đào tạo',
      'Cam kết SLA 99.9% và bảo hành hệ thống trọn đời'
    ]
  },
  MONTHLY: {
    id: 'MONTHLY',
    name: 'Gói Trải Nghiệm (1 Tháng)',
    tier: 'standard',
    edition: 'Standard Edition',
    price: 99000,
    formattedPrice: '99.000đ',
    period: '/tháng',
    description: 'Thích hợp dùng thử, trải nghiệm dự án ngắn hạn hoặc theo mùa vụ',
    features: [
      'Đầy đủ mọi tính năng chấm công cơ bản',
      'Hỗ trợ tất cả máy chấm công IP LAN',
      'Không giới hạn số lượng nhân sự',
      'Xuất file Excel bảng công ma trận 31 ngày'
    ]
  },
  YEARLY: {
    id: 'YEARLY',
    name: 'Gói 1 Năm (Tiêu Chuẩn)',
    tier: 'standard',
    edition: 'Standard Edition',
    price: 890000,
    formattedPrice: '890.000đ',
    period: '/năm',
    description: 'Dành cho văn phòng hoặc nhà máy 1 địa điểm trong cùng mạng LAN',
    features: [
      'Đầy đủ tính năng chấm công & tính lương',
      'Quét Radar LAN tự động trong 0.7 giây',
      'Hỗ trợ mọi máy Ronald Jack, Gigata, ZKTeco'
    ]
  },
  LIFETIME: {
    id: 'LIFETIME',
    name: 'Gói Vĩnh Viễn (Tiêu Chuẩn)',
    tier: 'standard',
    edition: 'Standard Edition',
    price: 1890000,
    formattedPrice: '1.890.000đ',
    period: '/vĩnh viễn',
    description: 'Bản quyền vĩnh viễn 1 địa điểm',
    features: ['Bản quyền vĩnh viễn theo máy tính', 'Không bao giờ hết hạn']
  }
};

const DEFAULT_RELEASE = {
  latest_version: '2.0.2',
  release_date: '2026-12-21',
  release_title: 'KTS TimeAttendance v2.0.2 Commercial Release',
  release_notes: [
    'Tự động quét và nhận diện máy chấm công qua mạng LAN trong 0.7 giây',
    'Hỗ trợ đa ngôn ngữ 100%: Tiếng Việt, English, 简体中文, 繁體中文',
    'Khóa/Mở tính năng Cloud & Đa Chi Nhánh theo gói bản quyền License Key',
    'Tự động nâng cấp CSDL SQLite/PostgreSQL và xuất báo cáo ma trận 31 ngày chuẩn Luật Lao Động 2026'
  ],
  download_url_setup: 'https://github.com/HuynhAnh24h/KTS_TimeAttendance_ladingpage/releases/download/v2.0/KTS_TimeAttendance_Commercial_Setup_v2.0.exe',
  download_url_portable: 'https://github.com/HuynhAnh24h/KTS_TimeAttendance_ladingpage/releases/download/v2.0/KTS_TimeAttendance_Portable_v2.0.zip',
  is_critical: false,
  history: []
};

const VALID_ROLES = ['superadmin', 'admin', 'sales', 'support'];

// =========================================================================
// Helpers: CORS, JSON, Crypto, JWT, License Key, Settings, Audit Log
// =========================================================================
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS }
  });
}

async function getSystemSettings(env) {
  const defaults = {
    bankId: env.BANK_ID || 'MB',
    accountNo: env.BANK_ACCOUNT_NO || '0987654321',
    accountName: env.BANK_ACCOUNT_NAME || 'NGUYEN HUYNH ANH',
    template: 'compact2',
    companyName: 'KTS Software Enterprise',
    hotline: '0776 980 269',
    zaloPhone: '0776980269',
    supportEmail: 'support@kts-attendance.vn'
  };
  try {
    const { results } = await env.DB.prepare('SELECT key, value FROM system_settings').all();
    for (const row of results || []) {
      if (row.key in defaults && row.value !== null && row.value !== undefined) {
        defaults[row.key] = row.value;
      }
    }
  } catch {
    // fallback to env defaults
  }
  return defaults;
}

function generateVietQrUrl(bank, { amount = 0, memo = '' }) {
  const cleanBank = (bank.bankId || 'MB').trim().toUpperCase();
  const cleanAccount = (bank.accountNo || '').trim();
  const cleanName = encodeURIComponent((bank.accountName || '').trim());
  const cleanMemo = encodeURIComponent(memo.trim());
  const tpl = bank.template || 'compact2';
  return `https://img.vietqr.io/image/${cleanBank}-${cleanAccount}-${tpl}.png?amount=${amount}&addInfo=${cleanMemo}&accountName=${cleanName}`;
}

function isCloudPackage(packageType) {
  const pkg = (packageType || '').toUpperCase();
  return ['PRO_YEARLY', 'PRO_LIFETIME', 'ENTERPRISE'].includes(pkg);
}

function calculateExpireDate(packageType, months = 1) {
  const pkg = (packageType || '').toUpperCase();
  if (['LIFETIME', 'PERPETUAL', 'STANDARD_LIFETIME', 'PRO_LIFETIME', 'ENTERPRISE'].includes(pkg)) {
    return 'PERPETUAL';
  }
  const date = new Date();
  if (['YEARLY', 'STANDARD_YEARLY', 'PRO_YEARLY'].includes(pkg)) {
    date.setFullYear(date.getFullYear() + 1);
  } else if (pkg === 'MONTHLY') {
    date.setMonth(date.getMonth() + (Number(months) || 1));
  } else {
    date.setFullYear(date.getFullYear() + 1);
  }
  return date.toISOString().split('T')[0];
}

function generateLicenseKey(env, {
  companyName,
  customer,
  machineId,
  expireDate = 'PERPETUAL',
  maxEmployees = 0,
  maxDevices = 0,
  edition = 'Enterprise Edition',
  hasCloud = false
}) {
  const secret = env.MASTER_SECRET || 'KTS-ENTERPRISE-FACTORY-SECURE-KEY-2026-HUYNHANH-KORNBEST-AI';
  const comp = (companyName || customer || 'Doanh Nghiệp KTS').trim();
  const cust = (customer || companyName || 'Khách hàng KTS').trim();

  const payload = {
    company_name: comp,
    customer: cust,
    machine_id: (machineId || '*').trim().toUpperCase(),
    issue_date: new Date().toISOString().split('T')[0],
    expire_date: expireDate ? expireDate.trim().toUpperCase() : 'PERPETUAL',
    max_employees: maxEmployees || 0,
    max_devices: maxDevices || 0,
    edition: edition || 'Enterprise Edition',
    has_cloud: Boolean(hasCloud),
    salt: crypto.randomBytes(4).toString('hex')
  };

  const payloadBytes = Buffer.from(JSON.stringify(payload), 'utf-8');
  const compressed = zlib.deflateSync(payloadBytes, { level: 9 });
  const payloadB64 = compressed.toString('base64url').replace(/=/g, '');
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest('hex').substring(0, 32);

  return `KTS-LIC.${payloadB64}.${sig}`;
}

function randomCode6() {
  const bytes = crypto.randomBytes(4);
  return 100000 + (bytes.readUInt32BE(0) % 900000);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('hex');
  return `pbkdf2$${salt}$${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.startsWith('pbkdf2$')) return false;
  const [, salt, hashHex] = storedHash.split('$');
  const derived = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');
  const expected = Buffer.from(hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signJwt(payload, secret, expiresInSec = 30 * 24 * 3600) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const body = Buffer.from(JSON.stringify({ ...payload, iat: now, exp: now + expiresInSec })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyJwt(token, secret) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'));
    if (data.exp && Math.floor(Date.now() / 1000) > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

function getJwtSecret(env) {
  return env.JWT_SECRET || 'KTS-LICENSE-SECRET-JWT-KEY-2026';
}

async function authenticateAdmin(request, env) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const decoded = verifyJwt(auth.slice(7).trim(), getJwtSecret(env));
  if (!decoded || !decoded.id) return null;

  const user = await env.DB.prepare('SELECT * FROM admins WHERE id = ?').bind(decoded.id).first();
  if (!user || user.is_active === 0) return null;
  return mapAdminRow(user);
}

function hasRole(user, allowedRoles) {
  return user && allowedRoles.includes(user.role);
}

function isNewerVersion(latest, current) {
  if (!latest || !current) return false;
  const lParts = latest.replace(/[^0-9.]/g, '').split('.').map(n => parseInt(n, 10) || 0);
  const cParts = current.replace(/[^0-9.]/g, '').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(lParts.length, cParts.length); i++) {
    const l = lParts[i] || 0;
    const c = cParts[i] || 0;
    if (l > c) return true;
    if (l < c) return false;
  }
  return false;
}

function checkExpiredStatus(row) {
  if (row.expire_date && row.expire_date !== 'PERPETUAL' && row.expire_date !== 'VINH_VIEN') {
    const exp = new Date(row.expire_date);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    if (exp < now && row.status === 'ACTIVE') return 'EXPIRED';
  }
  return row.status;
}

function mapAdminRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    _id: String(row.id),
    username: row.username,
    fullName: row.full_name || row.username,
    email: row.email || '',
    phone: row.phone || '',
    role: row.role || 'admin',
    isActive: row.is_active !== 0,
    lastLoginAt: row.last_login_at || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapLicenseRow(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    orderCode: row.order_code,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email || '',
    company: row.company || '',
    machineId: row.machine_id,
    packageType: row.package_type,
    edition: row.edition,
    hasCloud: Boolean(row.has_cloud),
    amount: Number(row.amount || 0),
    paymentStatus: row.payment_status,
    licenseKey: row.license_key || null,
    issueDate: row.issue_date || null,
    expireDate: row.expire_date,
    status: checkExpiredStatus(row),
    maxEmployees: row.max_employees || 0,
    maxDevices: row.max_devices || 0,
    activatedAt: row.activated_at || null,
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapNotificationRow(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    type: row.type,
    title: row.title,
    message: row.message,
    orderCode: row.order_code || '',
    licenseId: row.license_id ? String(row.license_id) : null,
    customerName: row.customer_name || '',
    company: row.company || '',
    phone: row.phone || '',
    machineId: row.machine_id || '',
    packageType: row.package_type || '',
    amount: Number(row.amount || 0),
    licenseKey: row.license_key || null,
    isRead: Boolean(row.is_read),
    createdAt: row.created_at
  };
}

function mapAuditRow(row) {
  if (!row) return null;
  let metadata = {};
  try { metadata = JSON.parse(row.metadata_json || '{}'); } catch {}
  return {
    id: row.id,
    actorId: row.actor_id,
    actorUsername: row.actor_username,
    actorRole: row.actor_role,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    summary: row.summary,
    metadata,
    createdAt: row.created_at
  };
}

async function recordAuditLog(env, actor, { action, targetType, targetId = '', summary, metadata = {} }) {
  try {
    await env.DB.prepare(
      `INSERT INTO audit_logs (actor_id, actor_username, actor_role, action, target_type, target_id, summary, metadata_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        actor?.id || null,
        actor?.username || 'system',
        actor?.role || 'system',
        action,
        targetType,
        String(targetId || ''),
        summary,
        JSON.stringify(metadata || {}),
        new Date().toISOString()
      )
      .run();
  } catch (err) {
    console.warn('[AuditLog] Failed to record:', err.message);
  }
}

async function dispatchExternalAlert(env, title, message) {
  try {
    if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
      await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: `🔔 *${title}*\n\n${message}`,
          parse_mode: 'Markdown'
        })
      }).catch(() => {});
    }
    if (env.DISCORD_WEBHOOK_URL) {
      await fetch(env.DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: `🔔 **${title}**\n${message}` })
      }).catch(() => {});
    }
  } catch {
    // non-fatal
  }
}

async function createNotification(env, ctx, data) {
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO notifications (
      type, title, message, order_code, license_id, customer_name, company,
      phone, machine_id, package_type, amount, license_key, is_read, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      data.type,
      data.title,
      data.message,
      data.orderCode || '',
      data.licenseId || null,
      data.customerName || '',
      data.company || '',
      data.phone || '',
      data.machineId || '',
      data.packageType || '',
      Number(data.amount || 0),
      data.licenseKey || null,
      data.isRead ? 1 : 0,
      now
    )
    .run();

  ctx.waitUntil(dispatchExternalAlert(env, data.title, data.message));
}

async function getReleaseData(env) {
  const row = await env.DB.prepare('SELECT * FROM releases WHERE id = 1').first();
  if (!row) return DEFAULT_RELEASE;
  let notes = DEFAULT_RELEASE.release_notes;
  let history = [];
  try { notes = JSON.parse(row.release_notes); } catch {}
  try { history = JSON.parse(row.history_json); } catch {}
  return {
    latest_version: row.latest_version,
    release_date: row.release_date,
    release_title: row.release_title,
    release_notes: Array.isArray(notes) ? notes : DEFAULT_RELEASE.release_notes,
    download_url_setup: row.download_url_setup,
    download_url_portable: row.download_url_portable,
    is_critical: Boolean(row.is_critical),
    history: Array.isArray(history) ? history : []
  };
}

// =========================================================================
// Main Cloudflare Worker Handler
// =========================================================================
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();

    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // Redirect large installers (/downloads/*.exe, *.zip) to GitHub Releases
    if (path.startsWith('/downloads/')) {
      const rel = await getReleaseData(env);
      if (path.endsWith('.exe')) return Response.redirect(rel.download_url_setup, 302);
      if (path.endsWith('.zip')) return Response.redirect(rel.download_url_portable, 302);
      return new Response('File not found', { status: 404 });
    }

    if (!path.startsWith('/api')) {
      if (env.ASSETS) return env.ASSETS.fetch(request);
      return new Response('Not found', { status: 404 });
    }

    try {
      // -------------------------------------------------------------------
      // 1. Health Check
      // -------------------------------------------------------------------
      if (path === '/api/health' && method === 'GET') {
        let dbStatus = 'disconnected';
        try {
          await env.DB.prepare('SELECT 1').first();
          dbStatus = 'connected (Cloudflare D1)';
        } catch (e) {
          dbStatus = `error: ${e.message}`;
        }
        return jsonRes({
          status: 'ok',
          service: 'KTS TimeAttendance License Server (Cloudflare Workers)',
          version: '2.1.0',
          timestamp: new Date().toISOString(),
          database: dbStatus
        });
      }

      // -------------------------------------------------------------------
      // 2. Public License & Settings Routes
      // -------------------------------------------------------------------
      if (path === '/api/license/packages' && method === 'GET') {
        const sysSettings = await getSystemSettings(env);
        return jsonRes({
          success: true,
          plans: Object.values(PRICING_PLANS),
          bankInfo: {
            bankId: sysSettings.bankId,
            accountNo: sysSettings.accountNo,
            accountName: sysSettings.accountName,
            template: sysSettings.template
          },
          contactInfo: {
            companyName: sysSettings.companyName,
            hotline: sysSettings.hotline,
            zaloPhone: sysSettings.zaloPhone,
            supportEmail: sysSettings.supportEmail
          }
        });
      }

      if (path === '/api/license/order' && method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const { customerName, phone, email, company, machineId, packageType } = body;

        if (!customerName || !phone || !machineId) {
          return jsonRes(
            {
              success: false,
              message: 'Vui lòng cung cấp đầy đủ: Tên, Số điện thoại/Zalo và Mã máy tính (Machine ID)!'
            },
            400
          );
        }

        const planKey = (packageType || 'PRO_YEARLY').toUpperCase();
        const plan = PRICING_PLANS[planKey] || PRICING_PLANS.PRO_YEARLY;
        const orderCode = `KTS${randomCode6()}`;
        const hasCloud = plan.tier === 'pro' || plan.tier === 'enterprise';
        const now = new Date().toISOString();

        const result = await env.DB.prepare(
          `INSERT INTO licenses (
            order_code, customer_name, phone, email, company, machine_id,
            package_type, edition, has_cloud, amount, payment_status, status, notes, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'UNPAID', 'PENDING', ?, ?, ?)`
        )
          .bind(
            orderCode,
            customerName.trim(),
            phone.trim(),
            (email || '').trim().toLowerCase(),
            (company || '').trim(),
            machineId.trim().toUpperCase(),
            plan.id,
            plan.edition || 'Standard Edition',
            hasCloud ? 1 : 0,
            plan.price,
            `Đăng ký gói ${plan.name}`,
            now,
            now
          )
          .run();

        const licenseId = result.meta?.last_row_id || null;
        const formattedPrice = `${Number(plan.price).toLocaleString('vi-VN')}đ`;

        await createNotification(env, ctx, {
          type: 'NEW_ORDER',
          title: `Đơn chờ cấp License mới: ${orderCode}`,
          message: `Khách hàng ${customerName.trim()}${company ? ` (${company.trim()})` : ''} vừa đăng ký gói ${plan.name} (${formattedPrice}). SĐT: ${phone.trim()} • HWID: ${machineId.trim().toUpperCase()}`,
          orderCode,
          licenseId,
          customerName: customerName.trim(),
          company: (company || '').trim(),
          phone: phone.trim(),
          machineId: machineId.trim().toUpperCase(),
          packageType: plan.id,
          amount: plan.price,
          isRead: false
        });

        const sysSettings = await getSystemSettings(env);
        const bankInfo = {
          bankId: sysSettings.bankId,
          accountNo: sysSettings.accountNo,
          accountName: sysSettings.accountName,
          template: sysSettings.template
        };
        const transferMemo = `KTS ${orderCode} ${phone.trim().slice(-4)}`;
        const qrUrl = generateVietQrUrl(bankInfo, { amount: plan.price, memo: transferMemo });

        return jsonRes(
          {
            success: true,
            message: 'Tạo đơn đăng ký bản quyền thành công!',
            order: {
              orderCode,
              customerName: customerName.trim(),
              phone: phone.trim(),
              machineId: machineId.trim().toUpperCase(),
              packageType: plan.name,
              amount: plan.price,
              formattedAmount: plan.formattedPrice,
              transferMemo,
              qrUrl,
              bankInfo,
              createdAt: now
            }
          },
          201
        );
      }

      if (path === '/api/license/lookup' && method === 'GET') {
        const query = (url.searchParams.get('query') || '').trim();
        if (!query) {
          return jsonRes(
            { success: false, message: 'Vui lòng nhập Mã máy tính (KTS-XXXX-...) hoặc Số điện thoại để tra cứu' },
            400
          );
        }

        const cleanUpper = query.toUpperCase();
        const { results } = await env.DB.prepare(
          `SELECT * FROM licenses
           WHERE UPPER(machine_id) = ? OR phone = ? OR UPPER(order_code) = ?
           ORDER BY id DESC`
        )
          .bind(cleanUpper, query, cleanUpper)
          .all();

        if (!results || results.length === 0) {
          return jsonRes({ success: false, message: `Không tìm thấy thông tin bản quyền nào khớp với "${query}".` }, 404);
        }

        const mapped = results.map(mapLicenseRow);
        return jsonRes({
          success: true,
          total: mapped.length,
          licenses: mapped.map(l => ({
            orderCode: l.orderCode,
            customerName: l.customerName,
            company: l.company,
            machineId: l.machineId,
            packageType: l.packageType,
            hasCloud: l.hasCloud,
            status: l.status,
            paymentStatus: l.paymentStatus,
            licenseKey: l.status === 'ACTIVE' ? l.licenseKey : null,
            expireDate: l.expireDate,
            createdAt: l.createdAt
          }))
        });
      }

      if (path === '/api/license/online-check' && method === 'GET') {
        const machineId = (url.searchParams.get('machine_id') || '').trim().toUpperCase();
        if (!machineId) return jsonRes({ valid: false, message: 'Thiếu machine_id' }, 400);

        const row = await env.DB.prepare(
          `SELECT * FROM licenses
           WHERE UPPER(machine_id) = ? AND status = 'ACTIVE' AND payment_status = 'PAID'
           ORDER BY id DESC LIMIT 1`
        )
          .bind(machineId)
          .first();

        if (!row) {
          return jsonRes({ valid: false, status: 'UNREGISTERED', message: 'Chưa tìm thấy bản quyền trực tuyến cho máy này' });
        }

        const lic = mapLicenseRow(row);
        if (lic.status !== 'ACTIVE') {
          return jsonRes({ valid: false, status: lic.status, message: 'Bản quyền đã hết hạn' });
        }

        return jsonRes({
          valid: true,
          status: 'ACTIVE',
          customer: lic.customerName,
          company: lic.company,
          licenseKey: lic.licenseKey,
          expireDate: lic.expireDate,
          edition: lic.edition,
          hasCloud: lic.hasCloud
        });
      }

      // -------------------------------------------------------------------
      // 2b. Public Contact / Consultation Lead Form -> Admin Notification
      // -------------------------------------------------------------------
      if (path === '/api/contact' && method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const name = String(body.name || '').trim();
        const phone = String(body.phone || '').trim();
        const need = String(body.need || 'Tư vấn giải pháp IT').trim();
        const message = String(body.message || '').trim();

        if (!name || !phone) {
          return jsonRes(
            { success: false, message: 'Vui lòng nhập họ tên và số điện thoại để chúng tôi liên hệ lại!' },
            400
          );
        }

        const leadCode = `LEAD${randomCode6()}`;
        await createNotification(env, ctx, {
          type: 'CONTACT_LEAD',
          title: `📞 Yêu cầu tư vấn mới: ${need}`,
          message: `Khách hàng: ${name} (${phone})\nNhu cầu: ${need}${message ? `\nChi tiết: ${message}` : ''}`,
          orderCode: leadCode,
          customerName: name,
          phone,
          packageType: need,
          amount: 0
        });

        return jsonRes({
          success: true,
          leadCode,
          message: 'Đã tiếp nhận yêu cầu tư vấn! Kỹ sư KTS Attendance sẽ liên hệ lại sớm nhất.'
        }, 201);
      }

      // -------------------------------------------------------------------
      // 3. Public Updates Routes
      // -------------------------------------------------------------------
      if (path === '/api/updates/check' && method === 'GET') {
        const clientVersion = url.searchParams.get('version') || '2.0.0';
        const data = await getReleaseData(env);
        return jsonRes({
          current_version: clientVersion,
          latest_version: data.latest_version,
          has_update: isNewerVersion(data.latest_version, clientVersion),
          release_date: data.release_date,
          release_title: data.release_title,
          release_notes: data.release_notes,
          download_url_setup: data.download_url_setup,
          download_url_portable: data.download_url_portable,
          is_critical: Boolean(data.is_critical)
        });
      }

      if (path === '/api/updates/history' && method === 'GET') {
        const data = await getReleaseData(env);
        return jsonRes({ success: true, latest_version: data.latest_version, history: data.history || [] });
      }

      // -------------------------------------------------------------------
      // 4. Admin Login (Public)
      // -------------------------------------------------------------------
      if (path === '/api/admin/login' && method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const username = (body.username || '').trim().toLowerCase();
        const password = body.password || '';

        if (!username || !password) {
          return jsonRes({ success: false, message: 'Vui lòng nhập tài khoản và mật khẩu' }, 400);
        }

        const defaultUser = (env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
        const defaultPass = env.ADMIN_PASSWORD || 'KtsAdmin@2026';

        let admin = await env.DB.prepare('SELECT * FROM admins WHERE username = ?').bind(username).first();

        if (!admin && username === defaultUser && password === defaultPass) {
          const pwHash = hashPassword(defaultPass);
          const now = new Date().toISOString();
          await env.DB.prepare(
            `INSERT INTO admins (username, password_hash, full_name, email, role, is_active, created_at, updated_at)
             VALUES (?, ?, ?, ?, 'superadmin', 1, ?, ?)`
          )
            .bind(defaultUser, pwHash, 'Super Admin KTS', 'admin@kts-attendance.vn', now, now)
            .run();
          admin = await env.DB.prepare('SELECT * FROM admins WHERE username = ?').bind(defaultUser).first();
        }

        if (!admin || !verifyPassword(password, admin.password_hash)) {
          return jsonRes({ success: false, message: 'Tài khoản hoặc mật khẩu không chính xác' }, 401);
        }

        if (admin.is_active === 0) {
          return jsonRes({ success: false, message: 'Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ Super Admin!' }, 403);
        }

        const now = new Date().toISOString();
        await env.DB.prepare('UPDATE admins SET last_login_at = ?, updated_at = ? WHERE id = ?')
          .bind(now, now, admin.id)
          .run();

        const mappedUser = mapAdminRow({ ...admin, last_login_at: now });
        const token = signJwt(
          { id: mappedUser.id, username: mappedUser.username, role: mappedUser.role },
          getJwtSecret(env)
        );

        await recordAuditLog(env, mappedUser, {
          action: 'LOGIN',
          targetType: 'USER',
          targetId: mappedUser.id,
          summary: `Đăng nhập hệ thống quản trị (${mappedUser.username} - ${mappedUser.role})`
        });

        return jsonRes({
          success: true,
          message: 'Đăng nhập thành công',
          token,
          user: mappedUser
        });
      }

      // -------------------------------------------------------------------
      // 5. Protected Admin Routes (Require Active Authenticated User)
      // -------------------------------------------------------------------
      const currentUser = await authenticateAdmin(request, env);
      if (!currentUser) {
        return jsonRes({ success: false, message: 'Phiên làm việc hết hạn hoặc tài khoản đã bị khóa' }, 401);
      }

      // GET /api/admin/me
      if (path === '/api/admin/me' && method === 'GET') {
        return jsonRes({ success: true, user: currentUser });
      }

      // PUT /api/admin/me/password
      if (path === '/api/admin/me/password' && method === 'PUT') {
        const body = await request.json().catch(() => ({}));
        const { currentPassword, newPassword } = body;
        if (!currentPassword || !newPassword || newPassword.length < 6) {
          return jsonRes({ success: false, message: 'Mật khẩu mới phải có tối thiểu 6 ký tự!' }, 400);
        }
        const row = await env.DB.prepare('SELECT * FROM admins WHERE id = ?').bind(currentUser.id).first();
        if (!row || !verifyPassword(currentPassword, row.password_hash)) {
          return jsonRes({ success: false, message: 'Mật khẩu hiện tại không chính xác!' }, 400);
        }
        const newHash = hashPassword(newPassword);
        await env.DB.prepare('UPDATE admins SET password_hash = ?, updated_at = ? WHERE id = ?')
          .bind(newHash, new Date().toISOString(), currentUser.id)
          .run();
        await recordAuditLog(env, currentUser, {
          action: 'CHANGE_PASSWORD',
          targetType: 'USER',
          targetId: currentUser.id,
          summary: `${currentUser.username} đã tự đổi mật khẩu đăng nhập`
        });
        return jsonRes({ success: true, message: 'Đổi mật khẩu thành công!' });
      }

      // -------------------------------------------------------------------
      // 6. User Management & RBAC (SuperAdmin / Admin)
      // -------------------------------------------------------------------
      if (path === '/api/admin/users' && method === 'GET') {
        if (!hasRole(currentUser, ['superadmin', 'admin'])) {
          return jsonRes({ success: false, message: 'Bạn không có quyền xem danh sách người dùng' }, 403);
        }
        const { results } = await env.DB.prepare('SELECT * FROM admins ORDER BY id ASC').all();
        const users = (results || []).map(mapAdminRow);
        return jsonRes({ success: true, total: users.length, users });
      }

      if (path === '/api/admin/users' && method === 'POST') {
        if (!hasRole(currentUser, ['superadmin', 'admin'])) {
          return jsonRes({ success: false, message: 'Chỉ Admin / Super Admin mới có quyền tạo tài khoản!' }, 403);
        }
        const body = await request.json().catch(() => ({}));
        const username = (body.username || '').trim().toLowerCase();
        const password = body.password || '';
        const fullName = (body.fullName || username).trim();
        const email = (body.email || '').trim().toLowerCase();
        const phone = (body.phone || '').trim();
        const role = VALID_ROLES.includes(body.role) ? body.role : 'sales';

        if (!username || username.length < 3) {
          return jsonRes({ success: false, message: 'Tên đăng nhập phải có ít nhất 3 ký tự!' }, 400);
        }
        if (!/^[a-z0-9._-]+$/.test(username)) {
          return jsonRes({ success: false, message: 'Tên đăng nhập chỉ gồm chữ thường, số và dấu . _ -' }, 400);
        }
        if (!password || password.length < 6) {
          return jsonRes({ success: false, message: 'Mật khẩu phải có tối thiểu 6 ký tự!' }, 400);
        }
        if (role === 'superadmin' && currentUser.role !== 'superadmin') {
          return jsonRes({ success: false, message: 'Chỉ Super Admin mới được cấp vai trò Super Admin!' }, 403);
        }

        const existing = await env.DB.prepare('SELECT id FROM admins WHERE username = ?').bind(username).first();
        if (existing) {
          return jsonRes({ success: false, message: `Tài khoản "${username}" đã tồn tại!` }, 409);
        }

        const now = new Date().toISOString();
        const ins = await env.DB.prepare(
          `INSERT INTO admins (username, password_hash, full_name, email, phone, role, is_active, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
        )
          .bind(username, hashPassword(password), fullName, email, phone, role, now, now)
          .run();

        const created = await env.DB.prepare('SELECT * FROM admins WHERE id = ?').bind(ins.meta.last_row_id).first();
        const userObj = mapAdminRow(created);

        await recordAuditLog(env, currentUser, {
          action: 'CREATE_USER',
          targetType: 'USER',
          targetId: userObj.id,
          summary: `Tạo tài khoản mới "${userObj.username}" (${userObj.fullName}) với vai trò ${userObj.role}`
        });

        return jsonRes({ success: true, message: `Đã tạo tài khoản "${userObj.username}" thành công!`, user: userObj }, 201);
      }

      const userIdMatch = path.match(/^\/api\/admin\/users\/(\d+)$/);
      if (userIdMatch && method === 'PUT') {
        if (!hasRole(currentUser, ['superadmin', 'admin'])) {
          return jsonRes({ success: false, message: 'Bạn không có quyền chỉnh sửa người dùng!' }, 403);
        }
        const targetId = Number(userIdMatch[1]);
        const target = await env.DB.prepare('SELECT * FROM admins WHERE id = ?').bind(targetId).first();
        if (!target) return jsonRes({ success: false, message: 'Không tìm thấy tài khoản' }, 404);

        if (target.role === 'superadmin' && currentUser.role !== 'superadmin') {
          return jsonRes({ success: false, message: 'Không thể chỉnh sửa tài khoản Super Admin!' }, 403);
        }

        const body = await request.json().catch(() => ({}));
        const fullName = body.fullName !== undefined ? String(body.fullName).trim() : (target.full_name || target.username);
        const email = body.email !== undefined ? String(body.email).trim().toLowerCase() : (target.email || '');
        const phone = body.phone !== undefined ? String(body.phone).trim() : (target.phone || '');
        const nextRole = body.role && VALID_ROLES.includes(body.role) ? body.role : target.role;
        const nextActive = body.isActive !== undefined ? (body.isActive ? 1 : 0) : (target.is_active !== 0 ? 1 : 0);

        if (targetId === currentUser.id && nextActive === 0) {
          return jsonRes({ success: false, message: 'Không thể tự khóa tài khoản đang đăng nhập!' }, 400);
        }
        if (nextRole === 'superadmin' && currentUser.role !== 'superadmin') {
          return jsonRes({ success: false, message: 'Chỉ Super Admin mới được gán vai trò Super Admin!' }, 403);
        }

        let pwHash = target.password_hash;
        let resetPwNote = '';
        if (body.password && String(body.password).trim().length > 0) {
          if (String(body.password).length < 6) {
            return jsonRes({ success: false, message: 'Mật khẩu mới phải có tối thiểu 6 ký tự!' }, 400);
          }
          pwHash = hashPassword(String(body.password));
          resetPwNote = ' (có đặt lại mật khẩu)';
        }

        const now = new Date().toISOString();
        await env.DB.prepare(
          `UPDATE admins SET full_name = ?, email = ?, phone = ?, role = ?, is_active = ?, password_hash = ?, updated_at = ?
           WHERE id = ?`
        )
          .bind(fullName, email, phone, nextRole, nextActive, pwHash, now, targetId)
          .run();

        const updated = await env.DB.prepare('SELECT * FROM admins WHERE id = ?').bind(targetId).first();
        const userObj = mapAdminRow(updated);

        await recordAuditLog(env, currentUser, {
          action: 'UPDATE_USER',
          targetType: 'USER',
          targetId: userObj.id,
          summary: `Cập nhật tài khoản "${userObj.username}" -> vai trò: ${userObj.role}, trạng thái: ${userObj.isActive ? 'Hoạt động' : 'Đã khóa'}${resetPwNote}`
        });

        return jsonRes({ success: true, message: 'Cập nhật thông tin tài khoản thành công!', user: userObj });
      }

      if (userIdMatch && method === 'DELETE') {
        if (!hasRole(currentUser, ['superadmin', 'admin'])) {
          return jsonRes({ success: false, message: 'Bạn không có quyền xóa người dùng!' }, 403);
        }
        const targetId = Number(userIdMatch[1]);
        if (targetId === currentUser.id) {
          return jsonRes({ success: false, message: 'Không thể tự xóa tài khoản của chính mình!' }, 400);
        }
        const target = await env.DB.prepare('SELECT * FROM admins WHERE id = ?').bind(targetId).first();
        if (!target) return jsonRes({ success: false, message: 'Không tìm thấy tài khoản' }, 404);
        if (target.role === 'superadmin') {
          if (currentUser.role !== 'superadmin') {
            return jsonRes({ success: false, message: 'Không thể xóa tài khoản Super Admin!' }, 403);
          }
          const supCount = await env.DB.prepare("SELECT COUNT(*) AS cnt FROM admins WHERE role = 'superadmin'").first();
          if (Number(supCount?.cnt || 0) <= 1) {
            return jsonRes({ success: false, message: 'Không thể xóa Super Admin duy nhất còn lại!' }, 400);
          }
        }

        await env.DB.prepare('DELETE FROM admins WHERE id = ?').bind(targetId).run();
        await recordAuditLog(env, currentUser, {
          action: 'DELETE_USER',
          targetType: 'USER',
          targetId,
          summary: `Đã xóa tài khoản "${target.username}" (${target.role})`
        });

        return jsonRes({ success: true, message: `Đã xóa tài khoản "${target.username}" thành công!` });
      }

      // -------------------------------------------------------------------
      // 7. System Settings & Audit Logs
      // -------------------------------------------------------------------
      if (path === '/api/admin/settings' && method === 'GET') {
        const s = await getSystemSettings(env);
        return jsonRes({
          success: true,
          settings: s,
          integrations: {
            telegramConfigured: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID),
            discordConfigured: Boolean(env.DISCORD_WEBHOOK_URL)
          }
        });
      }

      if (path === '/api/admin/settings' && method === 'PUT') {
        if (!hasRole(currentUser, ['superadmin', 'admin'])) {
          return jsonRes({ success: false, message: 'Chỉ Admin / Super Admin mới có quyền cập nhật cài đặt hệ thống!' }, 403);
        }
        const body = await request.json().catch(() => ({}));
        const allowedKeys = ['bankId', 'accountNo', 'accountName', 'template', 'companyName', 'hotline', 'zaloPhone', 'supportEmail'];
        const now = new Date().toISOString();
        for (const k of allowedKeys) {
          if (body[k] !== undefined) {
            await env.DB.prepare(
              `INSERT INTO system_settings (key, value, updated_at) VALUES (?, ?, ?)
               ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
            )
              .bind(k, String(body[k]).trim(), now)
              .run();
          }
        }
        const updated = await getSystemSettings(env);
        await recordAuditLog(env, currentUser, {
          action: 'UPDATE_SETTINGS',
          targetType: 'SETTINGS',
          summary: `Cập nhật cấu hình hệ thống & VietQR (${updated.bankId} - ${updated.accountNo})`
        });
        return jsonRes({ success: true, message: 'Đã lưu cấu hình hệ thống thành công!', settings: updated });
      }

      if (path === '/api/admin/audit-logs' && method === 'GET') {
        const limit = Math.min(100, Math.max(10, parseInt(url.searchParams.get('limit') || '50', 10)));
        const actionFilter = url.searchParams.get('action') || 'ALL';
        const whereSql = actionFilter && actionFilter !== 'ALL' ? 'WHERE action = ?' : '';
        const stmt = env.DB.prepare(`SELECT * FROM audit_logs ${whereSql} ORDER BY id DESC LIMIT ?`);
        const { results } = actionFilter && actionFilter !== 'ALL'
          ? await stmt.bind(actionFilter, limit).all()
          : await stmt.bind(limit).all();
        return jsonRes({ success: true, logs: (results || []).map(mapAuditRow) });
      }

      // -------------------------------------------------------------------
      // 8. Stats & Analytics (Charts for Visual Overview)
      // -------------------------------------------------------------------
      if (path === '/api/admin/stats' && method === 'GET') {
        const [licRow, userRow] = await Promise.all([
          env.DB.prepare(
            `SELECT
              COUNT(*) AS total,
              SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) AS active,
              SUM(CASE WHEN payment_status = 'UNPAID' OR status = 'PENDING' THEN 1 ELSE 0 END) AS pending,
              SUM(CASE WHEN status = 'ACTIVE' AND package_type IN ('LIFETIME','STANDARD_LIFETIME','PRO_LIFETIME','ENTERPRISE') THEN 1 ELSE 0 END) AS lifetime,
              SUM(CASE WHEN status = 'ACTIVE' AND has_cloud = 1 THEN 1 ELSE 0 END) AS cloud_active,
              SUM(CASE WHEN payment_status = 'PAID' THEN amount ELSE 0 END) AS total_revenue
            FROM licenses`
          ).first(),
          env.DB.prepare('SELECT COUNT(*) AS total_users, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS active_users FROM admins').first()
        ]);

        return jsonRes({
          success: true,
          stats: {
            total: Number(licRow?.total || 0),
            active: Number(licRow?.active || 0),
            pending: Number(licRow?.pending || 0),
            lifetime: Number(licRow?.lifetime || 0),
            cloudActive: Number(licRow?.cloud_active || 0),
            totalRevenue: Number(licRow?.total_revenue || 0),
            totalUsers: Number(userRow?.total_users || 0),
            activeUsers: Number(userRow?.active_users || 0)
          }
        });
      }

      if (path === '/api/admin/analytics' && method === 'GET') {
        const [monthlyRes, pkgRes, cloudRow, auditsRes] = await Promise.all([
          env.DB.prepare(
            `SELECT
              substr(created_at, 1, 7) AS month,
              COUNT(*) AS orders,
              SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) AS active_orders,
              SUM(CASE WHEN payment_status = 'PAID' THEN amount ELSE 0 END) AS revenue
            FROM licenses
            GROUP BY substr(created_at, 1, 7)
            ORDER BY month DESC
            LIMIT 6`
          ).all(),
          env.DB.prepare(
            `SELECT
              package_type,
              COUNT(*) AS count,
              SUM(CASE WHEN payment_status = 'PAID' THEN amount ELSE 0 END) AS revenue
            FROM licenses
            GROUP BY package_type
            ORDER BY count DESC`
          ).all(),
          env.DB.prepare(
            `SELECT
              SUM(CASE WHEN has_cloud = 1 THEN 1 ELSE 0 END) AS cloud_count,
              SUM(CASE WHEN has_cloud = 0 THEN 1 ELSE 0 END) AS offline_count
            FROM licenses`
          ).first(),
          env.DB.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 8').all()
        ]);

        // Ensure 6 months timeline even if DB is fresh
        const monthMap = new Map();
        for (const r of monthlyRes.results || []) {
          monthMap.set(r.month, {
            month: r.month,
            orders: Number(r.orders || 0),
            activeOrders: Number(r.active_orders || 0),
            revenue: Number(r.revenue || 0)
          });
        }
        const series = [];
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          const label = `T${d.getMonth() + 1}/${String(d.getFullYear()).slice(-2)}`;
          const found = monthMap.get(ym) || { month: ym, orders: 0, activeOrders: 0, revenue: 0 };
          series.push({ ...found, label });
        }

        return jsonRes({
          success: true,
          monthlySeries: series,
          packageBreakdown: (pkgRes.results || []).map(r => ({
            packageType: r.package_type,
            count: Number(r.count || 0),
            revenue: Number(r.revenue || 0)
          })),
          cloudSplit: {
            cloudCount: Number(cloudRow?.cloud_count || 0),
            offlineCount: Number(cloudRow?.offline_count || 0)
          },
          recentAudits: (auditsRes.results || []).map(mapAuditRow)
        });
      }

      // -------------------------------------------------------------------
      // 9. Release Publishing & URL Health Check (Admin / SuperAdmin)
      // -------------------------------------------------------------------
      if (path === '/api/updates/verify-url' && method === 'POST') {
        if (!hasRole(currentUser, ['superadmin', 'admin'])) {
          return jsonRes({ success: false, message: 'Không có quyền kiểm tra link phát hành' }, 403);
        }
        const body = await request.json().catch(() => ({}));
        const probe = async (targetUrl) => {
          if (!targetUrl || !String(targetUrl).startsWith('http')) {
            return { ok: false, status: 0, sizeMb: null, message: 'Link không hợp lệ' };
          }
          try {
            const resp = await fetch(targetUrl, {
              method: 'HEAD',
              redirect: 'follow',
              headers: { 'User-Agent': 'KTS-Release-Verifier/2.1' }
            });
            const cl = Number(resp.headers.get('content-length') || 0);
            const ok = resp.status >= 200 && resp.status < 300;
            return {
              ok,
              status: resp.status,
              sizeMb: cl > 0 ? Math.round((cl / (1024 * 1024)) * 100) / 100 : null,
              message: ok ? 'Link tải hoạt động bình thường' : `Lỗi HTTP ${resp.status}`
            };
          } catch (err) {
            return { ok: false, status: 0, sizeMb: null, message: err.message };
          }
        };

        const [setup, portable] = await Promise.all([
          probe(body.download_url_setup),
          probe(body.download_url_portable)
        ]);
        return jsonRes({ success: true, setup, portable });
      }

      if (path === '/api/updates/publish' && method === 'POST') {
        if (!hasRole(currentUser, ['superadmin', 'admin'])) {
          return jsonRes({ success: false, message: 'Chỉ Admin / Super Admin mới có quyền phát hành phiên bản mới!' }, 403);
        }
        const body = await request.json().catch(() => ({}));
        const { version, title, notes, download_url_setup, download_url_portable, is_critical } = body;
        if (!version || !title) {
          return jsonRes({ success: false, message: 'Vui lòng cung cấp số phiên bản và tiêu đề bản phát hành' }, 400);
        }

        const currentData = await getReleaseData(env);
        const today = new Date().toISOString().split('T')[0];
        let releaseNotes = [];
        if (Array.isArray(notes)) releaseNotes = notes;
        else if (typeof notes === 'string') releaseNotes = notes.split('\n').map(s => s.trim()).filter(Boolean);
        if (releaseNotes.length === 0) releaseNotes = currentData.release_notes;

        const cleanVer = version.trim();
        const newItem = { version: cleanVer, release_date: today, title: title.trim(), notes: releaseNotes };
        const newHistory = [newItem, ...(currentData.history || []).filter(h => h.version !== cleanVer)];
        const setupUrl = download_url_setup?.trim() || currentData.download_url_setup;
        const portableUrl = download_url_portable?.trim() || currentData.download_url_portable;

        await env.DB.prepare(
          `INSERT INTO releases (
            id, latest_version, release_date, release_title, release_notes,
            download_url_setup, download_url_portable, is_critical, history_json, updated_at
          ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            latest_version = excluded.latest_version,
            release_date = excluded.release_date,
            release_title = excluded.release_title,
            release_notes = excluded.release_notes,
            download_url_setup = excluded.download_url_setup,
            download_url_portable = excluded.download_url_portable,
            is_critical = excluded.is_critical,
            history_json = excluded.history_json,
            updated_at = excluded.updated_at`
        )
          .bind(
            cleanVer, today, title.trim(), JSON.stringify(releaseNotes),
            setupUrl, portableUrl, is_critical ? 1 : 0, JSON.stringify(newHistory), new Date().toISOString()
          )
          .run();

        await recordAuditLog(env, currentUser, {
          action: 'PUBLISH_RELEASE',
          targetType: 'RELEASE',
          targetId: cleanVer,
          summary: `Phát hành phiên bản Desktop mới v${cleanVer}: ${title.trim()}`
        });

        const updatedData = await getReleaseData(env);
        return jsonRes({
          success: true,
          message: `Đã phát hành thành công phiên bản mới v${cleanVer}!`,
          release: updatedData
        });
      }

      // -------------------------------------------------------------------
      // 10. License Management CRUD & Notifications
      // -------------------------------------------------------------------
      if (path === '/api/admin/licenses' && method === 'GET') {
        const search = (url.searchParams.get('search') || '').trim();
        const statusFilter = url.searchParams.get('status') || 'ALL';
        const paymentFilter = url.searchParams.get('paymentStatus') || 'ALL';
        const packageFilter = url.searchParams.get('packageType') || 'ALL';
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
        const limit = Math.min(200, Math.max(1, parseInt(url.searchParams.get('limit') || '50', 10)));
        const offset = (page - 1) * limit;

        const clauses = [];
        const params = [];

        if (statusFilter && statusFilter !== 'ALL') {
          clauses.push('status = ?');
          params.push(statusFilter);
        }
        if (paymentFilter && paymentFilter !== 'ALL') {
          clauses.push('payment_status = ?');
          params.push(paymentFilter);
        }
        if (packageFilter && packageFilter !== 'ALL') {
          clauses.push('package_type = ?');
          params.push(packageFilter);
        }
        if (search) {
          const like = `%${search.toLowerCase()}%`;
          clauses.push(
            '(LOWER(customer_name) LIKE ? OR LOWER(phone) LIKE ? OR LOWER(order_code) LIKE ? OR LOWER(machine_id) LIKE ? OR LOWER(company) LIKE ?)'
          );
          params.push(like, like, like, like, like);
        }

        const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
        const countRow = await env.DB.prepare(`SELECT COUNT(*) AS cnt FROM licenses ${whereSql}`)
          .bind(...params)
          .first();
        const total = Number(countRow?.cnt || 0);

        const { results } = await env.DB.prepare(
          `SELECT * FROM licenses ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`
        )
          .bind(...params, limit, offset)
          .all();

        return jsonRes({
          success: true,
          total,
          page,
          totalPages: Math.ceil(total / limit),
          licenses: (results || []).map(mapLicenseRow)
        });
      }

      if (path === '/api/admin/licenses/create' && method === 'POST') {
        if (!hasRole(currentUser, ['superadmin', 'admin', 'sales'])) {
          return jsonRes({ success: false, message: 'Tài khoản Hỗ Trợ không có quyền cấp phát Key mới!' }, 403);
        }
        const body = await request.json().catch(() => ({}));
        const { customerName, phone, email, company, machineId, packageType, edition, customExpireDate, amount, notes } = body;

        const cleanName = String(customerName || '').trim();
        const cleanMachineId = String(machineId || '*').trim().toUpperCase() || '*';
        const cleanAmount = Number(String(amount ?? 0).replace(/[^\d.-]/g, '')) || 0;

        if (!cleanName) {
          return jsonRes({ success: false, message: 'Vui lòng nhập Tên khách hàng!' }, 400);
        }

        const pkg = (packageType || 'PRO_YEARLY').toUpperCase();
        const expireDate = (customExpireDate && String(customExpireDate).trim()) || calculateExpireDate(pkg);
        const hasCloud = body.hasCloud !== undefined ? Boolean(body.hasCloud) : isCloudPackage(pkg);
        const ed = edition || (hasCloud ? 'Pro Multi-Branch Cloud Edition' : 'Standard Edition');
        const licenseKey = generateLicenseKey(env, {
          companyName: company || cleanName,
          customer: cleanName,
          machineId: cleanMachineId,
          expireDate,
          edition: ed,
          hasCloud
        });

        const orderCode = `ADM${randomCode6()}`;
        const now = new Date().toISOString();
        const today = now.split('T')[0];

        const ins = await env.DB.prepare(
          `INSERT INTO licenses (
            order_code, customer_name, phone, email, company, machine_id,
            package_type, edition, has_cloud, amount, payment_status, status,
            license_key, issue_date, expire_date, activated_at, notes, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PAID', 'ACTIVE', ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            orderCode, cleanName, String(phone || '0000000000').trim(),
            String(email || '').trim().toLowerCase(), String(company || '').trim(),
            cleanMachineId, pkg, ed, hasCloud ? 1 : 0,
            cleanAmount, licenseKey, today, expireDate, now,
            notes || `Tạo trực tiếp bởi ${currentUser.username}`, now, now
          )
          .run();

        const created = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(ins.meta.last_row_id).first();
        const lic = mapLicenseRow(created);

        try {
          await createNotification(env, ctx, {
            type: 'LICENSE_ISSUED',
            title: `Đã cấp phát License Key (${lic.orderCode})`,
            message: `[${currentUser.username} tạo trực tiếp] Cấp key cho ${lic.customerName}${lic.company ? ` - ${lic.company}` : ''} | Gói: ${lic.packageType} (${lic.hasCloud ? 'Cloud Pro' : 'Offline'}) | Hạn: ${lic.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : lic.expireDate}`,
            orderCode: lic.orderCode,
            licenseId: lic.id,
            customerName: lic.customerName,
            company: lic.company,
            phone: lic.phone,
            machineId: lic.machineId,
            packageType: lic.packageType,
            amount: lic.amount,
            licenseKey: lic.licenseKey,
            isRead: true
          });
        } catch (notifErr) {
          console.warn('[CreateLicense] Notification warning:', notifErr.message);
        }

        await recordAuditLog(env, currentUser, {
          action: 'CREATE_LICENSE',
          targetType: 'LICENSE',
          targetId: lic.orderCode,
          summary: `Tạo & cấp phát Key ${lic.orderCode} cho ${lic.customerName} (${lic.packageType})`
        });

        return jsonRes({ success: true, message: 'Tạo bản quyền thành công!', license: lic }, 201);
      }

      if (path === '/api/admin/notifications' && method === 'GET') {
        const [notifRes, unreadRow, pendingRes] = await Promise.all([
          env.DB.prepare('SELECT * FROM notifications ORDER BY id DESC LIMIT 30').all(),
          env.DB.prepare('SELECT COUNT(*) AS cnt FROM notifications WHERE is_read = 0').first(),
          env.DB.prepare(`SELECT * FROM licenses WHERE status = 'PENDING' ORDER BY id DESC LIMIT 20`).all()
        ]);

        const pendingOrders = (pendingRes.results || []).map(mapLicenseRow);
        return jsonRes({
          success: true,
          unreadCount: Number(unreadRow?.cnt || 0),
          pendingCount: pendingOrders.length,
          pendingOrders,
          notifications: (notifRes.results || []).map(mapNotificationRow)
        });
      }

      if (path === '/api/admin/notifications/read-all' && method === 'PUT') {
        await env.DB.prepare('UPDATE notifications SET is_read = 1 WHERE is_read = 0').run();
        return jsonRes({ success: true, message: 'Đã đánh dấu tất cả thông báo là đã đọc' });
      }

      const notifReadMatch = path.match(/^\/api\/admin\/notifications\/(\d+)\/read$/);
      if (notifReadMatch && method === 'PUT') {
        await env.DB.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').bind(Number(notifReadMatch[1])).run();
        return jsonRes({ success: true });
      }

      // PUT /api/admin/licenses/:id (Edit order/customer info)
      const licIdMatch = path.match(/^\/api\/admin\/licenses\/(\d+)$/);
      if (licIdMatch && method === 'PUT') {
        if (!hasRole(currentUser, ['superadmin', 'admin', 'sales'])) {
          return jsonRes({ success: false, message: 'Bạn không có quyền chỉnh sửa đơn hàng!' }, 403);
        }
        const id = Number(licIdMatch[1]);
        const row = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        if (!row) return jsonRes({ success: false, message: 'Không tìm thấy bản ghi' }, 404);

        const body = await request.json().catch(() => ({}));
        const customerName = body.customerName !== undefined ? String(body.customerName).trim() : row.customer_name;
        const company = body.company !== undefined ? String(body.company).trim() : (row.company || '');
        const phone = body.phone !== undefined ? String(body.phone).trim() : row.phone;
        const email = body.email !== undefined ? String(body.email).trim().toLowerCase() : (row.email || '');
        const machineId = body.machineId !== undefined ? String(body.machineId).trim().toUpperCase() : row.machine_id;
        const amount = body.amount !== undefined ? Number(body.amount) : Number(row.amount || 0);
        const notes = body.notes !== undefined ? String(body.notes).trim() : (row.notes || '');

        await env.DB.prepare(
          `UPDATE licenses SET customer_name = ?, company = ?, phone = ?, email = ?, machine_id = ?, amount = ?, notes = ?, updated_at = ?
           WHERE id = ?`
        )
          .bind(customerName, company, phone, email, machineId, amount, notes, new Date().toISOString(), id)
          .run();

        const updated = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        const lic = mapLicenseRow(updated);
        await recordAuditLog(env, currentUser, {
          action: 'UPDATE_LICENSE',
          targetType: 'LICENSE',
          targetId: lic.orderCode,
          summary: `Cập nhật thông tin đơn ${lic.orderCode} (${lic.customerName})`
        });
        return jsonRes({ success: true, message: 'Đã cập nhật thông tin đơn hàng!', license: lic });
      }

      const approveMatch = path.match(/^\/api\/admin\/licenses\/(\d+)\/approve$/);
      if (approveMatch && method === 'POST') {
        if (!hasRole(currentUser, ['superadmin', 'admin', 'sales'])) {
          return jsonRes({ success: false, message: 'Bạn không có quyền duyệt & cấp Key!' }, 403);
        }
        const id = Number(approveMatch[1]);
        const row = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        if (!row) return jsonRes({ success: false, message: 'Không tìm thấy bản ghi đơn hàng' }, 404);

        const expireDate = calculateExpireDate(row.package_type);
        const hasCloud = Boolean(row.has_cloud) || isCloudPackage(row.package_type);
        const licenseKey = generateLicenseKey(env, {
          companyName: row.company || row.customer_name,
          customer: row.customer_name,
          machineId: row.machine_id,
          expireDate,
          edition: row.edition,
          hasCloud
        });

        const now = new Date().toISOString();
        const today = now.split('T')[0];

        await env.DB.prepare(
          `UPDATE licenses SET
            has_cloud = ?, payment_status = 'PAID', status = 'ACTIVE',
            license_key = ?, issue_date = ?, expire_date = ?, activated_at = ?, updated_at = ?
          WHERE id = ?`
        )
          .bind(hasCloud ? 1 : 0, licenseKey, today, expireDate, now, now, id)
          .run();

        await env.DB.prepare(`UPDATE notifications SET is_read = 1 WHERE license_id = ? AND type = 'NEW_ORDER'`).bind(id).run();

        const updated = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        const lic = mapLicenseRow(updated);

        await createNotification(env, ctx, {
          type: 'LICENSE_ISSUED',
          title: `Đã cấp phát License Key (${lic.orderCode})`,
          message: `[${currentUser.username} duyệt đơn] Cấp key cho ${lic.customerName}${lic.company ? ` - ${lic.company}` : ''} | Gói: ${lic.packageType} (${lic.hasCloud ? 'Cloud Pro' : 'Offline'}) | Hạn: ${lic.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : lic.expireDate}`,
          orderCode: lic.orderCode,
          licenseId: lic.id,
          customerName: lic.customerName,
          company: lic.company,
          phone: lic.phone,
          machineId: lic.machineId,
          packageType: lic.packageType,
          amount: lic.amount,
          licenseKey: lic.licenseKey,
          isRead: true
        });

        await recordAuditLog(env, currentUser, {
          action: 'APPROVE_LICENSE',
          targetType: 'LICENSE',
          targetId: lic.orderCode,
          summary: `Duyệt thanh toán & cấp phát License Key cho ${lic.customerName} (${lic.packageType})`
        });

        return jsonRes({ success: true, message: `Đã duyệt đơn và cấp Key cho khách hàng ${lic.customerName}!`, license: lic });
      }

      const revokeMatch = path.match(/^\/api\/admin\/licenses\/(\d+)\/revoke$/);
      if (revokeMatch && method === 'POST') {
        if (!hasRole(currentUser, ['superadmin', 'admin'])) {
          return jsonRes({ success: false, message: 'Chỉ Admin / Super Admin mới có quyền thu hồi bản quyền!' }, 403);
        }
        const id = Number(revokeMatch[1]);
        const row = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        if (!row) return jsonRes({ success: false, message: 'Không tìm thấy bản ghi' }, 404);

        await env.DB.prepare(`UPDATE licenses SET status = 'REVOKED', updated_at = ? WHERE id = ?`)
          .bind(new Date().toISOString(), id)
          .run();

        const updated = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        const lic = mapLicenseRow(updated);

        await createNotification(env, ctx, {
          type: 'LICENSE_REVOKED',
          title: `Đã thu hồi License (${lic.orderCode})`,
          message: `[${currentUser.username}] Thu hồi quyền sử dụng bản quyền của ${lic.customerName} (${lic.machineId})`,
          orderCode: lic.orderCode,
          licenseId: lic.id,
          customerName: lic.customerName,
          company: lic.company,
          phone: lic.phone,
          machineId: lic.machineId,
          packageType: lic.packageType,
          amount: lic.amount,
          isRead: true
        });

        await recordAuditLog(env, currentUser, {
          action: 'REVOKE_LICENSE',
          targetType: 'LICENSE',
          targetId: lic.orderCode,
          summary: `Thu hồi bản quyền ${lic.orderCode} của ${lic.customerName}`
        });

        return jsonRes({ success: true, message: 'Đã thu hồi bản quyền này thành công', license: lic });
      }

      const renewMatch = path.match(/^\/api\/admin\/licenses\/(\d+)\/renew$/);
      if (renewMatch && method === 'PUT') {
        if (!hasRole(currentUser, ['superadmin', 'admin', 'sales'])) {
          return jsonRes({ success: false, message: 'Bạn không có quyền gia hạn bản quyền!' }, 403);
        }
        const id = Number(renewMatch[1]);
        const body = await request.json().catch(() => ({}));
        const { months = 12, newPackageType } = body;

        const row = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        if (!row) return jsonRes({ success: false, message: 'Không tìm thấy bản ghi' }, 404);

        const pkg = (newPackageType || row.package_type).toUpperCase();
        const expireDate = calculateExpireDate(pkg, months);
        const hasCloud = Boolean(row.has_cloud) || isCloudPackage(pkg);
        const licenseKey = generateLicenseKey(env, {
          companyName: row.company || row.customer_name,
          customer: row.customer_name,
          machineId: row.machine_id,
          expireDate,
          edition: row.edition,
          hasCloud
        });

        const now = new Date().toISOString();
        await env.DB.prepare(
          `UPDATE licenses SET
            package_type = ?, has_cloud = ?, expire_date = ?, license_key = ?,
            status = 'ACTIVE', payment_status = 'PAID', activated_at = ?, updated_at = ?
          WHERE id = ?`
        )
          .bind(pkg, hasCloud ? 1 : 0, expireDate, licenseKey, now, now, id)
          .run();

        const updated = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        const lic = mapLicenseRow(updated);

        await createNotification(env, ctx, {
          type: 'LICENSE_RENEWED',
          title: `Đã gia hạn License (${lic.orderCode})`,
          message: `[${currentUser.username}] Gia hạn cho ${lic.customerName} (${lic.machineId}) -> Gói ${lic.packageType}, hạn mới: ${lic.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : lic.expireDate}`,
          orderCode: lic.orderCode,
          licenseId: lic.id,
          customerName: lic.customerName,
          company: lic.company,
          phone: lic.phone,
          machineId: lic.machineId,
          packageType: lic.packageType,
          amount: lic.amount,
          licenseKey: lic.licenseKey,
          isRead: true
        });

        await recordAuditLog(env, currentUser, {
          action: 'RENEW_LICENSE',
          targetType: 'LICENSE',
          targetId: lic.orderCode,
          summary: `Gia hạn đơn ${lic.orderCode} (${lic.customerName}) -> ${lic.packageType} (${lic.expireDate})`
        });

        return jsonRes({ success: true, message: 'Gia hạn bản quyền thành công!', license: lic });
      }

      if (licIdMatch && method === 'DELETE') {
        if (!hasRole(currentUser, ['superadmin', 'admin'])) {
          return jsonRes({ success: false, message: 'Chỉ Admin / Super Admin mới có quyền xóa đơn hàng!' }, 403);
        }
        const id = Number(licIdMatch[1]);
        const row = await env.DB.prepare('SELECT order_code, customer_name FROM licenses WHERE id = ?').bind(id).first();
        await env.DB.prepare('DELETE FROM licenses WHERE id = ?').bind(id).run();
        if (row) {
          await recordAuditLog(env, currentUser, {
            action: 'DELETE_LICENSE',
            targetType: 'LICENSE',
            targetId: row.order_code,
            summary: `Xóa vĩnh viễn đơn ${row.order_code} (${row.customer_name})`
          });
        }
        return jsonRes({ success: true, message: 'Đã xóa bản ghi thành công' });
      }

      return jsonRes({ success: false, message: 'API Endpoint not found' }, 404);
    } catch (err) {
      console.error('[Cloudflare Worker Error]', err);
      return jsonRes({ success: false, message: `Lỗi máy chủ: ${err.message}` }, 500);
    }
  }
};
