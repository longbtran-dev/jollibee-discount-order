/**
 * Khởi tạo và điều phối giao diện ứng dụng chính
 */
import { Cart } from './cart.js';
import { ComboModal } from './components/combo-modal.js?v=6.0';
import { CartDrawer } from './components/cart-drawer.js?v=6.0';
import { ImageModal } from './components/image-modal.js?v=6.0';
import { InfoModal } from './components/info-modal.js?v=6.0';
import { showToast, showUndoToast, showConfirmDialog } from './components/ui-feedback.js?v=6.0';
import { formatCurrency } from './order-message.js?v=6.0';
import { bindMouseDragScroll } from './mouse-drag-scroll.js';
import {
  getStoreOperatingStatus,
  decodeSharedCartParam,
  getRecentOrders,
  applyRecentOrderToCart
} from './store-features.js?v=6.0';
import {
  escapeHtml,
  safeImageUrl,
  bindGlobalImageFallback,
  getActiveModalCount,
  triggerHaptic,
  normalizeVietnamese,
  formatDescriptionHtml,
  debounce
} from './utils.js';
import { IconSliders, IconClock, IconPlus, IconMinus, IconSearch, IconZoomIn, IconFlame, IconRotateCcw } from './icons.js?v=6.0';
import {
  flyToCart,
  bounceCartBadge,
  fireFreeshipMilestone,
  runViewTransition,
  staggerAnimateCards,
  animateNumberTicker
} from './effects.js?v=6.0';
import { initContentProtection } from './protection.js';

/**
 * Sinh HTML khung xương Shimmer Skeleton mô phỏng đúng cấu trúc thẻ món thật (0 Layout Shift)
 * @param {number} [cardCount=4]
 */
export function buildMenuSkeletonHtml(cardCount = 4) {
  const cards = Array.from({ length: cardCount })
    .map(
      () => `
        <div class="skeleton-product-card bg-white rounded-2xl border border-gray-200/80 p-3 sm:p-4 space-y-3 shadow-sm">
          <div class="flex gap-3 items-start">
            <div class="w-20 h-20 sm:w-28 sm:h-28 rounded-xl skeleton-shimmer flex-shrink-0"></div>
            <div class="flex-1 space-y-2 py-0.5">
              <div class="h-4 w-24 rounded-full skeleton-shimmer"></div>
              <div class="h-4 w-4/5 rounded-md skeleton-shimmer"></div>
              <div class="h-3 w-full rounded-md skeleton-shimmer"></div>
              <div class="h-3 w-2/3 rounded-md skeleton-shimmer"></div>
              <div class="h-5 w-32 rounded-md skeleton-shimmer mt-1"></div>
            </div>
          </div>
          <div class="pt-2.5 border-t border-gray-100 flex items-center justify-between">
            <div class="h-3.5 w-28 rounded-md skeleton-shimmer"></div>
            <div class="h-9 w-32 rounded-xl skeleton-shimmer"></div>
          </div>
        </div>
      `
    )
    .join('');

  return `
    <div class="space-y-3.5" aria-busy="true" aria-label="Đang tải thực đơn">
      <div class="flex items-center justify-between pb-1.5 border-b-2 border-amber-100">
        <div class="h-6 w-48 rounded-lg skeleton-shimmer"></div>
        <div class="h-4 w-12 rounded-md skeleton-shimmer"></div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        ${cards}
      </div>
    </div>
  `;
}

export class JollibeeApp {
  constructor() {
    this.config = typeof window !== 'undefined' && window.JOLLIBEE_CONFIG ? window.JOLLIBEE_CONFIG : {};
    this.menuData = null;
    this.productMap = new Map();
    this.cart = new Cart();
    this.orderType = null; // null (chưa chọn), 'delivery' hoặc 'dinein'
    // Khởi tạo theo tổng giỏ hiện có từ localStorage để không nổ pháo hoa nhầm lúc mới tải trang / F5
    this.lastOriginalTotal = this.cart.getTotals(this.orderType, this.config).originalTotal;

    this.imageModal = new ImageModal();
    this.infoModal = new InfoModal(this.config);
    this.comboModal = new ComboModal('combo-modal-container', this.imageModal);
    initContentProtection(this.config);
    this.cartDrawer = new CartDrawer(
      this.cart,
      this.config,
      () => {
        this.updateFloatingCart();
        this.syncProductCardControls();
      },
      newType => this.setOrderType(newType, false),
      this.imageModal,
      {
        onEditCombo: cartItem => this.handleEditComboInCart(cartItem),
        getUpsellSuggestions: needed => this.getUpsellSuggestions(needed),
        onQuickAddUpsell: productId => this.handleQuickAddUpsell(productId),
        getFeaturedEmptyCartItems: () => this.getFeaturedEmptyCartItems(),
        onPickEmptyCartItem: productId => this.handlePickFromEmptyCart(productId),
        onReorderSnapshot: orderId => this.handleReorderById(orderId),
        onRecentOrdersUpdated: () => this.renderRecentOrderQuickBar()
      }
    );

    this.activeCategorySlug = null;
    this.isProgrammaticScrolling = false;
    this.scrollLockTimer = null;
    this._scrollSpyFrame = null;
    this._menuAbortController = null;
    this._globalEventsBound = false;
    this._loadedImageSet = new Set();
    this._hoursIntervalId = null;
    this._boundSyncHours = null;
    this._boundGlobalShortcut = null;
  }

  destroy() {
    if (this._hoursIntervalId) {
      clearInterval(this._hoursIntervalId);
      this._hoursIntervalId = null;
    }
    if (this._menuAbortController) {
      this._menuAbortController.abort();
      this._menuAbortController = null;
    }
    if (this._boundSyncHours) {
      if (typeof document !== 'undefined') document.removeEventListener?.('visibilitychange', this._boundSyncHours);
      if (typeof window !== 'undefined') window.removeEventListener?.('focus', this._boundSyncHours);
      this._boundSyncHours = null;
    }
    if (this._boundGlobalShortcut && typeof document !== 'undefined') {
      document.removeEventListener?.('keydown', this._boundGlobalShortcut);
      this._boundGlobalShortcut = null;
    }
  }

  setOrderType(type, updateDrawer = true) {
    this.orderType = type;
    if (updateDrawer) {
      this.cartDrawer.setOrderType(type);
    }
    this.updateFloatingCart();
  }

  async init() {
    this.applyConfig();
    this.syncStoreHoursBadge();
    if (typeof setInterval === 'function' && !this._hoursIntervalId) {
      this._hoursIntervalId = setInterval(() => this.syncStoreHoursBadge(), 60000);
      this._hoursIntervalId?.unref?.();
    }
    this.bindGlobalEvents();
    this.updateFloatingCart();
    this.updateScrollTopButton();

    const loaded = await this.loadMenu();
    if (loaded) {
      this.cart.syncWithMenu(this.productMap);
      this.lastOriginalTotal = this.cart.getTotals(this.orderType, this.config).originalTotal;
      this.renderCategoryTabs();
      this.renderRecentOrderQuickBar();
      this.renderMenuSections();
      this.updateFloatingCart();
      this.hydrateSharedCartFromUrl();
    }
  }

  /**
   * Đồng bộ huy hiệu trạng thái giờ hoạt động Jollibee (09:00 – 21:00 giờ Việt Nam) trên Header
   */
  syncStoreHoursBadge(now = new Date()) {
    if (typeof document === 'undefined') return;
    const badgeEl = document.getElementById('store-hours-badge');
    const dotEl = document.getElementById('store-hours-dot');
    const textEl = document.getElementById('store-hours-text');
    if (!badgeEl || !textEl) return;

    const status = getStoreOperatingStatus(now);
    textEl.textContent = status.shortBadgeText;
    badgeEl.setAttribute?.('title', status.badgeText);

    if (dotEl && dotEl.classList) {
      dotEl.classList.remove('bg-emerald-400', 'bg-amber-300', 'bg-indigo-300', 'animate-pulse');
      if (status.state === 'open') {
        dotEl.classList.add('bg-emerald-400');
      } else if (status.state === 'closing_soon') {
        dotEl.classList.add('bg-amber-300', 'animate-pulse');
      } else {
        dotEl.classList.add('bg-indigo-300');
      }
    }
  }

  /**
   * Hiển thị thanh "Đặt lại đơn cũ 1 chạm" trên trang chính nếu khách quen đã từng chốt đơn
   */
  renderRecentOrderQuickBar() {
    if (typeof document === 'undefined') return;
    const barEl = document.getElementById('recent-order-quick-bar');
    if (!barEl) return;

    const recent = getRecentOrders();
    if (recent.length === 0) {
      barEl.classList?.add('hidden');
      barEl.innerHTML = '';
      return;
    }

    const latest = recent[0];
    barEl.classList?.remove('hidden');
    barEl.innerHTML = `
      <div class="bg-white border border-amber-200/90 rounded-2xl px-3 py-2.5 shadow-sm flex items-center justify-between gap-2.5">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-7 h-7 rounded-xl bg-red-50 text-[#d71920] border border-red-100 flex items-center justify-center flex-shrink-0">
            ${IconRotateCcw('w-3.5 h-3.5')}
          </span>
          <div class="min-w-0">
            <div class="text-[11px] sm:text-xs font-extrabold text-gray-900 truncate">
              Đơn gần nhất: <span class="text-[#d71920]">${escapeHtml(latest.summaryTitle)}</span>
            </div>
            <div class="text-[10px] text-gray-500 font-semibold truncate">
              ${escapeHtml(latest.savedAtLabel || '')} • Thực trả lần trước: ${formatCurrency(latest.finalTotal || 0)}
            </div>
          </div>
        </div>
        <button type="button" id="btn-quick-reorder-latest" data-reorder-id="${escapeHtml(latest.id)}"
          class="bg-[#d71920] hover:bg-[#b81218] text-white text-[11px] font-extrabold px-3 py-1.5 rounded-xl shadow-xs active:scale-95 transition flex items-center gap-1 flex-shrink-0 whitespace-nowrap">
          ${IconRotateCcw('w-3 h-3')}
          <span>Đặt lại 1 chạm</span>
        </button>
      </div>
    `;
  }

  handleReorderById(orderId) {
    const recent = getRecentOrders();
    const matched = recent.find(o => o.id === orderId) || recent[0];
    if (!matched) return;

    const { addedCount, orderType } = applyRecentOrderToCart(matched, this.cart, this.productMap, { replace: true });
    if (addedCount <= 0) {
      showToast('Các món trong đơn cũ hiện không còn trong thực đơn mới', 'warning');
      return;
    }

    if (orderType) {
      this.setOrderType(orderType, true);
    }
    this.lastOriginalTotal = this.cart.getTotals(this.orderType, this.config).originalTotal;
    this.updateFloatingCart();
    this.syncProductCardControls();
    this.cartDrawer.open();
    bounceCartBadge(document.getElementById('floating-cart-badge'));
    showToast(`Đã nạp lại ${addedCount} món từ đơn cũ! Kiểm tra lại thông tin rồi chốt đơn nhé.`, 'success');
  }

  /**
   * Tự động đọc tham số ?cart=... khi bạn bè mở Link giỏ hàng nhóm để cùng chọn thêm món gom Freeship
   */
  hydrateSharedCartFromUrl() {
    if (typeof window === 'undefined' || !window.location?.search) return;
    let params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch {
      return;
    }

    const rawCartParam = params.get('cart');
    if (!rawCartParam) return;

    // Làm sạch URL ngay lập tức để F5 lần sau không ghi đè lại các món người dùng vừa chỉnh
    try {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('cart');
      window.history?.replaceState?.(null, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
    } catch {
      // Bỏ qua nếu môi trường test giả lập URL tối giản
    }

    const decodedEntries = decodeSharedCartParam(rawCartParam, this.productMap);
    if (decodedEntries.length === 0) {
      showToast('Link giỏ hàng chia sẻ không hợp lệ hoặc món đã thay đổi', 'warning');
      return;
    }

    const sharedTotalQty = decodedEntries.reduce((s, e) => s + e.quantity, 0);
    const applyEntries = (replaceExisting) => {
      if (replaceExisting) {
        this.cart.clear();
      }
      decodedEntries.forEach(e => {
        this.cart.addItem(e.product, e.selectedOptions, e.quantity);
      });
      this.lastOriginalTotal = this.cart.getTotals(this.orderType, this.config).originalTotal;
      this.updateFloatingCart();
      this.syncProductCardControls();
      this.cartDrawer.open();
      bounceCartBadge(document.getElementById('floating-cart-badge'));
      showToast(`🎉 Đã nạp ${sharedTotalQty} món từ link giỏ hàng nhóm! Bạn có thể chọn thêm món nhé.`, 'success');
    };

    if (this.cart.getItems().length === 0) {
      applyEntries(true);
    } else {
      showConfirmDialog({
        title: 'Mở Link Giỏ Hàng Nhóm',
        message: `Bạn vừa mở link giỏ hàng nhóm gồm ${sharedTotalQty} món, trong khi giỏ của bạn đang có sẵn món. Bạn muốn gộp thêm vào giỏ hiện tại hay thay mới bằng giỏ hàng nhóm?`,
        confirmText: 'Gộp thêm vào giỏ',
        cancelText: 'Thay bằng giỏ nhóm',
        onConfirm: () => applyEntries(false),
        onCancel: () => applyEntries(true)
      });
    }
  }

  async retryLoadMenu() {
    const container = document.getElementById('menu-sections-container');
    if (container) {
      container.innerHTML = buildMenuSkeletonHtml(4);
    }
    const loaded = await this.loadMenu();
    if (loaded) {
      this.cart.syncWithMenu(this.productMap);
      this.lastOriginalTotal = this.cart.getTotals(this.orderType, this.config).originalTotal;
      this.renderCategoryTabs();
      const searchVal = document.getElementById('menu-search-input')?.value || '';
      this.renderMenuSections(searchVal);
      this.updateFloatingCart();
    }
  }

  applyConfig() {
    if (this.config.shopName) {
      const titleSpan = document.getElementById('shop-title')?.querySelector('span');
      if (titleSpan) titleSpan.innerText = this.config.shopName;
    }
    if (this.config.shopSubtitle) {
      const subEl = document.getElementById('shop-subtitle');
      if (subEl) subEl.innerText = this.config.shopSubtitle;
    }

    const marqueeTrack = document.getElementById('banner-marquee-track');
    const messages = Array.isArray(this.config.bannerMessages) && this.config.bannerMessages.length > 0
      ? this.config.bannerMessages
      : (this.config.bannerNotice ? [this.config.bannerNotice] : []);

    if (marqueeTrack && messages.length > 0) {
      const buildPass = (hidden = false) => `
        <div class="inline-flex items-center"${hidden ? ' aria-hidden="true"' : ''}>
          ${messages
            .map(
              msg => `
                <span class="px-5 inline-flex items-center gap-1.5">${escapeHtml(msg)}</span>
                <span class="text-amber-700/60" aria-hidden="true">•</span>
              `
            )
            .join('')}
        </div>
      `;
      marqueeTrack.innerHTML = buildPass(false) + buildPass(true);
    } else if (this.config.bannerNotice) {
      const bannerEl = document.getElementById('banner-text');
      if (bannerEl) bannerEl.innerText = this.config.bannerNotice;
    }

    if (this.config.zaloLink) {
      const zaloBtn = document.getElementById('header-zalo-btn');
      if (zaloBtn) zaloBtn.href = this.config.zaloLink;
    }
    const fbLink = this.config.facebookUrl || this.config.facebookMessengerUrl;
    if (fbLink) {
      const fbBtn = document.getElementById('header-fb-btn');
      if (fbBtn) fbBtn.href = fbLink;
    }
    if (this.config.hotline) {
      const hotlineBtn = document.getElementById('header-hotline-btn');
      const hotlineNumber = this.config.hotline.replace(/\D/g, '');
      if (hotlineBtn) {
        hotlineBtn.href = `tel:${hotlineNumber}`;
        const textEl = document.getElementById('header-hotline-text');
        if (textEl) textEl.innerText = this.config.hotline;
      }
    }
  }

  async loadMenu() {
    if (this._menuAbortController) {
      this._menuAbortController.abort();
    }
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    this._menuAbortController = controller;
    let timedOut = false;
    const timeoutId = controller
      ? setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, 8000)
      : null;

    try {
      const fetchOpts = controller ? { signal: controller.signal } : {};
      const response = await fetch('data/menu.json?v=5.1', fetchOpts);
      if (controller && this._menuAbortController !== controller) {
        return false;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (controller && this._menuAbortController !== controller) {
        return false;
      }
      if (!data || !Array.isArray(data.categories)) {
        throw new Error('Cấu trúc data/menu.json không hợp lệ');
      }

      this.menuData = data;
      this.productMap = new Map();
      this.menuData.categories.forEach(cat => {
        (cat.products || []).forEach(p => {
          this.productMap.set(String(p.id), p);
        });
      });
      return true;
    } catch (err) {
      // Nếu request bị hủy bởi lần gọi loadMenu() mới hơn (không phải do hết 8s timeout), thoát êm ái không xóa giao diện!
      if (err?.name === 'AbortError' && !timedOut && this._menuAbortController !== controller) {
        return false;
      }
      console.error('Lỗi nạp thực đơn:', err);
      const tabsEl = document.getElementById('category-tabs');
      if (tabsEl) tabsEl.innerHTML = '';

      const container = document.getElementById('menu-sections-container');
      if (container) {
        container.innerHTML = `
          <div role="alert" class="p-6 bg-red-50 text-red-700 rounded-2xl border border-red-200 text-center space-y-3">
            <p class="font-extrabold text-sm sm:text-base">Không thể tải thực đơn lúc này</p>
            <p class="text-xs text-gray-600">Kết nối mạng bị gián đoạn hoặc máy chủ phản hồi chậm.</p>
            <button type="button" id="btn-retry-menu" class="bg-[#d71920] hover:bg-[#b81218] text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-sm active:scale-95 transition">
              Thử tải lại ngay
            </button>
          </div>
        `;
      }
      return false;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  _getCategoryDisplayName(cat) {
    if (!cat) return '';
    const overrides = this.config?.categoryTitleOverrides;
    if (overrides && typeof overrides === 'object' && overrides[cat.slug]) {
      return String(overrides[cat.slug]);
    }
    return cat.name || '';
  }

  _getProductBadge(product) {
    if (!product) return '';
    const pid = String(product.id);
    const badgesMap = this.config?.productBadges;
    if (badgesMap && typeof badgesMap === 'object' && Object.prototype.hasOwnProperty.call(badgesMap, pid)) {
      return badgesMap[pid] ? String(badgesMap[pid]).trim() : '';
    }
    return product.badge ? String(product.badge).trim() : '';
  }

  _getSortedCategoryProducts(products = []) {
    const priorityList = Array.isArray(this.config?.priorityProductIds)
      ? this.config.priorityProductIds.map(id => String(id))
      : [];
    if (priorityList.length === 0) return [...products];

    const rankMap = new Map();
    priorityList.forEach((id, idx) => rankMap.set(id, idx));

    return [...products].sort((a, b) => {
      const rankA = rankMap.has(String(a.id)) ? rankMap.get(String(a.id)) : priorityList.length;
      const rankB = rankMap.has(String(b.id)) ? rankMap.get(String(b.id)) : priorityList.length;
      return rankA - rankB;
    });
  }

  renderCategoryTabs() {
    const tabsContainer = document.getElementById('category-tabs');
    if (!tabsContainer || !this.menuData) return;

    let html = `
      <div id="category-tab-indicator" aria-hidden="true"
        class="category-tab-indicator pointer-events-none absolute top-0 left-0 rounded-full bg-[#d71920] shadow-[0_3px_10px_rgba(215,25,32,0.28)]"></div>
    `;

    this.menuData.categories.forEach((cat, index) => {
      const isFirst = index === 0;
      if (isFirst) this.activeCategorySlug = cat.slug;
      const safeSlug = escapeHtml(cat.slug);
      const safeName = escapeHtml(this._getCategoryDisplayName(cat));
      const count = Array.isArray(cat.products) ? cat.products.length : 0;
      const leadingIcon = isFirst
        ? `<span class="flex items-center flex-shrink-0 text-[#d71920] group-[.active-tab]:text-amber-300 transition-colors duration-200">${IconFlame('w-3.5 h-3.5')}</span>`
        : '';

      html += `
        <button type="button" 
          class="category-tab-btn group px-4 py-2 rounded-full border transition-colors duration-200 flex-shrink-0 flex items-center ${
            isFirst
              ? 'bg-[#d71920] text-white border-[#d71920] shadow-sm active-tab'
              : 'bg-gray-100/90 text-gray-700 border-gray-200/80 hover:bg-gray-200/75 hover:text-gray-900'
          }"
          aria-current="${isFirst ? 'true' : 'false'}"
          data-slug="${safeSlug}">
          <span class="relative z-10 flex items-center gap-1.5 transition-transform duration-150 group-active:scale-95">
            ${leadingIcon}
            <span>${safeName}</span>
            <span class="text-[10px] opacity-85">(${count})</span>
          </span>
        </button>
      `;
    });

    tabsContainer.classList?.remove('has-tab-indicator');
    tabsContainer.innerHTML = html;

    this.syncCategoryTabIndicator({ immediate: true });
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => this.syncCategoryTabIndicator({ immediate: true }));
    }
    if (typeof document !== 'undefined' && document.fonts?.ready?.then) {
      document.fonts.ready.then(() => this.syncCategoryTabIndicator({ immediate: true })).catch(() => {});
    }
  }

  /**
   * Đồng bộ vị trí & kích thước viên thuốc đỏ (#category-tab-indicator) trượt mượt 60fps giữa các nút danh mục
   */
  syncCategoryTabIndicator({ immediate = false } = {}) {
    if (typeof document === 'undefined') return;
    const tabs = document.getElementById('category-tabs');
    const indicator = document.getElementById('category-tab-indicator');
    if (!tabs || !indicator || typeof tabs.querySelector !== 'function') return;

    const activeBtn =
      tabs.querySelector(`.category-tab-btn[data-slug="${this.activeCategorySlug}"]`) ||
      tabs.querySelector('.category-tab-btn.active-tab');
    if (!activeBtn || !activeBtn.offsetWidth) return;

    if (immediate) {
      indicator.style.transition = 'none';
    }

    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.height = `${activeBtn.offsetHeight}px`;
    indicator.style.transform = `translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0)`;
    tabs.classList?.add('has-tab-indicator');

    if (immediate) {
      void indicator.offsetWidth;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => {
          indicator.style.transition = '';
        });
      } else {
        indicator.style.transition = '';
      }
    }
  }

  /**
   * Cuộn ngang thanh Category Tabs bằng rAF riêng biệt để KHÔNG xung đột/hủy window.scrollTo({ behavior: 'smooth' }) trên Chrome
   */
  _smoothScrollTabBarTo(tabs, targetLeft, duration = 280) {
    if (!tabs) return;
    const maxScroll = Math.max(0, (tabs.scrollWidth || 0) - (tabs.clientWidth || 0));
    const clampedTarget = Math.min(maxScroll, Math.max(0, targetLeft));

    if (tabs._tabScrollRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(tabs._tabScrollRaf);
      tabs._tabScrollRaf = null;
    }

    const startLeft = tabs.scrollLeft || 0;
    const distance = clampedTarget - startLeft;

    if (typeof requestAnimationFrame !== 'function' || Math.abs(distance) < 1) {
      if (typeof tabs.scrollTo === 'function') {
        tabs.scrollTo({ left: clampedTarget, behavior: 'auto' });
      } else {
        tabs.scrollLeft = clampedTarget;
      }
      return;
    }

    let startTime = null;
    const step = (timestamp) => {
      if (tabs.classList?.contains('is-dragging')) {
        tabs._tabScrollRaf = null;
        return;
      }
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / duration);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      tabs.scrollLeft = startLeft + distance * easeOut;

      if (progress < 1) {
        tabs._tabScrollRaf = requestAnimationFrame(step);
      } else {
        tabs.scrollLeft = clampedTarget;
        tabs._tabScrollRaf = null;
      }
    };

    tabs._tabScrollRaf = requestAnimationFrame(step);
  }

  updateActiveTab(slug) {
    this.activeCategorySlug = slug;
    let matchedBtn = null;

    document.querySelectorAll('.category-tab-btn').forEach(btn => {
      const isMatch = btn.dataset.slug === slug;
      btn.setAttribute('aria-current', isMatch ? 'true' : 'false');
      if (isMatch) {
        matchedBtn = btn;
        btn.className =
          'category-tab-btn group px-4 py-2 rounded-full border transition-colors duration-200 flex-shrink-0 flex items-center bg-[#d71920] text-white border-[#d71920] shadow-sm active-tab';
      } else {
        btn.className =
          'category-tab-btn group px-4 py-2 rounded-full border transition-colors duration-200 flex-shrink-0 flex items-center bg-gray-100/90 text-gray-700 border-gray-200/80 hover:bg-gray-200/75 hover:text-gray-900';
      }
    });

    this.syncCategoryTabIndicator({ immediate: false });

    if (matchedBtn) {
      const tabs = matchedBtn.parentElement;
      if (tabs && tabs.scrollWidth > tabs.clientWidth) {
        const desiredLeft = matchedBtn.offsetLeft + (matchedBtn.offsetWidth - tabs.clientWidth) / 2;
        this._smoothScrollTabBarTo(tabs, desiredLeft, 280);
      }
    }
  }

  _getCategoryScrollOffset() {
    if (typeof document === 'undefined') return 114;
    const stickyEl = document.getElementById('sticky-nav-bar') || document.querySelector('header');
    return (stickyEl?.offsetHeight || 104) + 10;
  }

  _armProgrammaticScrollUnlock(delayMs = 220) {
    clearTimeout(this.scrollLockTimer);
    this.scrollLockTimer = setTimeout(() => this._finishCategoryScroll({ resync: false }), delayMs);
  }

  /**
   * Cuộn dọc trang mượt 60fps bằng rAF (hoạt động mượt kể cả trên máy Windows tắt hiệu ứng hệ điều hành).
   * Lưu ý: Không để sự kiện 'scrollend' của trình duyệt hủy giữa chừng vì mỗi bước window.scrollTo(0, y) có thể kích hoạt scrollend sớm.
   * @param {number | (() => number)} targetOrGetter
   */
  _smoothScrollWindowTo(targetOrGetter) {
    if (typeof window === 'undefined' || typeof window.scrollTo !== 'function') return;

    const resolveClampedTop = () => {
      const rawTop = typeof targetOrGetter === 'function' ? targetOrGetter() : targetOrGetter;
      const docEl = typeof document !== 'undefined' ? document.documentElement : null;
      const maxScroll = docEl
        ? Math.max(0, (docEl.scrollHeight || 0) - (window.innerHeight || docEl.clientHeight || 0))
        : Math.max(0, rawTop);
      return maxScroll > 0 ? Math.min(maxScroll, Math.max(0, rawTop)) : Math.max(0, rawTop);
    };

    const initialTarget = resolveClampedTop();

    if (typeof window.requestAnimationFrame !== 'function') {
      window.scrollTo({ top: initialTarget, behavior: 'smooth' });
      return;
    }

    if (this._windowScrollRaf && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(this._windowScrollRaf);
      this._windowScrollRaf = null;
    }

    const startTop = window.scrollY || 0;
    const initialDistance = initialTarget - startTop;
    if (Math.abs(initialDistance) < 1) {
      window.scrollTo(0, Math.round(initialTarget));
      this._finishCategoryScroll({ resync: false });
      return;
    }

    // Thời lượng thích ứng theo quãng đường (280ms..460ms) tạo cảm giác lướt tự nhiên
    const duration = Math.min(460, Math.max(280, Math.round(Math.abs(initialDistance) * 0.18)));
    this._armProgrammaticScrollUnlock(duration + 180);

    let startTime = null;
    const docEl = typeof document !== 'undefined' ? document.documentElement : null;
    if (docEl?.style) docEl.style.scrollBehavior = 'auto';

    const step = (timestamp) => {
      if (!this.isProgrammaticScrolling) {
        if (docEl?.style) docEl.style.scrollBehavior = '';
        this._windowScrollRaf = null;
        return;
      }
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / duration);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const liveTarget = resolveClampedTop();

      window.scrollTo(0, Math.round(startTop + (liveTarget - startTop) * easeOut));

      if (progress < 1) {
        this._windowScrollRaf = window.requestAnimationFrame(step);
      } else {
        const finalTarget = Math.ceil(resolveClampedTop());
        window.scrollTo(0, finalTarget);
        if (docEl?.style) docEl.style.scrollBehavior = '';
        this._windowScrollRaf = null;
        this._finishCategoryScroll({ resync: false });
      }
    };

    this._windowScrollRaf = window.requestAnimationFrame(step);
  }

  scrollToCategory(slug) {
    let targetSection = document.getElementById(`section-${slug}`);

    // Nếu đang có từ khóa tìm kiếm khiến danh mục này bị ẩn -> tự động xóa bộ lọc để hiển thị đầy đủ
    if (!targetSection) {
      const searchInput = document.getElementById('menu-search-input');
      if (searchInput && searchInput.value && searchInput.value.trim() !== '') {
        searchInput.value = '';
        document.getElementById('clear-search-btn')?.classList.add('hidden');
        document.getElementById('search-kbd-hint')?.classList.remove('opacity-0');
        this.renderMenuSections('');
        targetSection = document.getElementById(`section-${slug}`);
      }
    }

    if (!targetSection) return;

    this.isProgrammaticScrolling = true;
    this.updateActiveTab(slug);
    this._armProgrammaticScrollUnlock(650);

    this._smoothScrollWindowTo(
      () => (window.scrollY || 0) + targetSection.getBoundingClientRect().top - this._getCategoryScrollOffset()
    );
  }

  _finishCategoryScroll({ resync = false } = {}) {
    if (this._windowScrollRaf && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(this._windowScrollRaf);
      this._windowScrollRaf = null;
    }
    if (typeof document !== 'undefined' && document.documentElement?.style) {
      document.documentElement.style.scrollBehavior = '';
    }
    if (!this.isProgrammaticScrolling) return;
    this.isProgrammaticScrolling = false;
    clearTimeout(this.scrollLockTimer);
    this.scrollLockTimer = null;
    if (resync) {
      this._scheduleActiveCategoryUpdate();
    }
  }

  _scheduleActiveCategoryUpdate() {
    if (this.isProgrammaticScrolling || this._scrollSpyFrame !== null) return;
    if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') return;

    this._scrollSpyFrame = window.requestAnimationFrame(() => {
      this._scrollSpyFrame = null;
      if (this.isProgrammaticScrolling) return;

      const sections = document.querySelectorAll('#menu-sections-container > section');
      if (!sections.length) return;

      const scrollRoot = document.scrollingElement;
      const atBottom =
        scrollRoot &&
        scrollRoot.scrollTop > 0 &&
        scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - 2;
      let activeSection = sections[sections.length - 1];

      if (!atBottom) {
        const anchor = this._getCategoryScrollOffset() + 8;
        activeSection = sections[0];
        for (const section of sections) {
          if (section.getBoundingClientRect().top > anchor) break;
          activeSection = section;
        }
      }

      const slug = activeSection.id.slice('section-'.length);
      if (slug !== this.activeCategorySlug) this.updateActiveTab(slug);
    });
  }

  updateScrollTopButton() {
    if (typeof document === 'undefined') return;
    const btn = document.getElementById('btn-scroll-top');
    if (!btn) return;
    const y = typeof window !== 'undefined' ? (window.scrollY || 0) : 0;
    if (y >= 360) {
      btn.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
      btn.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
    } else {
      btn.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
      btn.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto');
    }
  }

  scrollToTop() {
    const firstSlug = this.menuData?.categories?.[0]?.slug;
    this.isProgrammaticScrolling = true;
    if (firstSlug) {
      this.updateActiveTab(firstSlug);
    }
    this._armProgrammaticScrollUnlock(520);

    const tabs = typeof document !== 'undefined' ? document.getElementById('category-tabs') : null;
    if (tabs) {
      this._smoothScrollTabBarTo(tabs, 0, 280);
    }
    this._smoothScrollWindowTo(0);
  }

  setupScrollSpy() {
    if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') return;

    if (!this._scrollSpyBound) {
      this._scrollSpyBound = true;
      const onScroll = () => {
        this.updateScrollTopButton();
        if (this.isProgrammaticScrolling) {
          // Chỉ gia hạn khóa ngắn khi không dùng vòng lặp rAF chủ động (_windowScrollRaf tự giải phóng đúng khung hình cuối)
          if (!this._windowScrollRaf) {
            this._armProgrammaticScrollUnlock(180);
          }
          return;
        }
        this._scheduleActiveCategoryUpdate();
      };
      const onNaturalEnd = () => {
        // Không hủy vòng lặp rAF đang chạy giữa chừng khi trình duyệt bắn scrollend sớm sau mỗi bước scrollTo(0, y)
        if (this._windowScrollRaf) return;
        this._finishCategoryScroll({ resync: false });
      };
      const onUserInterrupt = () => this._finishCategoryScroll({ resync: true });

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', () => {
        this.syncCategoryTabIndicator({ immediate: true });
        this._scheduleActiveCategoryUpdate();
      });
      window.addEventListener('scrollend', onNaturalEnd);
      window.addEventListener('wheel', onUserInterrupt, { passive: true });
      window.addEventListener('touchmove', onUserInterrupt, { passive: true });
    }

    this.updateScrollTopButton();
    this._finishCategoryScroll({ resync: false });
    this._scheduleActiveCategoryUpdate();
  }

  /**
   * Tạo HTML cụm nút hành động trên thẻ món:
   * - Món đơn đang có trong giỏ: hiện bộ đếm [- Số lượng +] trực tiếp ngay trên thẻ
   * - Món đơn chưa có trong giỏ: hiện nút [+ Thêm Món]
   * - Món Combo: hiện nút [Tùy Chọn Món] (kèm số phần đã chọn nếu có)
   */
  _buildProductActionHtml(product) {
    const safeId = escapeHtml(product.id);
    const safeName = escapeHtml(product.name);
    const isCombo = Boolean(product.is_combo);
    const qtyInCart = this.cart.getProductQuantity(product.id);

    if (isCombo) {
      return `
        <button type="button" 
          class="btn-select-product bg-[#ffc72c] hover:bg-[#ffbf1a] text-gray-950 border border-amber-300 font-extrabold text-xs sm:text-sm py-2 px-3 sm:px-3.5 rounded-xl active:scale-95 transition flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ml-auto"
          data-id="${safeId}"
          data-is-combo="true">
          ${IconSliders('w-3.5 h-3.5')}
          <span>Tùy Chỉnh Combo${qtyInCart > 0 ? ` (${qtyInCart})` : ''}</span>
        </button>
      `;
    }

    if (qtyInCart > 0) {
      return `
        <div class="inline-flex items-center border-2 border-[#d71920] rounded-xl overflow-hidden bg-red-50/60 shadow-sm ml-auto flex-shrink-0">
          <button type="button" class="btn-card-qty-minus w-9 h-9 flex items-center justify-center text-[#d71920] hover:bg-red-100 active:scale-95 transition font-black"
            data-id="${safeId}" aria-label="Giảm 1 ${safeName}">
            ${IconMinus('w-3.5 h-3.5')}
          </button>
          <span data-role="card-qty-val" class="min-w-[28px] px-1 text-center text-xs sm:text-sm font-black text-gray-900 tabular-nums" aria-live="polite">${qtyInCart}</span>
          <button type="button" class="btn-card-qty-plus w-9 h-9 flex items-center justify-center bg-[#d71920] text-white hover:bg-[#b81218] active:scale-95 transition font-black"
            data-id="${safeId}" aria-label="Thêm 1 ${safeName}">
            ${IconPlus('w-3.5 h-3.5')}
          </button>
        </div>
      `;
    }

    return `
      <button type="button" 
        class="btn-select-product bg-[#d71920] hover:bg-[#b81218] text-white shadow-sm font-extrabold text-xs sm:text-sm py-2 px-3 sm:px-3.5 rounded-xl active:scale-95 transition flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ml-auto"
        data-id="${safeId}"
        data-is-combo="false">
        ${IconPlus('w-3.5 h-3.5')}
        <span>Thêm Ngay</span>
      </button>
    `;
  }

  /**
   * Đồng bộ tức thì bộ đếm [- Số lượng +] chỉ cho đúng thẻ món vừa thay đổi (không đụng DOM các thẻ khác)
   */
  syncProductCardControls() {
    if (typeof document === 'undefined' || !this.productMap) return;
    document.querySelectorAll('[data-action-slot-id]').forEach(slot => {
      const pid = slot.dataset.actionSlotId;
      const product = this.productMap.get(String(pid));
      if (!product) return;

      const isCombo = Boolean(product.is_combo);
      const qtyInCart = this.cart.getProductQuantity(product.id);
      const nextMode = isCombo ? `combo:${qtyInCart}` : (qtyInCart > 0 ? 'stepper' : 'empty');

      if (!isCombo && slot._lastActionMode === 'stepper' && nextMode === 'stepper') {
        const qtySpan = typeof slot.querySelector === 'function' ? slot.querySelector('[data-role="card-qty-val"]') : null;
        if (qtySpan) {
          if (qtySpan.textContent !== String(qtyInCart)) {
            qtySpan.textContent = String(qtyInCart);
          }
          slot._lastActionSig = `stepper:${qtyInCart}`;
          return;
        }
      }

      const nextSig = `${nextMode}:${qtyInCart}`;
      if (slot._lastActionSig === nextSig) return;

      slot.innerHTML = this._buildProductActionHtml(product);
      slot._lastActionMode = nextMode;
      slot._lastActionSig = nextSig;
    });
  }

  /**
   * Lọc thông minh tối đa 3 món lẻ / ăn kèm để gợi ý bù đủ mốc chiết khấu trong 1 chạm
   */
  getUpsellSuggestions(neededAmount) {
    if (!this.menuData || !Array.isArray(this.menuData.categories) || neededAmount <= 0) return [];
    const seen = new Set();
    const candidates = [];
    const minCandidatePrice = neededAmount <= 3000 ? 1000 : 5000;

    this.menuData.categories.forEach(cat => {
      (cat.products || []).forEach(p => {
        const pid = String(p.id);
        const price = Number(p.price) || 0;
        if (!p.is_combo && price >= minCandidatePrice && price <= 65000 && !seen.has(pid)) {
          seen.add(pid);
          candidates.push(p);
        }
      });
    });

    // Ưu tiên 1: Món giúp cán mốc ngay trong 1 chạm (price >= neededAmount và chênh lệch nhỏ nhất)
    // Ưu tiên 2: Món ăn kèm/nước ngọt phổ biến có giá gần neededAmount nhất
    candidates.sort((a, b) => {
      const aReaches = a.price >= neededAmount && a.price <= neededAmount + 25000;
      const bReaches = b.price >= neededAmount && b.price <= neededAmount + 25000;
      if (aReaches !== bReaches) return aReaches ? -1 : 1;
      return Math.abs(a.price - neededAmount) - Math.abs(b.price - neededAmount);
    });

    return candidates.slice(0, 3);
  }

  handleQuickAddUpsell(productId) {
    const product = this.productMap.get(String(productId));
    if (!product) return null;
    this.cart.addItem(product, [], 1);
    this.updateFloatingCart();
    this.syncProductCardControls();
    bounceCartBadge(document.getElementById('floating-cart-badge'));
    return product;
  }

  handleEditComboInCart(cartItem) {
    if (!cartItem) return;
    const product = this.productMap.get(String(cartItem.productId));
    if (!product) {
      showToast('Không tìm thấy dữ liệu gốc của Combo này', 'warning');
      return;
    }

    this.comboModal.open(
      product,
      (configuredProduct, newSelectedOptions) => {
        this.cart.updateItemOptions(cartItem.cartItemId, configuredProduct, newSelectedOptions);
        this.updateFloatingCart();
        this.syncProductCardControls();
        this.cartDrawer.render();
        showToast(`Đã lưu tùy chỉnh cho "${configuredProduct.name}"!`, 'success');
      },
      {
        initialSelectedOptions: cartItem.selectedOptions || [],
        submitLabel: 'Lưu Tùy Chỉnh'
      }
    );
  }

  /**
   * Lấy tối đa 3 món/combo nổi bật nhất để gợi ý ngay trong Giỏ hàng trống
   */
  getFeaturedEmptyCartItems() {
    if (!this.menuData || !Array.isArray(this.menuData.categories)) return [];
    const picked = [];
    const seen = new Set();

    const priorityIds = Array.isArray(this.config?.priorityProductIds)
      ? this.config.priorityProductIds.map(String)
      : [];

    for (const id of priorityIds) {
      const prod = this.productMap?.get(id);
      if (prod && !seen.has(String(prod.id))) {
        seen.add(String(prod.id));
        picked.push({
          ...prod,
          badge: this._getProductBadge(prod)
        });
        if (picked.length >= 3) return picked;
      }
    }

    for (const cat of this.menuData.categories) {
      for (const prod of cat.products || []) {
        if (prod && !seen.has(String(prod.id))) {
          seen.add(String(prod.id));
          picked.push({
            ...prod,
            badge: this._getProductBadge(prod)
          });
          if (picked.length >= 3) return picked;
        }
      }
    }

    return picked;
  }

  /**
   * Xử lý khi khách bấm chọn nhanh món từ Trạng thái trống của Giỏ hàng
   */
  handlePickFromEmptyCart(productId) {
    const product = this.productMap?.get(String(productId));
    if (!product) return;

    if (product.is_combo) {
      this.comboModal.open(product, (configuredProduct, selectedOptions) => {
        this.cart.addItem(configuredProduct, selectedOptions, 1);
        triggerHaptic(10);
        this.updateFloatingCart();
        this.syncProductCardControls();
        this.cartDrawer.render();
        bounceCartBadge(document.getElementById('floating-cart-badge'));
        showToast(`Đã thêm "${product.name}" vào giỏ hàng!`, 'success');
      });
    } else {
      this.cart.addItem(product, [], 1);
      triggerHaptic(10);
      this.updateFloatingCart();
      this.syncProductCardControls();
      this.cartDrawer.render();
      bounceCartBadge(document.getElementById('floating-cart-badge'));
      showToast(`Đã thêm "${product.name}" vào giỏ hàng!`, 'success');
    }
  }

  /**
   * Chuyển cảnh mượt khi người dùng lọc từ khóa hoặc bấm chip tìm kiếm nhanh
   */
  transitionMenuFilter(filterKeyword = '') {
    runViewTransition(() => {
      this.renderMenuSections(filterKeyword, { animateCards: true });
    });
  }

  renderMenuSections(filterKeyword = '', { animateCards = false } = {}) {
    const container = document.getElementById('menu-sections-container');
    if (!container || !this.menuData) return;

    const normKeyword = normalizeVietnamese(filterKeyword);
    let totalMatchedProducts = 0;
    let globalCardIndex = 0;
    let html = '';

    this.menuData.categories.forEach((cat, catIdx) => {
      const orderedProducts = this._getSortedCategoryProducts(cat.products || []);
      const matchedProducts = orderedProducts.filter(p => {
        if (!normKeyword) return true;
        const badgeText = this._getProductBadge(p);
        const haystack = normalizeVietnamese(`${p.name || ''} ${p.description || ''} ${badgeText}`);
        return haystack.includes(normKeyword);
      });

      if (matchedProducts.length === 0) return;
      totalMatchedProducts += matchedProducts.length;

      let cardsHtml = '';
      matchedProducts.forEach(product => {
        const isCombo = Boolean(product.is_combo);
        const safeProductId = escapeHtml(product.id);
        const safeProductName = escapeHtml(product.name);
        const safeImg = safeImageUrl(product.image);
        const badgeText = this._getProductBadge(product);
        const isTopRank = badgeText.includes('#1');

        const badgeHtml = badgeText
          ? `
            <div class="mb-1">
              <span class="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wide ${
                isTopRank
                  ? 'bg-gradient-to-r from-[#d71920] to-orange-500 text-white shadow-sm'
                  : 'bg-amber-100 text-red-800 border border-amber-300'
              }">
                ${IconFlame('w-3 h-3 flex-shrink-0')}
                <span>${escapeHtml(badgeText)}</span>
              </span>
            </div>
          `
          : '';

        // Ưu tiên tải sớm 4 ảnh đầu tiên (Above-the-fold) tối ưu LCP; ảnh đã nạp trong phiên hiển thị tức thì 100% không chớp lại khi lọc tìm kiếm
        const isAlreadyLoaded = Boolean(this._loadedImageSet && this._loadedImageSet.has(safeImg));
        const isAboveFold = globalCardIndex < 4;
        const imgLoadingAttr = isAlreadyLoaded
          ? ''
          : (isAboveFold ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" decoding="async"');
        globalCardIndex++;

        const originalPrice = Number(product.price) || 0;
        let priceDisplayHtml = '';

        if (originalPrice >= 100000) {
          const discount = Math.floor(originalPrice / 100000) * 15000;
          const discountedPrice = originalPrice - discount;
          priceDisplayHtml = `
            <div class="mt-2 space-y-1">
              <div class="flex items-center gap-1.5 text-xs text-gray-500">
                <span class="text-[11px] font-medium text-gray-600 whitespace-nowrap">Giá gốc:</span>
                <span class="line-through font-bold text-gray-500 whitespace-nowrap">${formatCurrency(originalPrice)}</span>
              </div>
              <div class="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
                <div class="flex items-baseline gap-1">
                  <span class="text-xs font-extrabold text-[#d71920] whitespace-nowrap">Chỉ còn:</span>
                  <span class="text-base sm:text-lg font-black text-red-600 whitespace-nowrap">${formatCurrency(discountedPrice)}</span>
                </div>
                <span class="text-[10px] font-black text-green-800 bg-green-50 px-1.5 py-0.5 rounded-md border border-green-200 whitespace-nowrap">
                  Tiết kiệm -${Math.round(discount / 1000)}k
                </span>
              </div>
            </div>
          `;
        } else {
          priceDisplayHtml = `
            <div class="mt-2 space-y-1">
              <div class="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
                <div class="flex items-baseline gap-1">
                  <span class="text-xs font-bold text-gray-700 whitespace-nowrap">Giá món:</span>
                  <span class="text-base sm:text-lg font-black text-gray-900 whitespace-nowrap">${formatCurrency(originalPrice)}</span>
                </div>
                <span class="text-[10px] font-bold text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200 whitespace-nowrap">
                  Đơn từ 100k giảm ngay 15k
                </span>
              </div>
            </div>
          `;
        }

        const cardBorderClass = isTopRank
          ? 'border-amber-300 ring-1 ring-amber-200/80 magic-border-beam'
          : 'border-gray-200/90';

        cardsHtml += `
          <div class="product-card bg-white rounded-2xl border ${cardBorderClass} shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between p-3 sm:p-4">
            <div class="flex gap-2.5 sm:gap-3.5 items-start">
              <button type="button" 
                class="btn-preview-image text-left focus:outline-none relative w-20 h-20 sm:w-28 sm:h-28 rounded-xl bg-amber-50/50 p-1 border border-amber-100 flex-shrink-0 overflow-hidden flex items-center justify-center self-start cursor-zoom-in group active:scale-95 transition${isAlreadyLoaded ? '' : ' skeleton-shimmer'}"
                data-id="${safeProductId}"
                aria-label="Xem ảnh lớn ${safeProductName}"
                title="Nhấn để xem ảnh to">
                <img src="${safeImg}" 
                  alt="${safeProductName}" 
                  width="112"
                  height="112"
                  ${imgLoadingAttr}
                  class="menu-food-img${isAlreadyLoaded ? ' is-loaded' : ''} w-full h-full object-contain">
                ${isCombo ? `
                  <span class="absolute top-1 left-1 bg-[#d71920] text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-sm uppercase tracking-wide">
                    Combo
                  </span>
                ` : ''}
                <span class="absolute bottom-1 right-1 w-5 h-5 rounded-md bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-sm">
                  ${IconZoomIn('w-3 h-3')}
                </span>
              </button>

              <div class="flex-1 min-w-0">
                ${badgeHtml}
                <h4 class="font-extrabold text-sm sm:text-base text-gray-900 leading-snug break-words">${safeProductName}</h4>
                ${formatDescriptionHtml(product.description)}
                ${priceDisplayHtml}
              </div>
            </div>

          <div class="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2">
              <span class="text-[11px] text-gray-600 font-medium flex items-center gap-1 truncate min-w-0">
                ${isCombo ? `${IconSliders('w-3.5 h-3.5 text-amber-600 flex-shrink-0')} <span class="truncate">Chọn vị gà & nước</span>` : `${IconClock('w-3.5 h-3.5 text-green-700 flex-shrink-0')} <span class="truncate">Nóng giòn chuẩn vị</span>`}
              </span>
              <div data-action-slot-id="${safeProductId}" class="ml-auto flex-shrink-0">
                ${this._buildProductActionHtml(product)}
              </div>
            </div>
          </div>
        `;
      });

      const safeCatSlug = escapeHtml(cat.slug);
      const safeCatName = escapeHtml(this._getCategoryDisplayName(cat));
      const sectionDotHtml =
        catIdx === 0
          ? `<span class="text-[#d71920] flex items-center flex-shrink-0">${IconFlame('w-4 h-4 sm:w-5 sm:h-5')}</span>`
          : `<span class="w-3 h-3 rounded-full bg-[#d71920] flex-shrink-0" aria-hidden="true"></span>`;

      html += `
        <section id="section-${safeCatSlug}" class="space-y-3 scroll-mt-28">
          <div class="flex items-center justify-between pb-1.5 border-b-2 border-amber-200">
            <h3 class="font-black text-base sm:text-lg text-gray-900 uppercase tracking-tight flex items-center gap-2">
              ${sectionDotHtml}
              <span>${safeCatName}</span>
            </h3>
            <span class="text-xs font-bold text-gray-600">${matchedProducts.length} món</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            ${cardsHtml}
          </div>
        </section>
      `;
    });

    if (totalMatchedProducts === 0) {
      const quickSuggestions = [
        ['ban chay', '🔥 Bán chạy'],
        ['ga gion', '🍗 Gà Giòn'],
        ['ga sot cay', '🌶️ Gà Sốt Cay'],
        ['mi y', '🍝 Mì Ý'],
        ['burger', '🍔 Burger & Cơm'],
        ['pepsi', '🥤 Nước ngọt']
      ];
      const chipsHtml = quickSuggestions
        .map(
          ([kw, label]) => `
            <button type="button" data-quick-search="${kw}"
              class="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200/90 text-xs font-extrabold transition active:scale-95 shadow-xs">
              ${label}
            </button>
          `
        )
        .join('');

      container.innerHTML = `
        <div class="text-center py-12 sm:py-14 bg-white rounded-3xl border border-gray-200/90 shadow-sm px-4 sm:px-6 animate-tab-fade">
          <div class="w-16 h-16 mx-auto mb-3.5 rounded-2xl bg-gradient-to-br from-red-50 to-amber-100 border border-amber-200/80 text-[#d71920] flex items-center justify-center shadow-xs animate-float-gentle">
            ${IconSearch('w-7 h-7')}
          </div>
          <p class="font-black text-gray-900 text-base sm:text-lg">Không tìm thấy món phù hợp với "${escapeHtml(filterKeyword)}"</p>
          <p class="text-xs text-gray-600 mt-1 max-w-md mx-auto">Thử chọn nhanh một danh mục quen thuộc bên dưới hoặc xem lại toàn bộ thực đơn nóng giòn nhé:</p>
          <div class="mt-4 flex flex-wrap items-center justify-center gap-2 max-w-lg mx-auto" role="group" aria-label="Từ khóa gợi ý nhanh">
            ${chipsHtml}
          </div>
          <button type="button" id="btn-reset-search" class="mt-5 bg-[#d71920] hover:bg-[#b81218] font-extrabold text-xs px-5 py-2.5 rounded-xl text-white shadow-sm active:scale-95 transition">
            Xem Tất Cả Món Ăn
          </button>
        </div>
      `;
    } else {
      container.innerHTML = html;
      if (typeof container.querySelectorAll === 'function') {
        container.querySelectorAll('img.menu-food-img').forEach(img => {
          if (img.complete && img.naturalWidth > 0) {
            const rawSrc = img.getAttribute?.('src');
            if (rawSrc) this._loadedImageSet?.add(rawSrc);
            img.classList?.add('is-loaded');
            img.parentElement?.classList?.remove('skeleton-shimmer');
          }
        });
        container.querySelectorAll('[data-action-slot-id]').forEach(slot => {
          const pid = slot.dataset?.actionSlotId;
          const prod = this.productMap?.get(String(pid));
          if (prod) {
            const isC = Boolean(prod.is_combo);
            const q = this.cart.getProductQuantity(prod.id);
            const m = isC ? `combo:${q}` : (q > 0 ? 'stepper' : 'empty');
            slot._lastActionMode = m;
            slot._lastActionSig = `${m}:${q}`;
          }
        });
      }
      if (animateCards) {
        staggerAnimateCards(container, '.product-card', 8);
      }
    }
    this.setupScrollSpy();
  }

  openProductImagePreview(product) {
    if (!product) return;
    const isCombo = Boolean(product.is_combo);
    const originalPrice = Number(product.price) || 0;
    const discount = originalPrice >= 100000 ? Math.floor(originalPrice / 100000) * 15000 : 0;
    const displayPrice = originalPrice - discount;

    this.imageModal.open({
      title: product.name,
      image: product.image,
      description: product.description,
      price: displayPrice,
      originalPrice: originalPrice,
      isCombo: isCombo,
      onAction: () => {
        this.handleProductClick(product.id, isCombo);
      }
    });
  }

  handleProductClick(productId, isCombo, triggerEl = null) {
    const product = this.productMap ? this.productMap.get(String(productId)) : null;
    if (!product) return;

    if (isCombo) {
      this.comboModal.open(product, (configuredProduct, selectedOptions) => {
        this.cart.addItem(configuredProduct, selectedOptions, 1);
        triggerHaptic(10);
        this.updateFloatingCart();
        this.syncProductCardControls();
        bounceCartBadge(document.getElementById('floating-cart-badge'));

        showUndoToast(`Đã thêm "${product.name}" vào giỏ!`, () => {
          const undone = this.cart.undoLastAdd();
          if (undone) {
            this.updateFloatingCart();
            this.syncProductCardControls();
            bounceCartBadge(document.getElementById('floating-cart-badge'));
            showToast(`Đã hoàn tác: Bỏ "${undone.name}" khỏi giỏ`, 'info');
          }
        });
      });
    } else {
      this.cart.addItem(product, [], 1);
      triggerHaptic(10);
      this.updateFloatingCart();
      this.syncProductCardControls();
      const badgeEl = document.getElementById('floating-cart-badge');
      if (triggerEl) {
        flyToCart(triggerEl, badgeEl);
      } else {
        bounceCartBadge(badgeEl);
      }

      showUndoToast(`Đã thêm "${product.name}" vào giỏ!`, () => {
        const undone = this.cart.undoLastAdd();
        if (undone) {
          this.updateFloatingCart();
          this.syncProductCardControls();
          bounceCartBadge(document.getElementById('floating-cart-badge'));
          showToast(`Đã hoàn tác: Bỏ "${undone.name}" khỏi giỏ`, 'info');
        }
      });
    }
  }

  updateFloatingCart() {
    const totalItems = this.cart.getTotalItemCount();
    const totals = this.cart.getTotals(this.orderType, this.config);
    const freeshipThreshold = this.config.freeshipThreshold || 200000;

    // Chỉ bắn pháo hoa khi người dùng thực sự vừa chạm thêm món vượt qua mốc Freeship
    if (
      this.orderType !== 'dinein' &&
      this.lastOriginalTotal < freeshipThreshold &&
      totals.originalTotal >= freeshipThreshold
    ) {
      fireFreeshipMilestone();
    }
    this.lastOriginalTotal = totals.originalTotal;

    const badgeEl = document.getElementById('floating-cart-badge');
    const labelEl = document.getElementById('floating-cart-price-label');
    const priceEl = document.getElementById('floating-cart-final-price');
    const hintEl = document.getElementById('floating-cart-discount-hint');
    const origWrapper = document.getElementById('floating-cart-original-wrapper');
    const origPriceEl = document.getElementById('floating-cart-original-price');
    const openCartBtn = document.getElementById('btn-open-cart-drawer');

    if (openCartBtn) {
      if (totalItems > 0) {
        openCartBtn.classList.add('has-items-glow');
      } else {
        openCartBtn.classList.remove('has-items-glow');
      }
    }

    if (badgeEl) badgeEl.innerText = totalItems;
    if (labelEl) labelEl.innerText = this.orderType ? 'Thực trả:' : 'Tạm tính:';
    if (priceEl) animateNumberTicker(priceEl, totals.finalTotal, formatCurrency);

    if (totalItems > 0 && totals.originalTotal > 0) {
      if (origWrapper) origWrapper.classList.remove('hidden');
      if (origPriceEl) animateNumberTicker(origPriceEl, totals.originalTotal, formatCurrency);
    } else {
      if (origWrapper) origWrapper.classList.add('hidden');
      if (origPriceEl) origPriceEl._tickerValue = 0;
    }

    if (hintEl) {
      if (totalItems === 0) {
        hintEl.innerText =
          this.orderType === 'dinein'
            ? '(Ăn tại quán • Chưa chọn món)'
            : this.orderType === 'delivery'
              ? '(Giao tận nơi • Chưa chọn món)'
              : '(Chưa chọn món • Giảm 15k mỗi 100k)';
        hintEl.className = 'text-[11px] text-gray-600 font-semibold truncate mt-0.5';
      } else if (totals.originalTotal < 100000) {
        const needed = 100000 - totals.originalTotal;
        const modeHint = this.orderType === 'dinein' ? ' (Ăn tại quán)' : '';
        hintEl.innerText = `Thêm ${formatCurrency(needed)} để giảm ngay 15k!${modeHint}`;
        hintEl.className = 'text-[11px] text-red-700 font-extrabold truncate mt-0.5';
      } else if (totals.originalTotal < 200000) {
        const needed = 200000 - totals.originalTotal;
        const perk = this.orderType === 'dinein' ? 'giảm 30k!' : 'giảm 30k & Freeship!';
        hintEl.innerText = `Đã giảm 15k • Thêm ${formatCurrency(needed)} để ${perk}`;
        hintEl.className = 'text-[11px] text-green-700 font-extrabold truncate mt-0.5';
      } else {
        const currentStep = Math.floor(totals.originalTotal / 100000);
        const nextStep = (currentStep + 1) * 100000;
        const needed = nextStep - totals.originalTotal;
        const nextDisc = (currentStep + 1) * 15;
        hintEl.innerText = `Đã giảm ${Math.round(totals.discountAmount / 1000)}k • Thêm ${formatCurrency(needed)} để giảm ${nextDisc}k!`;
        hintEl.className = 'text-[11px] text-green-700 font-extrabold truncate mt-0.5';
      }
    }
  }

  bindGlobalEvents() {
    if (this._globalEventsBound) return;
    this._globalEventsBound = true;

    // 1. Mở drawer giỏ hàng ở footer & nút cuộn nhanh lên đầu trang
    document.getElementById('btn-open-cart-drawer')?.addEventListener('click', () => {
      this.cartDrawer.open();
    });
    document.getElementById('btn-open-cart-info')?.addEventListener('click', () => {
      this.cartDrawer.open();
    });
    document.getElementById('btn-scroll-top')?.addEventListener('click', () => {
      this.scrollToTop();
    });

    // 2. Mở bảng Thông tin Shop & Thanh Đặt lại đơn cũ 1 chạm
    document.getElementById('info-hub-bar')?.addEventListener('click', e => {
      const btn = e.target?.closest?.('[data-info-tab]');
      if (btn && btn.dataset.infoTab) {
        this.infoModal.open(btn.dataset.infoTab);
      }
    });
    document.getElementById('recent-order-quick-bar')?.addEventListener('click', e => {
      const btn = e.target?.closest?.('#btn-quick-reorder-latest');
      if (btn) {
        this.handleReorderById(btn.dataset.reorderId || '');
      }
    });

    // 3. Ủy quyền sự kiện (Event Delegation) cho thanh Category Tabs
    const categoryTabs = document.getElementById('category-tabs');
    bindMouseDragScroll(categoryTabs);
    categoryTabs?.addEventListener('click', e => {
      const tabBtn = e.target?.closest?.('.category-tab-btn');
      if (tabBtn && tabBtn.dataset.slug) {
        this.scrollToCategory(tabBtn.dataset.slug);
      }
    });

    // 4. Ủy quyền 1 listener duy nhất cho toàn bộ danh sách thực đơn (#menu-sections-container)
    const searchInput = document.getElementById('menu-search-input');
    const clearBtn = document.getElementById('clear-search-btn');
    const menuSectionsEl = document.getElementById('menu-sections-container');

    // Chốt chặn dự phòng toàn cục: nếu bất kỳ thẻ <img> nào lỗi mạng thì tự thay bằng FALLBACK_FOOD_IMAGE (0 inline onerror)
    bindGlobalImageFallback(document);

    // Tự động cập nhật ngay huy hiệu giờ mở cửa khi người dùng quay lại tab sau khi khóa máy / chuyển ứng dụng
    this._boundSyncHours = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        this.syncStoreHoursBadge();
      }
    };
    document.addEventListener?.('visibilitychange', this._boundSyncHours);
    if (typeof window !== 'undefined') {
      window.addEventListener?.('focus', this._boundSyncHours);
    }

    const syncSearchAffordances = (val) => {
      const kbdHint = document.getElementById('search-kbd-hint');
      if (val) {
        clearBtn?.classList.remove('hidden');
        kbdHint?.classList.add('opacity-0');
      } else {
        clearBtn?.classList.add('hidden');
        kbdHint?.classList.remove('opacity-0');
      }
    };

    // Phím tắt nhanh trên máy tính: nhấn "/" hoặc Ctrl+K / Cmd+K để nhảy vào ô tìm món, Escape để xóa nhanh từ khóa
    this._boundGlobalShortcut = (e) => {
      if (!e || getActiveModalCount() > 0) return;
      const liveSearchInput = document.getElementById('menu-search-input');
      if (!liveSearchInput) return;

      const isCtrlOrCmdK = (e.ctrlKey || e.metaKey) && !e.altKey && String(e.key || '').toLowerCase() === 'k';
      const activeTag = String(e.target?.tagName || '').toUpperCase();
      const isEditableTarget =
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT' ||
        Boolean(e.target?.isContentEditable);

      if (isCtrlOrCmdK || (e.key === '/' && !isEditableTarget && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        const wasEmpty = !liveSearchInput.value;
        e.preventDefault?.();
        liveSearchInput.focus?.();
        liveSearchInput.select?.();
        if (e.key === '/' && wasEmpty) {
          setTimeout(() => {
            if (liveSearchInput.value === '/') {
              liveSearchInput.value = '';
              syncSearchAffordances('');
            }
          }, 0);
        }
        return;
      }

      if (e.key === 'Escape' && (e.target === liveSearchInput || document.activeElement === liveSearchInput)) {
        if (liveSearchInput.value) {
          e.preventDefault?.();
          liveSearchInput.value = '';
          syncSearchAffordances('');
          this.transitionMenuFilter('');
        } else {
          liveSearchInput.blur?.();
        }
      }
    };
    document.addEventListener?.('keydown', this._boundGlobalShortcut);

    // Gỡ hiệu ứng Shimmer & ghi nhớ URL ảnh đã nạp xong để không bao giờ chớp lại khi lọc tìm kiếm
    menuSectionsEl?.addEventListener(
      'load',
      e => {
        const img = e.target;
        if (img && img.classList?.contains('menu-food-img')) {
          const rawSrc = img.getAttribute?.('src');
          if (rawSrc) this._loadedImageSet?.add(rawSrc);
          img.classList.add('is-loaded');
          img.parentElement?.classList?.remove('skeleton-shimmer');
        }
      },
      true
    );

    menuSectionsEl?.addEventListener('click', e => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      // Nút thử tải lại thực đơn khi lỗi mạng
      if (target.closest('#btn-retry-menu')) {
        this.retryLoadMenu();
        return;
      }

      // Chip gợi ý từ khóa nhanh ở màn hình Tìm kiếm trống
      const quickSearchChip = target.closest('[data-quick-search]');
      if (quickSearchChip) {
        const kw = quickSearchChip.dataset.quickSearch || '';
        if (searchInput) searchInput.value = kw;
        syncSearchAffordances(kw);
        this.transitionMenuFilter(kw);
        return;
      }

      // Nút đặt lại tìm kiếm (đồng bộ ẩn nút Xóa)
      if (target.closest('#btn-reset-search')) {
        if (searchInput) searchInput.value = '';
        syncSearchAffordances('');
        this.transitionMenuFilter('');
        return;
      }

      // Xem ảnh phóng to
      const previewBtn = target.closest('.btn-preview-image');
      if (previewBtn) {
        const product = this.productMap.get(String(previewBtn.dataset.id));
        if (product) this.openProductImagePreview(product);
        return;
      }

      // Tăng / Giảm trực tiếp trên thẻ món đơn (Inline Stepper)
      const minusCardBtn = target.closest('.btn-card-qty-minus');
      if (minusCardBtn) {
        const pid = String(minusCardBtn.dataset.id);
        this.cart.updateQuantity(`${pid}_base`, -1);
        this.updateFloatingCart();
        this.syncProductCardControls();
        bounceCartBadge(document.getElementById('floating-cart-badge'));
        return;
      }

      const plusCardBtn = target.closest('.btn-card-qty-plus');
      if (plusCardBtn) {
        const pid = String(plusCardBtn.dataset.id);
        const product = this.productMap.get(pid);
        if (product) {
          this.cart.addItem(product, [], 1);
          this.updateFloatingCart();
          this.syncProductCardControls();
          flyToCart(plusCardBtn, document.getElementById('floating-cart-badge'));
        }
        return;
      }

      // Thêm món mới / Mở tùy chọn Combo
      const selectBtn = target.closest('.btn-select-product');
      if (selectBtn) {
        const isCombo = selectBtn.dataset.isCombo === 'true';
        this.handleProductClick(selectBtn.dataset.id, isCombo, selectBtn);
      }
    });

    // 5. Tìm kiếm món ăn thông minh không dấu (Debounce 200ms + View Transition mượt)
    const debouncedSearch = debounce(val => {
      this.transitionMenuFilter(val);
    }, 200);

    searchInput?.addEventListener('input', e => {
      const val = e.target.value;
      syncSearchAffordances(val);
      debouncedSearch(val);
    });

    clearBtn?.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      syncSearchAffordances('');
      this.transitionMenuFilter('');
    });
  }
}

// Khởi chạy ứng dụng khi DOM sẵn sàng
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  document.addEventListener('DOMContentLoaded', () => {
    const app = new JollibeeApp();
    app.init();
  });
}
