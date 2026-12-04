import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { InfoModal, resolveVideoEmbed } from '../js/components/info-modal.js';
import {
  GuideVideoPlayer,
  GUIDE_VIDEO_SCENES,
  buildSleekCursorSvg,
  detectDefaultGuideDevice,
  startLiveMainPageTour
} from '../js/components/guide-video-player.js';
import { getActiveModalCount, resetActiveModalCount } from '../js/utils.js';

describe('InfoModal (Guide Video, Customer Reviews & Policies)', () => {
  it('resolveVideoEmbed nhận diện chuẩn YouTube, YouTube Shorts, MP4 và chặn URL không an toàn', () => {
    const yt1 = resolveVideoEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    assert.deepEqual(yt1, { type: 'iframe', src: 'https://www.youtube.com/embed/dQw4w9WgXcQ' });

    const ytShorts = resolveVideoEmbed('https://www.youtube.com/shorts/abc123XYZ_-');
    assert.deepEqual(ytShorts, { type: 'iframe', src: 'https://www.youtube.com/embed/abc123XYZ_-' });

    const mp4 = resolveVideoEmbed('videos/huong-dan.mp4');
    assert.deepEqual(mp4, { type: 'video', src: 'videos/huong-dan.mp4' });

    assert.equal(resolveVideoEmbed(''), null);
    assert.equal(resolveVideoEmbed('javascript:alert(1)'), null);
  });

  it('InfoModal mở đúng từng tab (guide, reviews, policy), tích hợp Modal Stack và hiển thị khung chờ khi chưa có video', () => {
    resetActiveModalCount();
    const mockContainer = {
      id: 'info-modal-container',
      innerHTML: '',
      addEventListener() {},
      querySelector() { return null; },
      querySelectorAll() { return []; }
    };

    global.document = {
      body: { classList: { add() {}, remove() {} }, appendChild() {} },
      getElementById: (id) => (id === 'info-modal-container' ? mockContainer : null),
      createElement: () => mockContainer,
      addEventListener() {},
      removeEventListener() {}
    };

    const config = {
      zaloLink: 'https://zalo.me/0985194873',
      facebookUrl: 'https://www.facebook.com/trnblng',
      hotline: '0985194873',
      guideVideoUrl: '',
      customerReviews: [
        { author: 'Minh Anh', tag: 'Đặt Combo Cặp Đôi', rating: 5, comment: 'Gà nóng giòn giao tận tay, rẻ hơn đặt thẳng!' }
      ],
      shopPolicies: [
        { title: 'Chính hãng 100%', desc: 'Đơn đặt trực tiếp trên hệ thống Jollibee Việt Nam.' }
      ]
    };

    const modal = new InfoModal(config);

    // 1. Mở tab Hướng dẫn khi guideVideoUrl đang trống -> hiển thị Video 9 bước + 2 phiên bản Điện thoại / Máy tính
    modal.open('guide');
    assert.equal(getActiveModalCount(), 1);
    assert.ok(mockContainer.innerHTML.includes('Hướng dẫn'));
    assert.ok(mockContainer.innerHTML.includes('id="guide-coded-video-player"'), 'Phải nhúng trình phát video mô phỏng bằng code');
    assert.ok(mockContainer.innerHTML.includes('9. Gửi Zalo &amp; Nhận đơn'), 'Có đủ 9 chương chi tiết tới bước nhắn tin Zalo gửi shop');
    assert.ok(mockContainer.innerHTML.includes('id="guide-device-mobile"'), 'Có nút chuyển sang giao diện Điện thoại');
    assert.ok(mockContainer.innerHTML.includes('id="guide-device-desktop"'), 'Có nút chuyển sang giao diện Máy tính');
    assert.ok(mockContainer.innerHTML.includes('id="btn-start-live-tour"'), 'Có nút kích hoạt Tour thực hành trực tiếp trên giao diện chính');
    assert.ok(mockContainer.innerHTML.includes('https://www.facebook.com/trnblng'));

    // 2. Chuyển sang tab Đánh giá / Feedback
    modal.switchTab('reviews');
    assert.ok(mockContainer.innerHTML.includes('Minh Anh'));
    assert.ok(mockContainer.innerHTML.includes('Gà nóng giòn giao tận tay'));

    // 3. Chuyển sang tab Chính sách
    modal.switchTab('policy');
    assert.ok(mockContainer.innerHTML.includes('Chính hãng 100%'));

    // 4. Khi cấu hình guideVideoUrl có link YouTube -> tự động nhúng iframe video
    modal.config.guideVideoUrl = 'https://youtu.be/dQw4w9WgXcQ';
    modal.switchTab('guide');
    assert.ok(mockContainer.innerHTML.includes('https://www.youtube.com/embed/dQw4w9WgXcQ'));

    modal.close();
    assert.equal(getActiveModalCount(), 0);
    assert.equal(mockContainer.innerHTML, '');
  });

  it('chuyển tab bên trong InfoModal giữ nguyên shell modal (không reload/chớp trắng) và không dùng backdrop-blur gây lag GPU', () => {
    resetActiveModalCount();
    let containerSetCount = 0;
    let htmlValue = '';

    const tabBtns = ['guide', 'reviews', 'policy'].map(tab => ({
      dataset: { tab },
      className: '',
      attrs: {},
      setAttribute(k, v) { this.attrs[k] = v; },
      addEventListener() {}
    }));

    const tabPanels = ['guide', 'reviews', 'policy'].map(tab => {
      const classes = new Set(tab === 'guide' ? ['block'] : ['hidden']);
      return {
        dataset: { tabPanel: tab },
        classList: {
          add: (...c) => c.forEach(x => classes.add(x)),
          remove: (...c) => c.forEach(x => classes.delete(x)),
          contains: (c) => classes.has(c)
        }
      };
    });

    const mockIndicator = { style: { transform: '' } };
    const mockScrollBody = { scrollTop: 120 };
    const mockPanel = {
      id: 'info-modal-panel',
      classList: { remove() {} },
      addEventListener() {},
      querySelector(sel) {
        if (sel === '#info-tab-indicator') return mockIndicator;
        if (sel === '.info-modal-scroll-body') return mockScrollBody;
        return null;
      },
      querySelectorAll(sel) {
        if (sel === '.info-modal-tab-btn') return tabBtns;
        if (sel === '[data-tab-panel]') return tabPanels;
        return [];
      }
    };

    const mockContainer = {
      id: 'info-modal-container',
      get innerHTML() { return htmlValue; },
      set innerHTML(val) {
        htmlValue = val;
        if (val !== '') containerSetCount++;
      },
      querySelector(sel) {
        if (sel === '#info-modal-panel' && htmlValue.includes('info-modal-panel')) return mockPanel;
        return null;
      },
      querySelectorAll(sel) {
        return mockPanel.querySelectorAll(sel);
      }
    };

    global.document = {
      body: { classList: { add() {}, remove() {} }, appendChild() {} },
      getElementById: (id) => (id === 'info-modal-container' ? mockContainer : null),
      createElement: () => mockContainer,
      addEventListener() {},
      removeEventListener() {}
    };

    const modal = new InfoModal({
      customerReviews: [{ author: 'Khách A', rating: 5, comment: 'Ngon!' }],
      shopPolicies: [{ title: 'Cam kết', desc: 'Uy tín' }]
    });

    modal.open('guide');
    assert.equal(containerSetCount, 1, 'Chỉ gán innerHTML 1 lần duy nhất khi mở modal');
    assert.ok(!htmlValue.includes('backdrop-blur'), 'Không dùng backdrop-blur gây tụt FPS');

    // Chuyển sang tab Feedback & Chính sách KHÔNG được gán lại container.innerHTML (không reload modal)
    modal.switchTab('reviews');
    assert.equal(containerSetCount, 1, 'Chuyển sang tab reviews không được reload lại modal shell');
    assert.equal(tabPanels[0].classList.contains('hidden'), true);
    assert.equal(tabPanels[1].classList.contains('hidden'), false);
    assert.equal(mockIndicator.style.transform, 'translate3d(100%, 0, 0)');
    assert.equal(mockScrollBody.scrollTop, 0);

    modal.switchTab('policy');
    assert.equal(containerSetCount, 1, 'Chuyển sang tab policy không được reload lại modal shell');
    assert.equal(tabPanels[1].classList.contains('hidden'), true);
    assert.equal(tabPanels[2].classList.contains('hidden'), false);
    assert.equal(mockIndicator.style.transform, 'translate3d(200%, 0, 0)');

    modal.close();
  });

  it('GuideVideoPlayer v4.3 tái hiện đầy đủ 9 bước (Menu -> Chi tiết món -> Up cay/Mì/Nước -> Mốc giảm & Freeship -> Zalo) trên cả 2 bản Điện thoại & Máy tính', () => {
    assert.equal(GUIDE_VIDEO_SCENES.length, 9, 'Phải có đầy đủ 9 chương chi tiết từ giao diện Menu tới gửi đơn Zalo');

    const cursorSvgHtml = buildSleekCursorSvg('Bấm chọn');
    assert.ok(!cursorSvgHtml.includes('linearGradient'), 'Không sử dụng hiệu ứng gradient lòe loẹt trên con trỏ');
    assert.ok(!cursorSvgHtml.includes('bg-gradient'), 'Thẻ hành động của con trỏ dùng màu Jollibee thuần');
    assert.ok(cursorSvgHtml.includes('fill="#d71920"'), 'Mũi tên mang màu Đỏ thương hiệu Jollibee (#d71920)');
    assert.ok(cursorSvgHtml.includes('bg-[#ffc72c]'), 'Nhãn con trỏ mang màu Vàng thương hiệu Jollibee (#ffc72c)');

    const shellHtml = GuideVideoPlayer.buildShellHtml({ hotline: '0985194873' }, 'desktop');
    assert.ok(shellHtml.includes('id="guide-desktop-playlist"'), 'Có cột danh sách phát 9 bước dành riêng cho giao diện Máy tính');
    assert.ok(shellHtml.includes('id="guide-steps-strip"'), 'Có thanh cuộn bước ngang dành riêng cho giao diện Điện thoại');
    assert.ok(shellHtml.includes('id="guide-video-subtitle-bar"'), 'Có hộp phụ đề Video Clip');

    let simulatedTargetBox = null;
    const canvasEl = {
      classList: { add() {}, remove() {} },
      getBoundingClientRect: () => ({ left: 100, top: 50, width: 400, height: 250 })
    };
    const stageEl = {
      innerHTML: '',
      querySelector(sel) {
        if (sel === '[data-guide-target="true"]' && simulatedTargetBox) {
          return {
            getAttribute: (attr) => simulatedTargetBox.attrs?.[attr] ?? null,
            getBoundingClientRect: () => simulatedTargetBox
          };
        }
        return null;
      },
      querySelectorAll() { return []; }
    };
    const badgeEl = { textContent: '' };
    const timecodeEl = { textContent: '' };
    const subtitleTagEl = { textContent: '' };
    const subtitleHtmlEl = { innerHTML: '', offsetWidth: 100, classList: { add() {}, remove() {} } };
    const activeDeviceLabelEl = { textContent: '' };
    const stepNumEl = { textContent: '' };
    const titleEl = { textContent: '' };
    const descEl = { textContent: '' };
    const cursorEl = { style: {}, classList: { add() {}, remove() {} } };
    const cursorPillTextEl = { textContent: '' };
    const cursorPillEl = {
      textContent: '',
      className: '',
      querySelector(sel) {
        return sel === '[data-cursor-pill-text]' ? cursorPillTextEl : null;
      }
    };
    const rippleEl = { offsetWidth: 20, classList: { add() {}, remove() {} } };
    const sparksEl = { classList: { add() {}, remove() {} } };

    let toggleClickHandler = null;
    let mobileBtnHandler = null;
    let desktopBtnHandler = null;
    const toggleBtn = {
      innerHTML: '',
      addEventListener(ev, fn) { if (ev === 'click') toggleClickHandler = fn; }
    };
    const mobileBtn = {
      className: '',
      setAttribute() {},
      addEventListener(ev, fn) { if (ev === 'click') mobileBtnHandler = fn; }
    };
    const desktopBtn = {
      className: '',
      setAttribute() {},
      addEventListener(ev, fn) { if (ev === 'click') desktopBtnHandler = fn; }
    };
    const deviceIndicatorEl = { style: { transform: '' } };

    const progressBars = GUIDE_VIDEO_SCENES.map(() => ({ style: { width: '0%' } }));
    const stepBtns = GUIDE_VIDEO_SCENES.map((_, idx) => ({
      dataset: { guideStep: String(idx) },
      className: '',
      setAttribute() {},
      addEventListener() {}
    }));
    const desktopStepBtns = GUIDE_VIDEO_SCENES.map((_, idx) => ({
      dataset: { guideDesktopStep: String(idx) },
      className: '',
      querySelector() { return { className: '' }; },
      addEventListener() {}
    }));

    const rootEl = {
      querySelector(sel) {
        if (sel === '#guide-stage-canvas') return canvasEl;
        if (sel === '#guide-player-stage') return stageEl;
        if (sel === '#guide-player-badge') return badgeEl;
        if (sel === '#guide-player-timecode') return timecodeEl;
        if (sel === '#guide-device-mobile') return mobileBtn;
        if (sel === '#guide-device-desktop') return desktopBtn;
        if (sel === '#guide-device-indicator') return deviceIndicatorEl;
        if (sel === '#guide-active-device-label') return activeDeviceLabelEl;
        if (sel === '#guide-subtitle-action-tag') return subtitleTagEl;
        if (sel === '#guide-subtitle-html') return subtitleHtmlEl;
        if (sel === '#guide-caption-step-num') return stepNumEl;
        if (sel === '#guide-caption-title') return titleEl;
        if (sel === '#guide-caption-desc') return descEl;
        if (sel === '#guide-virtual-cursor') return cursorEl;
        if (sel === '#guide-cursor-action-pill') return cursorPillEl;
        if (sel === '#guide-cursor-ripple') return rippleEl;
        if (sel === '#guide-click-sparks') return sparksEl;
        if (sel === '#guide-player-toggle') return toggleBtn;
        return null;
      },
      querySelectorAll(sel) {
        if (sel === '[data-guide-progress]') return progressBars;
        if (sel === '[data-guide-step]') return stepBtns;
        if (sel === '[data-guide-desktop-step]') return desktopStepBtns;
        return [];
      }
    };

    let rafCb = null;
    global.window = {
      innerWidth: 390,
      addEventListener() {},
      removeEventListener() {},
      requestAnimationFrame(cb) {
        rafCb = cb;
        return 1;
      },
      cancelAnimationFrame() {
        rafCb = null;
      }
    };
    assert.equal(detectDefaultGuideDevice(), 'mobile', 'Màn hình < 768px tự động mở phiên bản Điện thoại');
    global.window.innerWidth = 1280;
    assert.equal(detectDefaultGuideDevice(), 'desktop', 'Màn hình >= 768px tự động mở phiên bản Máy tính');

    simulatedTargetBox = {
      left: 360,
      top: 225,
      width: 120,
      height: 40,
      attrs: { 'data-guide-anchor-x': '0.5', 'data-guide-anchor-y': '0.5' }
    };

    const player = new GuideVideoPlayer(rootEl, { hotline: '0985194873' }).mount();
    assert.equal(player.deviceMode, 'desktop');
    assert.equal(cursorEl.style.left, '80.00%', 'Mũi chuột đặt trúng tâm ngang phần tử mục tiêu');
    assert.equal(cursorEl.style.top, '78.00%', 'Mũi chuột đặt trúng tâm dọc phần tử mục tiêu');
    simulatedTargetBox = null;

    // Bước 1 (index = 0): Hiển thị đầy đủ giao diện Thực Đơn chính (nhiều món + thanh danh mục)
    assert.ok(stageEl.innerHTML.includes('data-simulated-device="desktop"'), 'Bản Máy tính hiển thị khung trình duyệt PC');
    assert.ok(stageEl.innerHTML.includes('grid-cols-2'), 'Bản Máy tính hiển thị thực đơn 2 cột');
    assert.ok(stageEl.innerHTML.includes('Combo Bán Chạy (5)') && stageEl.innerHTML.includes('Gà Giòn Vui Vẻ (9)'), 'Bước 1 hiển thị rõ thanh Danh mục món ăn');
    assert.ok(stageEl.innerHTML.includes('Cặp Đôi Ăn Ý') && stageEl.innerHTML.includes('CÀNG CAY CÀNG MÊ'), 'Bước 1 hiển thị nhiều món trên thực đơn');

    // Chuyển sang phiên bản Điện thoại 1 chạm -> viên thuốc vàng trượt mượt GPU về 0% & hiện khung Smartphone 1 cột
    assert.equal(deviceIndicatorEl.style.transform, 'translate3d(100%, 0, 0)', 'Ở chế độ Máy tính viên thuốc vàng nằm bên phải (100%)');
    mobileBtnHandler?.();
    assert.equal(player.deviceMode, 'mobile');
    assert.equal(deviceIndicatorEl.style.transform, 'translate3d(0%, 0, 0)', 'Chuyển sang Điện thoại viên thuốc vàng trượt mượt sang trái (0%)');
    assert.ok(stageEl.innerHTML.includes('data-simulated-device="mobile"'), 'Chuyển sang khung Điện thoại Smartphone');
    assert.ok(stageEl.innerHTML.includes('grid-cols-1'), 'Bản Điện thoại hiển thị thực đơn 1 cột dọc');
    desktopBtnHandler?.();
    assert.equal(player.deviceMode, 'desktop');
    assert.equal(deviceIndicatorEl.style.transform, 'translate3d(100%, 0, 0)', 'Chuyển lại Máy tính viên thuốc vàng trượt mượt sang phải (100%)');

    // Bước 2 (index = 1): Xem thông tin chi tiết món ăn (ImageModal)
    player.goToScene(1, true);
    assert.equal(stepNumEl.textContent, '2');
    assert.ok(stageEl.innerHTML.includes('Thành phần phần ăn gồm:'), 'Bước 2 hướng dẫn xem chi tiết thành phần món ăn');

    // Bước 3 (index = 2): Tùy chỉnh Up Gà Sốt Cay, Up size Mì Ý Lớn & Đổi nước uống
    player.goToScene(2, true);
    assert.equal(stepNumEl.textContent, '3');
    assert.ok(stageEl.innerHTML.includes('1 Miếng Gà Sốt Cay'), 'Bước 3 hướng dẫn Up Gà Sốt Cay');
    assert.ok(stageEl.innerHTML.includes('Mì Ý Jolly Lớn (Up)') && stageEl.innerHTML.includes('7Up / Mirinda / Pepsi'), 'Bước 3 hướng dẫn Up size Mì Ý Lớn & đổi nước uống');

    // Bước 4 (index = 3): Xem mốc đơn hàng hiện tại, đang giảm bao nhiêu & cần mua thêm bao nhiêu để Freeship
    player.goToScene(3, true);
    assert.equal(stepNumEl.textContent, '4');
    assert.ok(stageEl.innerHTML.includes('Đang giảm -15.000đ!') && stageEl.innerHTML.includes('43.000đ') && stageEl.innerHTML.includes('FREESHIP'), 'Bước 4 hướng dẫn xem mốc hiện tại, số tiền đang giảm & mua thêm bao nhiêu để nhận Freeship');

    // Bước 9 (index = 8): Mô phỏng khung chat Zalo gửi đơn cho shop & phản hồi xác nhận từ chủ shop
    player.goToScene(8, true);
    assert.equal(stepNumEl.textContent, '9');
    assert.ok(stageEl.innerHTML.includes('0985194873'), 'Bước 9 hiển thị đúng SĐT Zalo của shop');

    for (let t = 1000; t <= 3600; t += 100) {
      rafCb?.(t);
    }
    assert.ok(stageEl.innerHTML.includes('ĐƠN ĐẶT HỘ JOLLIBEE'), 'Hiện bong bóng tin nhắn đơn hàng khách vừa dán');

    for (let t = 3700; t <= 6400; t += 100) {
      rafCb?.(t);
    }
    assert.ok(stageEl.innerHTML.includes('longbtran.shop phản hồi ngay'), 'Hiện bong bóng phản hồi xác nhận của chủ shop');

    toggleClickHandler?.();
    assert.equal(player.isPlaying, false);
    player.destroy();
  });

  it('danh sách 9 bước trên Máy tính (#guide-desktop-playlist) không bị nhảy xuống cuối khi bấm vào các bước đang hiển thị (Step 1..5)', () => {
    const playlistEl = {
      scrollTop: 0,
      getBoundingClientRect() {
        // Mô phỏng playlist nằm ở tọa độ y = 340px bên trong InfoModal, cao 250px (340..590)
        return { top: 340, bottom: 590, left: 0, right: 320, width: 320, height: 250 };
      }
    };

    const desktopStepBtns = GUIDE_VIDEO_SCENES.map((_, idx) => ({
      dataset: { guideDesktopStep: String(idx) },
      className: '',
      // Giả lập offsetTop lớn theo modal (340 + idx * 42) — nguyên nhân từng gây lỗi nhảy xuống cuối nếu dùng offsetTop trần!
      offsetTop: 340 + idx * 42,
      offsetHeight: 38,
      getBoundingClientRect() {
        const top = 340 + idx * 42 - playlistEl.scrollTop;
        return { top, bottom: top + 38, left: 0, right: 320, width: 320, height: 38 };
      },
      querySelector() { return { className: '' }; },
      addEventListener() {}
    }));

    const rootEl = {
      querySelector(sel) {
        if (sel === '#guide-desktop-playlist') return playlistEl;
        if (sel === '#guide-player-stage') return { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
        return null;
      },
      querySelectorAll(sel) {
        if (sel === '[data-guide-desktop-step]') return desktopStepBtns;
        return [];
      }
    };

    let rafCb = null;
    global.window = {
      innerWidth: 1280,
      addEventListener() {},
      removeEventListener() {},
      requestAnimationFrame(cb) { rafCb = cb; return 1; },
      cancelAnimationFrame() { rafCb = null; }
    };

    const player = new GuideVideoPlayer(rootEl, { hotline: '0985194873' }).mount();
    assert.equal(playlistEl.scrollTop, 0, 'Mới mở ở Bước 1 phải giữ nguyên scrollTop = 0');

    // Bấm lại Bước 1, Bước 2, Bước 3, Bước 4, Bước 5 (đều nằm trọn trong [340..590]) -> scrollTop tuyệt đối KHÔNG nhảy!
    for (const stepIdx of [0, 1, 2, 3, 4, 0]) {
      player.goToScene(stepIdx, true);
      assert.equal(playlistEl.scrollTop, 0, `Bấm vào Bước ${stepIdx + 1} đang nhìn thấy rõ không được làm nhảy danh sách`);
    }

    // Nếu người dùng tự cuộn danh sách xuống xem trước (VD: scrollTop = 100) trong khi Bước 1 chuyển nhịp phase 0 -> 1 -> không giật lại!
    playlistEl.scrollTop = 100;
    for (let t = 1000; t <= 3500; t += 100) {
      rafCb?.(t);
    }
    assert.equal(playlistEl.scrollTop, 100, 'Chuyển nhịp phụ đề bên trong cùng 1 bước không được tự ý kéo cuộn danh sách');

    // Bấm sang Bước 9 (nằm khuất ở đáy: 340 + 8*42 = 676..714 > 590 khi scrollTop = 0) -> chỉ cuộn vừa đủ lộ Bước 9
    playlistEl.scrollTop = 0;
    player.goToScene(8, true);
    assert.ok(playlistEl.scrollTop > 100 && playlistEl.scrollTop < 140, 'Bấm bước khuất dưới đáy cuộn vừa khít lộ bước đó');

    // Từ Bước 9 bấm quay về Bước 1 -> tự cuộn mượt về 0
    player.goToScene(0, true);
    assert.equal(playlistEl.scrollTop, 0, 'Quay về Bước 1 cuộn gọn về đầu danh sách');
    player.destroy();
  });

  it('startLiveMainPageTour soi sáng trực tiếp 6 bước trên giao diện chính mà không khóa cuộn trang (lockScroll: false)', () => {
    resetActiveModalCount();
    const bodyClasses = new Set();
    let appendedOverlay = null;
    const listeners = {};

    const createSubEl = () => ({
      style: {},
      textContent: '',
      querySelector() { return { textContent: '' }; },
      addEventListener(ev, fn) {
        listeners[`${this.id}:${ev}`] = fn;
      }
    });

    const subMap = {
      '#live-tour-spotlight': Object.assign(createSubEl(), { id: 'live-tour-spotlight' }),
      '#live-tour-cursor': Object.assign(createSubEl(), { id: 'live-tour-cursor' }),
      '#live-tour-step-badge': Object.assign(createSubEl(), { id: 'live-tour-step-badge' }),
      '#live-tour-title': Object.assign(createSubEl(), { id: 'live-tour-title' }),
      '#live-tour-desc': Object.assign(createSubEl(), { id: 'live-tour-desc' }),
      '#btn-live-tour-prev': Object.assign(createSubEl(), { id: 'btn-live-tour-prev' }),
      '#btn-live-tour-next': Object.assign(createSubEl(), { id: 'btn-live-tour-next' }),
      '#btn-live-tour-close': Object.assign(createSubEl(), { id: 'btn-live-tour-close' }),
      '#live-tour-next-label': Object.assign(createSubEl(), { id: 'live-tour-next-label' }),
      '#live-tour-card': Object.assign(createSubEl(), { id: 'live-tour-card' })
    };

    const mockTarget = {
      getBoundingClientRect: () => ({ top: 140, left: 24, bottom: 184, width: 320, height: 44 }),
      scrollIntoView() {}
    };

    global.window = {
      innerHeight: 800,
      innerWidth: 1024,
      addEventListener() {},
      removeEventListener() {}
    };

    global.document = {
      body: {
        classList: {
          add: (c) => bodyClasses.add(c),
          remove: (c) => bodyClasses.delete(c)
        },
        appendChild(el) {
          appendedOverlay = el;
        }
      },
      getElementById: () => null,
      querySelector: () => mockTarget,
      createElement: () => ({
        id: '',
        className: '',
        innerHTML: '',
        setAttribute() {},
        querySelector: (sel) => subMap[sel] || null,
        remove() { appendedOverlay = null; }
      }),
      addEventListener() {},
      removeEventListener() {}
    };

    const tour = startLiveMainPageTour({ hotline: '0985194873' });
    assert.ok(appendedOverlay, 'Đã gắn lớp phủ hướng dẫn trực tiếp lên trang chính');
    assert.equal(bodyClasses.has('overflow-hidden'), false, 'Không được khóa overflow-hidden trên body để trang tự cuộn mượt');
    assert.ok(subMap['#live-tour-title'].textContent.includes('Bước 1/6'), 'Hiển thị tiêu đề Bước 1/6');

    // Bấm Bước tiếp theo -> sang Bước 2/6
    listeners['btn-live-tour-next:click']?.();
    assert.ok(subMap['#live-tour-title'].textContent.includes('Bước 2/6'), 'Chuyển sang Bước 2/6 trên giao diện chính');

    // Đóng Tour -> gỡ sạch overlay
    tour.close();
    assert.equal(appendedOverlay, null, 'Đã gỡ sạch lớp phủ tour khi đóng');
    assert.equal(getActiveModalCount(), 0);
  });
});
