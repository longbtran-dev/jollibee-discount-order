/**
 * Các hàm tiện ích hỗ trợ an toàn, A11y và tương thích trình duyệt
 */

/**
 * Ảnh dự phòng SVG nội tuyến siêu nhẹ (0 HTTP request, mã hóa %22 không chứa dấu nháy đơn/kép thô để an toàn tuyệt đối trong mọi thuộc tính HTML)
 */
export const FALLBACK_FOOD_IMAGE =
  'data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%22160%22%20height=%22160%22%20viewBox=%220%200%20160%20160%22%3E%3Crect%20width=%22160%22%20height=%22160%22%20rx=%2220%22%20fill=%22%23fffaf0%22/%3E%3Ctext%20x=%2250%25%22%20y=%2252%25%22%20dominant-baseline=%22middle%22%20text-anchor=%22middle%22%20font-family=%22sans-serif%22%20font-weight=%22800%22%20font-size=%2216%22%20fill=%22%23d71920%22%3EJollibee%3C/text%3E%3C/svg%3E';

/**
 * Mã hóa an toàn chuỗi văn bản chống tấn công XSS
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>"']/g, match => {
    switch (match) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      default: return match;
    }
  });
}

/**
 * Kiểm tra & làm sạch URL ảnh an toàn (chặn javascript: URI và thay thế khi rỗng)
 * @param {string} url
 * @returns {string}
 */
export function safeImageUrl(url) {
  if (!url || typeof url !== 'string') return FALLBACK_FOOD_IMAGE;
  const trimmed = url.trim();
  if (!trimmed) return FALLBACK_FOOD_IMAGE;
  if (/^(javascript:|vbscript:|data:(?!image\/))/i.test(trimmed)) {
    return FALLBACK_FOOD_IMAGE;
  }
  return escapeHtml(trimmed);
}

/**
 * Chuẩn hóa chuỗi tiếng Việt: bỏ dấu, chuyển đ -> d, quy đồng mỳ/mì phục vụ tìm kiếm thông minh
 * @param {string} str
 * @returns {string}
 */
export function normalizeVietnamese(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\bmy\b/g, 'mi')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Kiểm tra cài đặt giảm chuyển động (prefers-reduced-motion) của hệ điều hành
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
  } catch {
    return false;
  }
}

/**
 * Chuẩn hóa số điện thoại Việt Nam từ dạng quốc tế (+84, 84) hoặc có dấu cách/chấm/gạch ngang về dạng 10 số 0xxxxxxxxx
 * @param {string} phone
 * @returns {string}
 */
export function sanitizeVietnamesePhone(phone) {
  if (!phone) return '';
  let cleaned = String(phone).trim().replace(/[\s.\-()]/g, '');
  if (cleaned.startsWith('+840') && cleaned.length === 13) {
    cleaned = '0' + cleaned.slice(4);
  } else if (cleaned.startsWith('+84')) {
    cleaned = '0' + cleaned.slice(3);
  } else if (/^84[35789][0-9]{8}$/.test(cleaned)) {
    cleaned = '0' + cleaned.slice(2);
  }
  return cleaned;
}

/**
 * Kiểm tra định dạng số điện thoại di động Việt Nam (10 chữ số, bắt đầu bằng 03, 05, 07, 08, 09; hỗ trợ cả +84/dấu gạch)
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidVietnamesePhone(phone) {
  if (!phone) return false;
  const cleanPhone = sanitizeVietnamesePhone(phone);
  return /^(0)(3|5|7|8|9)[0-9]{8}$/.test(cleanPhone);
}

/**
 * Phản hồi xúc giác vi mô (Micro-Haptic) an toàn trên thiết bị di động có hỗ trợ
 * @param {number|number[]} [pattern=10]
 * @returns {boolean}
 */
export function triggerHaptic(pattern = 10) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
  try {
    return Boolean(navigator.vibrate(pattern));
  } catch {
    return false;
  }
}

const boundImageErrorDocs = new WeakSet();

/**
 * Đăng ký trình nghe lỗi tải ảnh toàn cục ở pha Capture (thay thế hoàn toàn inline onerror=... để tuân thủ CSP script-src-attr 'none')
 * @param {Document} [doc]
 */
export function bindGlobalImageFallback(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || typeof doc !== 'object' || typeof doc.addEventListener !== 'function') return;
  if (boundImageErrorDocs.has(doc)) return;
  boundImageErrorDocs.add(doc);

  doc.addEventListener('error', (e) => {
    const img = e?.target;
    if (!img || img.tagName !== 'IMG') return;
    if (img.dataset?.fallbackApplied === '1') return;
    if (img.dataset) img.dataset.fallbackApplied = '1';
    if (img.src !== FALLBACK_FOOD_IMAGE) {
      img.src = FALLBACK_FOOD_IMAGE;
    }
    img.classList?.add('is-loaded');
    img.parentElement?.classList?.remove('skeleton-shimmer');
  }, true);
}

/**
 * Hàm hạn chế tần suất gọi hàm (Debounce)
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
export function debounce(fn, delay = 200) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delay);
  };
}

// ============================================================================
// Quản lý tập trung ngăn xếp Modal (LIFO Modal Stack) & Khóa cuộn Body an toàn
// ============================================================================
let activeModalCount = 0;
const openModalStack = []; // [{ id: string, onEscape: Function, lockScroll: boolean }]
const focusTrapStack = []; // Ngăn xếp Focus Trap để chỉ lớp Modal trên cùng bắt phím Tab
let boundEscDoc = null;

function syncBodyOverflowClass() {
  if (typeof document === 'undefined' || !document.body || !document.body.classList) return;
  const lockingStackCount = openModalStack.filter(m => m.lockScroll !== false).length;
  if (activeModalCount + lockingStackCount > 0) {
    document.body.classList.add('overflow-hidden');
  } else {
    document.body.classList.remove('overflow-hidden');
  }
}

function handleGlobalEscape(e) {
  if (!e || e.key !== 'Escape' || openModalStack.length === 0) return;
  if (typeof e.preventDefault === 'function') e.preventDefault();
  if (typeof e.stopPropagation === 'function') e.stopPropagation();

  const topModal = openModalStack[openModalStack.length - 1];
  if (topModal && typeof topModal.onEscape === 'function') {
    topModal.onEscape();
  }
}

/**
 * Đăng ký một Modal vào ngăn xếp LIFO theo định danh duy nhất (chống cộng dồn khi chạm đúp)
 * và đảm bảo nhấn phím Escape chỉ đóng đúng Modal đang nằm trên đỉnh.
 * @param {string} id
 * @param {Function} [onEscape]
 * @param {object} [options]
 * @param {boolean} [options.lockScroll=true]
 */
export function registerOpenModal(id, onEscape, { lockScroll = true } = {}) {
  if (!id) return;
  const existingIdx = openModalStack.findIndex(m => m.id === id);
  if (existingIdx !== -1) {
    openModalStack.splice(existingIdx, 1);
  }
  openModalStack.push({ id, onEscape, lockScroll: lockScroll !== false });

  syncBodyOverflowClass();

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && boundEscDoc !== document) {
    if (boundEscDoc && typeof boundEscDoc.removeEventListener === 'function') {
      boundEscDoc.removeEventListener('keydown', handleGlobalEscape);
    }
    document.addEventListener('keydown', handleGlobalEscape);
    boundEscDoc = document;
  }
}

/**
 * Hủy đăng ký Modal khỏi ngăn xếp và chỉ mở lại cuộn trang khi toàn bộ Modal đã đóng
 * @param {string} id
 */
export function unregisterOpenModal(id) {
  const idx = openModalStack.findIndex(m => m.id === id);
  if (idx !== -1) {
    openModalStack.splice(idx, 1);
  }
  syncBodyOverflowClass();
}

/**
 * Khóa cuộn trang Body an toàn theo bộ đếm modal mở
 */
export function lockBodyScroll() {
  activeModalCount++;
  syncBodyOverflowClass();
}

/**
 * Mở khóa cuộn trang Body chỉ khi không còn bất kỳ modal nào active
 */
export function unlockBodyScroll() {
  activeModalCount = Math.max(0, activeModalCount - 1);
  syncBodyOverflowClass();
}

/**
 * Lấy tổng số lượng modal đang mở hiện tại
 */
export function getActiveModalCount() {
  return activeModalCount + openModalStack.length;
}

/**
 * Reset bộ đếm & ngăn xếp modal (hỗ trợ kiểm thử cô lập)
 */
export function resetActiveModalCount() {
  activeModalCount = 0;
  openModalStack.length = 0;
  focusTrapStack.length = 0;
  if (boundEscDoc && typeof boundEscDoc.removeEventListener === 'function') {
    boundEscDoc.removeEventListener('keydown', handleGlobalEscape);
  }
  boundEscDoc = null;
}

/**
 * Tiện ích bẫy tiêu điểm bàn phím (Focus Trap) bên trong Modal/Drawer theo ngăn xếp LIFO và khôi phục Focus khi đóng
 * @param {HTMLElement} modalEl
 * @param {object} [options]
 * @param {boolean} [options.autoFocus=true]
 * @returns {Function} Hàm dọn dẹp & trả lại Focus ban đầu
 */
export function trapFocusInModal(modalEl, { autoFocus = true } = {}) {
  if (
    typeof document === 'undefined' ||
    !modalEl ||
    typeof modalEl.querySelectorAll !== 'function' ||
    typeof modalEl.addEventListener !== 'function'
  ) {
    return () => {};
  }

  const targetDoc = document;
  const previousFocused = targetDoc.activeElement;
  const focusableSelector =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const getFocusable = () =>
    Array.from(modalEl.querySelectorAll(focusableSelector)).filter(el => {
      if (el.offsetParent !== null) return true;
      if (typeof el.getClientRects === 'function' && el.getClientRects().length > 0) return true;
      return false;
    });

  const trapEntry = { modalEl };
  focusTrapStack.push(trapEntry);

  if (autoFocus) {
    const initialList = getFocusable();
    if (initialList.length > 0 && typeof initialList[0].focus === 'function') {
      initialList[0].focus();
    }
  }

  const onKeyDown = (e) => {
    if (!e || e.key !== 'Tab' || e._focusTrapped) return;
    // Nếu có một lớp Modal khác vừa mở đè lên trên, nhường quyền bẫy phím Tab cho lớp trên cùng
    if (focusTrapStack.length > 0 && focusTrapStack[focusTrapStack.length - 1] !== trapEntry) {
      return;
    }

    const focusables = getFocusable();
    if (focusables.length === 0) return;

    e._focusTrapped = true;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const activeEl = targetDoc.activeElement;
    const isInside = typeof modalEl.contains === 'function'
      ? modalEl.contains(activeEl)
      : focusables.includes(activeEl);

    if (!isInside) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      const target = e.shiftKey ? last : first;
      if (typeof target.focus === 'function') target.focus();
      return;
    }

    if (e.shiftKey && activeEl === first) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (typeof last.focus === 'function') last.focus();
    } else if (!e.shiftKey && activeEl === last) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (typeof first.focus === 'function') first.focus();
    }
  };

  modalEl.addEventListener('keydown', onKeyDown);
  if (typeof targetDoc.addEventListener === 'function') {
    targetDoc.addEventListener('keydown', onKeyDown);
  }

  return () => {
    const idx = focusTrapStack.indexOf(trapEntry);
    if (idx !== -1) focusTrapStack.splice(idx, 1);

    if (typeof modalEl.removeEventListener === 'function') {
      modalEl.removeEventListener('keydown', onKeyDown);
    }
    if (typeof targetDoc.removeEventListener === 'function') {
      targetDoc.removeEventListener('keydown', onKeyDown);
    }
    if (previousFocused && typeof previousFocused.focus === 'function') {
      try {
        previousFocused.focus();
      } catch {
        // Bỏ qua nếu phần tử gốc không còn trong DOM
      }
    }
  };
}

/**
 * Sao chép văn bản vào bộ nhớ tạm với cơ chế Fallback tương thích unsecure HTTP
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && (typeof window === 'undefined' || window.isSecureContext)) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.warn('navigator.clipboard thất bại, chuyển sang fallback:', err);
    }
  }

  // Fallback qua textarea và document.execCommand
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return false;
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    textArea.style.top = '0';
    textArea.setAttribute('readonly', '');
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch (err) {
    console.error('execCommand copy thất bại:', err);
    return false;
  }
}

/**
 * Định dạng mô tả món ăn / combo: nếu có chứa dấu "+" thì tự động tách thành danh sách từng món xuống dòng rõ ràng
 * @param {string} description
 * @returns {string} Chuỗi HTML hiển thị
 */
export function formatDescriptionHtml(description) {
  if (!description) {
    return `<p class="text-xs text-gray-500 mt-1 leading-relaxed">Hương vị giòn rụm thơm ngon đặc trưng của Jollibee</p>`;
  }

  if (description.includes('+')) {
    const parts = description.split('+').map(s => s.trim()).filter(Boolean);
    if (parts.length > 1) {
      const itemsHtml = parts.map(part => `
        <li class="flex items-start gap-1.5 text-xs text-gray-800 font-semibold leading-snug">
          <span class="text-[#d71920] font-black text-xs leading-none mt-0.5" aria-hidden="true">•</span>
          <span class="break-words">${escapeHtml(part)}</span>
        </li>
      `).join('');

      return `
        <div class="mt-1.5 p-2 sm:p-2.5 bg-amber-50/70 rounded-xl border border-amber-200/60 shadow-sm">
          <div class="text-[10px] font-black uppercase tracking-wider text-amber-900 mb-1 flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full bg-[#d71920] flex-shrink-0" aria-hidden="true"></span>
            <span>Combo bao gồm:</span>
          </div>
          <ul class="space-y-1">
            ${itemsHtml}
          </ul>
        </div>
      `;
    }
  }

  return `<p class="text-xs text-gray-500 mt-1 leading-relaxed">${escapeHtml(description)}</p>`;
}
