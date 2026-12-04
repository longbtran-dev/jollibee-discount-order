import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runViewTransition, animateNumberTicker } from '../js/effects.js';
import { formatCurrency } from '../js/order-message.js';
import { JollibeeApp, buildMenuSkeletonHtml } from '../js/app.js';
import { Cart } from '../js/cart.js';
import { CartDrawer } from '../js/components/cart-drawer.js';

const menuData = JSON.parse(fs.readFileSync('data/menu.json', 'utf8'));

describe('Skeleton, Smart Empty States, View Transitions & Magic UI Accents', () => {
  it('runViewTransition gọi document.startViewTransition khi trình duyệt hỗ trợ và fallback đồng bộ an toàn khi không có', () => {
    let mutated = 0;
    global.window = { matchMedia: () => ({ matches: false }) };
    global.document = {};

    // Fallback khi trình duyệt không có startViewTransition
    runViewTransition(() => { mutated += 1; });
    assert.equal(mutated, 1);

    // Khi trình duyệt hỗ trợ startViewTransition
    let vtCalled = false;
    global.document = {
      hidden: false,
      startViewTransition: (cb) => {
        vtCalled = true;
        cb();
        return { finished: Promise.resolve(), skipTransition() {} };
      }
    };
    runViewTransition(() => { mutated += 1; });
    assert.equal(vtCalled, true);
    assert.equal(mutated, 2);
  });

  it('animateNumberTicker cập nhật đồng bộ lần đầu và lăn số mượt qua rAF tới đúng giá trị đích khi tổng tiền thay đổi', () => {
    const rafQueue = [];
    global.window = {
      matchMedia: () => ({ matches: false }),
      requestAnimationFrame: (cb) => {
        rafQueue.push(cb);
        return rafQueue.length;
      },
      cancelAnimationFrame: () => {}
    };

    const priceEl = { innerText: '0 đ', dataset: {}, classList: { add() {}, remove() {} } };

    // Lần đầu gán từ 0 -> 130.000đ: chạy rAF nội suy mượt
    animateNumberTicker(priceEl, 130000, formatCurrency);
    assert.ok(rafQueue.length > 0, 'Phải xếp hàng rAF để lăn số mượt');

    // Khung hình đầu (t = 0ms) & giữa chừng (t = 100ms)
    rafQueue.shift()(1000);
    rafQueue.shift()(1100);
    assert.notEqual(priceEl.innerText, '0 đ');

    // Khung hình cuối (t = 1300ms) -> khớp chính xác 130.000đ
    while (rafQueue.length > 0) {
      rafQueue.shift()(1300);
    }
    assert.equal(priceEl.innerText, formatCurrency(130000));
  });

  it('buildMenuSkeletonHtml tạo bộ khung Shimmer Skeleton khớp lưới 2 cột thực đơn', () => {
    const html = buildMenuSkeletonHtml(4);
    assert.ok(html.includes('skeleton-shimmer'), 'Phải dùng hiệu ứng sóng ánh sáng skeleton-shimmer');
    const cardMatches = html.match(/skeleton-product-card/g) || [];
    assert.equal(cardMatches.length, 4, 'Mặc định sinh 4 thẻ skeleton cân đối lưới 2 cột');
  });

  it('Trạng thái trống Tìm kiếm hiển thị các chip gợi ý lọc nhanh 1 chạm & thẻ Bán chạy #1 có viền sáng magic-border-beam', () => {
    const menuContainer = { innerHTML: '', querySelectorAll: () => [] };
    global.window = { JOLLIBEE_CONFIG: {} };
    global.document = {
      addEventListener: () => {},
      removeEventListener: () => {},
      getElementById: (id) => (id === 'menu-sections-container' ? menuContainer : null),
      querySelector: () => null,
      querySelectorAll: () => []
    };

    const app = new JollibeeApp();
    app.config = {
      priorityProductIds: ['158', '680'],
      productBadges: { '158': 'Bán chạy #1' }
    };
    app.menuData = menuData;

    // 1. Render thực đơn đầy đủ -> Thẻ #1 có hiệu ứng viền sáng Magic UI (magic-border-beam)
    app.renderMenuSections('');
    assert.ok(menuContainer.innerHTML.includes('magic-border-beam'), 'Thẻ Bán chạy #1 phải có hiệu ứng magic-border-beam');

    // 2. Render từ khóa không khớp -> Empty State có các chip gợi ý 1 chạm (data-quick-search) và nút Xem tất cả
    app.renderMenuSections('mon khong ton tai xyz');
    assert.ok(menuContainer.innerHTML.includes('data-quick-search="ga gion"'), 'Empty state tìm kiếm phải có chip gợi ý Gà Giòn');
    assert.ok(menuContainer.innerHTML.includes('data-quick-search="mi y"'), 'Empty state tìm kiếm phải có chip gợi ý Mì Ý');
    assert.ok(menuContainer.innerHTML.includes('id="btn-reset-search"'), 'Vẫn giữ nút Xem Tất Cả Món Ăn');
  });

  it('Trạng thái trống Giỏ hàng hiển thị danh sách Combo gợi ý chọn nhanh ngay trong giỏ', () => {
    const drawerContainer = {
      innerHTML: '',
      querySelector: () => null,
      querySelectorAll: () => []
    };
    global.document = {
      body: { classList: { add() {}, remove() {} }, appendChild() {} },
      addEventListener: () => {},
      removeEventListener: () => {},
      getElementById: (id) => (id === 'cart-drawer-container' ? drawerContainer : null),
      querySelector: () => null,
      querySelectorAll: () => []
    };

    const cart = new Cart();
    cart.clear();

    const sampleFeatured = [
      { id: '158', name: 'Cặp Đôi Ăn Ý', price: 145000, image: 'images/158.jpg', is_combo: true, badge: 'Bán chạy #1' }
    ];

    const drawer = new CartDrawer(cart, {}, null, null, null, {
      getFeaturedEmptyCartItems: () => sampleFeatured
    });
    drawer.render();

    assert.ok(drawerContainer.innerHTML.includes('Giỏ hàng của bạn đang trống'));
    assert.ok(drawerContainer.innerHTML.includes('Cặp Đôi Ăn Ý'), 'Giỏ trống phải gợi ý ngay Combo Bán Chạy');
    assert.ok(drawerContainer.innerHTML.includes('btn-empty-cart-pick'), 'Có nút chọn nhanh món ngay từ giỏ trống');
  });
});
