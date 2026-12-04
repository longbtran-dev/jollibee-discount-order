import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getStoreOperatingStatus,
  encodeSharedCartParam,
  decodeSharedCartParam,
  buildSharedCartUrl,
  getRecentOrders,
  saveRecentOrderSnapshot,
  applyRecentOrderToCart,
  RECENT_ORDERS_STORAGE_KEY
} from '../js/store-features.js';
import { Cart } from '../js/cart.js';
import { CartDrawer } from '../js/components/cart-drawer.js?v=5.2';
import { InfoModal } from '../js/components/info-modal.js?v=5.2';
import { showGroupOrderGuideModal } from '../js/components/ui-feedback.js?v=5.2';
import { getActiveModalCount, resetActiveModalCount } from '../js/utils.js';
import { formatOrderText } from '../js/order-message.js';
import { JollibeeApp } from '../js/app.js';

const menuData = JSON.parse(fs.readFileSync('data/menu.json', 'utf8'));
const productMap = new Map();
menuData.categories.forEach(cat => {
  (cat.products || []).forEach(p => productMap.set(String(p.id), p));
});

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
    clear: () => store.clear()
  };
}

describe('v5.0 Upgrades: WebP Assets, OG Metadata, Shared Group Cart, 1-Tap Reorder & Smart Store Hours', () => {
  beforeEach(() => {
    global.localStorage = createMemoryStorage();
  });

  it('Tối ưu ảnh WebP & Nhận diện thương hiệu: toàn bộ ảnh menu là .webp, tổng dung lượng images/ < 4MB, có đủ Favicon + OG Banner + Preload', () => {
    for (const cat of menuData.categories) {
      for (const prod of cat.products || []) {
        if (prod.image) {
          assert.ok(prod.image.endsWith('.webp'), `Ảnh món ${prod.id} phải ở định dạng .webp (${prod.image})`);
          assert.ok(fs.existsSync(prod.image), `Thiếu tệp ảnh món: ${prod.image}`);
        }
        for (const group of prod.option_groups || []) {
          for (const opt of group.options || []) {
            if (opt.image) {
              assert.ok(opt.image.endsWith('.webp'), `Ảnh tùy chọn ${opt.option_id} phải ở định dạng .webp (${opt.image})`);
              assert.ok(fs.existsSync(opt.image), `Thiếu tệp ảnh tùy chọn: ${opt.image}`);
            }
          }
        }
      }
    }

    const walkBytes = (dir) => {
      let total = 0;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, entry.name);
        total += entry.isDirectory() ? walkBytes(p) : fs.statSync(p).size;
      }
      return total;
    };
    const totalMb = walkBytes('images') / (1024 * 1024);
    assert.ok(totalMb < 4, `Tổng dung lượng thư mục images/ (${totalMb.toFixed(2)} MB) phải nhỏ hơn 4 MB sau khi nén WebP`);

    assert.ok(fs.existsSync('images/favicon.svg'), 'Phải có images/favicon.svg');
    assert.ok(fs.existsSync('images/apple-touch-icon.png'), 'Phải có images/apple-touch-icon.png');
    assert.ok(fs.existsSync('images/og-banner.jpg'), 'Phải có ảnh bìa Zalo/FB images/og-banner.jpg');

    const html = fs.readFileSync('index.html', 'utf8');
    assert.ok(html.includes('href="images/favicon.svg"'), 'index.html phải nhúng favicon.svg');
    assert.ok(html.includes('property="og:image"'), 'index.html phải có thẻ og:image');
    assert.ok(html.includes('images/og-banner.jpg'), 'og:image phải trỏ tới images/og-banner.jpg');
    assert.ok(html.includes('rel="preload" href="data/menu.json?v='), 'index.html phải preload data/menu.json kèm cache-busting');
  });

  it('getStoreOperatingStatus nhận diện chuẩn khung giờ hoạt động 09:00 – 21:00 giờ Việt Nam và đánh dấu đơn đặt trước ngoài giờ', () => {
    // 13:30 VN (06:30 UTC) -> Đang mở cửa
    const noonStatus = getStoreOperatingStatus(new Date('2026-12-04T06:30:00Z'));
    assert.equal(noonStatus.state, 'open');
    assert.equal(noonStatus.isOpen, true);
    assert.equal(noonStatus.isAfterHours, false);

    // 20:30 VN (13:30 UTC) -> Sắp đóng quầy 21:00
    const closingStatus = getStoreOperatingStatus(new Date('2026-12-04T13:30:00Z'));
    assert.equal(closingStatus.state, 'closing_soon');
    assert.equal(closingStatus.isOpen, true);
    assert.equal(closingStatus.isClosingSoon, true);

    // 22:15 VN (15:15 UTC) -> Ngoài giờ (tối muộn)
    const nightStatus = getStoreOperatingStatus(new Date('2026-12-04T15:15:00Z'));
    assert.equal(nightStatus.state, 'closed');
    assert.equal(nightStatus.isAfterHours, true);
    assert.ok(nightStatus.deliveryHint.includes('09:00 – 21:00'));

    // 07:45 VN (00:45 UTC) -> Trước giờ mở cửa sáng
    const morningStatus = getStoreOperatingStatus(new Date('2026-12-04T00:45:00Z'));
    assert.equal(morningStatus.state, 'closed');
    assert.equal(morningStatus.isAfterHours, true);

    // Kiểm tra formatOrderText gắn nhãn [ĐẶT TRƯỚC NGOÀI GIỜ MỞ CỬA 09:00–21:00] khi chốt đơn ngoài giờ
    const msgAfterHours = formatOrderText(
      { lastName: 'Trần', firstName: 'Long', phone: '0985194873', address: '123 Cầu Giấy' },
      [{ name: 'Cặp Đôi Ăn Ý', unitPrice: 145000, quantity: 1 }],
      { originalTotal: 145000, discountAmount: 15000, shippingFee: 10000, finalTotal: 140000 },
      'delivery',
      { isAfterHoursPreOrder: true }
    );
    assert.ok(msgAfterHours.includes('[ĐẶT TRƯỚC NGOÀI GIỜ MỞ CỬA 09:00–21:00]'));
  });

  it('encodeSharedCartParam & decodeSharedCartParam mã hóa gọn giỏ hàng nhóm (?cart=...) và nạp tự động qua hydrateSharedCartFromUrl', () => {
    const comboProd = productMap.get('158');
    const singleProd = Array.from(productMap.values()).find(p => !p.is_combo);
    assert.ok(comboProd && singleProd);

    // Chọn tùy chọn Gà Sốt Cay / nâng cỡ nếu có trong nhóm đầu của Combo 158
    const customOpt = comboProd.option_groups[0].options[1] || comboProd.option_groups[0].options[0];
    const cart = new Cart([]);
    cart.addItem(comboProd, [{ group_id: comboProd.option_groups[0].group_id, option_id: customOpt.option_id, option_name: customOpt.name, extra_price: customOpt.extra_price }], 2);
    cart.addItem(singleProd, [], 3);

    const shareUrl = buildSharedCartUrl(cart.getItems(), 'https://jollibee-discount-order.vercel.app/');
    assert.ok(shareUrl.includes('?cart='), 'URL chia sẻ phải chứa tham số ?cart=');
    assert.ok(shareUrl.length < 140, `URL chia sẻ phải siêu ngắn gọn dễ gửi Zalo (${shareUrl})`);

    const rawParam = new URL(shareUrl).searchParams.get('cart');
    const decoded = decodeSharedCartParam(rawParam, productMap);
    assert.equal(decoded.length, 2);
    assert.equal(decoded[0].product.id, '158');
    assert.equal(decoded[0].quantity, 2);
    assert.ok(decoded[0].selectedOptions.some(o => String(o.option_id) === String(customOpt.option_id)), 'Giữ nguyên tùy chọn vị gà khách đã chọn trong link chia sẻ');
    assert.equal(decoded[1].product.id, String(singleProd.id));
    assert.equal(decoded[1].quantity, 3);

    // Kiểm tra chống dữ liệu rác/độc hại trên URL
    assert.deepEqual(decodeSharedCartParam('99999999*999~<script>', productMap), []);

    // Kiểm tra JollibeeApp.hydrateSharedCartFromUrl nạp giỏ hàng và xóa ?cart= khỏi thanh địa chỉ
    let replacedUrl = null;
    global.window = {
      JOLLIBEE_CONFIG: {},
      location: {
        href: shareUrl,
        search: `?cart=${encodeURIComponent(rawParam)}`
      },
      history: {
        replaceState: (_s, _t, clean) => { replacedUrl = clean; }
      }
    };
    global.document = {
      body: { classList: { add() {}, remove() {} }, style: {}, appendChild() {} },
      addEventListener() {},
      removeEventListener() {},
      getElementById: () => ({
        innerHTML: '',
        classList: { add() {}, remove() {} },
        addEventListener() {},
        setAttribute() {},
        removeAttribute() {},
        querySelector: () => null,
        querySelectorAll: () => []
      }),
      querySelector: () => null,
      querySelectorAll: () => []
    };

    const app = new JollibeeApp();
    app.productMap = productMap;
    app.cart.clear();
    app.hydrateSharedCartFromUrl();

    assert.equal(app.cart.getTotalItemCount(), 5, 'Giỏ hàng người nhận phải nạp đủ 5 phần ăn từ link chia sẻ');
    assert.equal(replacedUrl, '/', 'Phải dọn sạch ?cart= khỏi URL sau khi nạp xong');
    app.cartDrawer.close();
  });

  it('saveRecentOrderSnapshot & applyRecentOrderToCart lưu tối đa 3 đơn gần nhất (gộp đơn trùng) và đặt lại 1 chạm chuẩn giá mới', () => {
    const comboProd = productMap.get('158');
    const singleProd = Array.from(productMap.values()).find(p => !p.is_combo);

    const cart = new Cart([]);
    cart.addItem(comboProd, [], 1);
    cart.addItem(singleProd, [], 2);
    const pricing = cart.getTotals('delivery', {});

    const snap1 = saveRecentOrderSnapshot(cart.getItems(), 'delivery', pricing, new Date('2026-12-04T08:00:00Z'));
    assert.ok(snap1);
    assert.ok(snap1.summaryTitle.includes(comboProd.name));
    assert.equal(getRecentOrders().length, 1);

    // Chốt lại đúng giỏ hàng đó lần 2 -> cập nhật lên đầu chứ không tạo bản sao trùng lặp
    saveRecentOrderSnapshot(cart.getItems(), 'delivery', pricing, new Date('2026-12-04T08:10:00Z'));
    assert.equal(getRecentOrders().length, 1, 'Không nhân bản đơn trùng hệt nhau');

    // Khôi phục đơn cũ vào một giỏ hàng rỗng mới
    const freshCart = new Cart([]);
    freshCart.clear();
    const restored = applyRecentOrderToCart(getRecentOrders()[0], freshCart, productMap, { replace: true });
    assert.equal(restored.addedCount, 3);
    assert.equal(restored.orderType, 'delivery');
    assert.equal(freshCart.getTotalItemCount(), 3);
  });

  it('Nút hướng dẫn Link gom đơn (#btn-share-cart-help, #btn-empty-group-order-help, #btn-info-group-order-help) & showGroupOrderGuideModal hoạt động chuẩn LIFO', () => {
    resetActiveModalCount();
    const drawerContainer = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
    const infoContainer = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
    let appendedGuideModal = null;
    const listeners = {};

    global.document = {
      body: {
        classList: { add() {}, remove() {} },
        style: {},
        appendChild(el) { appendedGuideModal = el; }
      },
      getElementById: (id) => {
        if (id === 'cart-drawer-container') return drawerContainer;
        if (id === 'info-modal-container') return infoContainer;
        return null;
      },
      createElement: () => ({
        id: '',
        className: '',
        innerHTML: '',
        classList: { add() {}, remove() {} },
        setAttribute() {},
        addEventListener() {},
        querySelector: (sel) => ({
          addEventListener: (ev, fn) => { listeners[`${sel}:${ev}`] = fn; },
          querySelectorAll: () => []
        }),
        remove() { appendedGuideModal = null; }
      }),
      addEventListener() {},
      removeEventListener() {}
    };

    // 1. Giỏ hàng trống hiện nút #btn-empty-group-order-help
    const cart = new Cart([]);
    cart.clear();
    const drawer = new CartDrawer(cart, {});
    drawer.render();
    assert.ok(drawerContainer.innerHTML.includes('id="btn-empty-group-order-help"'), 'Giỏ trống có nút xem cách dùng Link gom đơn');

    // 2. Giỏ hàng có món hiện cặp nút #btn-share-cart-link + #btn-share-cart-help
    cart.addItem(productMap.get('158'), [], 1);
    drawerContainer.innerHTML = '';
    drawer.render();
    assert.ok(drawerContainer.innerHTML.includes('id="btn-share-cart-link"'), 'Giỏ có món hiện nút Link gom đơn');
    assert.ok(drawerContainer.innerHTML.includes('id="btn-share-cart-help"'), 'Ngay cạnh nút Link gom đơn phải có nút Hướng dẫn (#btn-share-cart-help)');

    // 3. InfoModal tab Hướng dẫn có nút #btn-info-group-order-help
    const infoModal = new InfoModal({ hotline: '0985194873' });
    infoModal.open('guide');
    assert.ok(infoContainer.innerHTML.includes('id="btn-info-group-order-help"'), 'InfoModal có nút xem cách dùng Link gom đơn');
    infoModal.close();

    // 4. Mở showGroupOrderGuideModal -> đăng ký LIFO Stack, không dùng vh/backdrop-blur, bấm nút Sao Chép gọi callback & đóng sạch
    let copyTriggered = false;
    showGroupOrderGuideModal({
      hasItemsInCart: true,
      onCopyShareLink: () => { copyTriggered = true; }
    });
    assert.ok(appendedGuideModal, 'Đã mở hộp thoại hướng dẫn Link gom đơn');
    assert.ok(appendedGuideModal.innerHTML.includes('Cách Dùng "Link Gom Đơn" Nhóm'));
    assert.ok(appendedGuideModal.innerHTML.includes('id="btn-copy-from-group-guide"'));
    assert.ok(!appendedGuideModal.className.includes('backdrop-blur'));
    assert.equal(getActiveModalCount(), 1);

    listeners['#btn-copy-from-group-guide:click']?.();
    assert.equal(copyTriggered, true, 'Bấm nút Sao Chép ngay trong hộp thoại hướng dẫn gọi hàm chép link');
    assert.equal(getActiveModalCount(), 0, 'Đóng hộp thoại hướng dẫn giải phóng Modal Stack về 0');
  });
});
