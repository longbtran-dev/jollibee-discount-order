/**
 * Quản lý các hiệu ứng thị giác mượt mà & siêu nhẹ cho ứng dụng (chuẩn 60fps GPU):
 * 1. Nổ pháo giấy confetti (canvas-confetti) khi đạt mốc Freeship hoặc chốt đơn
 * 2. Hiệu ứng bay món ăn vào giỏ (Fly to Cart) & nảy giỏ hàng (Cart Bounce)
 * 3. Browser View Transitions API + Staggered Spring Reveal cho thẻ món (chuẩn Motion)
 * 4. Number Ticker (Số tiền cuộn mượt mà kiểu Magic UI)
 */
import { prefersReducedMotion, getActiveModalCount } from './utils.js';

let confettiInstance = null;
let activeViewTransition = null;

// Khởi tạo an toàn cho confetti
export function initConfetti() {
  if (typeof window === 'undefined') return null;
  if (window.confetti) {
    confettiInstance = window.confetti;
    return confettiInstance;
  }
  return null;
}

/**
 * Thực thi biến đổi DOM mượt mà qua Browser View Transitions API (nếu trình duyệt hỗ trợ),
 * tự động fallback đồng bộ tức thì trên trình duyệt cũ hoặc môi trường kiểm thử Node.js.
 * @param {() => void} mutateFn
 */
export function runViewTransition(mutateFn) {
  if (typeof mutateFn !== 'function') return;

  // Tuyệt đối không gọi startViewTransition khi đang có Modal/Drawer mở để tránh lỗi lớp phủ Top-Layer trên iOS Safari/Chrome
  const canUseVT =
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !document.hidden &&
    getActiveModalCount() === 0 &&
    !prefersReducedMotion();

  if (!canUseVT) {
    mutateFn();
    return;
  }

  try {
    if (activeViewTransition && typeof activeViewTransition.skipTransition === 'function') {
      activeViewTransition.skipTransition();
    }
    const vt = document.startViewTransition(() => {
      mutateFn();
    });
    activeViewTransition = vt;
    vt?.finished
      ?.catch(() => {})
      ?.finally(() => {
        if (activeViewTransition === vt) {
          activeViewTransition = null;
        }
      });
  } catch {
    mutateFn();
  }
}

/**
 * Tạo hiệu ứng xuất hiện lệch nhịp lò xo nhẹ (Staggered Spring Reveal) cho tối đa N thẻ đầu tiên trong vùng nhìn thấy
 * @param {HTMLElement | null} container
 * @param {string} [selector='.product-card']
 * @param {number} [maxItems=8]
 */
export function staggerAnimateCards(container, selector = '.product-card', maxItems = 8) {
  if (!container || typeof container.querySelectorAll !== 'function' || prefersReducedMotion()) return;
  const cards = container.querySelectorAll(selector);
  const limit = Math.min(cards.length, maxItems);

  for (let i = 0; i < limit; i++) {
    const card = cards[i];
    if (card && typeof card.animate === 'function') {
      card.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.985)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
        ],
        {
          duration: 230,
          delay: i * 26,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both'
        }
      );
    }
  }
}

/**
 * Hiệu ứng lăn/nhảy số tiền mượt mà (Magic UI Number Ticker) trong 240ms
 * - Đảm bảo an toàn đồng bộ khi chạy unit test hoặc khi giá trị không đổi
 * @param {HTMLElement | null} el
 * @param {number} targetValue
 * @param {(val: number) => string} formatFn
 * @param {{ duration?: number }} [options={}]
 */
export function animateNumberTicker(el, targetValue, formatFn, { duration = 240 } = {}) {
  if (!el || typeof formatFn !== 'function') return;
  const safeTarget = Math.max(0, Number(targetValue) || 0);

  const setDisplayedText = (str) => {
    el.innerText = str;
    if ('textContent' in el) el.textContent = str;
  };

  let prevValue = el._tickerValue;
  if (typeof prevValue !== 'number' || Number.isNaN(prevValue)) {
    const currentText = String(el.innerText ?? el.textContent ?? '');
    const digits = currentText.replace(/[^\d]/g, '');
    prevValue = digits.length > 0 ? Number(digits) : safeTarget;
  }

  el._tickerValue = safeTarget;

  const raf = typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
    ? window.requestAnimationFrame.bind(window)
    : null;
  const caf = typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function'
    ? window.cancelAnimationFrame.bind(window)
    : null;

  if (el._tickerRaf && caf) {
    caf(el._tickerRaf);
    el._tickerRaf = null;
  }

  if (!raf || prefersReducedMotion() || prevValue === safeTarget) {
    setDisplayedText(formatFn(safeTarget));
    return;
  }

  const startValue = prevValue;
  const diff = safeTarget - startValue;
  let startTime = null;

  if (el.classList && typeof el.classList.remove === 'function') {
    el.classList.remove('animate-ticker-pop');
    void el.offsetWidth;
    el.classList.add('animate-ticker-pop');
  }

  const step = (timestamp) => {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(1, elapsed / duration);
    const easeOut = 1 - Math.pow(1 - progress, 4);

    if (progress < 1) {
      const rawCurrent = startValue + diff * easeOut;
      const roundedCurrent =
        Math.abs(diff) >= 1000 ? Math.round(rawCurrent / 1000) * 1000 : Math.round(rawCurrent);
      setDisplayedText(formatFn(roundedCurrent));
      el._tickerRaf = raf(step);
    } else {
      el._tickerRaf = null;
      setDisplayedText(formatFn(safeTarget));
    }
  };

  el._tickerRaf = raf(step);
}

/**
 * Hiệu ứng nổ pháo hoa rực rỡ khi hoàn tất đặt đơn
 */
export function fireOrderCelebration() {
  if (typeof window === 'undefined' || prefersReducedMotion()) return;
  const confetti = window.confetti || confettiInstance;
  if (!confetti) return;

  const count = 200;
  const defaults = {
    origin: { y: 0.7 },
    zIndex: 99999,
    disableForReducedMotion: true
  };

  function fire(particleRatio, opts) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio)
    });
  }

  fire(0.25, {
    spread: 26,
    startVelocity: 55,
    colors: ['#d71920', '#ffc72c', '#ffffff']
  });
  fire(0.2, {
    spread: 60,
    colors: ['#ffc72c', '#d71920', '#10b981']
  });
  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    colors: ['#ffc72c', '#ffffff', '#ef4444'],
    scalar: 1.2
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 45
  });
}

/**
 * Hiệu ứng pháo bông nhẹ 2 bên hông khi đạt mốc Freeship
 */
export function fireFreeshipMilestone() {
  if (typeof window === 'undefined' || prefersReducedMotion()) return;
  const confetti = window.confetti || confettiInstance;
  if (!confetti) return;

  confetti({
    particleCount: 40,
    angle: 60,
    spread: 55,
    origin: { x: 0, y: 0.85 },
    colors: ['#10b981', '#ffc72c', '#ffffff'],
    zIndex: 99999,
    disableForReducedMotion: true
  });
  confetti({
    particleCount: 40,
    angle: 120,
    spread: 55,
    origin: { x: 1, y: 0.85 },
    colors: ['#10b981', '#ffc72c', '#ffffff'],
    zIndex: 99999,
    disableForReducedMotion: true
  });
}

/**
 * Hiệu ứng viên tròn bay từ vị trí nút bấm vào giỏ hàng
 * @param {HTMLElement} sourceEl - Nút vừa bấm
 * @param {HTMLElement} targetEl - Icon giỏ hàng mục tiêu
 */
export function flyToCart(sourceEl, targetEl) {
  if (typeof window === 'undefined' || typeof document === 'undefined' || prefersReducedMotion()) return;
  if (!sourceEl || !targetEl) {
    bounceCartBadge();
    return;
  }

  const sourceRect = sourceEl.getBoundingClientRect();
  const targetRect = targetEl.getBoundingClientRect();

  const flyer = document.createElement('div');
  flyer.setAttribute('aria-hidden', 'true');
  flyer.className = 'fixed z-50 pointer-events-none rounded-full flex items-center justify-center shadow-lg';
  flyer.style.width = '24px';
  flyer.style.height = '24px';
  flyer.style.backgroundColor = '#d71920';
  flyer.style.color = '#ffffff';
  flyer.style.fontSize = '12px';
  flyer.style.fontWeight = 'bold';
  flyer.style.left = `${sourceRect.left + sourceRect.width / 2 - 12}px`;
  flyer.style.top = `${sourceRect.top + sourceRect.height / 2 - 12}px`;
  flyer.style.transition = 'transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.45s ease-in, scale 0.45s ease-in';
  flyer.innerHTML = `<svg aria-hidden="true" focusable="false" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>`;

  document.body.appendChild(flyer);

  requestAnimationFrame(() => {
    const deltaX = (targetRect.left + targetRect.width / 2) - (sourceRect.left + sourceRect.width / 2);
    const deltaY = (targetRect.top + targetRect.height / 2) - (sourceRect.top + sourceRect.height / 2);

    flyer.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.4)`;
    flyer.style.opacity = '0.3';
  });

  setTimeout(() => {
    if (flyer.parentNode) {
      flyer.parentNode.removeChild(flyer);
    }
    bounceCartBadge(targetEl);
  }, 460);
}

/**
 * Tạo hiệu ứng nảy giỏ hàng và đốm số lượng
 */
export function bounceCartBadge(badgeEl) {
  if (typeof document === 'undefined' || prefersReducedMotion()) return;
  const target = badgeEl || document.getElementById('floating-cart-badge');
  const cartIcon = document.querySelector('#btn-open-cart-info > div');

  if (target) {
    target.classList.remove('animate-cart-bounce');
    void target.offsetWidth;
    target.classList.add('animate-cart-bounce');
  }

  if (cartIcon) {
    cartIcon.classList.remove('animate-cart-bounce');
    void cartIcon.offsetWidth;
    cartIcon.classList.add('animate-cart-bounce');
  }
}
