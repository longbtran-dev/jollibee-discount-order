import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { InfoModal, resolveVideoEmbed } from '../js/components/info-modal.js';
import {
  GuideVideoPlayer,
  GUIDE_VIDEO_SCENES,
  buildSleekCursorSvg,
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

    // 1. Mở tab Hướng dẫn khi guideVideoUrl đang trống -> tự động hiển thị Trình phát Video Hướng Dẫn 8 bước giao diện thật + nút Tour trực tiếp
    modal.open('guide');
    assert.equal(getActiveModalCount(), 1);
    assert.ok(mockContainer.innerHTML.includes('Hướng dẫn'));
    assert.ok(mockContainer.innerHTML.includes('id="guide-coded-video-player"'), 'Phải nhúng trình phát video mô phỏng bằng code');
    assert.ok(mockContainer.innerHTML.includes('8. Gửi Zalo &amp; Nhận đơn'), 'Có đủ 8 chương chi tiết tới bước nhắn tin Zalo gửi shop');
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

  it('GuideVideoPlayer v4.2 dùng bảng màu Jollibee thuần (không gradient), căn chuẩn tâm phần tử thật & phụ đề Video Clip 24 nhịp', () => {
    assert.equal(GUIDE_VIDEO_SCENES.length, 8, 'Phải có đầy đủ 8 chương chi tiết trên giao diện chính tới bước chat Zalo');

    const cursorSvgHtml = buildSleekCursorSvg('Bấm chọn');
    assert.ok(!cursorSvgHtml.includes('linearGradient'), 'Không sử dụng hiệu ứng gradient lòe loẹt trên con trỏ');
    assert.ok(!cursorSvgHtml.includes('bg-gradient'), 'Thẻ hành động của con trỏ dùng màu Jollibee thuần, không dùng gradient');
    assert.ok(cursorSvgHtml.includes('fill="#d71920"'), 'Mũi tên mang màu Đỏ thương hiệu Jollibee (#d71920)');
    assert.ok(cursorSvgHtml.includes('bg-[#ffc72c]'), 'Nhãn con trỏ mang màu Vàng thương hiệu Jollibee (#ffc72c)');
    assert.ok(cursorSvgHtml.includes('M4.037 4.688'), 'Sử dụng đúng hình học con trỏ cánh én bo cong sắc nét');
    assert.ok(cursorSvgHtml.includes('id="guide-cursor-action-pill"'), 'Có thẻ hành động đi kèm con trỏ');

    const shellHtml = GuideVideoPlayer.buildShellHtml({ hotline: '0985194873' });
    assert.ok(!shellHtml.includes('bg-gradient'), 'Khung trình phát Video Clip dùng tông màu Jollibee thuần không gradient');
    assert.ok(shellHtml.includes('id="guide-video-subtitle-bar"'), 'Có hộp phụ đề Video Clip (CapCut / YouTube Subtitle)');
    assert.ok(shellHtml.includes('id="guide-click-sparks"'), 'Có SVG 8 tia pháo sáng ClickSpark Đỏ-Vàng khi click');
    assert.ok(shellHtml.includes('id="guide-player-speed"'), 'Có nút chỉnh tốc độ phát 0.75x / 1x / 1.5x');

    // Mô phỏng đo tọa độ DOM thật của phần tử mục tiêu [data-guide-target="true"] bên trong #guide-stage-canvas
    let simulatedTargetBox = null;
    const canvasEl = {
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
    const rippleClasses = new Set();
    const sparkClasses = new Set();
    const rippleEl = {
      offsetWidth: 20,
      classList: { add: (c) => rippleClasses.add(c), remove: (c) => rippleClasses.delete(c) }
    };
    const rippleOuterEl = { classList: { add() {}, remove() {} } };
    const sparksEl = {
      classList: { add: (c) => sparkClasses.add(c), remove: (c) => sparkClasses.delete(c) }
    };
    const clickPopTagEl = { classList: { add() {}, remove() {} } };

    let toggleClickHandler = null;
    let speedClickHandler = null;
    const toggleBtn = {
      innerHTML: '',
      addEventListener(ev, fn) {
        if (ev === 'click') toggleClickHandler = fn;
      }
    };
    const speedBtn = {
      textContent: '1x',
      addEventListener(ev, fn) {
        if (ev === 'click') speedClickHandler = fn;
      }
    };

    const progressBars = GUIDE_VIDEO_SCENES.map(() => ({ style: { width: '0%' } }));
    const stepBtns = GUIDE_VIDEO_SCENES.map((_, idx) => ({
      dataset: { guideStep: String(idx) },
      className: '',
      setAttribute() {},
      addEventListener() {}
    }));

    const rootEl = {
      querySelector(sel) {
        if (sel === '#guide-stage-canvas') return canvasEl;
        if (sel === '#guide-player-stage') return stageEl;
        if (sel === '#guide-player-badge') return badgeEl;
        if (sel === '#guide-player-timecode') return timecodeEl;
        if (sel === '#guide-player-speed') return speedBtn;
        if (sel === '#guide-subtitle-action-tag') return subtitleTagEl;
        if (sel === '#guide-subtitle-html') return subtitleHtmlEl;
        if (sel === '#guide-caption-step-num') return stepNumEl;
        if (sel === '#guide-caption-title') return titleEl;
        if (sel === '#guide-caption-desc') return descEl;
        if (sel === '#guide-virtual-cursor') return cursorEl;
        if (sel === '#guide-cursor-action-pill') return cursorPillEl;
        if (sel === '#guide-cursor-ripple') return rippleEl;
        if (sel === '#guide-cursor-ripple-outer') return rippleOuterEl;
        if (sel === '#guide-click-sparks') return sparksEl;
        if (sel === '#guide-click-pop-tag') return clickPopTagEl;
        if (sel === '#guide-player-toggle') return toggleBtn;
        return null;
      },
      querySelectorAll(sel) {
        if (sel === '[data-guide-progress]') return progressBars;
        if (sel === '[data-guide-step]') return stepBtns;
        return [];
      }
    };

    let rafCb = null;
    global.window = {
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

    // Giả lập nút mục tiêu nằm tại left=360, top=225, width=120, height=40 trong canvas (left=100, top=50, w=400, h=250)
    // Tâm nút: relX = (360 - 100) + 60 = 320 (80.00%), relY = (225 - 50) + 20 = 195 (78.00%)
    simulatedTargetBox = {
      left: 360,
      top: 225,
      width: 120,
      height: 40,
      attrs: { 'data-guide-anchor-x': '0.5', 'data-guide-anchor-y': '0.5' }
    };

    const player = new GuideVideoPlayer(rootEl, { hotline: '0985194873' }).mount();
    assert.equal(player.isPlaying, true);
    assert.equal(cursorEl.style.left, '80.00%', 'Mũi chuột tự đo và đặt chính xác 100% tại tâm ngang của nút mục tiêu');
    assert.equal(cursorEl.style.top, '78.00%', 'Mũi chuột tự đo và đặt chính xác 100% tại tâm dọc của nút mục tiêu');
    simulatedTargetBox = null;

    assert.ok(stageEl.innerHTML.includes('images/products/4000742_cap-oi-an-y.jpg'), 'Bước 1 hiển thị ảnh thật của Combo Cặp Đôi Ăn Ý');
    assert.ok(stageEl.innerHTML.includes('CHỖ NÀY GÕ TÌM MÓN'), 'Hiển thị hộp chú thích tại chỗ chỉ rõ chỗ này làm gì');
    assert.ok(subtitleHtmlEl.innerHTML.includes('ô Tìm kiếm'), 'Hiển thị phụ đề video clip hướng dẫn rõ thao tác');
    assert.ok(sparkClasses.has('animate-click-sparks'), 'Kích hoạt hiệu ứng pháo sáng 8 tia ClickSpark khi click');
    assert.ok(rippleClasses.has('animate-guide-ripple'), 'Kích hoạt sóng xung kích tại mũi chuột khi click');

    // Kiểm tra nút đổi tốc độ phát 1x -> 0.75x (Chậm dễ đọc) -> 1.5x
    speedClickHandler?.();
    assert.equal(player.playbackRate, 0.75);
    assert.equal(speedBtn.textContent, '0.75x');
    speedClickHandler?.();
    assert.equal(player.playbackRate, 1.5);
    speedClickHandler?.();
    assert.equal(player.playbackRate, 1);

    // Bước 2 (index = 1): Giao diện ComboModal thật với ảnh tùy chọn thật & chú thích tại chỗ
    player.goToScene(1, true);
    assert.equal(stepNumEl.textContent, '2');
    assert.ok(stageEl.innerHTML.includes('images/options/668_1-mieng-ga-sot-cay.jpg'), 'Bước 2 hiển thị ảnh tùy chọn Gà Sốt Cay thật');
    assert.ok(stageEl.innerHTML.includes('BẤM THANH VÀNG'), 'Bước 2 chú thích rõ thao tác bấm thanh vàng');

    // Bước 5 (index = 4): Vòng cuộn chọn giờ Ăn Tại Quán 09:00 – 21:00
    player.goToScene(4, true);
    assert.ok(stageEl.innerHTML.includes('09:00 – 21:00'), 'Bước 5 hướng dẫn vòng cuộn hẹn giờ 09:00 – 21:00');

    // Bước 6 (index = 5): Form tách 2 ô Họ * và Tên * chuẩn App Jollibee
    player.goToScene(5, true);
    assert.ok(stageEl.innerHTML.includes('Họ (chuẩn App Jollibee)'), 'Bước 6 hiển thị ô Họ & Tên tách đôi');

    // Bước 8 (index = 7): Mô phỏng khung chat Zalo gửi đơn cho shop & phản hồi xác nhận từ chủ shop
    player.goToScene(7, true);
    assert.equal(stepNumEl.textContent, '8');
    assert.ok(stageEl.innerHTML.includes('0985194873'), 'Bước 8 hiển thị đúng SĐT Zalo của shop');
    assert.ok(cursorPillEl.className.includes('right-3'), 'Con trỏ sát mép phải tự lật thẻ hành động sang trái');
    assert.ok(cursorPillEl.className.includes('-top-7'), 'Con trỏ sát đáy tự lật thẻ hành động lên trên để không che cạnh dưới');

    // Tua rAF từng nhịp 100ms qua pha 1 (2200ms: khách dán gửi đơn) -> pha 2 (4600ms: longbtran.shop phản hồi ngay)
    for (let t = 1000; t <= 3500; t += 100) {
      rafCb?.(t);
    }
    assert.ok(stageEl.innerHTML.includes('ĐƠN ĐẶT HỘ JOLLIBEE'), 'Hiện bong bóng tin nhắn đơn hàng khách vừa dán');
    assert.ok(subtitleHtmlEl.innerHTML.includes('0985194873'), 'Phụ đề video cập nhật theo nhịp gửi đơn Zalo');

    for (let t = 3600; t <= 6200; t += 100) {
      rafCb?.(t);
    }
    assert.ok(stageEl.innerHTML.includes('longbtran.shop phản hồi ngay'), 'Hiện bong bóng phản hồi xác nhận của chủ shop');
    assert.ok(subtitleHtmlEl.innerHTML.includes('phản hồi xác nhận ngay'), 'Phụ đề video thông báo chủ shop xác nhận đơn');

    // Kiểm tra nút Tạm dừng / Phát tiếp
    toggleClickHandler?.();
    assert.equal(player.isPlaying, false);
    toggleClickHandler?.();
    assert.equal(player.isPlaying, true);

    player.destroy();
    assert.equal(player.isPlaying, false);
  });

  it('startLiveMainPageTour soi sáng trực tiếp phần tử thật trên giao diện chính mà không khóa cuộn trang (lockScroll: false)', () => {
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
    assert.ok(subMap['#live-tour-title'].textContent.includes('Bước 1/5'), 'Hiển thị tiêu đề Bước 1/5');

    // Bấm Bước tiếp theo -> sang Bước 2/5
    listeners['btn-live-tour-next:click']?.();
    assert.ok(subMap['#live-tour-title'].textContent.includes('Bước 2/5'), 'Chuyển sang Bước 2/5 trên giao diện chính');

    // Đóng Tour -> gỡ sạch overlay
    tour.close();
    assert.equal(appendedOverlay, null, 'Đã gỡ sạch lớp phủ tour khi đóng');
    assert.equal(getActiveModalCount(), 0);
  });
});
