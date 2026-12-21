import crypto from 'node:crypto';
import zlib from 'node:zlib';

// =========================================================================
// Pricing Plans (100% parity with Express server)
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
  release_date: '2026-12-01',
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

// =========================================================================
// Helpers: CORS, JSON Response, Crypto, JWT, License Key, VietQR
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

function getBankInfo(env) {
  return {
    bankId: env.BANK_ID || 'MB',
    accountNo: env.BANK_ACCOUNT_NO || '0987654321',
    accountName: env.BANK_ACCOUNT_NAME || 'NGUYEN HUYNH ANH',
    template: 'compact2'
  };
}

function generateVietQrUrl(env, { amount = 0, memo = '' }) {
  const bank = getBankInfo(env);
  const cleanBank = bank.bankId.trim().toUpperCase();
  const cleanAccount = bank.accountNo.trim();
  const cleanName = encodeURIComponent(bank.accountName.trim());
  const cleanMemo = encodeURIComponent(memo.trim());
  return `https://img.vietqr.io/image/${cleanBank}-${cleanAccount}-${bank.template}.png?amount=${amount}&addInfo=${cleanMemo}&accountName=${cleanName}`;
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
  const num = bytes.readUInt32BE(0) % 900000;
  return 100000 + num;
}

// Timing-safe password hashing (PBKDF2-SHA256)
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

// HS256 JWT (30-day expiry so Admin doesn't keep getting logged out unexpectedly)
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

function requireAdminAuth(request, env) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  return verifyJwt(auth.slice(7).trim(), getJwtSecret(env));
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
    if (exp < now && row.status === 'ACTIVE') {
      return 'EXPIRED';
    }
  }
  return row.status;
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

// Non-blocking external alert via Telegram / Discord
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
// Main Cloudflare Worker Fetch Handler
// =========================================================================
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();

    // CORS Preflight
    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // Redirect large installers (/downloads/*.exe, *.zip) to GitHub Releases
    if (path.startsWith('/downloads/')) {
      const rel = await getReleaseData(env);
      if (path.endsWith('.exe')) {
        return Response.redirect(rel.download_url_setup, 302);
      }
      if (path.endsWith('.zip')) {
        return Response.redirect(rel.download_url_portable, 302);
      }
      return new Response('File not found', { status: 404 });
    }

    // Non-API routes -> let Static Assets serve SPA (fallback if called directly)
    if (!path.startsWith('/api')) {
      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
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
          version: '2.0.0',
          timestamp: new Date().toISOString(),
          database: dbStatus
        });
      }

      // -------------------------------------------------------------------
      // 2. Public License Routes
      // -------------------------------------------------------------------
      if (path === '/api/license/packages' && method === 'GET') {
        return jsonRes({
          success: true,
          plans: Object.values(PRICING_PLANS),
          bankInfo: getBankInfo(env)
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

        const transferMemo = `KTS ${orderCode} ${phone.trim().slice(-4)}`;
        const qrUrl = generateVietQrUrl(env, { amount: plan.price, memo: transferMemo });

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
              bankInfo: getBankInfo(env),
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
            {
              success: false,
              message: 'Vui lòng nhập Mã máy tính (KTS-XXXX-...) hoặc Số điện thoại để tra cứu'
            },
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
          return jsonRes(
            {
              success: false,
              message: `Không tìm thấy thông tin bản quyền nào khớp với "${query}".`
            },
            404
          );
        }

        const mapped = results.map(mapLicenseRow);
        return jsonRes({
          success: true,
          total: mapped.length,
          licenses: mapped.map(l => ({
            orderCode: l.orderCode,
            customerName: l.customerName,
            machineId: l.machineId,
            packageType: l.packageType,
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
        if (!machineId) {
          return jsonRes({ valid: false, message: 'Thiếu machine_id' }, 400);
        }

        const row = await env.DB.prepare(
          `SELECT * FROM licenses
           WHERE UPPER(machine_id) = ? AND status = 'ACTIVE' AND payment_status = 'PAID'
           ORDER BY id DESC LIMIT 1`
        )
          .bind(machineId)
          .first();

        if (!row) {
          return jsonRes({
            valid: false,
            status: 'UNREGISTERED',
            message: 'Chưa tìm thấy bản quyền trực tuyến cho máy này'
          });
        }

        const lic = mapLicenseRow(row);
        if (lic.status !== 'ACTIVE') {
          return jsonRes({
            valid: false,
            status: lic.status,
            message: 'Bản quyền đã hết hạn'
          });
        }

        return jsonRes({
          valid: true,
          status: 'ACTIVE',
          customer: lic.customerName,
          licenseKey: lic.licenseKey,
          expireDate: lic.expireDate,
          edition: lic.edition,
          hasCloud: lic.hasCloud
        });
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
        return jsonRes({
          success: true,
          latest_version: data.latest_version,
          history: data.history || []
        });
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
            'INSERT INTO admins (username, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
          )
            .bind(defaultUser, pwHash, 'superadmin', now, now)
            .run();
          admin = await env.DB.prepare('SELECT * FROM admins WHERE username = ?').bind(defaultUser).first();
        }

        if (!admin || !verifyPassword(password, admin.password_hash)) {
          return jsonRes({ success: false, message: 'Tài khoản hoặc mật khẩu không chính xác' }, 401);
        }

        const token = signJwt(
          { id: admin.id, username: admin.username, role: admin.role },
          getJwtSecret(env)
        );

        return jsonRes({
          success: true,
          message: 'Đăng nhập thành công',
          token,
          user: { username: admin.username, role: admin.role }
        });
      }

      // -------------------------------------------------------------------
      // 5. Protected Admin & Publish Routes (Require JWT)
      // -------------------------------------------------------------------
      const adminUser = requireAdminAuth(request, env);
      if (!adminUser) {
        return jsonRes({ success: false, message: 'Phiên làm việc hết hạn hoặc không hợp lệ' }, 401);
      }

      // POST /api/updates/publish
      if (path === '/api/updates/publish' && method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const { version, title, notes, download_url_setup, download_url_portable, is_critical } = body;
        if (!version || !title) {
          return jsonRes({ success: false, message: 'Vui lòng cung cấp số phiên bản và tiêu đề bản phát hành' }, 400);
        }

        const currentData = await getReleaseData(env);
        const today = new Date().toISOString().split('T')[0];
        let releaseNotes = [];
        if (Array.isArray(notes)) {
          releaseNotes = notes;
        } else if (typeof notes === 'string') {
          releaseNotes = notes.split('\n').map(s => s.trim()).filter(Boolean);
        }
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
            cleanVer,
            today,
            title.trim(),
            JSON.stringify(releaseNotes),
            setupUrl,
            portableUrl,
            is_critical ? 1 : 0,
            JSON.stringify(newHistory),
            new Date().toISOString()
          )
          .run();

        const updatedData = await getReleaseData(env);
        return jsonRes({
          success: true,
          message: `Đã phát hành thành công phiên bản mới v${cleanVer}! Tất cả ứng dụng Desktop sẽ nhận diện được bản cập nhật này.`,
          release: updatedData
        });
      }

      // GET /api/admin/stats
      if (path === '/api/admin/stats' && method === 'GET') {
        const row = await env.DB.prepare(
          `SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) AS active,
            SUM(CASE WHEN payment_status = 'UNPAID' THEN 1 ELSE 0 END) AS pending,
            SUM(CASE WHEN status = 'ACTIVE' AND package_type IN ('LIFETIME','STANDARD_LIFETIME','PRO_LIFETIME','ENTERPRISE') THEN 1 ELSE 0 END) AS lifetime,
            SUM(CASE WHEN payment_status = 'PAID' THEN amount ELSE 0 END) AS total_revenue
          FROM licenses`
        ).first();

        return jsonRes({
          success: true,
          stats: {
            total: Number(row?.total || 0),
            active: Number(row?.active || 0),
            pending: Number(row?.pending || 0),
            lifetime: Number(row?.lifetime || 0),
            totalRevenue: Number(row?.total_revenue || 0)
          }
        });
      }

      // GET /api/admin/licenses
      if (path === '/api/admin/licenses' && method === 'GET') {
        const search = (url.searchParams.get('search') || '').trim();
        const statusFilter = url.searchParams.get('status') || 'ALL';
        const paymentFilter = url.searchParams.get('paymentStatus') || 'ALL';
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
        const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '20', 10)));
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

      // POST /api/admin/licenses/create
      if (path === '/api/admin/licenses/create' && method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const { customerName, phone, email, company, machineId, packageType, edition, customExpireDate, amount, notes } = body;

        if (!customerName || !machineId) {
          return jsonRes({ success: false, message: 'Tên khách hàng và Machine ID là bắt buộc' }, 400);
        }

        const pkg = (packageType || 'PRO_YEARLY').toUpperCase();
        const expireDate = customExpireDate || calculateExpireDate(pkg);
        const hasCloud = body.hasCloud !== undefined ? Boolean(body.hasCloud) : isCloudPackage(pkg);
        const ed = edition || (hasCloud ? 'Pro Multi-Branch Cloud Edition' : 'Standard Edition');
        const licenseKey = generateLicenseKey(env, {
          companyName: company || customerName,
          customer: customerName,
          machineId,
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
            orderCode,
            customerName.trim(),
            (phone || '0000000000').trim(),
            (email || '').trim().toLowerCase(),
            (company || '').trim(),
            machineId.trim().toUpperCase(),
            pkg,
            ed,
            hasCloud ? 1 : 0,
            Number(amount || 0),
            licenseKey,
            today,
            expireDate,
            now,
            notes || 'Tạo trực tiếp bởi Admin',
            now,
            now
          )
          .run();

        const created = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?')
          .bind(ins.meta.last_row_id)
          .first();
        const lic = mapLicenseRow(created);

        await createNotification(env, ctx, {
          type: 'LICENSE_ISSUED',
          title: `Đã cấp phát License Key (${lic.orderCode})`,
          message: `[Admin tạo trực tiếp] Đã cấp mã bản quyền cho ${lic.customerName}${lic.company ? ` - ${lic.company}` : ''} | Gói: ${lic.packageType} (${lic.hasCloud ? 'Cloud Pro' : 'Offline'}) | Hạn: ${lic.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : lic.expireDate}`,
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

        return jsonRes({ success: true, message: 'Tạo bản quyền thành công!', license: lic }, 201);
      }

      // GET /api/admin/notifications
      if (path === '/api/admin/notifications' && method === 'GET') {
        const [notifRes, unreadRow, pendingRes] = await Promise.all([
          env.DB.prepare('SELECT * FROM notifications ORDER BY id DESC LIMIT 30').all(),
          env.DB.prepare('SELECT COUNT(*) AS cnt FROM notifications WHERE is_read = 0').first(),
          env.DB.prepare(
            `SELECT * FROM licenses WHERE status = 'PENDING' ORDER BY id DESC LIMIT 20`
          ).all()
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

      // PUT /api/admin/notifications/read-all
      if (path === '/api/admin/notifications/read-all' && method === 'PUT') {
        await env.DB.prepare('UPDATE notifications SET is_read = 1 WHERE is_read = 0').run();
        return jsonRes({ success: true, message: 'Đã đánh dấu tất cả thông báo là đã đọc' });
      }

      // PUT /api/admin/notifications/:id/read
      const notifReadMatch = path.match(/^\/api\/admin\/notifications\/(\d+)\/read$/);
      if (notifReadMatch && method === 'PUT') {
        await env.DB.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?')
          .bind(Number(notifReadMatch[1]))
          .run();
        return jsonRes({ success: true });
      }

      // POST /api/admin/licenses/:id/approve
      const approveMatch = path.match(/^\/api\/admin\/licenses\/(\d+)\/approve$/);
      if (approveMatch && method === 'POST') {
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

        await env.DB.prepare(
          `UPDATE notifications SET is_read = 1 WHERE license_id = ? AND type = 'NEW_ORDER'`
        )
          .bind(id)
          .run();

        const updated = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        const lic = mapLicenseRow(updated);

        await createNotification(env, ctx, {
          type: 'LICENSE_ISSUED',
          title: `Đã cấp phát License Key (${lic.orderCode})`,
          message: `[Duyệt đơn & Cấp Key] Đã cấp mã bản quyền cho ${lic.customerName}${lic.company ? ` - ${lic.company}` : ''} | Gói: ${lic.packageType} (${lic.hasCloud ? 'Cloud Pro' : 'Offline'}) | Hạn: ${lic.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : lic.expireDate}`,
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

        return jsonRes({
          success: true,
          message: `Đã duyệt đơn và cấp Key cho khách hàng ${lic.customerName}!`,
          license: lic
        });
      }

      // POST /api/admin/licenses/:id/revoke
      const revokeMatch = path.match(/^\/api\/admin\/licenses\/(\d+)\/revoke$/);
      if (revokeMatch && method === 'POST') {
        const id = Number(revokeMatch[1]);
        const row = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        if (!row) return jsonRes({ success: false, message: 'Không tìm thấy bản ghi' }, 404);

        const now = new Date().toISOString();
        await env.DB.prepare(`UPDATE licenses SET status = 'REVOKED', updated_at = ? WHERE id = ?`)
          .bind(now, id)
          .run();

        const updated = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
        const lic = mapLicenseRow(updated);

        await createNotification(env, ctx, {
          type: 'LICENSE_REVOKED',
          title: `Đã thu hồi License (${lic.orderCode})`,
          message: `Đã thu hồi quyền sử dụng bản quyền của ${lic.customerName} (${lic.machineId})`,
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

        return jsonRes({ success: true, message: 'Đã thu hồi bản quyền này thành công', license: lic });
      }

      // PUT /api/admin/licenses/:id/renew
      const renewMatch = path.match(/^\/api\/admin\/licenses\/(\d+)\/renew$/);
      if (renewMatch && method === 'PUT') {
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
          message: `Gia hạn bản quyền cho ${lic.customerName} (${lic.machineId}) -> Gói ${lic.packageType}, hạn mới: ${lic.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : lic.expireDate}`,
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

        return jsonRes({ success: true, message: 'Gia hạn bản quyền thành công!', license: lic });
      }

      // DELETE /api/admin/licenses/:id
      const delMatch = path.match(/^\/api\/admin\/licenses\/(\d+)$/);
      if (delMatch && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM licenses WHERE id = ?').bind(Number(delMatch[1])).run();
        return jsonRes({ success: true, message: 'Đã xóa bản ghi thành công' });
      }

      return jsonRes({ success: false, message: 'API Endpoint not found' }, 404);
    } catch (err) {
      console.error('[Cloudflare Worker Error]', err);
      return jsonRes({ success: false, message: `Lỗi máy chủ: ${err.message}` }, 500);
    }
  }
};
