const Notification = require('../models/Notification');

/**
 * Gửi thông báo ra kênh ngoài (Telegram / Discord Webhook) nếu có cấu hình biến môi trường.
 * Không throw lỗi để không bao giờ ảnh hưởng luồng xử lý chính.
 */
async function dispatchExternalAlert({ title, message }) {
  try {
    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    const tgChatId = process.env.TELEGRAM_CHAT_ID;
    if (tgToken && tgChatId && typeof fetch === 'function') {
      const text = `🔔 *${title}*\n\n${message}`;
      await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: tgChatId,
          text,
          parse_mode: 'Markdown'
        })
      }).catch(() => {});
    }

    const discordWebhook = process.env.DISCORD_WEBHOOK_URL;
    if (discordWebhook && typeof fetch === 'function') {
      await fetch(discordWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `🔔 **${title}**\n${message}`
        })
      }).catch(() => {});
    }
  } catch (err) {
    console.warn('[Notification] Lỗi gửi cảnh báo ngoài:', err.message);
  }
}

/**
 * Lưu thông báo vào MongoDB và phát cảnh báo ngoài (nếu cấu hình).
 */
async function createNotification(data) {
  try {
    const notif = new Notification(data);
    await notif.save();
    dispatchExternalAlert({ title: data.title, message: data.message });
    return notif;
  } catch (err) {
    console.warn('[Notification] Không thể lưu thông báo:', err.message);
    return null;
  }
}

async function notifyNewOrder(license, planName) {
  const formattedPrice = Number(license.amount || 0).toLocaleString('vi-VN') + 'đ';
  return createNotification({
    type: 'NEW_ORDER',
    title: `Đơn chờ cấp License mới: ${license.orderCode}`,
    message: `Khách hàng ${license.customerName}${license.company ? ` (${license.company})` : ''} vừa đăng ký gói ${planName || license.packageType} (${formattedPrice}). SĐT: ${license.phone} • HWID: ${license.machineId}`,
    orderCode: license.orderCode,
    licenseId: license._id,
    customerName: license.customerName,
    company: license.company,
    phone: license.phone,
    machineId: license.machineId,
    packageType: license.packageType,
    amount: license.amount,
    isRead: false
  });
}

async function notifyLicenseIssued(license, sourceLabel = 'Duyệt đơn & Cấp Key') {
  // Đánh dấu đã đọc các thông báo chờ duyệt trước đó của đơn này
  try {
    await Notification.updateMany(
      { licenseId: license._id, type: 'NEW_ORDER', isRead: false },
      { $set: { isRead: true } }
    );
  } catch (_) {}

  const cloudTag = license.hasCloud ? 'Cloud Pro' : 'Offline';
  const expText = license.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : license.expireDate;

  return createNotification({
    type: 'LICENSE_ISSUED',
    title: `Đã cấp phát License Key (${license.orderCode})`,
    message: `[${sourceLabel}] Đã cấp mã bản quyền cho ${license.customerName}${license.company ? ` - ${license.company}` : ''} | Gói: ${license.packageType} (${cloudTag}) | Hạn: ${expText}`,
    orderCode: license.orderCode,
    licenseId: license._id,
    customerName: license.customerName,
    company: license.company,
    phone: license.phone,
    machineId: license.machineId,
    packageType: license.packageType,
    amount: license.amount,
    licenseKey: license.licenseKey,
    isRead: true
  });
}

async function notifyLicenseRenewed(license) {
  const expText = license.expireDate === 'PERPETUAL' ? 'Vĩnh viễn' : license.expireDate;
  return createNotification({
    type: 'LICENSE_RENEWED',
    title: `Đã gia hạn License (${license.orderCode})`,
    message: `Gia hạn bản quyền cho ${license.customerName} (${license.machineId}) -> Gói ${license.packageType}, hạn mới: ${expText}`,
    orderCode: license.orderCode,
    licenseId: license._id,
    customerName: license.customerName,
    company: license.company,
    phone: license.phone,
    machineId: license.machineId,
    packageType: license.packageType,
    amount: license.amount,
    licenseKey: license.licenseKey,
    isRead: true
  });
}

async function notifyLicenseRevoked(license) {
  return createNotification({
    type: 'LICENSE_REVOKED',
    title: `Đã thu hồi License (${license.orderCode})`,
    message: `Đã thu hồi quyền sử dụng bản quyền của ${license.customerName} (${license.machineId})`,
    orderCode: license.orderCode,
    licenseId: license._id,
    customerName: license.customerName,
    company: license.company,
    phone: license.phone,
    machineId: license.machineId,
    packageType: license.packageType,
    amount: license.amount,
    isRead: true
  });
}

module.exports = {
  createNotification,
  notifyNewOrder,
  notifyLicenseIssued,
  notifyLicenseRenewed,
  notifyLicenseRevoked
};
