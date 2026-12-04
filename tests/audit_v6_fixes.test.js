import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  sanitizeVietnamesePhone,
  isValidVietnamesePhone,
  bindGlobalImageFallback,
  FALLBACK_FOOD_IMAGE,
  trapFocusInModal,
  resetActiveModalCount,
  registerOpenModal
} from '../js/utils.js';
import { Cart } from '../js/cart.js';
import { ComboModal } from '../js/components/combo-modal.js';
import { ImageModal } from '../js/components/image-modal.js';
import { CartDrawer } from '../js/components/cart-drawer.js';
import { openTimeWheelPicker } from '../js/components/time-picker.js';
import { showToast, showUndoToast } from '../js/components/ui-feedback.js';
import { JollibeeApp } from '../js/app.js';

describe('Comprehensive Audit Fixes & UX Upgrades (v6.0)', () => {
  it('[CRITICAL #1] Xem ảnh từ ComboModal & CartDrawer tính chuẩn giá đặt hộ sau chiết khấu (-15k/100k) và nhãn giá rõ ràng cho món < 100k', () => {
    resetActiveModalCount();
    let capturedPreview = null;
    const spyImageModal = {
      open(payload) {
        capturedPreview = payload;
      }
    };

    const btnListeners = {};
    const mockPreviewBtn = {
      addEventListener(ev, fn) {
        btnListeners[ev] = fn;
      }
    };
    const mockContainer = {
      id: 'combo-modal-container',
      innerHTML: '',
      querySelector: () => null,
      querySelectorAll: () => []
    };

    global.document = {
      body: { classList: { add() {}, remove() {}, contains: () => false }, appendChild() {} },
      getElementById(id) {
        if (id === 'combo-modal-container') return mockContainer;
        if (id === 'combo-modal-image-preview-btn') return mockPreviewBtn;
        return null;
      },
      addEventListener() {},
      removeEventListener() {}
    };

    const comboModal = new ComboModal('combo-modal-container', spyImageModal);
    comboModal.open({
      id: '158',
      name: 'Cặp Đôi Ăn Ý',
      description: '2 Gà Giòn + 2 Mì Ý + 2 Nước',
      base_price: 145000,
      price: 145000,
      image: 'images/products/4000742_cap-oi-an-y.webp',
      option_groups: [
        {
          group_id: 'g_mi',
          group_name: 'CHỌN MÌ',
          options: [
            { option_id: 'mi_vua', name: 'Mì vừa', extra_price: 0, is_default: true },
            { option_id: 'mi_lon', name: 'Mì lớn', extra_price: 55000, is_default: false }
          ]
        }
      ]
    });

    // Khi Combo ở mức 145.000đ -> Giá ưu đãi phải là 130.000đ (gạch ngang 145.000đ)
    btnListeners.click?.();
    assert.ok(capturedPreview);
    assert.equal(capturedPreview.price, 130000);
    assert.equal(capturedPreview.originalPrice, 145000);

    // Khi khách Up Mì Lớn (+55k -> 200.000đ) -> Giảm 30.000đ -> Giá ưu đãi 170.000đ
    comboModal.state.selectOption('g_mi', { option_id: 'mi_lon', name: 'Mì lớn', extra_price: 55000 });
    btnListeners.click?.();
    assert.equal(capturedPreview.price, 170000);
    assert.equal(capturedPreview.originalPrice, 200000);
    comboModal.close();

    // Kiểm tra mở ảnh từ CartDrawer (.btn-cart-img-preview) cũng truyền đúng giá sau giảm 130.000đ & mô tả món
    let panelClickHandler = null;
    const mockDrawerPanel = {
      id: 'cart-drawer-panel',
      classList: { remove() {} },
      addEventListener(ev, fn) {
        if (ev === 'click') panelClickHandler = fn;
      },
      querySelector: () => null,
      querySelectorAll: () => []
    };
    const mockDrawerContainer = {
      id: 'cart-drawer-container',
      innerHTML: '',
      querySelector: (sel) => (sel === '#cart-drawer-panel' ? mockDrawerPanel : null),
      querySelectorAll: () => []
    };
    global.document.getElementById = (id) => (id === 'cart-drawer-container' ? mockDrawerContainer : null);

    const cart = new Cart();
    cart.clear();
    cart.addItem({
      id: '158',
      name: 'Cặp Đôi Ăn Ý',
      description: '2 Gà + 2 Mì Ý',
      price: 145000,
      is_combo: true,
      image: 'images/products/4000742_cap-oi-an-y.webp'
    });
    const drawer = new CartDrawer(cart, {}, null, null, spyImageModal);
    drawer._bindDelegatedPanelEvents(mockDrawerPanel);

    capturedPreview = null;
    panelClickHandler?.({
      target: {
        closest: (sel) =>
          sel === '.btn-cart-img-preview'
            ? {
                dataset: {
                  img: 'images/products/4000742_cap-oi-an-y.webp',
                  name: 'Cặp Đôi Ăn Ý',
                  price: '145000',
                  desc: '2 Gà + 2 Mì Ý',
                  isCombo: 'true'
                }
              }
            : null
      }
    });
    assert.ok(capturedPreview);
    assert.equal(capturedPreview.price, 130000);
    assert.equal(capturedPreview.originalPrice, 145000);
    assert.equal(capturedPreview.description, '2 Gà + 2 Mì Ý');
    assert.equal(capturedPreview.isCombo, true);

    // Kiểm tra ImageModal với món lẻ < 100k hiển thị "Giá món tại Jollibee:" thay vì "Giá đặt hộ ưu đãi:"
    const imgModalContainer = { id: 'image-modal-container', innerHTML: '', querySelector: () => null };
    global.document.getElementById = (id) => (id === 'image-modal-container' ? imgModalContainer : null);
    const realImgModal = new ImageModal();
    realImgModal.open({ title: 'Khoai Tây Vừa', image: 'images/products/1860001-1_khoai-tay-chien-vua.webp', price: 25000, originalPrice: 25000 });
    assert.ok(imgModalContainer.innerHTML.includes('Giá món tại Jollibee:'));
    assert.ok(!imgModalContainer.innerHTML.includes('Giá đặt hộ ưu đãi:'));
    realImgModal.close();
  });

  it('[CRITICAL #2] JollibeeApp.loadMenu() chống Race Condition khi gọi chồng lấp: request cũ bị abort không được xóa thực đơn của request mới', async () => {
    const tabsEl = { innerHTML: '<button>Tab đã nạp</button>' };
    const menuContainer = { innerHTML: '<section>Thực đơn mới</section>' };
    global.document = {
      getElementById(id) {
        if (id === 'category-tabs') return tabsEl;
        if (id === 'menu-sections-container') return menuContainer;
        return null;
      },
      addEventListener() {},
      removeEventListener() {}
    };
    global.window = { JOLLIBEE_CONFIG: {} };

    let callIndex = 0;
    const origFetch = global.fetch;
    global.fetch = (_url, opts) => {
      callIndex++;
      if (callIndex === 1) {
        return new Promise((_resolve, reject) => {
          opts?.signal?.addEventListener('abort', () => {
            const abortErr = new Error('The operation was aborted.');
            abortErr.name = 'AbortError';
            reject(abortErr);
          });
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          categories: [{ slug: 'ga-gion', name: 'Gà Giòn', products: [{ id: 'p1', name: 'Gà 1 miếng', price: 35000 }] }]
        })
      });
    };

    try {
      const app = new JollibeeApp();
      const firstPromise = app.loadMenu();
      const secondPromise = app.loadMenu(); // Hủy request 1 và nạp thành công request 2

      const [firstOk, secondOk] = await Promise.all([firstPromise, secondPromise]);
      assert.equal(firstOk, false, 'Request 1 bị thay thế phải trả về false êm ái');
      assert.equal(secondOk, true, 'Request 2 mới nhất phải thành công');
      assert.ok(!menuContainer.innerHTML.includes('Không thể tải thực đơn'), 'Request 1 bị hủy không được ghi đè thông báo lỗi lên giao diện');
      assert.equal(tabsEl.innerHTML, '<button>Tab đã nạp</button>', 'Không được xóa trắng #category-tabs');
      assert.equal(app.productMap.get('p1')?.name, 'Gà 1 miếng');
    } finally {
      global.fetch = origFetch;
    }
  });

  it('[CRITICAL #3] Cart.syncWithMenu() tự động dọn sạch món đã ngừng bán & tùy chọn Combo không còn tồn tại', () => {
    if (global.localStorage?.clear) global.localStorage.clear();
    const cart = new Cart([
      {
        cartItemId: 'discontinued_base',
        productId: '999999',
        name: 'Món Cũ Ngừng Bán',
        isCombo: false,
        basePrice: 40000,
        unitPrice: 40000,
        quantity: 1,
        selectedOptions: [],
        optionsText: ''
      },
      {
        cartItemId: 'c1_Nước:old_drink|Gà:opt_cay',
        productId: 'c1',
        name: 'Combo Gà Vui',
        isCombo: true,
        basePrice: 100000,
        unitPrice: 112000,
        quantity: 2,
        selectedOptions: [
          { group_name: 'Gà', option_id: 'opt_cay', option_name: 'Gà Sốt Cay', extra_price: 2000 },
          { group_name: 'Nước', option_id: 'old_drink', option_name: 'Nước Xoài Cũ', extra_price: 10000 }
        ],
        optionsText: 'Gà Sốt Cay (+2.000đ), Nước Xoài Cũ (+10.000đ)'
      }
    ]);
    cart.historyStack = [
      { cartItemId: 'discontinued_base', addedQty: 1 },
      { cartItemId: 'c1_Nước:old_drink|Gà:opt_cay', addedQty: 2 }
    ];

    const latestProductMap = new Map([
      [
        'c1',
        {
          id: 'c1',
          name: 'Combo Gà Vui Mới',
          base_price: 105000,
          price: 105000,
          is_combo: true,
          option_groups: [
            {
              group_id: 'g_ga',
              group_name: 'Gà',
              options: [{ option_id: 'opt_cay', name: 'Gà Sốt Cay Giòn', extra_price: 3000 }]
            }
          ]
        }
      ]
    ]);

    cart.syncWithMenu(latestProductMap);
    const items = cart.getItems();
    assert.equal(items.length, 1, 'Món ngừng kinh doanh phải được loại bỏ khỏi giỏ');
    assert.equal(items[0].name, 'Combo Gà Vui Mới');
    assert.equal(items[0].selectedOptions.length, 1, 'Option không còn trong menu mới phải được lọc sạch');
    assert.equal(items[0].selectedOptions[0].option_name, 'Gà Sốt Cay Giòn');
    assert.equal(items[0].unitPrice, 108000, 'Đơn giá cập nhật chuẩn = 105.000 + 3.000');
    assert.ok(!items[0].optionsText.includes('Nước Xoài Cũ'));
    assert.equal(cart.historyStack.length, 1, 'historyStack cũng được dọn sạch mục đã xóa');
  });

  it('[MAJOR #4] Tuân thủ CSP nghiêm ngặt: gỡ bỏ unsafe-inline khỏi script-src, bật script-src-attr none và 0 inline onerror trên toàn bộ mã nguồn', () => {
    const vercelCfg = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
    const cspHeader = vercelCfg.headers[0].headers.find(h => h.key === 'Content-Security-Policy')?.value || '';
    const scriptSrcDirective = cspHeader.split(';').map(s => s.trim()).find(s => s.startsWith('script-src '));
    assert.ok(scriptSrcDirective, 'Phải có chỉ thị script-src');
    assert.equal(scriptSrcDirective.includes("'unsafe-inline'"), false, 'script-src tuyệt đối không chứa unsafe-inline');
    assert.ok(cspHeader.includes("script-src-attr 'none'"), 'CSP phải khóa cứng script-src-attr none');

    // Quét toàn bộ index.html, js/*.js, js/components/*.js đảm bảo không còn bất kỳ inline onerror= nào
    const scanFiles = ['index.html'];
    const walkJs = (dir) => {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.posix.join(dir, ent.name);
        if (ent.isDirectory()) walkJs(full);
        else if (ent.name.endsWith('.js')) scanFiles.push(full);
      }
    };
    walkJs('js');

    for (const file of scanFiles) {
      const content = fs.readFileSync(file, 'utf8');
      assert.equal(
        /<img\b[^>]*\bonerror\s*=/i.test(content),
        false,
        `Tệp ${file} vẫn còn thuộc tính inline onerror= trên thẻ <img> gây vi phạm CSP script-src-attr 'none'!`
      );
    }

    // Kiểm tra bindGlobalImageFallback tự động thay ảnh hỏng bằng FALLBACK_FOOD_IMAGE ở pha Capture
    let captureErrorListener = null;
    const mockDoc = {
      addEventListener(ev, fn, useCapture) {
        if (ev === 'error' && useCapture === true) captureErrorListener = fn;
      }
    };
    bindGlobalImageFallback(mockDoc);
    assert.equal(typeof captureErrorListener, 'function');

    const imgClasses = new Set();
    const parentClasses = new Set(['skeleton-shimmer']);
    const brokenImg = {
      tagName: 'IMG',
      src: 'https://example.com/broken.webp',
      dataset: {},
      classList: { add: c => imgClasses.add(c) },
      parentElement: { classList: { remove: c => parentClasses.delete(c) } }
    };
    captureErrorListener({ target: brokenImg });
    assert.equal(brokenImg.src, FALLBACK_FOOD_IMAGE);
    assert.equal(imgClasses.has('is-loaded'), true);
    assert.equal(parentClasses.has('skeleton-shimmer'), false);
  });

  it('[MAJOR #5 & UX #3] Chống bấm đúp (Anti-Double-Submit) khi Sao chép đơn / Link gom đơn & hiện phản hồi "Đã chép!" tại chỗ', async () => {
    let panelClickHandler = null;
    const shareBtnClasses = new Set();
    const mockShareBtn = {
      id: 'btn-share-cart-link',
      disabled: false,
      innerHTML: 'Link gom đơn',
      classList: {
        add: (...c) => c.forEach(x => shareBtnClasses.add(x)),
        remove: (...c) => c.forEach(x => shareBtnClasses.delete(x))
      },
      closest: (sel) => (sel === '#btn-share-cart-link' ? mockShareBtn : null)
    };
    const mockCopyOrderBtn = {
      id: 'btn-copy-order',
      disabled: false,
      closest: (sel) => (sel === '#btn-copy-order' ? mockCopyOrderBtn : null)
    };
    const mockPanel = {
      addEventListener(ev, fn) {
        if (ev === 'click') panelClickHandler = fn;
      }
    };

    let clipboardWriteCalls = 0;
    let resolveClipboard = null;
    const origNav = global.navigator;
    const origWin = global.window;
    global.window = { isSecureContext: true, location: { href: 'https://jollibee-discount-order.vercel.app/' } };
    Object.defineProperty(global, 'navigator', {
      configurable: true,
      value: {
        vibrate: () => true,
        clipboard: {
          writeText: () => {
            clipboardWriteCalls++;
            return new Promise(res => { resolveClipboard = res; });
          }
        }
      }
    });
    global.document = {
      getElementById: (id) => (id === 'btn-share-cart-link' ? mockShareBtn : null),
      createElement: () => ({
        style: {},
        classList: { add() {}, remove() {} },
        setAttribute() {},
        focus() {},
        select() {},
        querySelector: () => null,
        addEventListener() {},
        remove() {}
      }),
      body: { classList: { add() {}, remove() {} }, appendChild() {}, removeChild() {} }
    };

    try {
      const cart = new Cart();
      cart.clear();
      cart.addItem({ id: '158', name: 'Cặp Đôi Ăn Ý', price: 145000 });
      const drawer = new CartDrawer(cart, {});
      drawer.showToast = () => {};
      drawer.orderType = 'delivery';
      drawer.customerInfo = {
        lastName: 'Nguyễn',
        firstName: 'Minh',
        phone: '+84 985 194 873',
        address: '123 Cầu Giấy, HN'
      };
      drawer._bindDelegatedPanelEvents(mockPanel);

      // 1. Nhấp đúp liên tiếp vào nút Sao Chép Đơn khi Promise clipboard chưa kịp trả về
      const p1 = panelClickHandler({ target: mockCopyOrderBtn });
      const p2 = panelClickHandler({ target: mockCopyOrderBtn });
      assert.equal(mockCopyOrderBtn.disabled, true, 'Nút Sao chép đơn phải tạm khóa khi đang xử lý');
      assert.equal(clipboardWriteCalls, 1, 'Chạm đúp chỉ được thực thi sao chép đúng 1 lần');
      resolveClipboard();
      await Promise.all([p1, p2]);
      assert.equal(mockCopyOrderBtn.disabled, false, 'Mở khóa nút sau khi hoàn tất');
      assert.equal(drawer.customerInfo.phone, '0985194873', 'SĐT +84 tự động chuẩn hóa về 10 số 0985194873');

      // 2. Nhấp nút Link gom đơn -> hiện ngay trạng thái "Đã chép!" màu xanh lục bảo
      const s1 = panelClickHandler({ target: mockShareBtn });
      resolveClipboard();
      await s1;
      assert.ok(mockShareBtn.innerHTML.includes('Đã chép!'));
      assert.equal(shareBtnClasses.has('bg-emerald-100'), true);
      drawer.close();
    } finally {
      Object.defineProperty(global, 'navigator', { configurable: true, value: origNav });
      global.window = origWin;
    }
  });

  it('[MAJOR #6 & MINOR #8] Focus Trap kéo tiêu điểm lạc về Modal trên cùng, TimePicker có aria-activedescendant & Toast không chồng lấp', () => {
    resetActiveModalCount();
    let activeEl = { id: 'outside-body' };
    const docKeyHandlers = [];

    global.document = {
      get activeElement() { return activeEl; },
      body: {
        classList: { add() {}, remove() {} },
        appendChild() {}
      },
      addEventListener(ev, fn) {
        if (ev === 'keydown') docKeyHandlers.push(fn);
      },
      removeEventListener(ev, fn) {
        if (ev === 'keydown') {
          const i = docKeyHandlers.indexOf(fn);
          if (i !== -1) docKeyHandlers.splice(i, 1);
        }
      }
    };

    const drawerFirst = { id: 'drawer-first', offsetParent: {}, focus() { activeEl = this; } };
    const topModalFirst = { id: 'top-first', offsetParent: {}, focus() { activeEl = this; } };
    const topModalLast = { id: 'top-last', offsetParent: {}, focus() { activeEl = this; } };

    const releaseDrawer = trapFocusInModal({
      contains: (el) => el === drawerFirst,
      querySelectorAll: () => [drawerFirst],
      addEventListener() {},
      removeEventListener() {}
    });
    const releaseTop = trapFocusInModal({
      contains: (el) => el === topModalFirst || el === topModalLast,
      querySelectorAll: () => [topModalFirst, topModalLast],
      addEventListener() {},
      removeEventListener() {}
    });

    // Giả lập tiêu điểm lọt ra ngoài body -> nhấn Tab phải kéo vào topModalFirst (KHÔNG bị drawer bên dưới cướp focus)
    activeEl = { id: 'outside-body' };
    docKeyHandlers.forEach(fn => fn({ key: 'Tab', shiftKey: false, preventDefault() {} }));
    assert.equal(activeEl, topModalFirst);

    releaseTop();
    releaseDrawer();

    // Kiểm tra TimePicker đồng bộ aria-activedescendant cho cả cột Giờ và Phút
    const hourAttrs = {};
    const minAttrs = {};
    const mockHourCol = {
      scrollTop: 0,
      style: {},
      innerHTML: '',
      setAttribute: (k, v) => { hourAttrs[k] = v; },
      removeAttribute: (k) => { delete hourAttrs[k]; },
      addEventListener() {},
      querySelectorAll: () => []
    };
    const mockMinCol = {
      scrollTop: 0,
      style: {},
      innerHTML: '',
      setAttribute: (k, v) => { minAttrs[k] = v; },
      removeAttribute: (k) => { delete minAttrs[k]; },
      addEventListener() {},
      querySelectorAll: () => []
    };
    global.document.createElement = () => ({
      id: '',
      className: '',
      innerHTML: '',
      classList: { add() {}, remove() {} },
      setAttribute() {},
      addEventListener() {},
      remove() {},
      querySelector: (sel) => (sel === '#time-wheel-hour' ? mockHourCol : sel === '#time-wheel-minute' ? mockMinCol : null),
      querySelectorAll: () => []
    });
    global.document.getElementById = () => null;

    openTimeWheelPicker({
      nowProvider: () => new Date('2026-11-26T14:10:00+07:00') // sớm nhất 14:40
    });
    assert.equal(hourAttrs['aria-activedescendant'], 'tw-hour-14');
    assert.equal(minAttrs['aria-activedescendant'], 'tw-min-40');
    assert.ok(mockHourCol.innerHTML.includes('id="tw-hour-14"'));
    resetActiveModalCount();

    // Kiểm tra showToast và showUndoToast tự dọn nhau để không bao giờ đè 2 Toast cùng lúc
    const mountedToasts = new Map();
    global.document = {
      getElementById: (id) => mountedToasts.get(id) || null,
      body: {
        appendChild(el) {
          mountedToasts.set(el.id, el);
        }
      },
      createElement: () => ({
        id: '',
        className: '',
        innerHTML: '',
        classList: { add() {} },
        setAttribute() {},
        addEventListener() {},
        querySelector: () => null,
        remove() {
          mountedToasts.delete(this.id);
        }
      })
    };

    showUndoToast('Đã thêm Gà Giòn', () => {});
    assert.equal(mountedToasts.has('global-undo-toast'), true);
    showToast('Vui lòng chọn hình thức nhận', 'warning');
    assert.equal(mountedToasts.has('global-undo-toast'), false, 'Mở Toast mới phải gỡ Undo Toast cũ');
    assert.equal(mountedToasts.has('cart-toast'), true);
  });

  it('[MAJOR #7 & UX #1, #2] Chuẩn hóa SĐT +84, phím tắt "/" & Escape cho ô Tìm kiếm và tách gọn module guide-scenes-data.js', () => {
    // 1. Kiểm tra chuẩn hóa SĐT +84, 84, dấu gạch ngang, dấu chấm
    assert.equal(sanitizeVietnamesePhone('+84 985 194 873'), '0985194873');
    assert.equal(sanitizeVietnamesePhone('84985194873'), '0985194873');
    assert.equal(sanitizeVietnamesePhone('+840912-345.678'), '0912345678');
    assert.equal(isValidVietnamesePhone('+84 985 194 873'), true);
    assert.equal(isValidVietnamesePhone('0985-194-873'), true);
    assert.equal(isValidVietnamesePhone('+84 123 456'), false);

    // 2. Kiểm tra kích thước guide-video-player.js đã tách gọn hơn 50% (từ 2.267 dòng xuống < 1.100 dòng) và css/input.css có scrollbar-gutter: stable
    const playerLines = fs.readFileSync('js/components/guide-video-player.js', 'utf8').split('\n').length;
    assert.ok(playerLines < 1100, `guide-video-player.js đã tách gọn (${playerLines} dòng < 1100 dòng)`);
    assert.ok(fs.existsSync('js/components/guide-scenes-data.js'));
    assert.ok(fs.readFileSync('css/input.css', 'utf8').includes('scrollbar-gutter: stable'));

    // 3. Kiểm tra phím tắt "/" focus ô tìm kiếm (bỏ qua khi Modal đang mở) & phím Escape xóa nhanh từ khóa
    resetActiveModalCount();
    let searchFocused = false;
    const kbdClasses = new Set();
    const clearClasses = new Set(['hidden']);
    const mockSearchInput = {
      tagName: 'INPUT',
      value: '',
      focus() { searchFocused = true; },
      select() {},
      blur() { searchFocused = false; },
      addEventListener() {}
    };
    const mockKbdHint = {
      classList: { add: c => kbdClasses.add(c), remove: c => kbdClasses.delete(c) }
    };
    const mockClearBtn = {
      classList: { add: c => clearClasses.add(c), remove: c => clearClasses.delete(c) },
      addEventListener() {}
    };

    const docListeners = {};
    global.window = { JOLLIBEE_CONFIG: {}, addEventListener() {}, removeEventListener() {} };
    global.document = {
      hidden: false,
      get activeElement() { return searchFocused ? mockSearchInput : { tagName: 'BODY' }; },
      getElementById(id) {
        if (id === 'menu-search-input') return mockSearchInput;
        if (id === 'search-kbd-hint') return mockKbdHint;
        if (id === 'clear-search-btn') return mockClearBtn;
        return null;
      },
      addEventListener(ev, fn) {
        (docListeners[ev] = docListeners[ev] || []).push(fn);
      },
      removeEventListener() {}
    };

    const app = new JollibeeApp();
    app.bindGlobalEvents();

    // Nhấn "/" trên trang chính -> focus ngay vào ô tìm kiếm
    let slashPrevented = false;
    docListeners.keydown?.forEach(fn =>
      fn({ key: '/', target: { tagName: 'BODY' }, preventDefault() { slashPrevented = true; } })
    );
    assert.equal(slashPrevented, true);
    assert.equal(searchFocused, true);

    // Gõ từ khóa rồi nhấn Escape ngay trong ô tìm kiếm -> xóa sạch từ khóa & hiện lại gợi ý "/"
    mockSearchInput.value = 'ga gion';
    kbdClasses.add('opacity-0');
    docListeners.keydown?.forEach(fn =>
      fn({ key: 'Escape', target: mockSearchInput, preventDefault() {} })
    );
    assert.equal(mockSearchInput.value, '');
    assert.equal(kbdClasses.has('opacity-0'), false);

    // Khi đang mở một Modal bất kỳ -> nhấn "/" KHÔNG được nhảy focus ra ô tìm kiếm nền
    searchFocused = false;
    registerOpenModal('dummy-modal', () => {});
    docListeners.keydown?.forEach(fn =>
      fn({ key: '/', target: { tagName: 'BODY' }, preventDefault() {} })
    );
    assert.equal(searchFocused, false);
    resetActiveModalCount();
    app.destroy();
  });
});
