/**
 * Module phản hồi giao diện tập trung (UI Feedback):
 * - Toast thông báo chuẩn A11y (role="status", aria-live="polite")
 * - Undo Toast kèm nút Hoàn tác
 * - Confirm Dialog & Copy Fallback Modal tích hợp ngăn xếp Modal Stack & Focus Trap
 */
import { escapeHtml, registerOpenModal, unregisterOpenModal, trapFocusInModal } from '../utils.js';
import {
  IconCheck,
  IconCheckCircle,
  IconAlertCircle,
  IconAlertTriangle,
  IconSparkles,
  IconTrash,
  IconCopy,
  IconX,
  IconRotateCcw,
  IconZalo,
  IconFacebook,
  IconShare2,
  IconHelpCircle
} from '../icons.js?v=6.0';

/**
 * Hiển thị thông báo Toast nhỏ gọn, tự đóng và đạt chuẩn A11y
 * @param {string} message
 * @param {'info' | 'success' | 'warning' | 'error'} [type='info']
 */
export function showToast(message, type = 'info') {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;
  const existing = typeof document.getElementById === 'function' ? document.getElementById('cart-toast') : null;
  if (existing) existing.remove();
  const undoExisting = typeof document.getElementById === 'function' ? document.getElementById('global-undo-toast') : null;
  if (undoExisting) undoExisting.remove();

  const toast = document.createElement('div');
  toast.id = 'cart-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  let iconSvg = IconCheckCircle('w-4 h-4 text-emerald-400');
  let borderClass = 'border-emerald-500/30';
  const bgBadge = 'bg-gray-950/95';

  if (type === 'warning') {
    iconSvg = IconAlertTriangle('w-4 h-4 text-amber-400');
    borderClass = 'border-amber-500/40';
  } else if (type === 'error') {
    iconSvg = IconAlertCircle('w-4 h-4 text-red-400');
    borderClass = 'border-red-500/40';
  } else if (type === 'success') {
    iconSvg = IconCheckCircle('w-4 h-4 text-emerald-400');
    borderClass = 'border-emerald-500/30';
  } else if (type === 'info') {
    iconSvg = IconSparkles('w-4 h-4 text-sky-400');
    borderClass = 'border-sky-500/30';
  }

  toast.className = `fixed top-[max(1rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[200] max-w-[92vw] sm:max-w-md ${bgBadge} text-white px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl text-xs sm:text-sm font-semibold shadow-2xl flex items-center gap-2.5 border ${borderClass} animate-toast-in cursor-pointer select-none`;
  toast.innerHTML = `
    <span class="flex-shrink-0 flex items-center">${iconSvg}</span>
    <span class="leading-snug break-words flex-1">${escapeHtml(message)}</span>
  `;
  document.body.appendChild(toast);

  let isDismissed = false;
  const dismiss = () => {
    if (isDismissed) return;
    isDismissed = true;
    toast.classList.add('opacity-0', 'transition-opacity', 'duration-200');
    setTimeout(() => toast.remove(), 200);
  };

  toast.addEventListener('click', dismiss);
  setTimeout(dismiss, 3500);
}

/**
 * Hiển thị Toast kèm nút Hoàn tác (Undo) khi thêm món vào giỏ
 * @param {string} message
 * @param {Function} onUndo
 */
export function showUndoToast(message, onUndo) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;

  const existing = typeof document.getElementById === 'function' ? document.getElementById('global-undo-toast') : null;
  if (existing) existing.remove();
  const statusExisting = typeof document.getElementById === 'function' ? document.getElementById('cart-toast') : null;
  if (statusExisting) statusExisting.remove();

  const toast = document.createElement('div');
  toast.id = 'global-undo-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.className = 'fixed top-[max(1.25rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[180] bg-gray-950 text-white font-medium text-xs sm:text-sm px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10 animate-toast-in';
  toast.innerHTML = `
    <span class="text-green-400 flex items-center flex-shrink-0">${IconCheck('w-4 h-4')}</span>
    <span class="truncate max-w-[170px] sm:max-w-[260px]">${escapeHtml(message)}</span>
    <button type="button" id="btn-toast-undo" class="ml-1 bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-xs px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-xl flex items-center gap-1 active:scale-95 transition shadow-sm flex-shrink-0">
      ${IconRotateCcw('w-3.5 h-3.5')}
      <span>Hoàn tác</span>
    </button>
  `;
  document.body.appendChild(toast);

  let isDismissed = false;
  const dismiss = () => {
    if (isDismissed) return;
    isDismissed = true;
    toast.classList.add('opacity-0', 'transition-opacity', 'duration-300');
    setTimeout(() => toast.remove(), 300);
  };

  const timer = setTimeout(dismiss, 4000);

  toast.querySelector('#btn-toast-undo')?.addEventListener('click', () => {
    clearTimeout(timer);
    dismiss();
    if (typeof onUndo === 'function') {
      onUndo();
    }
  });
}

/**
 * Hộp thoại xác nhận nội bộ tích hợp Modal Stack & Focus Trap (thay thế confirm() của trình duyệt)
 */
export function showConfirmDialog({ title, message, confirmText = 'Xác nhận xóa', cancelText = 'Hủy', onConfirm, onCancel }) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    if (typeof onConfirm === 'function') onConfirm();
    return;
  }

  const existing = document.getElementById('app-confirm-dialog');
  if (existing) {
    unregisterOpenModal('confirm-dialog');
    existing.remove();
  }

  const dialog = document.createElement('div');
  dialog.id = 'app-confirm-dialog';
  dialog.className = 'fixed inset-0 z-[150] flex items-center justify-center px-4 py-[max(0.75rem,env(safe-area-inset-top))] bg-black/60 animate-backdrop';
  dialog.setAttribute('role', 'alertdialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'confirm-dialog-title');
  dialog.setAttribute('aria-describedby', 'confirm-dialog-desc');

  dialog.innerHTML = `
    <div id="app-confirm-dialog-panel" class="bg-white rounded-3xl max-w-sm w-full max-h-full overflow-y-auto p-6 text-center shadow-2xl space-y-4 border border-gray-100 animate-modal-panel">
      <div class="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shadow-inner">
        ${IconTrash('w-7 h-7')}
      </div>
      <div class="space-y-1.5">
        <h4 id="confirm-dialog-title" class="text-base sm:text-lg font-black text-gray-900">${escapeHtml(title)}</h4>
        <p id="confirm-dialog-desc" class="text-xs sm:text-sm text-gray-600 leading-relaxed">${escapeHtml(message)}</p>
      </div>
      <div class="flex items-center gap-2.5 pt-2">
        <button type="button" id="btn-dialog-cancel" class="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-700 font-bold text-xs sm:text-sm transition active:scale-95">
          ${escapeHtml(cancelText)}
        </button>
        <button type="button" id="btn-dialog-confirm" class="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-red-200 transition active:scale-95">
          ${escapeHtml(confirmText)}
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);
  const panelEl = dialog.querySelector('#app-confirm-dialog-panel');
  const releaseFocusTrap = trapFocusInModal(panelEl || dialog);

  let isClosed = false;
  const close = () => {
    if (isClosed) return;
    isClosed = true;
    unregisterOpenModal('confirm-dialog');
    releaseFocusTrap();
    dialog.classList.add('opacity-0', 'transition-opacity', 'duration-150');
    setTimeout(() => dialog.remove(), 150);
  };

  registerOpenModal('confirm-dialog', close);

  dialog.querySelector('#btn-dialog-cancel')?.addEventListener('click', () => {
    close();
    if (typeof onCancel === 'function') onCancel();
  });

  let isMouseDownOnBackdrop = false;
  dialog.addEventListener('mousedown', (e) => {
    isMouseDownOnBackdrop = (e.target === dialog);
  });
  dialog.addEventListener('touchstart', (e) => {
    isMouseDownOnBackdrop = (e.target === dialog);
  }, { passive: true });
  dialog.addEventListener('click', (e) => {
    if (isMouseDownOnBackdrop && e.target === dialog) close();
    isMouseDownOnBackdrop = false;
  });

  dialog.querySelector('#btn-dialog-confirm')?.addEventListener('click', () => {
    close();
    if (typeof onConfirm === 'function') onConfirm();
  });
}

/**
 * Modal sao chép thủ công tích hợp Modal Stack & Focus Trap (thay thế prompt() của trình duyệt)
 */
export function showCopyFallbackModal(orderText, notifyFn = showToast) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;

  const existing = document.getElementById('app-copy-modal');
  if (existing) {
    unregisterOpenModal('copy-modal');
    existing.remove();
  }

  const modal = document.createElement('div');
  modal.id = 'app-copy-modal';
  modal.className = 'fixed inset-0 z-[150] flex items-center justify-center px-4 py-[max(0.75rem,env(safe-area-inset-top))] bg-black/60 animate-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'copy-modal-title');

  modal.innerHTML = `
    <div id="app-copy-modal-panel" class="bg-white rounded-3xl max-w-md w-full max-h-full overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-3.5 border border-gray-100 animate-modal-panel">
      <div class="flex items-center justify-between pb-2 border-b border-gray-100">
        <div id="copy-modal-title" class="flex items-center gap-2 text-gray-900 font-extrabold text-sm sm:text-base">
          <span class="text-amber-500 flex items-center">${IconCopy('w-5 h-5')}</span>
          <span>Sao Chép Nội Dung Đơn Hàng</span>
        </div>
        <button type="button" id="btn-close-copy-modal" aria-label="Đóng hộp thoại sao chép" class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 border border-gray-300 flex items-center justify-center text-gray-700 transition flex-shrink-0 active:scale-95">
          ${IconX('w-4 h-4')}
        </button>
      </div>
      <p class="text-xs text-gray-600 leading-snug">
        Vui lòng sao chép toàn bộ nội dung bên dưới để gửi qua Zalo hoặc Facebook Messenger:
      </p>
      <textarea id="copy-modal-textarea" aria-label="Nội dung đơn hàng" readonly class="w-full h-48 p-3 text-xs bg-gray-50 border border-gray-200 rounded-xl font-mono text-gray-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-red-500 select-all resize-none">${escapeHtml(orderText)}</textarea>
      <div class="flex gap-2 pt-1">
        <button type="button" id="btn-select-all-copy" class="flex-1 py-2.5 px-4 bg-[#d71920] hover:bg-[#b81218] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition active:scale-95 flex items-center justify-center gap-1.5">
          ${IconCopy('w-4 h-4')}
          <span>Chọn Tất Cả & Sao Chép</span>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  const panelEl = modal.querySelector('#app-copy-modal-panel');
  const releaseFocusTrap = trapFocusInModal(panelEl || modal, { autoFocus: false });

  const textarea = modal.querySelector('#copy-modal-textarea');
  if (textarea) {
    setTimeout(() => {
      textarea.focus();
      textarea.select();
    }, 80);
  }

  let isClosed = false;
  const close = () => {
    if (isClosed) return;
    isClosed = true;
    unregisterOpenModal('copy-modal');
    releaseFocusTrap();
    modal.classList.add('opacity-0', 'transition-opacity', 'duration-150');
    setTimeout(() => modal.remove(), 150);
  };

  registerOpenModal('copy-modal', close);

  modal.querySelector('#btn-close-copy-modal')?.addEventListener('click', close);

  let isMouseDownOnBackdrop = false;
  modal.addEventListener('mousedown', (e) => {
    isMouseDownOnBackdrop = (e.target === modal);
  });
  modal.addEventListener('touchstart', (e) => {
    isMouseDownOnBackdrop = (e.target === modal);
  }, { passive: true });
  modal.addEventListener('click', (e) => {
    if (isMouseDownOnBackdrop && e.target === modal) close();
    isMouseDownOnBackdrop = false;
  });

  modal.querySelector('#btn-select-all-copy')?.addEventListener('click', () => {
    if (textarea) {
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
        if (typeof notifyFn === 'function') notifyFn('Đã sao chép toàn bộ nội dung đơn!', 'success');
      } catch {
        if (typeof notifyFn === 'function') notifyFn('Vui lòng nhấn giữ nội dung và chọn Sao Chép', 'info');
      }
    }
  });
}

/**
 * Hộp thoại điều hướng nhanh sang Zalo / Facebook ngay sau khi khách sao chép đơn thành công
 */
export function showOrderCopiedModal({ zaloLink = 'https://zalo.me/0985194873', facebookUrl = 'https://www.facebook.com/trnblng', hotline = '0985194873' } = {}) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;

  const existing = typeof document.getElementById === 'function' ? document.getElementById('app-order-copied-modal') : null;
  if (existing) {
    unregisterOpenModal('order-copied-modal');
    existing.remove();
  }

  const modal = document.createElement('div');
  modal.id = 'app-order-copied-modal';
  modal.className = 'fixed inset-0 z-[160] flex items-center justify-center px-4 py-[max(0.75rem,env(safe-area-inset-top))] bg-black/60 animate-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'order-copied-title');

  modal.innerHTML = `
    <div id="app-order-copied-panel" class="bg-white rounded-3xl max-w-sm w-full max-h-full overflow-y-auto p-5 sm:p-6 text-center shadow-2xl space-y-4 border border-gray-100 animate-modal-panel">
      <div class="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner">
        ${IconCheckCircle('w-8 h-8')}
      </div>
      <div class="space-y-1">
        <h4 id="order-copied-title" class="text-base sm:text-lg font-black text-gray-900">Đã Sao Chép Đơn Thành Công!</h4>
        <p class="text-xs text-gray-600 leading-relaxed">
          Bấm mở <b>Zalo</b> hoặc <b>Facebook</b> của shop bên dưới, sau đó <b>Dán (Paste)</b> nội dung vừa sao chép để chốt đơn ngay nhé!
        </p>
      </div>
      <div class="space-y-2.5 pt-1">
        <a href="${escapeHtml(zaloLink)}" target="_blank" rel="noopener noreferrer"
          class="w-full py-3 px-4 rounded-xl bg-[#0068FF] hover:bg-[#0057d9] text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-95">
          ${IconZalo('w-5 h-5 flex-shrink-0 rounded-[5px] bg-white p-0.5')}
          <span>Mở Zalo Shop (${escapeHtml(hotline)})</span>
        </a>
        <a href="${escapeHtml(facebookUrl)}" target="_blank" rel="noopener noreferrer"
          class="w-full py-3 px-4 rounded-xl bg-[#1877F2] hover:bg-[#1464cc] text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-95">
          ${IconFacebook('w-4 h-4')}
          <span>Mở Facebook Shop Gửi Đơn</span>
        </a>
        <button type="button" id="btn-close-order-copied" class="w-full py-2 px-4 rounded-xl text-gray-500 hover:text-gray-800 hover:bg-gray-100 font-bold text-xs transition">
          Đóng lại
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  const panelEl = modal.querySelector?.('#app-order-copied-panel') || null;
  const releaseFocusTrap = trapFocusInModal(panelEl || modal);

  let isClosed = false;
  const close = () => {
    if (isClosed) return;
    isClosed = true;
    unregisterOpenModal('order-copied-modal');
    releaseFocusTrap();
    modal.classList?.add('opacity-0', 'transition-opacity', 'duration-150');
    setTimeout(() => modal.remove?.(), 150);
  };

  registerOpenModal('order-copied-modal', close);

  modal.querySelector?.('#btn-close-order-copied')?.addEventListener('click', close);

  let isDownOnBackdrop = false;
  modal.addEventListener?.('mousedown', (e) => { isDownOnBackdrop = e.target === modal; });
  modal.addEventListener?.('touchstart', (e) => { isDownOnBackdrop = e.target === modal; }, { passive: true });
  modal.addEventListener?.('click', (e) => {
    if (isDownOnBackdrop && e.target === modal) close();
    isDownOnBackdrop = false;
  });
}

/**
 * Hộp thoại Hướng Dẫn Cách Dùng "Link Gom Đơn Nhóm" (?cart=...) tích hợp LIFO Modal Stack & Focus Trap
 */
export function showGroupOrderGuideModal({ hasItemsInCart = false, onCopyShareLink = null } = {}) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;

  const existing = typeof document.getElementById === 'function' ? document.getElementById('app-group-order-guide-modal') : null;
  if (existing) {
    unregisterOpenModal('group-order-guide');
    existing.remove();
  }

  const modal = document.createElement('div');
  modal.id = 'app-group-order-guide-modal';
  modal.className = 'fixed inset-0 z-[165] flex items-end sm:items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-4 bg-black/60 animate-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'group-order-guide-title');

  modal.innerHTML = `
    <div id="app-group-order-guide-panel" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-full flex flex-col overflow-hidden shadow-2xl border border-gray-100 animate-modal-panel transform-gpu">
      <!-- Header -->
      <div class="flex items-center justify-between px-4 py-3.5 bg-[#d71920] text-white flex-shrink-0 border-b border-red-700/60">
        <div class="flex items-center gap-2 min-w-0 pr-2">
          <span class="w-7 h-7 rounded-xl bg-[#ffc72c] text-gray-950 flex items-center justify-center flex-shrink-0 shadow-xs">
            ${IconShare2('w-4 h-4')}
          </span>
          <h4 id="group-order-guide-title" class="font-extrabold text-sm sm:text-base truncate">
            Cách Dùng "Link Gom Đơn" Nhóm
          </h4>
        </div>
        <button type="button" id="btn-close-group-guide" aria-label="Đóng hướng dẫn gom đơn nhóm"
          class="w-9 h-9 rounded-full bg-black/25 hover:bg-black/40 border border-white/45 flex items-center justify-center text-white transition flex-shrink-0 active:scale-95 shadow-xs">
          ${IconX('w-4 h-4')}
        </button>
      </div>

      <!-- Body -->
      <div class="p-4 space-y-3 overflow-y-auto flex-1 min-h-0 overscroll-contain">
        <div class="p-3 rounded-2xl bg-amber-50 border border-amber-200/90 text-xs text-amber-950 leading-relaxed flex items-start gap-2.5">
          <span class="text-[#d71920] flex-shrink-0 mt-0.5">${IconSparkles('w-4 h-4')}</span>
          <div>
            <b>Mẹo đặt chung siêu hời:</b> Rủ bạn bè, người thân hoặc đồng nghiệp gom chung đơn đạt <b>200k (Giảm 30k + FREESHIP)</b>, <b>300k (Giảm 45k + FREESHIP)</b>!
          </div>
        </div>

        <div class="space-y-2.5">
          <div class="p-3 rounded-2xl bg-gray-50 border border-gray-200/90 flex items-start gap-2.5">
            <span class="w-6 h-6 rounded-full bg-[#d71920] text-white font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
            <div class="text-xs text-gray-700 leading-relaxed">
              <b class="text-gray-900">Chọn món của bạn trước:</b> Thêm món hoặc Combo của bạn vào giỏ, rồi bấm nút <b class="text-[#d71920]">Link gom đơn</b> để chép đường dẫn giỏ hàng.
            </div>
          </div>

          <div class="p-3 rounded-2xl bg-gray-50 border border-gray-200/90 flex items-start gap-2.5">
            <span class="w-6 h-6 rounded-full bg-[#d71920] text-white font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
            <div class="text-xs text-gray-700 leading-relaxed">
              <b class="text-gray-900">Gửi link qua Zalo / Messenger:</b> Bạn bè mở link sẽ <b>thấy sẵn các món bạn đã chọn</b> trong giỏ (nếu giỏ của bạn ấy đang có món thì web sẽ hỏi <i>Gộp thêm</i> hay <i>Thay mới</i>).
            </div>
          </div>

          <div class="p-3 rounded-2xl bg-gray-50 border border-gray-200/90 flex items-start gap-2.5">
            <span class="w-6 h-6 rounded-full bg-[#d71920] text-white font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
            <div class="text-xs text-gray-700 leading-relaxed">
              <b class="text-gray-900">Chọn thêm món & chuyền tiếp:</b> Bạn bè chọn thêm món của mình. Nếu nhóm đông người, người vừa chọn xong chỉ cần bấm lại <b class="text-[#d71920]">Link gom đơn</b> để gửi link mới nhất cho người tiếp theo!
            </div>
          </div>

          <div class="p-3 rounded-2xl bg-gray-50 border border-gray-200/90 flex items-start gap-2.5">
            <span class="w-6 h-6 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
            <div class="text-xs text-gray-700 leading-relaxed">
              <b class="text-gray-900">Người cuối chốt đơn gửi Shop:</b> Khi cả nhóm đã đủ món, người đại diện điền Họ Tên, SĐT, Địa chỉ rồi bấm <b class="text-[#d71920]">Sao Chép Đơn</b> gửi Zalo <b>0985194873</b> là xong!
            </div>
          </div>
        </div>

        <div class="px-3 py-2 rounded-xl bg-blue-50/80 border border-blue-200/80 text-[11px] text-blue-950 font-semibold leading-snug flex items-start gap-2">
          <span class="text-blue-600 flex-shrink-0 mt-0.5">${IconHelpCircle('w-3.5 h-3.5')}</span>
          <span><b>Lưu ý nhỏ:</b> Sau mỗi lần thêm hoặc bớt món, hãy bấm lại nút <b>Link gom đơn</b> để lấy đường dẫn cập nhật mới nhất nhé!</span>
        </div>
      </div>

      <!-- Footer -->
      <div class="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-4 bg-white border-t border-gray-100 flex items-center gap-2 flex-shrink-0">
        ${hasItemsInCart && typeof onCopyShareLink === 'function' ? `
          <button type="button" id="btn-dismiss-group-guide"
            class="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-700 font-bold text-xs transition active:scale-95">
            Đóng
          </button>
          <button type="button" id="btn-copy-from-group-guide"
            class="flex-1 py-2.5 px-4 rounded-xl bg-[#d71920] hover:bg-[#b81218] text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 transition active:scale-95">
            ${IconShare2('w-4 h-4')}
            <span>Sao Chép Link Gom Đơn Ngay</span>
          </button>
        ` : `
          <button type="button" id="btn-dismiss-group-guide"
            class="w-full py-2.5 px-4 rounded-xl bg-[#d71920] hover:bg-[#b81218] text-white font-extrabold text-xs sm:text-sm shadow-md transition active:scale-95">
            Đã hiểu — Bắt đầu gom đơn ngay!
          </button>
        `}
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  const panelEl = modal.querySelector('#app-group-order-guide-panel');
  const releaseFocusTrap = trapFocusInModal(panelEl || modal);

  let isClosed = false;
  const close = () => {
    if (isClosed) return;
    isClosed = true;
    unregisterOpenModal('group-order-guide');
    releaseFocusTrap();
    modal.classList.add('opacity-0', 'transition-opacity', 'duration-150');
    setTimeout(() => modal.remove(), 150);
  };

  registerOpenModal('group-order-guide', close);

  modal.querySelector('#btn-close-group-guide')?.addEventListener('click', close);
  modal.querySelector('#btn-dismiss-group-guide')?.addEventListener('click', close);
  modal.querySelector('#btn-copy-from-group-guide')?.addEventListener('click', () => {
    close();
    if (typeof onCopyShareLink === 'function') {
      onCopyShareLink();
    }
  });

  let isMouseDownOnBackdrop = false;
  modal.addEventListener('mousedown', (e) => {
    isMouseDownOnBackdrop = (e.target === modal);
  });
  modal.addEventListener('touchstart', (e) => {
    isMouseDownOnBackdrop = (e.target === modal);
  }, { passive: true });
  modal.addEventListener('click', (e) => {
    if (isMouseDownOnBackdrop && e.target === modal) close();
    isMouseDownOnBackdrop = false;
  });
}
