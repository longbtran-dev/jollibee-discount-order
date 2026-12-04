/**
 * Các tính năng thông minh tăng chuyển đổi đơn hàng 100% Client-side (Zero Backend):
 * 1. Trạng thái giờ hoạt động Jollibee thông minh (09:00 – 21:00 Asia/Ho_Chi_Minh) cho cả Giao tận nơi & Ăn tại quán
 * 2. Chia sẻ Giỏ hàng nhóm qua Link gọn nhẹ (?cart=...) để bạn bè/văn phòng gom đơn đủ 200k Freeship
 * 3. Lưu & Đặt lại đơn cũ 1 chạm (Lịch sử 3 đơn gần nhất trên localStorage, tự đồng bộ giá mới nhất từ menu.json)
 */
import { createComboState } from './components/combo-modal.js?v=5.2';

export const RECENT_ORDERS_STORAGE_KEY = 'jb_recent_orders_v1';
export const MAX_RECENT_ORDERS = 3;

const VN_TIME_ZONE = 'Asia/Ho_Chi_Minh';
const OPEN_MINUTES = 9 * 60; // 09:00
const CLOSING_SOON_MINUTES = 20 * 60; // 20:00
const CLOSE_MINUTES = 21 * 60; // 21:00

const vnClockFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: VN_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

const vnStampFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: VN_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

/**
 * Xác định trạng thái mở cửa hiện tại của hệ thống Jollibee (09:00 – 21:00 giờ Việt Nam)
 * @param {Date} [now=new Date()]
 */
export function getStoreOperatingStatus(now = new Date()) {
  const [hourStr, minStr] = vnClockFormatter.format(now).split(':');
  const hour = Number(hourStr) || 0;
  const minute = Number(minStr) || 0;
  const totalMinutes = hour * 60 + minute;
  const currentTimeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  if (totalMinutes >= OPEN_MINUTES && totalMinutes <= CLOSING_SOON_MINUTES) {
    return {
      state: 'open',
      isOpen: true,
      isClosingSoon: false,
      isAfterHours: false,
      currentTimeLabel,
      badgeText: 'Đang mở nhận đơn (09:00 – 21:00)',
      shortBadgeText: 'Đang mở 09:00–21:00',
      deliveryHint: ''
    };
  }

  if (totalMinutes > CLOSING_SOON_MINUTES && totalMinutes < CLOSE_MINUTES) {
    return {
      state: 'closing_soon',
      isOpen: true,
      isClosingSoon: true,
      isAfterHours: false,
      currentTimeLabel,
      badgeText: 'Sắp đóng quầy 21:00 • Chốt đơn ngay!',
      shortBadgeText: 'Sắp đóng 21:00',
      deliveryHint: 'Lưu ý: Quầy Jollibee đóng lúc 21:00, bạn hãy gửi đơn ngay để kịp chuẩn bị món nóng giòn nhé!'
    };
  }

  const isEarlyMorning = totalMinutes < OPEN_MINUTES;
  return {
    state: 'closed',
    isOpen: false,
    isClosingSoon: false,
    isAfterHours: true,
    currentTimeLabel,
    badgeText: isEarlyMorning
      ? 'Mở cửa 09:00 • Đang nhận đơn đặt trước'
      : 'Ngoài giờ (09:00–21:00) • Nhận đặt trước sáng mai',
    shortBadgeText: 'Nhận đặt trước (Mở 09:00)',
    deliveryHint: isEarlyMorning
      ? 'Hiện trước giờ mở cửa Jollibee (09:00 – 21:00). Bạn cứ sao chép gửi đơn đặt trước, đúng 09:00 shop sẽ lên đơn giao nóng giòn ngay!'
      : 'Hiện ngoài giờ hoạt động Jollibee (09:00 – 21:00). Bạn vẫn có thể sao chép gửi đơn đặt trước cho ngày mai (ghi thêm giờ muốn nhận vào ô Ghi chú nhé)!'
  };
}

/**
 * Mã hóa danh sách món trong giỏ thành chuỗi tham số URL siêu gọn an toàn cho Zalo / Messenger
 * Định dạng: <productId>*<qty>~<optId1>.<optId2>_<productId2>...
 * @param {Array} items
 * @returns {string}
 */
export function encodeSharedCartParam(items = []) {
  if (!Array.isArray(items) || items.length === 0) return '';

  const segments = [];
  for (const item of items.slice(0, 25)) {
    if (!item) continue;
    const rawPid = String(item.productId ?? '').replace(/[^A-Za-z0-9-]/g, '');
    if (!rawPid) continue;

    const qty = Math.min(50, Math.max(1, Math.floor(Number(item.quantity) || 1)));
    const optIds = Array.isArray(item.selectedOptions)
      ? item.selectedOptions
          .map(o => String(o?.option_id ?? '').replace(/[^A-Za-z0-9_-]/g, ''))
          .filter(id => id && !id.startsWith('none_'))
      : [];

    let token = qty > 1 ? `${rawPid}*${qty}` : rawPid;
    if (optIds.length > 0) {
      token += `~${optIds.join('.')}`;
    }
    segments.push(token);
  }

  return segments.join('_');
}

/**
 * Giải mã chuỗi tham số ?cart=... và đối chiếu an toàn 100% với productMap từ data/menu.json
 * @param {string} rawParam
 * @param {Map<string, object>} productMap
 * @returns {Array<{ product: object, selectedOptions: Array, quantity: number }>}
 */
export function decodeSharedCartParam(rawParam, productMap) {
  if (!rawParam || typeof rawParam !== 'string' || !productMap || typeof productMap.get !== 'function') {
    return [];
  }

  const trimmed = rawParam.trim();
  if (!trimmed || trimmed.length > 1200) return [];

  const entries = [];
  const rawSegments = trimmed.split('_').filter(Boolean).slice(0, 25);

  for (const seg of rawSegments) {
    const [headPart, optsPart = ''] = seg.split('~');
    if (!headPart) continue;

    const [pidRaw, qtyRaw] = headPart.split('*');
    const pid = String(pidRaw || '').trim();
    if (!pid) continue;

    const product = productMap.get(pid);
    if (!product) continue;

    const quantity = Math.min(50, Math.max(1, Math.floor(Number(qtyRaw) || 1)));
    let selectedOptions = [];

    if (product.is_combo) {
      const optIds = optsPart
        ? optsPart.split('.').map(s => s.trim()).filter(Boolean)
        : [];
      const presets = optIds.map(id => ({ option_id: id }));
      const comboState = createComboState(product, presets.length > 0 ? presets : null);
      selectedOptions = comboState.getSelectedList();
    }

    entries.push({ product, selectedOptions, quantity });
  }

  return entries;
}

/**
 * Tạo đường dẫn chia sẻ giỏ hàng đầy đủ dựa trên URL hiện tại của trang
 * @param {Array} items
 * @param {string} [baseHref]
 * @returns {string}
 */
export function buildSharedCartUrl(items = [], baseHref = '') {
  const encoded = encodeSharedCartParam(items);
  const fallbackBase =
    baseHref ||
    (typeof window !== 'undefined' && window.location?.href) ||
    'https://jollibee-discount-order.vercel.app/';

  try {
    const url = new URL(fallbackBase);
    url.hash = '';
    if (encoded) {
      url.search = `?cart=${encodeURIComponent(encoded)
        .replace(/%2A/gi, '*')
        .replace(/%7E/gi, '~')
        .replace(/%2E/gi, '.')}`;
    } else {
      url.searchParams.delete('cart');
    }
    return url.toString();
  } catch {
    return encoded ? `${fallbackBase.split('?')[0]}?cart=${encoded}` : fallbackBase;
  }
}

/**
 * Đọc danh sách tối đa 3 đơn hàng đã sao chép gần nhất từ localStorage
 * @returns {Array}
 */
export function getRecentOrders() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        entry =>
          entry &&
          typeof entry === 'object' &&
          typeof entry.id === 'string' &&
          typeof entry.summaryTitle === 'string' &&
          Array.isArray(entry.items) &&
          entry.items.length > 0
      )
      .slice(0, MAX_RECENT_ORDERS);
  } catch {
    return [];
  }
}

/**
 * Lưu bản ghi đơn hàng vừa chốt vào lịch sử đặt lại nhanh (tối đa 3 đơn, tự gộp nếu trùng hệt món)
 */
export function saveRecentOrderSnapshot(items = [], orderType = null, pricing = {}, now = new Date()) {
  if (typeof localStorage === 'undefined' || !Array.isArray(items) || items.length === 0) return null;

  const compactItems = items
    .map(item => ({
      productId: String(item.productId ?? ''),
      name: String(item.name ?? ''),
      quantity: Math.min(50, Math.max(1, Math.floor(Number(item.quantity) || 1))),
      optionIds: Array.isArray(item.selectedOptions)
        ? item.selectedOptions
            .map(o => String(o?.option_id ?? ''))
            .filter(id => id && !id.startsWith('none_'))
        : []
    }))
    .filter(it => it.productId && it.name);

  if (compactItems.length === 0) return null;

  const totalItemCount = compactItems.reduce((s, it) => s + it.quantity, 0);
  const firstItem = compactItems[0];
  const firstLabel = firstItem.quantity > 1 ? `${firstItem.name} (x${firstItem.quantity})` : firstItem.name;
  const summaryTitle =
    compactItems.length > 1
      ? `${firstLabel} + ${compactItems.length - 1} món khác`
      : firstLabel;

  const signature = `${orderType || 'any'}::${encodeSharedCartParam(items)}`;
  const rawParts = vnStampFormatter.format(now).split(', ');
  const savedAtLabel = rawParts.length === 2 ? `${rawParts[1]} • ${rawParts[0]}` : vnStampFormatter.format(now);

  const snapshot = {
    id: `ord_${now.getTime()}`,
    signature,
    savedAtLabel,
    orderType: orderType === 'delivery' || orderType === 'dinein' ? orderType : null,
    totalItemCount,
    finalTotal: Number(pricing?.finalTotal) || 0,
    summaryTitle,
    items: compactItems
  };

  const existing = getRecentOrders().filter(old => old.signature !== signature);
  const updated = [snapshot, ...existing].slice(0, MAX_RECENT_ORDERS);

  try {
    localStorage.setItem(RECENT_ORDERS_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Không thể lưu lịch sử đơn gần đây:', e);
  }

  return snapshot;
}

/**
 * Nạp lại một đơn hàng cũ vào giỏ hàng hiện tại (tự động đồng bộ giá & tùy chọn mới nhất từ productMap)
 */
export function applyRecentOrderToCart(orderEntry, cart, productMap, { replace = true } = {}) {
  if (!orderEntry || !Array.isArray(orderEntry.items) || !cart || !productMap) {
    return { addedCount: 0, orderType: null };
  }

  const validEntries = [];
  for (const savedItem of orderEntry.items) {
    const prod = productMap.get(String(savedItem.productId));
    if (!prod) continue;

    const quantity = Math.min(50, Math.max(1, Math.floor(Number(savedItem.quantity) || 1)));
    let selectedOptions = [];
    if (prod.is_combo) {
      const optIds = Array.isArray(savedItem.optionIds) ? savedItem.optionIds : [];
      const presets = optIds.map(id => ({ option_id: String(id) }));
      const comboState = createComboState(prod, presets.length > 0 ? presets : null);
      selectedOptions = comboState.getSelectedList();
    }
    validEntries.push({ product: prod, selectedOptions, quantity });
  }

  if (validEntries.length === 0) {
    return { addedCount: 0, orderType: null };
  }

  if (replace) {
    cart.clear();
  }

  let addedCount = 0;
  for (const entry of validEntries) {
    cart.addItem(entry.product, entry.selectedOptions, entry.quantity);
    addedCount += entry.quantity;
  }

  return {
    addedCount,
    orderType: orderEntry.orderType || null
  };
}
