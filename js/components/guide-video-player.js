/**
 * Trình phát Video Clip Hướng Dẫn Đặt Hàng 9 Bước + 2 Phiên Bản Điện Thoại & Máy Tính (GuideVideoPlayer v4.3)
 * - Thiết kế riêng biệt cho cả 2 phiên bản:
 *   + Bản Điện Thoại (📱 Mobile): Khung Smartphone thực tế, thực đơn 1 cột dọc, Bottom-Sheet Modal & bố cục dọc gọn gàng
 *   + Bản Máy Tính (💻 Desktop): Bố cục Studio 2 cột rộng rãi (Sân khấu Widescreen bên trái + Danh sách 9 bước bên phải),
 *     mô phỏng trình duyệt máy tính với lưới thực đơn 2 cột ngang hàng & ngăn kéo Giỏ hàng trượt ngang!
 *   + Tự động nhận diện thiết bị của khách khi mở + có nút chuyển đổi [📱 Điện thoại | 💻 Máy tính] 1 chạm tức thì!
 * - Đầy đủ 9 chương / 27 nhịp phụ đề Video Clip chi tiết:
 *   1. Giao diện Thực Đơn (Menu) chính & cách chọn món
 *   2. Xem thông tin chi tiết món ăn (ảnh phóng to, thành phần từng món, giá gốc vs giá giảm)
 *   3. Tùy chỉnh món ăn: Up Gà Sốt Cay, Up size Mì Ý Lớn, đổi loại/cỡ Nước uống
 *   4. Theo dõi Mốc đơn hàng: Đang ở mốc nào, đang giảm bao nhiêu & mua thêm bao nhiêu để giảm sâu + FREESHIP
 *   5. Chọn hình thức nhận đơn: Giao Tận Nơi hoặc Ăn Tại Quán (& nút Đổi món trong giỏ)
 *   6. Hẹn giờ nhận món 09:00 – 21:00 (nếu chọn Ăn Tại Quán)
 *   7. Điền tách 2 ô Họ * & Tên * chuẩn App Jollibee, SĐT 10 số & Địa chỉ chi tiết
 *   8. Kiểm tra bảng Chi Tiết Thanh Toán & bấm Sao Chép Đơn 1 chạm
 *   9. Dán (Paste) tin nhắn gửi Zalo (0985194873) / Facebook & Chủ shop phản hồi xác nhận ngay!
 */
import {
  escapeHtml,
  FALLBACK_FOOD_IMAGE,
  registerOpenModal,
  unregisterOpenModal
} from '../utils.js';
import { bindMouseDragScroll } from '../mouse-drag-scroll.js';
import {
  IconCheck,
  IconCheckCircle,
  IconCopy,
  IconFlame,
  IconSparkles,
  IconShoppingBag,
  IconBike,
  IconUtensils,
  IconClock,
  IconSearch,
  IconSliders,
  IconPlus,
  IconMinus,
  IconZalo,
  IconFacebook,
  IconArrowRight,
  IconX,
  IconZoomIn
} from '../icons.js?v=5.2';

const SCENE_DURATION_MS = 7800;
const PHASE_1_MS = 2300;
const PHASE_2_MS = 4800;
const PLAYBACK_SPEEDS = [1, 0.75, 1.5];

const GUIDE_PRELOAD_IMAGES = [
  'images/products/4000742_cap-oi-an-y.webp',
  'images/products/70145_cang-cay-cang-me.webp',
  'images/products/1820006-1_burger-tom.webp',
  'images/products/1860001-1_khoai-tay-chien-vua.webp',
  'images/options/1_1-mieng-ga-gion-vui-ve.webp',
  'images/options/25_1-mieng-ga-sot-cay.webp',
  'images/options/395_mi-y-jolly-lon-up.webp',
  'images/options/415_pepsi-vua-them.webp',
  'images/options/10_7up-vua.webp'
];
let _preloadedGuideBitmaps = null;
function ensureGuideImagesPreloaded() {
  if (_preloadedGuideBitmaps || typeof Image !== 'function') return;
  _preloadedGuideBitmaps = GUIDE_PRELOAD_IMAGES.map(src => {
    const img = new Image();
    img.src = src;
    return img;
  });
}

export const GUIDE_VIDEO_SCENES = [
  {
    step: 1,
    shortLabel: '1. Giao diện Menu',
    badge: 'Bước 1/9 • Khám phá Thực Đơn chính',
    title: 'Đây là giao diện Thực Đơn chính — Chọn danh mục, tìm món & xem giá giảm sẵn',
    desc: 'Thực đơn hiển thị đầy đủ 8 nhóm món Jollibee chính hãng. Bạn chạm thanh Danh mục đỏ hoặc gõ ô Tìm kiếm để lọc món; món từ 100k hiện sẵn mức giảm -15k mỗi 100k!'
  },
  {
    step: 2,
    shortLabel: '2. Xem chi tiết món',
    badge: 'Bước 2/9 • Xem thông tin chi tiết món ăn',
    title: 'Chạm vào Ảnh món ăn để xem hình phóng to, thành phần chi tiết & mức giảm',
    desc: 'Bảng Chi Tiết Món Ăn giúp bạn xem rõ ảnh món sắc nét, đọc kỹ phần ăn gồm mấy miếng gà, mấy mì Ý, mấy nước và đối chiếu giá ưu đãi trước khi bấm Tùy Chỉnh.'
  },
  {
    step: 3,
    shortLabel: '3. Up cay, Mì & Nước',
    badge: 'Bước 3/9 • Up Gà Sốt Cay, Up size Mì Ý & Đổi nước',
    title: 'Tùy chỉnh khẩu vị: Đổi Gà Sốt Cay (+2k), Up size Mì Ý Lớn (+10k), đổi Pepsi / 7Up / Mirinda',
    desc: 'Bấm mở từng mục vàng trong Combo để up vị Gà Sốt Cay, nâng cỡ Mì Ý Lớn, nâng cỡ Khoai / Nước ngọt hoặc đổi loại nước uống. Phụ thu cộng minh bạch tức thì!'
  },
  {
    step: 4,
    shortLabel: '4. Xem mốc & Freeship',
    badge: 'Bước 4/9 • Xem mốc giảm giá & mua thêm Freeship',
    title: 'Theo dõi đơn đang ở mốc nào, giảm bao nhiêu & cần thêm bao nhiêu để Freeship',
    desc: 'Thanh tiến trình báo rõ số tiền đang được giảm (-15k mỗi 100k gốc) và tính sẵn bạn chỉ cần mua thêm bao nhiêu nghìn nữa để nhảy lên mốc Giảm 30k + FREESHIP 0đ!'
  },
  {
    step: 5,
    shortLabel: '5. Chọn cách nhận',
    badge: 'Bước 5/9 • Chọn Giao Tận Nơi hoặc Ăn Tại Quán',
    title: 'Trong Giỏ hàng: Chạm chọn "Giao Tận Nơi" hoặc "Ăn Tại Quán"',
    desc: 'Bạn chủ động chạm chọn 1 trong 2 hình thức nhận đơn. Ngay tại dòng sản phẩm cũng có nút "Đổi món" để sửa lại vị gà hoặc chỉnh số lượng bất cứ lúc nào.'
  },
  {
    step: 6,
    shortLabel: '6. Hẹn giờ tại quán',
    badge: 'Bước 6/9 • Vòng cuộn hẹn giờ (nếu Ăn Tại Quán)',
    title: 'Nếu chọn Ăn Tại Quán: Cuộn hẹn giờ nhận trong khung 09:00 – 21:00',
    desc: 'Ăn tại quán luôn miễn phí ship 0đ và không cần nhập địa chỉ quán (shop sẽ hỏi chi nhánh khi chat). Chỉ cần chọn giờ nhận hôm nay sau ít nhất 30 phút chuẩn bị.'
  },
  {
    step: 7,
    shortLabel: '7. Điền Họ Tên & Đ/C',
    badge: 'Bước 7/9 • Điền Họ, Tên, SĐT & Địa chỉ nhận',
    title: 'Điền tách riêng ô "Họ *" và ô "Tên *", kèm SĐT 10 số & Địa chỉ giao hàng',
    desc: 'Ô Họ và Tên tách đôi giống hệt App Jollibee Việt Nam để shop lên đơn nhanh chuẩn xác. Thông tin sẽ tự động lưu trên máy cho những lần đặt sau.'
  },
  {
    step: 8,
    shortLabel: '8. Sao chép đơn',
    badge: 'Bước 8/9 • Kiểm tra Thực trả & Sao chép đơn',
    title: 'Đối chiếu bảng Chi Tiết Thanh Toán → Bấm "Sao Chép Đơn" → Mở Zalo / FB',
    desc: 'Xem rõ Tổng giá gốc, Chiết khấu đặt hộ, Phí giao hàng và số tiền Khách thực trả (cam kết 0 phụ phí). Bấm nút đỏ để chép đơn tự động rồi mở Zalo / Facebook Shop.'
  },
  {
    step: 9,
    shortLabel: '9. Gửi Zalo & Nhận đơn',
    badge: 'Bước 9/9 • Dán gửi Zalo & Chủ shop xác nhận',
    title: 'Nhấn giữ "Dán (Paste)" vào ô chat Zalo (0985194873) → Bấm Gửi là hoàn tất!',
    desc: 'Dán nội dung đơn vừa sao chép vào khung chat Zalo / Messenger rồi bấm Gửi. Chủ shop kiểm tra chi nhánh ngay và đặt gà nóng giòn giao tận tay bạn sau ~30 phút!'
  }
];

function IconPause(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1.2"/><rect x="14" y="4" width="4" height="16" rx="1.2"/></svg>`;
}

function IconPlaySolid(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
}

function IconRotateCcw(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`;
}

function IconPhoneDevice(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M12 18h.01"/></svg>`;
}

function IconMonitorDevice(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>`;
}

function formatVideoTimecode(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function detectDefaultGuideDevice() {
  if (typeof window !== 'undefined' && typeof window.innerWidth === 'number') {
    return window.innerWidth < 768 ? 'mobile' : 'desktop';
  }
  return 'desktop';
}

/**
 * Con trỏ cánh én sắc nét chuẩn màu thương hiệu Jollibee (Đỏ #d71920 thuần + Viền trắng dày 2.3px + Thẻ Vàng #ffc72c, 0 Gradient)
 * Đỉnh mũi nhọn đặt trùng khít tuyệt đối với gốc tọa độ (0, 0)
 */
export function buildSleekCursorSvg(actionLabel = '') {
  return `
    <div class="relative w-0 h-0 select-none pointer-events-none">
      <div class="guide-cursor-body relative w-0 h-0">
        <svg aria-hidden="true" focusable="false" width="25" height="25" viewBox="0 0 24 24" fill="none"
          style="position: absolute; left: -3.8px; top: -3.8px; filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.34));">
          <path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"
            fill="#d71920" stroke="#ffffff" stroke-width="2.3" stroke-linejoin="round"/>
        </svg>
      </div>

      <div id="guide-cursor-action-pill"
        class="${actionLabel ? 'opacity-100' : 'opacity-0'} absolute left-4 top-3.5 bg-[#ffc72c] text-gray-950 border-2 border-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md whitespace-nowrap inline-flex items-center gap-1 transition-opacity duration-150">
        <span class="w-1.5 h-1.5 rounded-full bg-[#d71920] flex-shrink-0"></span>
        <span data-cursor-pill-text>${escapeHtml(actionLabel)}</span>
      </div>
    </div>
  `;
}

/**
 * Tổ hợp hiệu ứng Click 4 lớp tông Đỏ #d71920 & Vàng #ffc72c Jollibee đồng tâm tại mũi chuột (0, 0)
 */
function buildClickSparkEffectsHtml() {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315]
    .map((deg, idx) => {
      const stroke = idx % 2 === 0 ? '#ffc72c' : '#d71920';
      return `<line x1="28" y1="6" x2="28" y2="15" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="10 20" transform="rotate(${deg} 28 28)"/>`;
    })
    .join('');

  return `
    <span id="guide-cursor-ripple" class="pointer-events-none absolute left-0 top-0 w-9 h-9 rounded-full border-2 border-[#d71920] bg-[#d71920]/20 opacity-0"></span>
    <span id="guide-cursor-ripple-outer" class="pointer-events-none absolute left-0 top-0 w-11 h-11 rounded-full border-2 border-[#ffc72c] bg-[#ffc72c]/25 opacity-0"></span>
    <svg id="guide-click-sparks" aria-hidden="true" focusable="false" width="56" height="56" viewBox="0 0 56 56"
      class="guide-spark-svg pointer-events-none absolute -left-7 -top-7">
      ${rays}
    </svg>
    <span id="guide-click-pop-tag" class="pointer-events-none absolute left-0 -top-2 bg-[#d71920] text-white border border-[#ffc72c] text-[8.5px] font-black px-1.5 py-0.2 rounded-full shadow-md opacity-0 whitespace-nowrap">
      ✦ CLICK!
    </span>
  `;
}

/**
 * Hộp chú thích trực quan ngay trong màn hình ("Chỗ này làm gì / Cần bấm gì")
 */
function buildInSceneCalloutHtml({ arrow = 'up', tag = 'CHỖ NÀY', html = '', tone = 'amber' }) {
  const boxCls =
    tone === 'emerald'
      ? 'bg-emerald-950 text-white border-emerald-400'
      : 'bg-gray-900 text-white border-[#ffc72c]';
  const badgeCls =
    tone === 'emerald'
      ? 'bg-emerald-500 text-white'
      : tone === 'amber'
        ? 'bg-[#ffc72c] text-gray-950'
        : 'bg-[#d71920] text-white';
  const arrowLabel = arrow === 'up' ? '⬆️' : arrow === 'down' ? '⬇️' : '👉';

  return `
    <div class="animate-guide-pop rounded-xl px-2.5 py-1.5 border ${boxCls} shadow-sm flex items-center gap-1.5 text-[9.5px] leading-snug">
      <span class="px-1.5 py-0.5 rounded-md font-black text-[8px] uppercase tracking-wide flex-shrink-0 ${badgeCls}">
        ${arrowLabel} ${escapeHtml(tag)}
      </span>
      <span class="font-bold text-gray-100">${html}</span>
    </div>
  `;
}

/**
 * Khung thiết bị mô phỏng:
 * - deviceMode === 'mobile': Khung Điện thoại Smartphone thực tế (status bar + Dynamic Island + thanh home đáy)
 * - deviceMode === 'desktop': Khung Trình duyệt Máy tính Widescreen
 */
function wrapDeviceFrame(innerHtml, { deviceMode = 'desktop', urlLabel = 'jollibee-discount-order.vercel.app' } = {}) {
  if (deviceMode === 'mobile') {
    return `
      <div data-simulated-device="mobile" class="w-full max-w-[332px] mx-auto rounded-[26px] p-1.5 bg-gray-800 border-2 border-gray-600 shadow-2xl select-none">
        <div class="rounded-[20px] overflow-hidden bg-gray-50 text-gray-800">
          <!-- Thanh trạng thái Điện thoại -->
          <div class="bg-[#d71920] text-white px-3 pt-1 pb-0.5 flex items-center justify-between text-[8.5px] font-black">
            <span>09:41</span>
            <span class="w-14 h-2.5 rounded-full bg-gray-950/90 inline-block"></span>
            <span>5G • 100%</span>
          </div>
          ${innerHtml}
          <!-- Thanh vuốt đáy iOS/Android -->
          <div class="bg-white py-1 flex justify-center border-t border-gray-100">
            <span class="w-20 h-1 rounded-full bg-gray-300"></span>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div data-simulated-device="desktop" class="w-full rounded-2xl overflow-hidden border border-gray-700 shadow-xl bg-gray-50 text-gray-800 select-none">
      <!-- Thanh trình duyệt Máy tính -->
      <div class="bg-gray-800 text-gray-200 px-3 py-1.5 flex items-center justify-between gap-2 border-b border-gray-700">
        <div class="flex items-center gap-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-[#d71920]"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-[#ffc72c]"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
        </div>
        <div class="flex-1 max-w-[280px] bg-gray-900 text-[9.5px] font-bold text-gray-200 px-3 py-0.5 rounded-md text-center truncate border border-gray-700">
          🔒 ${escapeHtml(urlLabel)}
        </div>
        <span class="text-[9px] font-extrabold text-[#ffc72c]">💻 Giao diện Máy tính</span>
      </div>
      ${innerHtml}
    </div>
  `;
}

/**
 * Ma trận 27 nhịp phụ đề Video Clip (9 chương × 3 nhịp)
 */
function getSceneBeatMeta(sceneIdx, phase, config = {}) {
  const displayPhone = escapeHtml(config.hotline || '0985194873');

  const matrix = [
    // ==================== CHƯƠNG 1: GIAO DIỆN MENU CHÍNH ====================
    [
      {
        left: '35%',
        top: '55%',
        click: false,
        pill: 'Giao diện Thực Đơn',
        actionTag: '🍗 BƯỚC 1/9 • GIAO DIỆN MENU CHÍNH',
        subtitleHtml: 'Đây là <mark class="guide-sub-hl">giao diện Thực Đơn chính</mark> — nơi bạn chọn mọi món Jollibee chính hãng được giảm sẵn <mark class="guide-sub-hl">-15k mỗi 100k</mark>!'
      },
      {
        left: '36%',
        top: '28%',
        click: true,
        pill: 'Lọc Danh mục / Tìm món',
        actionTag: '📂 CHỌN DANH MỤC HOẶC TÌM MÓN',
        subtitleHtml: 'Chạm thanh <mark class="guide-sub-hl">Danh mục món ăn</mark> (Combo, Gà Giòn, Mì Ý, Nước...) hoặc gõ vào <mark class="guide-sub-hl">ô Tìm kiếm</mark> để lọc nhanh!'
      },
      {
        left: '22%',
        top: '62%',
        click: true,
        pill: 'Bấm Ảnh xem chi tiết',
        actionTag: '👆 CHẠM VÀO MÓN BẠN THÍCH',
        subtitleHtml: 'Thấy món ưng ý (VD: <mark class="guide-sub-hl">Cặp Đôi Ăn Ý</mark>), hãy chạm trực tiếp vào <mark class="guide-sub-hl">Ảnh món ăn</mark> để xem thông tin chi tiết!'
      }
    ],
    // ==================== CHƯƠNG 2: XEM THÔNG TIN CHI TIẾT MÓN ĂN ====================
    [
      {
        left: '32%',
        top: '42%',
        click: false,
        pill: 'Ảnh món phóng to',
        actionTag: '🖼️ BƯỚC 2/9 • XEM CHI TIẾT MÓN ĂN',
        subtitleHtml: 'Bảng <mark class="guide-sub-hl">Chi Tiết Món Ăn</mark> mở ra với hình ảnh phóng to sắc nét để bạn kiểm tra kỹ phần ăn trước khi đặt.'
      },
      {
        left: '58%',
        top: '48%',
        click: false,
        pill: 'Đọc thành phần & giá giảm',
        actionTag: '📋 KIỂM TRA THÀNH PHẦN & GIÁ ƯU ĐÃI',
        subtitleHtml: 'Xem rõ phần ăn gồm <mark class="guide-sub-hl">mấy miếng Gà, Mì Ý, Khoai, Nước</mark> và giá ưu đãi chỉ còn <mark class="guide-sub-hl">130.000đ</mark> (giảm -15k)!'
      },
      {
        left: '74%',
        top: '86%',
        click: true,
        pill: 'Bấm: Tùy Chỉnh Combo',
        actionTag: '👆 CHUYỂN SANG TÙY CHỈNH VỊ',
        subtitleHtml: 'Xem xong thông tin chi tiết, bấm nút vàng <mark class="guide-sub-hl">"Tùy Chỉnh Combo"</mark> (hoặc Thêm Ngay với món lẻ) để chọn vị!'
      }
    ],
    // ==================== CHƯƠNG 3: TÙY CHỈNH UP CAY, UP SIZE MÌ Ý & ĐỔI NƯỚC ====================
    [
      {
        left: '86%',
        top: '34%',
        click: true,
        pill: 'Up: Gà Sốt Cay (+2k)',
        actionTag: '🌶️ BƯỚC 3/9 • UP VỊ GÀ SỐT CAY',
        subtitleHtml: 'Muốn ăn cay? Tại mục <mark class="guide-sub-hl">CHỌN GÀ</mark>, tích đổi từ Gà Giòn sang <mark class="guide-sub-hl">"Gà Sốt Cay (+2.000đ)"</mark>!'
      },
      {
        left: '84%',
        top: '60%',
        click: true,
        pill: 'Up Mì Lớn & Đổi 7Up/Pepsi',
        actionTag: '🍝🥤 UP SIZE MÌ Ý & ĐỔI NƯỚC UỐNG',
        subtitleHtml: 'Tích <mark class="guide-sub-hl">Up size Mì Ý Lớn (+10k)</mark> và thoải mái đổi nước ngọt sang <mark class="guide-sub-hl">7Up / Mirinda / Pepsi Lớn</mark>!'
      },
      {
        left: '78%',
        top: '89%',
        click: true,
        pill: 'Bấm: + Thêm Vào Giỏ',
        actionTag: '🛒 LƯU MÓN ĐÃ TÙY CHỈNH VÀO GIỎ',
        subtitleHtml: 'Tổng giá sau khi up món tự tính minh bạch (<mark class="guide-sub-hl">157.000đ</mark>) → Bấm nút đỏ <mark class="guide-sub-hl">"+ Thêm Vào Giỏ"</mark>!'
      }
    ],
    // ==================== CHƯƠNG 4: XEM MỐC ĐƠN HÀNG, ĐANG GIẢM BAO NHIÊU & MUA THÊM FREESHIP ====================
    [
      {
        left: '42%',
        top: '32%',
        click: false,
        pill: 'Đang ở Mốc 100k (-15k)',
        actionTag: '📊 BƯỚC 4/9 • XEM MỐC ĐƠN HIỆN TẠI',
        subtitleHtml: 'Xem thanh tiến trình: Đơn gốc <mark class="guide-sub-hl">157.000đ</mark> đang đạt <mark class="guide-sub-hl">Mốc 100k</mark> → Bạn đang được <mark class="guide-sub-hl">giảm ngay -15.000đ</mark>!'
      },
      {
        left: '80%',
        top: '68%',
        click: true,
        pill: 'Mua thêm 43k → Freeship!',
        actionTag: '💡 MUA THÊM BAO NHIÊU ĐỂ FREESHIP?',
        subtitleHtml: 'Web báo rõ: Chỉ cần mua thêm <mark class="guide-sub-hl">43.000đ nữa</mark> đạt Mốc 200k ➔ <mark class="guide-sub-hl">Giảm 30.000đ + FREESHIP 0đ</mark>! Bấm "+ Thêm" món bù mốc!'
      },
      {
        left: '78%',
        top: '88%',
        click: true,
        pill: 'Đã giảm -30k + FREESHIP!',
        actionTag: '🎉 ĐÃ MỞ KHÓA GIẢM 30K & FREESHIP',
        subtitleHtml: 'Đơn lên <mark class="guide-sub-hl">202.000đ gốc</mark>: Đã giảm <mark class="guide-sub-hl">-30.000đ + FREESHIP 0đ</mark>! (Thêm 98k nữa lên Mốc 300k giảm tiếp 45k!)'
      }
    ],
    // ==================== CHƯƠNG 5: CHỌN HÌNH THỨC NHẬN ĐƠN ====================
    [
      {
        left: '28%',
        top: '44%',
        click: false,
        pill: 'Chọn 1 trong 2 ô',
        actionTag: '⚠️ BƯỚC 5/9 • CHỌN CÁCH NHẬN ĐƠN',
        subtitleHtml: 'Trong Giỏ hàng, chỗ này <mark class="guide-sub-hl">bắt buộc chạm chọn 1 trong 2 ô</mark>: Giao Tận Nơi hoặc Ăn Tại Quán.'
      },
      {
        left: '28%',
        top: '44%',
        click: true,
        pill: 'Chọn: Giao Tận Nơi',
        actionTag: '🛵 CHỌN GIAO TẬN NƠI (0Đ SHIP)',
        subtitleHtml: 'Chạm ô <mark class="guide-sub-hl">"Giao Tận Nơi"</mark> để shipper giao tới nhà (đơn >= 200k gốc được <mark class="guide-sub-hl">Miễn phí ship 0đ</mark>!).'
      },
      {
        left: '26%',
        top: '86%',
        click: true,
        pill: 'Bấm: Đổi món',
        actionTag: '⚙️ ĐỔI LẠI VỊ GÀ NGAY TRONG GIỎ',
        subtitleHtml: 'Muốn sửa lại vị gà hay tăng giảm phần ăn? Bấm nút <mark class="guide-sub-hl">"Đổi món"</mark> hoặc <mark class="guide-sub-hl">[- / +]</mark> ngay tại dòng món!'
      }
    ],
    // ==================== CHƯƠNG 6: VÒNG CUỘN HẸN GIỜ ĂN TẠI QUÁN ====================
    [
      {
        left: '50%',
        top: '28%',
        click: true,
        pill: 'Bấm nhanh: +45 phút',
        actionTag: '⏰ BƯỚC 6/9 • NẾU CHỌN ĂN TẠI QUÁN',
        subtitleHtml: 'Nếu chọn <mark class="guide-sub-hl">Ăn Tại Quán</mark>, bảng hẹn giờ hiện ra — bấm nhanh <mark class="guide-sub-hl">+45 phút</mark> hoặc tự cuộn giờ bên dưới.'
      },
      {
        left: '66%',
        top: '49%',
        click: true,
        pill: 'Cuộn giờ 09:00–21:00',
        actionTag: '🕘 KHUNG GIỜ MỞ CỬA 09:00 – 21:00',
        subtitleHtml: 'Cuộn chọn Giờ & Phút trong khung <mark class="guide-sub-hl">09:00 – 21:00</mark> (báo trước ít nhất <mark class="guide-sub-hl">30 phút</mark>, không cần điền địa chỉ quán).'
      },
      {
        left: '50%',
        top: '88%',
        click: true,
        pill: 'Bấm: Xác nhận giờ',
        actionTag: '✅ LƯU GIỜ GHÉ QUÁN (0Đ SHIP)',
        subtitleHtml: 'Bấm nút <mark class="guide-sub-hl">"Xác nhận: 18:45 hôm nay"</mark> để lưu giờ nhận (Ăn tại quán luôn được <mark class="guide-sub-hl">0đ phí ship</mark>!).'
      }
    ],
    // ==================== CHƯƠNG 7: ĐIỀN HỌ + TÊN, SĐT & ĐỊA CHỈ ====================
    [
      {
        left: '26%',
        top: '38%',
        click: true,
        typewriterTarget: 'Nguyễn Văn',
        pill: 'Điền ô Họ *',
        actionTag: '✍️ BƯỚC 7/9 • ĐIỀN Ô HỌ (BÊN TRÁI)',
        subtitleHtml: 'Chạm ô bên trái nhập <mark class="guide-sub-hl">Họ & tên đệm</mark> (VD: <mark class="guide-sub-hl">"Nguyễn Văn"</mark>) tách riêng chuẩn App Jollibee!'
      },
      {
        left: '70%',
        top: '38%',
        click: true,
        typewriterTarget: 'Minh',
        pill: 'Điền Tên * & SĐT *',
        actionTag: '📱 ĐIỀN Ô TÊN (PHẢI) & SĐT 10 SỐ',
        subtitleHtml: 'Điền tiếp ô <mark class="guide-sub-hl">Tên *</mark> bên phải (<mark class="guide-sub-hl">"Minh"</mark>) và <mark class="guide-sub-hl">Số điện thoại 10 số</mark> để tài xế liên hệ khi giao.'
      },
      {
        left: '66%',
        top: '63%',
        click: true,
        typewriterTarget: '125 Cầu Giấy, P. Quan Hoa, HN',
        pill: 'Nhập địa chỉ chi tiết',
        actionTag: '📍 ĐIỀN ĐỊA CHỈ NHẬN HÀNG',
        subtitleHtml: 'Ghi rõ <mark class="guide-sub-hl">Số nhà, Tên đường, Phường/Quận</mark> vào ô Địa chỉ — thông tin tự lưu cho những lần đặt sau!'
      }
    ],
    // ==================== CHƯƠNG 8: XEM THỰC TRẢ & SAO CHÉP ĐƠN ====================
    [
      {
        left: '50%',
        top: '88%',
        click: true,
        pill: 'Bấm: Sao Chép Đơn',
        actionTag: '🧾 BƯỚC 8/9 • KIỂM TRA & SAO CHÉP',
        subtitleHtml: 'Xem rõ <mark class="guide-sub-hl">Khách thực trả: 172.000đ</mark> (đã giảm -30k + Freeship) → Bấm <mark class="guide-sub-hl">"Sao Chép Đơn & Gửi Shop"</mark>!'
      },
      {
        left: '50%',
        top: '34%',
        click: false,
        pill: 'Đã chép vào máy!',
        actionTag: '✅ ĐÃ CHÉP ĐƠN VÀO BỘ NHỚ TẠM',
        subtitleHtml: 'Bảng thông báo <mark class="guide-sub-hl">"Đã Sao Chép Đơn Thành Công!"</mark> hiện lên — toàn bộ món & địa chỉ đã lưu sẵn!'
      },
      {
        left: '50%',
        top: '64%',
        click: true,
        pill: `Mở Zalo (${displayPhone})`,
        actionTag: '👆 CHỌN MỞ ZALO HOẶC FACEBOOK SHOP',
        subtitleHtml: `Bấm nút xanh <mark class="guide-sub-hl">"Mở Zalo Shop (${displayPhone})"</mark> hoặc <mark class="guide-sub-hl">"Mở Facebook Shop"</mark> để mở khung nhắn tin!`
      }
    ],
    // ==================== CHƯƠNG 9: DÁN GỬI ZALO & CHỦ SHOP XÁC NHẬN ====================
    [
      {
        left: '88%',
        top: '90%',
        click: true,
        pill: 'Dán (Paste) & Bấm Gửi',
        actionTag: '📋 BƯỚC 9/9 • DÁN ĐƠN & GỬI ZALO',
        subtitleHtml: 'Tại khung chat Zalo, nhấn giữ ô tin nhắn chọn <mark class="guide-sub-hl">"Dán (Paste)"</mark> đơn vừa chép rồi bấm nút <mark class="guide-sub-hl">"Gửi ➤"</mark>!'
      },
      {
        left: '68%',
        top: '42%',
        click: false,
        pill: 'Đã gửi đơn sang Shop!',
        actionTag: '📨 ĐƠN ĐÃ GỬI TỚI CHỦ SHOP',
        subtitleHtml: `Tin nhắn đơn hàng đầy đủ đã gửi sang Zalo <mark class="guide-sub-hl">${displayPhone}</mark> — chủ shop kiểm tra chi nhánh ngay lập tức!`
      },
      {
        left: '64%',
        top: '70%',
        click: true,
        pill: 'Shop xác nhận lên đơn!',
        actionTag: '🎉 HOÀN TẤT • GIAO NÓNG TRONG ~30P',
        subtitleHtml: 'Chủ shop <mark class="guide-sub-hl">phản hồi xác nhận ngay</mark> — hướng dẫn thanh toán đúng 172k & đặt gà nóng giòn giao tận tay bạn! ❤️'
      }
    ]
  ];

  return matrix[sceneIdx]?.[phase] || matrix[0][0];
}

/**
 * Dựng giao diện chính thực tế riêng biệt cho cả 2 phiên bản Điện thoại (mobile) & Máy tính (desktop)
 */
function buildDetailedSceneHtml(sceneIdx, phase, config = {}, deviceMode = 'desktop') {
  const isMobile = deviceMode === 'mobile';
  const displayPhone = escapeHtml(config.hotline || '0985194873');
  const imgCapDoi = 'images/products/4000742_cap-oi-an-y.webp';
  const imgCangCay = 'images/products/70145_cang-cay-cang-me.webp';
  const imgBurgerTom = 'images/products/1820006-1_burger-tom.webp';
  const imgKhoaiLon = 'images/products/1860001-1_khoai-tay-chien-vua.webp';
  const imgGaGion = 'images/options/1_1-mieng-ga-gion-vui-ve.webp';
  const imgGaSotCay = 'images/options/25_1-mieng-ga-sot-cay.webp';
  const imgMiJollyUp = 'images/options/395_mi-y-jolly-lon-up.webp';
  const imgPepsi = 'images/options/415_pepsi-vua-them.webp';
  const img7Up = 'images/options/10_7up-vua.webp';

  // ==================== BƯỚC 1: GIAO DIỆN MENU THỰC ĐƠN CHÍNH (ĐẦY ĐỦ DANH MỤC & NHIỀU MÓN ĂN) ====================
  if (sceneIdx === 0) {
    const focusTabsOrSearch = phase === 1;
    const focusProductImg = phase >= 2;

    return wrapDeviceFrame(
      `
      <!-- Dòng chữ chạy ưu đãi -->
      <div class="bg-[#ffc72c] text-gray-950 font-extrabold text-[8.5px] px-2.5 py-0.5 truncate border-b border-amber-300">
        🔥 Giảm ngay 15.000đ mỗi 100.000đ tiền gốc • 🛵 Đơn từ 200.000đ FREESHIP tận nơi
      </div>

      <!-- Header Đỏ + Thanh Tìm Kiếm -->
      <div class="bg-[#d71920] text-white px-2.5 py-1.5 space-y-1">
        <div class="flex items-center justify-between gap-1">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-4 h-4 rounded-full bg-white text-[#d71920] font-black text-[8px] flex items-center justify-center flex-shrink-0">JB</span>
            <span class="font-black text-[9.5px] truncate">longbtran.shop ${isMobile ? '' : '- Thực Đơn Đặt Hộ Jollibee'}</span>
            <span class="bg-[#ffc72c] text-gray-900 text-[7.5px] font-black px-1 rounded-full flex-shrink-0">-15k/100k</span>
          </div>
          <div class="flex items-center gap-1 flex-shrink-0 text-[7.5px] font-black">
            <span class="bg-white text-[#0068FF] px-1.5 py-0.5 rounded-full">Zalo</span>
            ${!isMobile ? `<span class="bg-[#1877F2] text-white px-1.5 py-0.5 rounded-full">Facebook</span>` : ''}
          </div>
        </div>
        <div class="flex items-center bg-white rounded-lg px-2 py-0.5 text-[8.5px] text-gray-500">
          <span class="mr-1 text-gray-400">${IconSearch('w-2.5 h-2.5')}</span>
          <span class="truncate">Tìm nhanh món ăn (có dấu hoặc không dấu)...</span>
        </div>
      </div>

      <!-- Thanh Danh mục 8 nhóm món thực tế -->
      <div ${focusTabsOrSearch ? 'data-guide-target="true" data-guide-anchor-x="0.32" data-guide-anchor-y="0.5"' : ''}
        class="bg-white px-2 py-1 border-b border-gray-200 flex items-center gap-1 overflow-hidden text-[8px] font-extrabold ${focusTabsOrSearch ? 'guide-target-active' : ''}">
        <span class="bg-[#d71920] text-white px-2 py-0.5 rounded-full flex items-center gap-0.5 flex-shrink-0">${IconFlame('w-2.5 h-2.5 text-[#ffc72c]')} Combo Bán Chạy (5)</span>
        <span class="bg-amber-50 text-gray-800 border border-amber-200 px-2 py-0.5 rounded-full flex-shrink-0">Gà Giòn Vui Vẻ (9)</span>
        <span class="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full flex-shrink-0">Mì Ý Sốt Bò (8)</span>
        ${!isMobile ? `<span class="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full flex-shrink-0">Burger & Cơm (8)</span>` : ''}
      </div>

      <!-- Khu vực Lưới Thực Đơn Chính (Máy tính: 2 cột ngang hàng | Điện thoại: 1 cột dọc) -->
      <div class="p-2 bg-gray-50 space-y-1.5">
        ${buildInSceneCalloutHtml({
          arrow: focusTabsOrSearch ? 'up' : 'down',
          tag: phase === 0 ? 'ĐÂY LÀ THỰC ĐƠN CHÍNH' : phase === 1 ? 'LỌC THEO NHÓM MÓN' : 'BẤM ẢNH XEM CHI TIẾT',
          tone: 'amber',
          html: phase === 0
            ? `Giao diện ${isMobile ? '<b>Điện thoại (1 cột)</b>' : '<b>Máy tính (2 cột)</b>'} hiển thị đủ món & giá đã giảm sẵn!`
            : phase === 1
              ? 'Chạm các nút <b>Danh mục</b> phía trên (hoặc gõ ô Tìm kiếm) để nhảy nhanh tới nhóm món!'
              : 'Chạm vào <b>Ảnh món ăn</b> bên dưới để phóng to & đọc chi tiết thành phần món!'
        })}

        <div ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.45" data-guide-anchor-y="0.5"' : ''}
          class="grid ${isMobile ? 'grid-cols-1 gap-1.5' : 'grid-cols-2 gap-2'}">
          <!-- Món 1: Cặp Đôi Ăn Ý -->
          <div class="bg-white rounded-xl p-1.5 border-2 border-[#ffc72c] shadow-xs flex flex-col justify-between">
            <div class="flex gap-1.5 items-start">
              <div ${focusProductImg ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                class="relative flex-shrink-0 rounded-lg ${focusProductImg ? 'guide-target-active' : ''}">
                <img src="${imgCapDoi}" alt="Cặp Đôi Ăn Ý" class="w-11 h-11 rounded-lg bg-amber-50 p-0.5 border border-amber-200 object-contain" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                <span class="absolute bottom-0.5 right-0.5 bg-black/65 text-white rounded p-0.5">${IconZoomIn('w-2 h-2')}</span>
              </div>
              <div class="min-w-0 flex-1">
                <span class="bg-[#d71920] text-white text-[7px] font-black px-1.5 py-0.2 rounded-full uppercase">Bán chạy #1</span>
                <div class="font-black text-[9.5px] text-gray-900 truncate mt-0.5">Cặp Đôi Ăn Ý</div>
                <div class="text-[8px] text-gray-500 truncate">2 Gà Giòn + 2 Mì Ý + Khoai + 2 Nước</div>
                <div class="flex items-baseline gap-1 mt-0.5">
                  <span class="text-[10px] font-black text-[#d71920]">130.000đ</span>
                  <span class="text-[7.5px] text-gray-400 line-through">145.000đ</span>
                </div>
              </div>
            </div>
            <div class="mt-1 pt-1 border-t border-gray-100 flex items-center justify-between">
              <span class="text-[7.5px] font-bold text-emerald-700">Giảm -15k</span>
              <span class="px-2 py-0.5 rounded-md bg-[#ffc72c] text-gray-950 font-extrabold text-[8px]">Tùy Chỉnh Combo</span>
            </div>
          </div>

          <!-- Món 2: Càng Cay Càng Mê (Máy tính hiện song song cột phải, Điện thoại hiện thẻ kế tiếp bên dưới) -->
          <div class="bg-white rounded-xl p-1.5 border border-gray-200 shadow-xs flex flex-col justify-between">
            <div class="flex gap-1.5 items-start">
              <img src="${imgCangCay}" alt="Càng Cay Càng Mê" class="w-11 h-11 rounded-lg bg-amber-50 p-0.5 border border-amber-100 object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
              <div class="min-w-0 flex-1">
                <span class="bg-amber-100 text-amber-900 text-[7px] font-black px-1.5 py-0.2 rounded-full">Khách hay gọi</span>
                <div class="font-black text-[9.5px] text-gray-900 truncate mt-0.5">CÀNG CAY CÀNG MÊ</div>
                <div class="text-[8px] text-gray-500 truncate">2 Mì Ý Cay + 2 Gà + Khoai + 2 Nước</div>
                <div class="flex items-baseline gap-1 mt-0.5">
                  <span class="text-[10px] font-black text-[#d71920]">142.000đ</span>
                  <span class="text-[7.5px] text-gray-400 line-through">157.000đ</span>
                </div>
              </div>
            </div>
            <div class="mt-1 pt-1 border-t border-gray-100 flex items-center justify-between">
              <span class="text-[7.5px] font-bold text-emerald-700">Giảm -15k</span>
              <span class="px-2 py-0.5 rounded-md bg-[#ffc72c] text-gray-950 font-extrabold text-[8px]">Tùy Chỉnh Combo</span>
            </div>
          </div>
        </div>
      </div>
    `,
      { deviceMode }
    );
  }

  // ==================== BƯỚC 2: XEM THÔNG TIN CHI TIẾT MÓN ĂN (IMAGEMODAL THẬT) ====================
  if (sceneIdx === 1) {
    const focusDetails = phase === 1;
    const clickingActionBtn = phase >= 2;

    return wrapDeviceFrame(
      `
      <div class="bg-black/60 p-2">
        <div class="bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-200 ${isMobile ? '' : 'max-w-[430px] mx-auto'} animate-guide-pop">
          <div class="p-2.5 grid ${isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-12 gap-2.5'} items-center bg-amber-50/40">
            <!-- Ảnh món phóng to sắc nét -->
            <div ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
              class="${isMobile ? 'flex justify-center' : 'col-span-5'} relative bg-white rounded-xl p-2 border border-amber-200 ${phase === 0 ? 'guide-target-active' : ''}">
              <span class="absolute top-1.5 left-1.5 bg-[#d71920] text-white text-[7px] font-black px-1.5 py-0.5 rounded uppercase">Combo tiết kiệm</span>
              <img src="${imgCapDoi}" alt="Chi tiết Cặp Đôi Ăn Ý" class="${isMobile ? 'w-20 h-20' : 'w-full h-24'} object-contain mx-auto" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
            </div>

            <!-- Danh sách chi tiết thành phần từng món -->
            <div ${focusDetails ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
              class="${isMobile ? '' : 'col-span-7'} bg-white rounded-xl p-2 border border-amber-200 space-y-0.5 text-[8.5px] ${focusDetails ? 'guide-target-active' : ''}">
              <div class="font-black text-[10.5px] text-gray-900">Cặp Đôi Ăn Ý</div>
              <div class="text-[8px] font-extrabold text-[#d71920] uppercase">● Thành phần phần ăn gồm:</div>
              <div class="text-gray-700 font-semibold leading-snug">
                • 2 miếng Gà Giòn Vui Vẻ<br>
                • 2 phần Mì Ý Jolly cỡ vừa<br>
                • 1 Khoai tây chiên vừa + 2 Nước ngọt<br>
                • 2 Tương Chua Ngọt + 1 Tương Cà
              </div>
            </div>
          </div>

          <div class="px-2.5 pt-1.5">
            ${buildInSceneCalloutHtml({
              arrow: clickingActionBtn ? 'down' : 'up',
              tag: phase === 0 ? 'ẢNH PHÓNG TO' : phase === 1 ? 'THÀNH PHẦN CHI TIẾT' : 'BẤM ĐỂ CHỌN VỊ',
              tone: 'amber',
              html: phase === 0
                ? 'Xem rõ hình ảnh phần ăn phóng to sắc nét!'
                : phase === 1
                  ? 'Kiểm tra chi tiết Combo gồm những món gì & tiết kiệm bao nhiêu!'
                  : 'Đã xem rõ thành phần → Bấm <b>"Tùy Chỉnh Combo"</b> bên dưới để đổi vị!'
            })}
          </div>

          <!-- Chân hộp thoại: Giá ưu đãi & Nút Tùy Chỉnh Combo -->
          <div class="p-2.5 bg-white flex items-center justify-between gap-2">
            <div>
              <div class="text-[8px] text-gray-500 font-bold">Giá đặt hộ ưu đãi:</div>
              <div class="flex items-baseline gap-1.5">
                <span class="font-black text-xs text-[#d71920]">130.000đ</span>
                <span class="text-[8.5px] text-gray-400 line-through">145.000đ</span>
                <span class="text-[8px] font-extrabold text-emerald-700 bg-emerald-50 px-1 rounded border border-emerald-200">Giảm -15k</span>
              </div>
            </div>
            <div ${clickingActionBtn ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
              class="px-3 py-1.5 rounded-xl bg-[#ffc72c] text-gray-950 border border-amber-400 font-extrabold text-[9.5px] flex items-center gap-1 shadow-xs ${clickingActionBtn ? 'guide-target-active' : ''}">
              ${IconSliders('w-3 h-3')} Tùy Chỉnh Combo
            </div>
          </div>
        </div>
      </div>
    `,
      { deviceMode }
    );
  }

  // ==================== BƯỚC 3: TÙY CHỈNH UP GÀ SỐT CAY, UP SIZE MÌ Ý LỚN & ĐỔI NƯỚC UỐNG ====================
  if (sceneIdx === 2) {
    const upCay = phase >= 0;
    const upPastaAndDrink = phase >= 1;
    const clickingAddCart = phase >= 2;
    const currentComboPrice = upPastaAndDrink ? '157.000đ' : '147.000đ';

    return wrapDeviceFrame(
      `
      <div class="bg-black/50 p-2">
        <div class="bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-200">
          <div class="bg-[#d71920] text-white px-3 py-1.5 flex items-center justify-between">
            <span class="font-extrabold text-[10px] truncate">Tùy Chỉnh: Up Gà Cay • Up Size Mì Ý • Đổi Nước</span>
            <span class="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[9px]">✕</span>
          </div>

          <div class="p-2 space-y-1.5 bg-amber-50/20">
            <!-- 1. Up Gà Sốt Cay -->
            <div class="rounded-xl overflow-hidden border border-amber-200 bg-white">
              <div class="bg-[#ffc72c] px-2.5 py-0.5 flex items-center justify-between text-[8.5px] font-black text-gray-900">
                <span>1. CHỌN VỊ GÀ (UP CAY TÙY Ý)</span>
                <span class="bg-white px-1.5 rounded-full text-[7.5px] border border-amber-300">1 Miếng Gà Sốt Cay (+2k)</span>
              </div>
              <div class="px-2.5 py-1 flex items-center justify-between text-[8.5px] bg-amber-50/70 font-extrabold ${phase === 0 ? 'guide-target-active' : ''}">
                <div class="flex items-center gap-1.5">
                  <img src="${imgGaSotCay}" alt="Gà Sốt Cay" class="w-6 h-6 rounded border border-amber-100 bg-white object-contain" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                  <img src="${imgGaGion}" alt="Gà Giòn" class="w-5 h-5 rounded border border-gray-100 bg-white object-contain opacity-65" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                  <span>Đổi sang: <b>1 Miếng Gà Sốt Cay</b></span>
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="text-[#d71920] font-black">+2.000đ</span>
                  <span ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                    class="w-3.5 h-3.5 rounded-full border-2 border-[#d71920] bg-[#d71920]"></span>
                </div>
              </div>
            </div>

            <!-- 2. Up Size Mì Ý Lớn & Đổi loại Nước ngọt (7Up / Mirinda / Pepsi Lớn) -->
            <div class="rounded-xl overflow-hidden border border-amber-200 bg-white ${phase === 1 ? 'guide-target-active' : ''}">
              <div class="bg-[#ffc72c] px-2.5 py-0.5 flex items-center justify-between text-[8.5px] font-black text-gray-900">
                <span>2. UP SIZE MÌ Ý & ĐỔI NƯỚC UỐNG</span>
                <span class="bg-white px-1.5 rounded-full text-[7.5px] border border-amber-300">${upPastaAndDrink ? 'Mì Lớn + 7Up / Pepsi' : 'Mặc định'}</span>
              </div>
              <div class="p-1.5 grid ${isMobile ? 'grid-cols-1 gap-1' : 'grid-cols-2 gap-1.5'} text-[8.5px]">
                <div class="px-2 py-1 rounded-lg bg-amber-50/70 border border-amber-200 flex items-center justify-between font-bold">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <img src="${imgMiJollyUp}" alt="Mì Ý Lớn" class="w-5 h-5 rounded bg-white object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                    <span class="truncate">Mì Ý Jolly Lớn (Up)</span>
                  </div>
                  <span class="text-[#d71920] font-black flex-shrink-0">${upPastaAndDrink ? '✓ +10k' : '+10k'}</span>
                </div>
                <div ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                  class="px-2 py-1 rounded-lg bg-amber-50/70 border border-amber-200 flex items-center justify-between font-bold">
                  <div class="flex items-center gap-1 min-w-0">
                    <img src="${img7Up}" alt="7Up" class="w-5 h-5 rounded bg-white object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                    <img src="${imgPepsi}" alt="Pepsi" class="w-4 h-4 rounded bg-white object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                    <span class="truncate">Đổi 7Up / Mirinda / Pepsi</span>
                  </div>
                  <span class="text-emerald-700 font-black flex-shrink-0">${upPastaAndDrink ? '✓ Đã chọn' : '0đ'}</span>
                </div>
              </div>
            </div>

            ${buildInSceneCalloutHtml({
              arrow: clickingAddCart ? 'down' : 'up',
              tag: phase === 0 ? 'UP GÀ SỐT CAY' : phase === 1 ? 'UP MÌ LỚN & ĐỔI NƯỚC' : 'THÊM VÀO GIỎ',
              tone: 'amber',
              html: phase === 0
                ? 'Tích chọn để <b>Up Gà Sốt Cay (+2.000đ)</b> hoặc giữ nguyên Gà Giòn (0đ)!'
                : phase === 1
                  ? 'Tích <b>Up size Mì Ý Lớn (+10k)</b> & đổi Pepsi sang <b>7Up / Mirinda / Pepsi Lớn</b>!'
                  : 'Kiểm tra tổng giá đã cộng phụ thu ở dưới → Bấm <b>"+ Thêm Vào Giỏ"</b>!'
            })}
          </div>

          <div class="px-3 py-2 bg-white border-t border-gray-100 flex items-center justify-between">
            <div>
              <div class="text-[8px] text-gray-500">Giá combo sau tùy chỉnh:</div>
              <div class="font-black text-xs text-[#d71920]">${currentComboPrice} <span class="text-[8px] text-emerald-700 font-bold">(Đủ mốc giảm -15k!)</span></div>
            </div>
            <div ${clickingAddCart ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
              class="px-3 py-1.5 rounded-xl bg-[#d71920] text-white font-extrabold text-[9.5px] flex items-center gap-1 shadow-sm ${clickingAddCart ? 'guide-target-active' : ''}">
              ${IconPlus('w-3 h-3')} Thêm Vào Giỏ
            </div>
          </div>
        </div>
      </div>
    `,
      { deviceMode }
    );
  }

  // ==================== BƯỚC 4: XEM MỐC ĐƠN HÀNG HIỆN TẠI, ĐANG GIẢM BAO NHIÊU & MUA THÊM BAO NHIÊU ĐỂ FREESHIP ====================
  if (sceneIdx === 3) {
    const unlocked200k = phase >= 2;

    return wrapDeviceFrame(
      `
      <div class="p-2.5 bg-gray-50 space-y-1.5">
        <!-- Khối Nấc Thang Ưu Đãi & Thanh Tiến Trình Thực Tế (giống hệt CartDrawer._generateUpsellBlock) -->
        ${!unlocked200k ? `
          <div ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.45" data-guide-anchor-y="0.5"' : ''}
            class="p-2.5 rounded-2xl bg-[#fffbeb] border-2 border-[#ffc72c] space-y-1.5 ${phase === 0 ? 'guide-target-active' : ''}">
            <div class="flex items-center justify-between gap-1">
              <span class="text-[9.5px] font-black text-gray-900">📊 Mốc đơn hiện tại: <span class="text-[#d71920]">157.000đ</span> (Giá gốc)</span>
              <span class="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[8px] font-black px-1.5 py-0.5 rounded-full">Đang giảm -15.000đ!</span>
            </div>

            <!-- Thanh tiến trình trực quan 157k / 200k -->
            <div class="w-full bg-amber-200/70 rounded-full h-2 overflow-hidden">
              <div class="h-full bg-[#d71920] rounded-full" style="width: 57%;"></div>
            </div>
            <div class="flex justify-between text-[8px] font-extrabold">
              <span class="text-emerald-800">✓ Mốc 100k (Đã giảm 15k)</span>
              <span class="text-[#d71920]">🎯 Mốc 200k: Giảm 30k + FREESHIP!</span>
            </div>

            <div class="p-1.5 rounded-lg bg-white border border-amber-200 text-[8.5px] text-gray-800 leading-snug">
              🔥 Mua thêm chỉ <b class="text-[#d71920]">43.000đ</b> nữa ➔ <b>Giảm gấp đôi lên -30.000đ</b> + <b class="text-emerald-700">FREESHIP 0đ tận nơi</b>!
            </div>

            <!-- Hàng gợi ý món bù đủ mốc 1 chạm -->
            <div class="pt-1 border-t border-amber-200/70">
              <div class="text-[8px] font-black text-amber-950 uppercase mb-1">⚡ Gợi ý mua thêm cho đủ mốc 200k:</div>
              <div class="grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-1.5">
                <div class="bg-white border border-amber-300 rounded-xl p-1.5 flex items-center justify-between gap-1.5 ${phase === 1 ? 'guide-target-active' : ''}">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <img src="${imgBurgerTom}" alt="Burger Tôm" class="w-7 h-7 rounded bg-amber-50 object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                    <div class="min-w-0">
                      <div class="text-[8.5px] font-extrabold text-gray-900 truncate">Burger Tôm</div>
                      <div class="text-[8.5px] font-black text-[#d71920]">45.000đ</div>
                    </div>
                  </div>
                  <span ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                    class="bg-[#d71920] text-white text-[8px] font-black px-2 py-1 rounded-lg flex-shrink-0">+ Thêm</span>
                </div>
                ${!isMobile ? `
                  <div class="bg-white border border-gray-200 rounded-xl p-1.5 flex items-center justify-between gap-1.5">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <img src="${imgKhoaiLon}" alt="Khoai tây lớn" class="w-7 h-7 rounded bg-amber-50 object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                      <div class="min-w-0">
                        <div class="text-[8.5px] font-extrabold text-gray-900 truncate">Khoai Tây Lớn</div>
                        <div class="text-[8.5px] font-black text-[#d71920]">35.000đ</div>
                      </div>
                    </div>
                    <span class="bg-gray-800 text-white text-[8px] font-black px-2 py-1 rounded-lg flex-shrink-0">+ Thêm</span>
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        ` : `
          <!-- Khi đã bấm thêm Burger Tôm 45k -> Tổng gốc 202.000đ -> Mở khóa Giảm 30k + Freeship & báo mốc 300k -->
          <div class="p-2.5 rounded-2xl bg-emerald-50 border-2 border-emerald-400 space-y-1.5 animate-guide-pop">
            <div class="flex items-center justify-between gap-1">
              <span class="text-[9.5px] font-black text-emerald-950">🎉 Tổng gốc mới: <b>202.000đ</b> (Đã vượt Mốc 200k!)</span>
              <span class="bg-emerald-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full">Giảm -30k + FREESHIP!</span>
            </div>
            <div class="w-full bg-emerald-200 rounded-full h-2 overflow-hidden">
              <div class="h-full bg-emerald-600 rounded-full" style="width: 12%;"></div>
            </div>
            <div class="flex justify-between text-[8px] font-extrabold text-emerald-900">
              <span>✓ Đã mở: Giảm 30.000đ + 0đ Ship</span>
              <span>🎯 Mốc tiếp 300k: Mua thêm 98k giảm 45k!</span>
            </div>
          </div>
        `}

        ${buildInSceneCalloutHtml({
          arrow: unlocked200k ? 'down' : 'up',
          tag: phase === 0 ? 'ĐANG GIẢM -15.000Đ' : phase === 1 ? 'CẦN THÊM 43K NỮA' : 'ĐÃ ĐẠT MỐC 200K!',
          tone: unlocked200k ? 'emerald' : 'amber',
          html: phase === 0
            ? 'Nhìn vào đây để biết đơn đang ở mốc nào & <b>đang được giảm bao nhiêu tiền</b>!'
            : phase === 1
              ? 'Báo rõ cần mua thêm <b>43.000đ</b> để được <b>Giảm 30k + Freeship</b> (có gợi ý món bù ngay)!'
              : 'Đã mở khóa <b>Giảm -30k + FREESHIP</b>! Giờ bấm <b>"Xem Giỏ & Chốt Đơn"</b> bên dưới!'
        })}

        <!-- Thanh Giỏ hàng dưới đáy -->
        <div class="p-2 rounded-2xl bg-white border-2 border-red-200 shadow-sm flex items-center justify-between gap-2">
          <div>
            <div class="flex items-baseline gap-1">
              <span class="font-black text-xs text-[#d71920]">${unlocked200k ? '172.000đ' : '142.000đ'}</span>
              <span class="text-[8px] text-gray-400 line-through">${unlocked200k ? '202.000đ' : '157.000đ'}</span>
            </div>
            <div class="text-[8px] font-extrabold ${unlocked200k ? 'text-emerald-700' : 'text-amber-800'}">
              ${unlocked200k ? 'Đã giảm 30k • FREESHIP 0đ!' : 'Đã giảm 15k • Thêm 43k để giảm 30k & Freeship!'}
            </div>
          </div>
          <div ${unlocked200k ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
            class="px-2.5 py-1.5 rounded-xl bg-[#d71920] text-white font-extrabold text-[9.5px] flex items-center gap-1 flex-shrink-0 ${unlocked200k ? 'guide-target-active' : ''}">
            <span>Xem Giỏ & Chốt Đơn</span>
            ${IconArrowRight('w-3 h-3')}
          </div>
        </div>
      </div>
    `,
      { deviceMode }
    );
  }

  // ==================== BƯỚC 5: CHỌN GIAO TẬN NƠI / ĂN TẠI QUÁN & ĐỔI MÓN TRONG GIỎ ====================
  if (sceneIdx === 4) {
    const pickedDelivery = phase >= 1;
    const focusEditBtn = phase >= 2;

    return wrapDeviceFrame(
      `
      <div class="bg-white">
        <div class="bg-[#d71920] text-white px-3 py-1.5 flex items-center justify-between">
          <span class="font-extrabold text-[10px] flex items-center gap-1">${IconShoppingBag('w-3.5 h-3.5 text-[#ffc72c]')} Giỏ Hàng & Chọn Cách Nhận Đơn</span>
          <span class="text-[8px] bg-white/20 px-1.5 py-0.5 rounded-full font-bold">2 món</span>
        </div>

        <div class="p-2 space-y-1.5">
          <div class="p-2 rounded-xl ${pickedDelivery ? 'bg-amber-50/60 border border-amber-200' : 'bg-red-50/80 border-2 border-[#d71920]'}">
            <div class="text-[8.5px] font-extrabold text-gray-900 mb-1 flex items-center justify-between">
              <span>Hình thức nhận đơn <span class="text-[#d71920]">*</span></span>
              <span class="text-[8px] px-1.5 py-0.2 rounded-full ${pickedDelivery ? 'bg-emerald-100 text-emerald-800 font-black' : 'bg-[#d71920] text-white font-bold'}">${pickedDelivery ? '✓ Đã chọn Giao Tận Nơi' : 'Chạm chọn 1 trong 2'}</span>
            </div>
            <div class="grid grid-cols-2 gap-1.5 text-[9px]">
              <div ${phase <= 1 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                class="p-1.5 rounded-xl border-2 flex items-center gap-1.5 ${pickedDelivery ? 'border-[#d71920] bg-white text-[#d71920] font-black shadow-xs' : 'border-gray-200 bg-white font-bold text-gray-700'} ${phase === 1 ? 'guide-target-active' : ''}">
                ${IconBike('w-3.5 h-3.5 flex-shrink-0')}
                <div>
                  <div>Giao Tận Nơi</div>
                  <div class="text-[7.5px] text-emerald-700 font-bold">0đ Freeship</div>
                </div>
              </div>
              <div class="p-1.5 rounded-xl border-2 border-gray-200 bg-white text-gray-600 font-bold flex items-center gap-1.5">
                ${IconUtensils('w-3.5 h-3.5 flex-shrink-0')}
                <div>
                  <div>Ăn Tại Quán</div>
                  <div class="text-[7.5px] text-gray-400">Hẹn giờ • 0đ ship</div>
                </div>
              </div>
            </div>
          </div>

          ${buildInSceneCalloutHtml({
            arrow: focusEditBtn ? 'down' : 'up',
            tag: phase === 0 ? 'BẮT BUỘC CHỌN 1 Ô' : phase === 1 ? 'ĐÃ CHỌN GIAO TẬN NƠI' : 'SỬA MÓN TẠI CHỖ',
            tone: 'amber',
            html: phase === 0
              ? 'Chạm chọn <b>Giao Tận Nơi</b> (ship tới nhà) hoặc <b>Ăn Tại Quán</b> (ghé Jollibee nhận)!'
              : phase === 1
                ? 'Đã chọn <b>Giao Tận Nơi</b> (đơn >= 200k gốc được miễn phí ship 0đ)!'
                : 'Nếu muốn đổi lại vị gà / nước, bấm nút <b>"⚙ Đổi món"</b> bên dưới!'
          })}

          <div class="p-2 rounded-xl border border-gray-200 bg-gray-50/70 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <img src="${imgCapDoi}" alt="Combo" class="w-9 h-9 rounded-lg bg-white border border-amber-100 object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
              <div class="min-w-0">
                <div class="font-extrabold text-[9.5px] text-gray-900 truncate">Cặp Đôi Ăn Ý (Gà Sốt Cay, Mì Lớn, 7Up)</div>
                <span ${focusEditBtn ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                  class="inline-flex items-center gap-0.5 text-[8px] font-black px-1.5 py-0.5 rounded mt-0.5 ${focusEditBtn ? 'bg-[#ffc72c] text-gray-950 guide-target-active' : 'text-amber-800 bg-amber-100/80'}">⚙ Đổi món</span>
              </div>
            </div>
            <div class="flex items-center gap-1 border border-gray-200 bg-white rounded-lg px-1.5 py-0.5 text-[9.5px] font-black">
              <span class="text-gray-500">${IconMinus('w-2.5 h-2.5')}</span>
              <span>1</span>
              <span class="text-[#d71920]">${IconPlus('w-2.5 h-2.5')}</span>
            </div>
          </div>
        </div>
      </div>
    `,
      { deviceMode }
    );
  }

  // ==================== BƯỚC 6: VÒNG CUỘN HẸN GIỜ ĂN TẠI QUÁN (09:00 – 21:00) ====================
  if (sceneIdx === 5) {
    const pickedQuick45 = phase >= 1;
    const confirmedTime = phase >= 2;

    return wrapDeviceFrame(
      `
      <div class="bg-black/50 p-2">
        <div class="bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-100 max-w-[330px] mx-auto">
          <div class="bg-[#d71920] text-white px-3 py-1.5 flex items-center justify-between">
            <span class="font-extrabold text-[10px] flex items-center gap-1">${IconClock('w-3.5 h-3.5 text-[#ffc72c]')} Chọn Giờ Nhận Hôm Nay (Ăn Tại Quán)</span>
            <span class="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center">${IconX('w-2.5 h-2.5')}</span>
          </div>

          <div class="p-2.5 space-y-1.5">
            <div class="grid grid-cols-3 gap-1.5 text-[8.5px] text-center">
              <span class="py-1 rounded-lg border bg-gray-50 border-gray-200 font-bold text-gray-600">⚡ Sau 30 phút</span>
              <span ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                class="py-1 rounded-lg border bg-[#ffc72c] border-amber-400 font-black text-gray-950 ${phase === 0 ? 'guide-target-active' : ''}">+45 phút</span>
              <span class="py-1 rounded-lg border bg-gray-50 border-gray-200 font-bold text-gray-600">+1 tiếng</span>
            </div>

            <div class="rounded-xl border border-gray-200 bg-gray-50 p-1.5 text-center space-y-0.5 ${phase === 1 ? 'guide-target-active' : ''}">
              <div class="grid grid-cols-2 text-[8px] text-gray-400 font-bold">
                <span>17 giờ</span>
                <span>${pickedQuick45 ? '40 phút' : '25 phút'}</span>
              </div>
              <div ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.72" data-guide-anchor-y="0.5"' : ''}
                class="grid grid-cols-2 items-center bg-red-50 border-y border-[#d71920]/30 rounded-lg py-0.5 font-black text-xs text-[#d71920] relative">
                <span>18 giờ</span>
                <span class="absolute left-1/2 -translate-x-1/2">:</span>
                <span>${pickedQuick45 ? '45 phút' : '30 phút'}</span>
              </div>
              <div class="grid grid-cols-2 text-[8px] text-gray-400 font-bold">
                <span>19 giờ</span>
                <span>${pickedQuick45 ? '50 phút' : '35 phút'}</span>
              </div>
            </div>

            ${buildInSceneCalloutHtml({
              arrow: confirmedTime ? 'down' : 'up',
              tag: 'KHUNG GIỜ 09:00 – 21:00',
              tone: confirmedTime ? 'emerald' : 'amber',
              html: confirmedTime
                ? 'Bấm nút xác nhận bên dưới để lưu giờ ghé quán (luôn <b>0đ ship</b>)!'
                : 'Giờ mở cửa <b>09:00 – 21:00</b> (cần đặt trước <b>ít nhất 30 phút</b> để chiên gà nóng)!'
            })}

            <div ${confirmedTime ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
              class="${confirmedTime ? 'bg-emerald-600 guide-target-active' : 'bg-[#d71920]'} text-white font-extrabold text-[9.5px] py-1.5 rounded-xl text-center flex items-center justify-center gap-1">
              ${IconCheck('w-3 h-3')}
              <span>${confirmedTime ? 'Đã lưu giờ nhận: 18:45 hôm nay!' : `Xác nhận: 18:${pickedQuick45 ? '45' : '30'} hôm nay`}</span>
            </div>
          </div>
        </div>
      </div>
    `,
      { deviceMode }
    );
  }

  // ==================== BƯỚC 7: ĐIỀN FORM HỌ + TÊN TÁCH ĐÔI, SĐT & ĐỊA CHỈ ====================
  if (sceneIdx === 6) {
    return wrapDeviceFrame(
      `
      <div class="p-2.5 bg-white space-y-1.5">
        <div class="p-2.5 rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-[9.5px] font-black text-gray-900 uppercase">🛵 Điền Thông Tin Nhận Đơn</span>
            <span class="text-[8px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">⏱ Chuẩn bị >= 30p</span>
          </div>

          <div class="grid grid-cols-2 gap-1.5">
            <div>
              <label class="block text-[8px] font-extrabold text-gray-800 mb-0.5">Họ (chuẩn App Jollibee) <span class="text-[#d71920]">*</span></label>
              <div ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.45" data-guide-anchor-y="0.5"' : ''}
                class="px-2 py-1 rounded-lg border bg-white text-[9.5px] font-extrabold text-gray-900 ${phase === 0 ? 'border-[#d71920] guide-target-active' : 'border-emerald-500'}">
                ${phase === 0
                  ? `<span data-guide-typewriter="Nguyễn Văn">Ng</span><span class="guide-typing-caret"></span>`
                  : 'Nguyễn Văn'}
              </div>
            </div>
            <div>
              <label class="block text-[8px] font-extrabold text-gray-800 mb-0.5">Tên <span class="text-[#d71920]">*</span></label>
              <div ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.4" data-guide-anchor-y="0.5"' : ''}
                class="px-2 py-1 rounded-lg border bg-white text-[9.5px] font-extrabold text-gray-900 ${phase === 1 ? 'border-[#d71920] guide-target-active' : phase > 1 ? 'border-emerald-500' : 'border-gray-300'}">
                ${phase === 0
                  ? '<span class="text-gray-400 font-normal">VD: Minh</span>'
                  : phase === 1
                    ? `<span data-guide-typewriter="Minh">M</span><span class="guide-typing-caret"></span>`
                    : 'Minh'}
              </div>
            </div>
          </div>

          <div class="grid ${isMobile ? 'grid-cols-1 gap-1.5' : 'grid-cols-12 gap-1.5'}">
            <div class="${isMobile ? '' : 'col-span-5'}">
              <label class="block text-[8px] font-extrabold text-gray-800 mb-0.5">Số điện thoại (10 số) <span class="text-[#d71920]">*</span></label>
              <div class="px-2 py-1 rounded-lg border bg-white text-[9.5px] font-extrabold text-gray-900 ${phase === 1 ? 'border-[#ffc72c]' : phase > 1 ? 'border-emerald-500' : 'border-gray-300'}">
                ${phase >= 1 ? '0912345678' : '<span class="text-gray-400 font-normal">09xxxxxxxx</span>'}
              </div>
            </div>
            <div class="${isMobile ? '' : 'col-span-7'}">
              <label class="block text-[8px] font-extrabold text-gray-800 mb-0.5">Địa chỉ nhận hàng chi tiết <span class="text-[#d71920]">*</span></label>
              <div ${phase === 2 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                class="px-2 py-1 rounded-lg border bg-white text-[9.5px] font-extrabold text-gray-900 truncate ${phase === 2 ? 'border-[#d71920] guide-target-active' : 'border-gray-300'}">
                ${phase < 2
                  ? '<span class="text-gray-400 font-normal">Số nhà, tên đường, phường...</span>'
                  : `<span data-guide-typewriter="125 Cầu Giấy, P. Quan Hoa, HN">125 Cầu Giấy</span><span class="guide-typing-caret"></span>`}
              </div>
            </div>
          </div>

          ${buildInSceneCalloutHtml({
            arrow: 'up',
            tag: phase === 0 ? 'Ô HỌ BÊN TRÁI' : phase === 1 ? 'Ô TÊN & SĐT' : 'ĐỊA CHỈ GIAO HÀNG',
            tone: 'amber',
            html: phase === 0
              ? 'Chỗ này tách 2 ô: Ô trái điền <b>Họ & tên đệm</b> (VD: Nguyễn Văn)!'
              : phase === 1
                ? 'Ô phải điền <b>Tên gọi</b> (VD: Minh) kèm <b>SĐT 10 số</b> nhận đơn!'
                : 'Ghi rõ <b>Số nhà, Đường, Phường/Quận</b> để shipper Jollibee tìm nhanh nhất!'
          })}
        </div>
      </div>
    `,
      { deviceMode }
    );
  }

  // ==================== BƯỚC 8: BẢNG CHI TIẾT THANH TOÁN & MODAL SAO CHÉP ĐƠN ====================
  if (sceneIdx === 7) {
    const showCopiedModal = phase >= 1;
    const clickingZaloBtn = phase >= 2;

    return wrapDeviceFrame(
      `
      ${!showCopiedModal ? `
        <div class="p-2.5 bg-white space-y-1.5">
          <div class="p-2.5 rounded-2xl bg-gray-50 border border-gray-200 space-y-1 text-[9.5px]">
            <div class="font-black text-gray-900 text-[10px] uppercase pb-1 border-b border-gray-200">🧾 Chi Tiết Thanh Toán</div>
            <div class="flex justify-between text-gray-600">
              <span>Tổng giá gốc Jollibee (Combo + Burger):</span>
              <span class="line-through font-bold">202.000đ</span>
            </div>
            <div class="flex justify-between text-emerald-700 font-extrabold">
              <span>Chiết khấu đặt hộ (-15k mỗi 100k):</span>
              <span>-30.000đ</span>
            </div>
            <div class="flex justify-between text-gray-700">
              <span>Phí giao hàng (đơn gốc >= 200k):</span>
              <span class="text-emerald-700 font-extrabold">Miễn phí (0đ)</span>
            </div>
            <div class="pt-1 border-t border-gray-200 flex justify-between items-baseline">
              <div>
                <span class="font-black text-[10.5px] text-gray-900">Khách thực trả:</span>
                <span class="block text-[8px] text-gray-500">Cam kết không phát sinh phụ phí</span>
              </div>
              <span class="font-black text-base text-[#d71920]">172.000đ</span>
            </div>
          </div>

          ${buildInSceneCalloutHtml({
            arrow: 'down',
            tag: 'BẤM ĐỂ CHÉP ĐƠN',
            tone: 'amber',
            html: 'Bấm nút đỏ bên dưới để hệ thống <b>tự động sao chép toàn bộ đơn hàng</b>!'
          })}

          <div data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"
            class="w-full py-2 px-3 rounded-xl bg-[#d71920] text-white font-black text-[10.5px] shadow-md flex items-center justify-center gap-1.5 guide-target-active">
            ${IconCopy('w-3.5 h-3.5')}
            <span>Sao Chép Đơn & Gửi Shop Đặt Ngay</span>
          </div>
        </div>
      ` : `
        <div class="bg-black/50 p-2.5">
          <div class="bg-white rounded-2xl p-3 text-center shadow-xl max-w-[310px] mx-auto space-y-2 animate-guide-pop">
            <div ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
              class="w-8 h-8 mx-auto rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              ${IconCheckCircle('w-5 h-5')}
            </div>
            <div>
              <div class="font-black text-xs text-gray-900">Đã Sao Chép Đơn Thành Công!</div>
              <p class="text-[8.5px] text-gray-600 mt-0.5">Đơn đã lưu sẵn trong bộ nhớ tạm! Giờ bấm mở <b>Zalo</b> hoặc <b>Facebook</b> bên dưới để gửi cho shop:</p>
            </div>
            <div class="space-y-1.5">
              <div ${clickingZaloBtn ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                class="py-2 px-3 rounded-xl bg-[#0068FF] text-white font-extrabold text-[10px] flex items-center justify-center gap-1.5 shadow-sm ${clickingZaloBtn ? 'guide-target-active' : ''}">
                ${IconZalo('w-4 h-4 rounded bg-white p-0.5')}
                <span>Mở Zalo Shop (${displayPhone})</span>
              </div>
              <div class="py-1.5 px-3 rounded-xl bg-[#1877F2] text-white font-extrabold text-[9.5px] flex items-center justify-center gap-1.5">
                ${IconFacebook('w-3.5 h-3.5')}
                <span>Mở Facebook Shop Gửi Đơn</span>
              </div>
            </div>
          </div>
        </div>
      `}
    `,
      { deviceMode }
    );
  }

  // ==================== BƯỚC 9: KHUNG CHAT ZALO DÁN GỬI ĐƠN & CHỦ SHOP XÁC NHẬN NGAY ====================
  const sentOrder = phase >= 1;
  const shopConfirmed = phase >= 2;

  return wrapDeviceFrame(
    `
    <div class="bg-[#e9f1ff] flex flex-col justify-between min-h-[224px]">
      <div class="bg-[#0068FF] text-white px-3 py-1.5 flex items-center justify-between">
        <div class="flex items-center gap-2 min-w-0">
          ${IconZalo('w-5 h-5 rounded-md bg-white p-0.5 flex-shrink-0')}
          <div class="min-w-0">
            <div class="font-black text-[10.5px] truncate">longbtran.shop - Đặt Hộ Jollibee</div>
            <div class="text-[8px] text-blue-100 flex items-center gap-1">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-300"></span> Zalo: ${displayPhone} • Trực tuyến
            </div>
          </div>
        </div>
        <span class="text-[8px] font-black bg-white/20 px-2 py-0.5 rounded-full">Zalo</span>
      </div>

      <div class="p-2 space-y-1.5 flex-1 flex flex-col justify-center">
        ${!sentOrder ? `
          ${buildInSceneCalloutHtml({
            arrow: 'down',
            tag: 'THAO TÁC CUỐI CÙNG',
            tone: 'amber',
            html: 'Nhấn giữ vào ô <b>Nhập tin nhắn</b> ở dưới → Chọn <b>"Dán (Paste)"</b> rồi bấm <b>Gửi ➤</b>!'
          })}
          <div class="mx-auto px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-center text-[8.5px] font-bold text-[#0052cc] shadow-xs">
            📋 Bộ nhớ tạm đã có sẵn nội dung đơn 172.000đ của bạn!
          </div>
        ` : `
          <div ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.65" data-guide-anchor-y="0.5"' : ''}
            class="self-end max-w-[92%] bg-[#d5e9ff] border border-blue-300 text-gray-900 rounded-2xl rounded-br-xs px-2.5 py-1.5 text-[8.5px] leading-snug shadow-xs animate-guide-pop">
            <div class="font-black text-[#0052cc]">🍗 ĐƠN ĐẶT HỘ JOLLIBEE (Giao tận nơi)</div>
            <div>• Họ: <b>Nguyễn Văn</b> | Tên: <b>Minh</b> - <b>0912345678</b></div>
            <div>• Đ/C: 125 Cầu Giấy, P. Quan Hoa, HN</div>
            <div>• Cặp Đôi Ăn Ý (Gà Cay, Mì Lớn, 7Up) + Burger Tôm → 202k</div>
            <div class="font-black text-[#d71920] mt-0.5">👉 THỰC TRẢ: 172.000đ (Đã giảm -30k + Freeship)</div>
          </div>
        `}

        ${sentOrder && !shopConfirmed ? `
          <div class="self-start bg-white border border-gray-200 rounded-2xl rounded-bl-xs px-2.5 py-1 inline-flex items-center gap-1 shadow-xs animate-guide-pop">
            <span class="text-[8.5px] font-bold text-gray-600">Chủ shop đang kiểm tra chi nhánh gần bạn</span>
            <span class="w-1.5 h-1.5 rounded-full bg-[#0068FF] guide-typing-dot"></span>
            <span class="w-1.5 h-1.5 rounded-full bg-[#0068FF] guide-typing-dot"></span>
            <span class="w-1.5 h-1.5 rounded-full bg-[#0068FF] guide-typing-dot"></span>
          </div>
        ` : ''}

        ${shopConfirmed ? `
          <div data-guide-target="true" data-guide-anchor-x="0.55" data-guide-anchor-y="0.5"
            class="self-start max-w-[93%] bg-white border-2 border-emerald-400 text-gray-900 rounded-2xl rounded-bl-xs px-2.5 py-1.5 text-[8.5px] leading-snug shadow-sm animate-guide-pop space-y-0.5">
            <div class="font-black text-emerald-700 flex items-center gap-1">${IconSparkles('w-3 h-3 text-amber-500')} longbtran.shop phản hồi ngay:</div>
            <div>Dạ shop nhận đơn <b>172.000đ</b> của anh Minh rồi ạ! Chi nhánh Jollibee Cầu Giấy còn đủ món nóng giòn nhé ạ.</div>
            <div class="text-emerald-800 font-extrabold">✓ Shop đặt đơn ngay — khoảng 30 phút shipper Jollibee giao tận tay anh nhé! ❤️</div>
          </div>
        ` : ''}
      </div>

      <div class="bg-white px-2.5 py-1.5 border-t border-blue-100 flex items-center justify-between gap-2">
        <div class="flex-1 text-[9px] truncate ${!sentOrder ? 'bg-blue-50 text-[#0052cc] font-extrabold px-2 py-0.5 rounded border border-blue-300' : 'text-gray-400'}">
          ${!sentOrder ? '📋 Dán: === ĐƠN ĐẶT HỘ JOLLIBEE === (172.000đ)...' : 'Nhập tin nhắn...'}
        </div>
        <span ${!sentOrder ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
          class="bg-[#0068FF] text-white text-[9.5px] font-black px-2.5 py-1 rounded-lg ${!sentOrder ? 'guide-target-active' : ''}">Gửi ➤</span>
      </div>
    </div>
  `,
    { deviceMode, urlLabel: `zalo.me/${displayPhone}` }
  );
}

export class GuideVideoPlayer {
  constructor(rootEl, config = {}, { onStartLiveTour = null, initialDeviceMode = null } = {}) {
    this.rootEl = rootEl;
    this.config = config || {};
    this.onStartLiveTour = onStartLiveTour;
    this.deviceMode = initialDeviceMode || detectDefaultGuideDevice(); // 'mobile' | 'desktop'
    this.sceneIdx = 0;
    this.phase = 0;
    this.isPlaying = true;
    this.playbackRate = 1;
    this.sceneElapsedMs = 0;
    this._rafId = null;
    this._lastTs = null;
    this._rippleTimer = null;
    this._arrivalClickTimer = null;
    this._boundResizeSync = null;
  }

  static buildShellHtml(config = {}, initialDevice = null) {
    const deviceMode = initialDevice || detectDefaultGuideDevice();
    const first = GUIDE_VIDEO_SCENES[0];
    const firstBeat = getSceneBeatMeta(0, 0, config);
    const totalDurationStr = formatVideoTimecode(GUIDE_VIDEO_SCENES.length * SCENE_DURATION_MS);

    const progressSegmentsHtml = GUIDE_VIDEO_SCENES.map(
      (s, idx) => `
        <button type="button" data-guide-timeline-jump="${idx}" aria-label="Tua tới ${escapeHtml(s.shortLabel)}"
          class="group py-1 flex-1 focus:outline-none cursor-pointer">
          <div class="h-1.5 w-full rounded-full bg-white/20 overflow-hidden group-hover:h-2 transition-all">
            <div data-guide-progress="${idx}" class="h-full bg-[#ffc72c] rounded-full transition-none" style="width: ${idx === 0 ? '5%' : '0%'};"></div>
          </div>
        </button>
      `
    ).join('');

    // Thanh cuộn ngang cho phiên bản Điện thoại (< 1024px)
    const mobileStepPillsHtml = GUIDE_VIDEO_SCENES.map(
      (s, idx) => `
        <button type="button" data-guide-step="${idx}"
          class="guide-step-btn px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition active:scale-95 flex-shrink-0 ${
            idx === 0
              ? 'bg-[#d71920] text-white border-[#d71920] shadow-xs'
              : 'bg-white text-gray-700 border-gray-200 hover:bg-amber-50'
          }">
          ${escapeHtml(s.shortLabel)}
        </button>
      `
    ).join('');

    // Cột danh sách phát 9 bước dọc rộng rãi cho phiên bản Máy tính (>= 1024px)
    const desktopPlaylistHtml = GUIDE_VIDEO_SCENES.map(
      (s, idx) => `
        <button type="button" data-guide-desktop-step="${idx}"
          class="guide-desktop-step-btn w-full text-left px-3 py-2 rounded-xl border transition flex items-center gap-2.5 ${
            idx === 0
              ? 'bg-[#d71920] text-white border-[#d71920] shadow-sm'
              : 'bg-white text-gray-800 border-amber-200/80 hover:bg-amber-50'
          }">
          <span class="w-5 h-5 rounded-md text-[10px] font-black flex items-center justify-center flex-shrink-0 ${
            idx === 0 ? 'bg-[#ffc72c] text-gray-950' : 'bg-amber-100 text-[#d71920]'
          }" data-desktop-step-badge="${idx}">${s.step}</span>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-extrabold truncate">${escapeHtml(s.shortLabel.replace(/^\d+\.\s*/, ''))}</div>
          </div>
        </button>
      `
    ).join('');

    const devBtnCls = (targetMode) =>
      deviceMode === targetMode
        ? 'text-gray-950 font-black'
        : 'text-white/90 hover:text-white font-bold';

    return `
      <div id="guide-coded-video-player" class="rounded-2xl overflow-hidden border border-gray-300 shadow-lg bg-gray-900 text-white">
        <!-- Thanh điều khiển trên cùng: Tích hợp bộ chuyển đổi 2 phiên bản [Điện thoại | Máy tính] + Tốc độ + Tạm dừng -->
        <div class="px-3 py-2 bg-[#d71920] border-b border-red-800 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="inline-flex items-center gap-1 bg-[#ffc72c] text-gray-950 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0">
              <span class="w-1.5 h-1.5 rounded-full bg-[#d71920] animate-pulse"></span> Video Clip
            </span>
            <span id="guide-player-badge" class="text-[11px] sm:text-xs font-extrabold text-white truncate">
              ${escapeHtml(first.badge)}
            </span>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            <!-- Bộ chuyển đổi 2 phiên bản Điện thoại & Máy tính (Viên thuốc vàng trượt mượt 60fps GPU) -->
            <div id="guide-device-toggle-group" class="relative inline-grid grid-cols-2 items-center bg-black/25 p-0.5 rounded-xl border border-white/15 select-none" role="group" aria-label="Chọn giao diện Điện thoại hoặc Máy tính">
              <span id="guide-device-indicator" aria-hidden="true"
                class="guide-device-indicator pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-[9px] bg-[#ffc72c] shadow-xs"
                style="transform: translate3d(${deviceMode === 'desktop' ? '100%' : '0%'}, 0, 0);"></span>
              <button type="button" id="guide-device-mobile" data-device-mode="mobile"
                class="relative z-10 h-6 px-2.5 rounded-[9px] text-[10px] inline-flex items-center justify-center gap-1 transition-colors duration-200 ${devBtnCls('mobile')}">
                ${IconPhoneDevice('w-3 h-3 flex-shrink-0')}
                <span>Điện thoại</span>
              </button>
              <button type="button" id="guide-device-desktop" data-device-mode="desktop"
                class="relative z-10 h-6 px-2.5 rounded-[9px] text-[10px] inline-flex items-center justify-center gap-1 transition-colors duration-200 ${devBtnCls('desktop')}">
                ${IconMonitorDevice('w-3 h-3 flex-shrink-0')}
                <span>Máy tính</span>
              </button>
            </div>

            <button type="button" id="guide-player-speed" aria-label="Đổi tốc độ phát video hướng dẫn" title="Đổi tốc độ phát (0.75x Chậm dễ đọc / 1x / 1.5x)"
              class="h-7 px-2 rounded-lg bg-black/20 hover:bg-black/30 text-[#ffc72c] text-[10px] font-black transition active:scale-95 tabular-nums">
              1x
            </button>
            <button type="button" id="guide-player-toggle" aria-label="Tạm dừng hoặc phát tiếp video hướng dẫn"
              class="h-7 px-2.5 rounded-lg bg-white text-[#d71920] hover:bg-amber-50 text-[10px] font-black flex items-center gap-1 transition active:scale-95 shadow-xs">
              ${IconPause('w-3 h-3')}
              <span id="guide-player-toggle-label">Tạm dừng</span>
            </button>
            <button type="button" id="guide-player-replay" aria-label="Xem lại từ Bước 1" title="Xem lại từ đầu"
              class="w-7 h-7 rounded-lg bg-black/20 hover:bg-black/30 text-[#ffc72c] flex items-center justify-center transition active:scale-95">
              ${IconRotateCcw('w-3.5 h-3.5')}
            </button>
          </div>
        </div>

        <!-- BỐ CỤC ĐÁP ỨNG 2 PHIÊN BẢN: Điện thoại (1 cột dọc gọn gàng, thanh 9 bước ghim ngay đầu video) | Máy tính lg: (Studio 2 cột) -->
        <div class="lg:grid lg:grid-cols-12">
          <!-- CỘT TRÁI (7/12 trên Máy tính): Thanh tua + Thanh 9 bước Mobile + Sân khấu Video + Phụ đề Video Clip -->
          <div class="lg:col-span-7 flex flex-col justify-between bg-gray-900">
            <div>
              <!-- Thanh tiến trình 9 chương + Thời lượng -->
              <div class="px-3 pt-1.5 pb-1 bg-gray-900 flex items-center gap-2">
                <div class="flex-1 flex items-center gap-1">
                  ${progressSegmentsHtml}
                </div>
                <span id="guide-player-timecode" class="text-[9.5px] font-bold text-gray-300 tabular-nums flex-shrink-0">
                  00:00 / ${totalDurationStr}
                </span>
              </div>

              <!-- Phiên bản Điện thoại / Tablet (< 1024px): Hàng nút 9 bước đặt ngay trên màn hình video để bấm xem không cần cuộn trang -->
              <div class="lg:hidden px-2.5 py-1.5 bg-gray-950/90 border-y border-gray-800">
                <div id="guide-steps-strip" class="mouse-drag-scroll relative flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Chọn bước trong video hướng dẫn">
                  ${mobileStepPillsHtml}
                </div>
              </div>

              <!-- Khung hình Sân khấu Video Clip -->
              <div id="guide-stage-viewport" class="relative px-2.5 sm:px-4 pt-2 pb-2.5 bg-gray-900 flex items-center justify-center overflow-hidden cursor-pointer min-h-[275px] sm:min-h-[305px]" title="Chạm vào màn hình video để Tạm dừng đọc kỹ hoặc Phát tiếp">
                <div id="guide-stage-canvas" class="guide-stage-canvas relative z-10 w-full ${deviceMode === 'mobile' ? 'max-w-[332px]' : 'max-w-[500px]'} mx-auto">
                  <div id="guide-player-stage">
                    ${buildDetailedSceneHtml(0, 0, config, deviceMode)}
                  </div>

                  <!-- Con trỏ Đỏ-Vàng Jollibee + Pháo sáng ClickSpark -->
                  <div id="guide-virtual-cursor" aria-hidden="true"
                    class="guide-virtual-cursor pointer-events-none absolute z-20"
                    style="left: ${firstBeat.left}; top: ${firstBeat.top};">
                    ${buildClickSparkEffectsHtml()}
                    ${buildSleekCursorSvg(firstBeat.pill)}
                  </div>

                  <!-- Nhãn báo đang Tạm dừng -->
                  <div id="guide-paused-badge" class="hidden absolute top-2 right-2 z-30 bg-gray-950/95 text-[#ffc72c] border border-[#ffc72c] px-2.5 py-1 rounded-full text-[9.5px] font-black shadow-lg items-center gap-1">
                    ${IconPlaySolid('w-2.5 h-2.5')} Đang tạm dừng — Chạm để xem tiếp
                  </div>
                </div>
              </div>
            </div>

            <!-- HỘP PHỤ ĐỀ VIDEO CLIP (Hiển thị rõ từng thao tác cần làm) -->
            <div id="guide-video-subtitle-bar" class="px-3.5 py-2.5 bg-gray-950 border-t border-gray-800 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span id="guide-subtitle-action-tag" class="inline-flex items-center gap-1 bg-[#d71920] text-white text-[9.5px] font-black px-2 py-0.5 rounded-md uppercase tracking-wide">
                  ${escapeHtml(firstBeat.actionTag)}
                </span>
                <span id="guide-active-device-label" class="text-[9px] font-bold text-[#ffc72c]">
                  ${deviceMode === 'mobile' ? '📱 Đang xem: Bản Điện Thoại' : '💻 Đang xem: Bản Máy Tính'}
                </span>
              </div>
              <p id="guide-subtitle-html" class="text-xs sm:text-[13px] font-extrabold text-white leading-relaxed animate-guide-subtitle">
                ${firstBeat.subtitleHtml}
              </p>
            </div>
          </div>

          <!-- CỘT PHẢI (5/12 trên Máy tính | Ngăn dưới trên Điện thoại): Thuyết minh bước + Lộ trình 9 bước + Nút Tour Thực Hành -->
          <div class="lg:col-span-5 p-3 sm:p-3.5 bg-[#fffbeb] text-gray-900 border-t lg:border-t-0 lg:border-l border-amber-200 flex flex-col justify-between gap-2.5">
            <div class="space-y-2.5">
              <!-- Tóm tắt bước hiện tại -->
              <div class="p-2.5 rounded-xl bg-white border border-amber-200 shadow-xs flex items-start gap-2">
                <span id="guide-caption-step-num"
                  class="w-6 h-6 rounded-lg bg-[#d71920] text-white font-black text-xs flex items-center justify-center flex-shrink-0 shadow-xs mt-0.5">
                  1
                </span>
                <div class="min-w-0 flex-1">
                  <h4 id="guide-caption-title" class="font-black text-xs text-gray-950 leading-snug">
                    ${escapeHtml(first.title)}
                  </h4>
                  <p id="guide-caption-desc" class="text-[11px] text-gray-700 mt-0.5 leading-snug">
                    ${escapeHtml(first.desc)}
                  </p>
                </div>
              </div>

              <!-- Phiên bản Máy tính (>= 1024px): Danh sách 9 bước xếp dọc dễ nhìn toàn bộ cùng lúc -->
              <div class="hidden lg:block space-y-1.5">
                <div class="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-gray-600 px-0.5">
                  <span>Lộ trình 9 bước chi tiết</span>
                  <span class="text-[#d71920]">Bấm để chuyển bước</span>
                </div>
                <div id="guide-desktop-playlist" class="relative grid grid-cols-1 gap-1 max-h-[250px] overflow-y-auto overscroll-contain pr-0.5">
                  ${desktopPlaylistHtml}
                </div>
              </div>
            </div>

            <!-- Nút kích hoạt Tour thực hành ngay trên giao diện chính thật của trang -->
            <button type="button" id="btn-start-live-tour"
              class="w-full py-2.5 px-3 rounded-xl bg-[#ffc72c] hover:bg-[#ffbf1a] text-gray-950 border border-amber-400 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95">
              ${IconSparkles('w-3.5 h-3.5 text-[#d71920]')}
              <span>Thực Hành Chỉ Dẫn Trực Tiếp Trên Giao Diện Chính</span>
              ${IconArrowRight('w-3.5 h-3.5')}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  mount() {
    if (!this.rootEl || typeof this.rootEl.querySelector !== 'function') return this;
    ensureGuideImagesPreloaded();

    this._canvasEl = this.rootEl.querySelector('#guide-stage-canvas');
    this._stageEl = this.rootEl.querySelector('#guide-player-stage');
    this._stageViewportEl = this.rootEl.querySelector('#guide-stage-viewport');
    this._pausedBadgeEl = this.rootEl.querySelector('#guide-paused-badge');
    this._badgeEl = this.rootEl.querySelector('#guide-player-badge');
    this._timecodeEl = this.rootEl.querySelector('#guide-player-timecode');
    this._speedBtn = this.rootEl.querySelector('#guide-player-speed');
    this._mobileModeBtn = this.rootEl.querySelector('#guide-device-mobile');
    this._desktopModeBtn = this.rootEl.querySelector('#guide-device-desktop');
    this._deviceIndicatorEl = this.rootEl.querySelector('#guide-device-indicator');
    this._activeDeviceLabelEl = this.rootEl.querySelector('#guide-active-device-label');
    this._subtitleTagEl = this.rootEl.querySelector('#guide-subtitle-action-tag');
    this._subtitleHtmlEl = this.rootEl.querySelector('#guide-subtitle-html');
    this._stepNumEl = this.rootEl.querySelector('#guide-caption-step-num');
    this._titleEl = this.rootEl.querySelector('#guide-caption-title');
    this._descEl = this.rootEl.querySelector('#guide-caption-desc');
    this._cursorEl = this.rootEl.querySelector('#guide-virtual-cursor');
    this._cursorPillEl = this.rootEl.querySelector('#guide-cursor-action-pill');
    this._rippleEl = this.rootEl.querySelector('#guide-cursor-ripple');
    this._rippleOuterEl = this.rootEl.querySelector('#guide-cursor-ripple-outer');
    this._sparksEl = this.rootEl.querySelector('#guide-click-sparks');
    this._clickPopTagEl = this.rootEl.querySelector('#guide-click-pop-tag');
    this._toggleBtn = this.rootEl.querySelector('#guide-player-toggle');

    const stepsStrip = this.rootEl.querySelector('#guide-steps-strip');
    if (stepsStrip) {
      bindMouseDragScroll(stepsStrip);
    }

    const togglePlayPause = () => {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    };

    this._toggleBtn?.addEventListener('click', togglePlayPause);
    this._stageViewportEl?.addEventListener('click', togglePlayPause);

    this._mobileModeBtn?.addEventListener('click', () => this.setDeviceMode('mobile'));
    this._desktopModeBtn?.addEventListener('click', () => this.setDeviceMode('desktop'));

    this._speedBtn?.addEventListener('click', () => {
      const idx = PLAYBACK_SPEEDS.indexOf(this.playbackRate);
      this.playbackRate = PLAYBACK_SPEEDS[(idx + 1) % PLAYBACK_SPEEDS.length];
      if (this._speedBtn) {
        this._speedBtn.textContent = `${this.playbackRate}x`;
      }
    });

    this.rootEl.querySelector('#guide-player-replay')?.addEventListener('click', () => {
      this.goToScene(0, true);
    });

    this.rootEl.querySelector('#btn-start-live-tour')?.addEventListener('click', () => {
      if (typeof this.onStartLiveTour === 'function') {
        this.onStartLiveTour();
      } else {
        startLiveMainPageTour(this.config);
      }
    });

    if (typeof this.rootEl.querySelectorAll === 'function') {
      this._progressBars = Array.from(this.rootEl.querySelectorAll('[data-guide-progress]'));
      this._stepBtns = Array.from(this.rootEl.querySelectorAll('[data-guide-step]'));
      this._desktopStepBtns = Array.from(this.rootEl.querySelectorAll('[data-guide-desktop-step]'));
      const timelineBtns = Array.from(this.rootEl.querySelectorAll('[data-guide-timeline-jump]'));

      this._stepBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset?.guideStep || 0);
          this.goToScene(idx, true);
        });
      });

      this._desktopStepBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset?.guideDesktopStep || 0);
          this.goToScene(idx, true);
        });
      });

      timelineBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset?.guideTimelineJump || 0);
          this.goToScene(idx, true);
        });
      });
    } else {
      this._progressBars = [];
      this._stepBtns = [];
      this._desktopStepBtns = [];
    }

    this._boundResizeSync = () => {
      const beat = getSceneBeatMeta(this.sceneIdx, this.phase, this.config);
      this._syncCursorPositionToTarget(beat);
    };
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', this._boundResizeSync);
    }

    this._syncDeviceModeButtons();
    this._renderCurrentSceneAndPhase(true, { scrollStepListIfNeeded: true });
    this.play();
    return this;
  }

  /**
   * Chuyển đổi mượt 60fps giữa Phiên bản Điện thoại ('mobile') và Phiên bản Máy tính ('desktop')
   */
  setDeviceMode(mode) {
    if (mode !== 'mobile' && mode !== 'desktop') return;
    if (this.deviceMode === mode) return;
    this.deviceMode = mode;
    this._syncDeviceModeButtons();
    this._renderCurrentSceneAndPhase(false);

    if (this._stageEl && this._stageEl.classList) {
      this._stageEl.classList.remove('animate-guide-device-switch');
      void this._stageEl.offsetWidth;
      this._stageEl.classList.add('animate-guide-device-switch');
    }

    clearTimeout(this._deviceSwitchTimer);
    this._deviceSwitchTimer = setTimeout(() => {
      const beat = getSceneBeatMeta(this.sceneIdx, this.phase, this.config);
      this._syncCursorPositionToTarget(beat);
    }, 340);
  }

  _syncDeviceModeButtons() {
    const activeCls = 'relative z-10 h-6 px-2.5 rounded-[9px] text-[10px] inline-flex items-center justify-center gap-1 transition-colors duration-200 text-gray-950 font-black';
    const inactiveCls = 'relative z-10 h-6 px-2.5 rounded-[9px] text-[10px] inline-flex items-center justify-center gap-1 transition-colors duration-200 text-white/90 hover:text-white font-bold';

    if (this._deviceIndicatorEl && this._deviceIndicatorEl.style) {
      this._deviceIndicatorEl.style.transform =
        this.deviceMode === 'desktop' ? 'translate3d(100%, 0, 0)' : 'translate3d(0%, 0, 0)';
    }
    if (this._mobileModeBtn) {
      this._mobileModeBtn.className = this.deviceMode === 'mobile' ? activeCls : inactiveCls;
      this._mobileModeBtn.setAttribute?.('aria-pressed', this.deviceMode === 'mobile' ? 'true' : 'false');
    }
    if (this._desktopModeBtn) {
      this._desktopModeBtn.className = this.deviceMode === 'desktop' ? activeCls : inactiveCls;
      this._desktopModeBtn.setAttribute?.('aria-pressed', this.deviceMode === 'desktop' ? 'true' : 'false');
    }
    if (this._activeDeviceLabelEl) {
      this._activeDeviceLabelEl.textContent =
        this.deviceMode === 'mobile' ? '📱 Đang xem: Bản Điện Thoại' : '💻 Đang xem: Bản Máy Tính';
    }
    if (this._canvasEl && this._canvasEl.classList) {
      this._canvasEl.classList.remove('max-w-[332px]', 'max-w-[500px]');
      this._canvasEl.classList.add(this.deviceMode === 'mobile' ? 'max-w-[332px]' : 'max-w-[500px]');
    }
  }

  /**
   * Đo trực tiếp tọa độ thực tế của phần tử [data-guide-target="true"] bên trong #guide-stage-canvas
   */
  _syncCursorPositionToTarget(beat) {
    if (!this._cursorEl || !this._cursorEl.style) return;

    let pctX = parseFloat(beat.left) || 50;
    let pctY = parseFloat(beat.top) || 50;

    const targetEl =
      this._stageEl && typeof this._stageEl.querySelector === 'function'
        ? this._stageEl.querySelector('[data-guide-target="true"]')
        : null;

    if (
      targetEl &&
      this._canvasEl &&
      typeof targetEl.getBoundingClientRect === 'function' &&
      typeof this._canvasEl.getBoundingClientRect === 'function'
    ) {
      const canvasRect = this._canvasEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      if (canvasRect.width > 0 && canvasRect.height > 0 && targetRect.width > 0 && targetRect.height > 0) {
        const anchorX = parseFloat(targetEl.getAttribute?.('data-guide-anchor-x') || '0.5');
        const anchorY = parseFloat(targetEl.getAttribute?.('data-guide-anchor-y') || '0.5');
        const relX = targetRect.left - canvasRect.left + targetRect.width * anchorX;
        const relY = targetRect.top - canvasRect.top + targetRect.height * anchorY;
        pctX = Math.min(96, Math.max(4, (relX / canvasRect.width) * 100));
        pctY = Math.min(96, Math.max(4, (relY / canvasRect.height) * 100));
      }
    }

    this._cursorEl.style.left = `${pctX.toFixed(2)}%`;
    this._cursorEl.style.top = `${pctY.toFixed(2)}%`;

    if (this._cursorPillEl) {
      const textSpan = this._cursorPillEl.querySelector?.('[data-cursor-pill-text]');
      if (textSpan) {
        textSpan.textContent = beat.pill || '';
      } else {
        this._cursorPillEl.textContent = beat.pill || '';
      }
      const horizCls = pctX > 54 ? 'right-3' : 'left-4';
      const vertCls = pctY > 78 ? '-top-7' : 'top-3.5';
      this._cursorPillEl.className = `${
        beat.pill ? 'opacity-100' : 'opacity-0'
      } absolute ${horizCls} ${vertCls} bg-[#ffc72c] text-gray-950 border-2 border-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md whitespace-nowrap inline-flex items-center gap-1 transition-opacity duration-150`;
    }
  }

  _triggerTapEffect() {
    if (!this._cursorEl || !this._rippleEl) return;

    this._cursorEl.classList?.remove('is-pressing');
    this._rippleEl.classList?.remove('animate-guide-ripple');
    this._rippleOuterEl?.classList?.remove('animate-guide-ripple-outer');
    this._sparksEl?.classList?.remove('animate-click-sparks');
    this._clickPopTagEl?.classList?.remove('animate-click-pop-tag');

    void this._rippleEl.offsetWidth;

    this._cursorEl.classList?.add('is-pressing');
    this._rippleEl.classList?.add('animate-guide-ripple');
    this._rippleOuterEl?.classList?.add('animate-guide-ripple-outer');
    this._sparksEl?.classList?.add('animate-click-sparks');
    this._clickPopTagEl?.classList?.add('animate-click-pop-tag');

    clearTimeout(this._rippleTimer);
    this._rippleTimer = setTimeout(() => {
      this._cursorEl?.classList?.remove('is-pressing');
    }, 370);
  }

  _updateTypewriterFrame() {
    if (!this._stageEl || typeof this._stageEl.querySelector !== 'function') return;
    const twEl = this._stageEl.querySelector('[data-guide-typewriter]');
    if (!twEl) return;

    const fullText = twEl.getAttribute?.('data-guide-typewriter') || '';
    if (!fullText) return;

    const beatStart = this.phase === 0 ? 0 : this.phase === 1 ? PHASE_1_MS : PHASE_2_MS;
    const beatElapsed = Math.max(0, this.sceneElapsedMs - beatStart);
    const typingDuration = 1350;
    const ratio = Math.min(1, beatElapsed / typingDuration);
    const charCount = Math.max(1, Math.ceil(fullText.length * ratio));
    const nextSlice = fullText.slice(0, charCount);
    if (twEl.textContent !== nextSlice) {
      twEl.textContent = nextSlice;
    }
  }

  _renderCurrentSceneAndPhase(triggerTap = false, { scrollStepListIfNeeded = false } = {}) {
    const scene = GUIDE_VIDEO_SCENES[this.sceneIdx] || GUIDE_VIDEO_SCENES[0];
    const beat = getSceneBeatMeta(this.sceneIdx, this.phase, this.config);

    if (this._stageEl) {
      this._stageEl.innerHTML = buildDetailedSceneHtml(this.sceneIdx, this.phase, this.config, this.deviceMode);
    }
    if (this._badgeEl) this._badgeEl.textContent = scene.badge;
    if (this._stepNumEl) this._stepNumEl.textContent = String(scene.step);
    if (this._titleEl) this._titleEl.textContent = scene.title;
    if (this._descEl) this._descEl.textContent = scene.desc;

    if (this._subtitleTagEl) {
      this._subtitleTagEl.textContent = beat.actionTag;
    }
    if (this._subtitleHtmlEl) {
      this._subtitleHtmlEl.innerHTML = beat.subtitleHtml;
      this._subtitleHtmlEl.classList?.remove('animate-guide-subtitle');
      void this._subtitleHtmlEl.offsetWidth;
      this._subtitleHtmlEl.classList?.add('animate-guide-subtitle');
    }

    this._syncCursorPositionToTarget(beat);
    if (this._stageEl && typeof this._stageEl.querySelectorAll === 'function') {
      this._stageEl.querySelectorAll('img').forEach(img => {
        if (!img.complete) {
          img.addEventListener?.('load', () => this._syncCursorPositionToTarget(beat), { once: true });
        }
      });
    }

    clearTimeout(this._arrivalClickTimer);
    if (triggerTap && beat.click) {
      this._triggerTapEffect();
      this._arrivalClickTimer = setTimeout(() => {
        if (this.isPlaying) {
          this._syncCursorPositionToTarget(beat);
          this._triggerTapEffect();
        }
      }, 340);
    }

    if (Array.isArray(this._stepBtns)) {
      let activeBtnEl = null;
      this._stepBtns.forEach((btn, idx) => {
        const active = idx === this.sceneIdx;
        if (active) activeBtnEl = btn;
        btn.setAttribute?.('aria-selected', active ? 'true' : 'false');
        btn.className = `guide-step-btn px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition active:scale-95 flex-shrink-0 ${
          active
            ? 'bg-[#d71920] text-white border-[#d71920] shadow-xs'
            : 'bg-white text-gray-700 border-gray-200 hover:bg-amber-50'
        }`;
      });

      if (scrollStepListIfNeeded) {
        const strip = this.rootEl?.querySelector?.('#guide-steps-strip');
        if (
          strip &&
          activeBtnEl &&
          typeof strip.getBoundingClientRect === 'function' &&
          typeof activeBtnEl.getBoundingClientRect === 'function'
        ) {
          const stripRect = strip.getBoundingClientRect();
          const btnRect = activeBtnEl.getBoundingClientRect();
          if (stripRect.width > 0 && btnRect.width > 0) {
            if (btnRect.left < stripRect.left) {
              strip.scrollLeft = Math.max(0, (strip.scrollLeft || 0) - (stripRect.left - btnRect.left) - 8);
            } else if (btnRect.right > stripRect.right) {
              strip.scrollLeft = (strip.scrollLeft || 0) + (btnRect.right - stripRect.right) + 8;
            }
          }
        }
      }
    }

    if (Array.isArray(this._desktopStepBtns)) {
      let activeDesktopBtn = null;
      this._desktopStepBtns.forEach((btn, idx) => {
        const active = idx === this.sceneIdx;
        if (active) activeDesktopBtn = btn;
        btn.className = `guide-desktop-step-btn w-full text-left px-3 py-2 rounded-xl border transition flex items-center gap-2.5 ${
          active
            ? 'bg-[#d71920] text-white border-[#d71920] shadow-sm'
            : 'bg-white text-gray-800 border-amber-200/80 hover:bg-amber-50'
        }`;
        const badge = btn.querySelector?.(`[data-desktop-step-badge="${idx}"]`);
        if (badge) {
          badge.className = `w-5 h-5 rounded-md text-[10px] font-black flex items-center justify-center flex-shrink-0 ${
            active ? 'bg-[#ffc72c] text-gray-950' : 'bg-amber-100 text-[#d71920]'
          }`;
        }
      });

      // Chỉ cuộn vừa đủ khi bước được chọn bị che khuất một phần (tuyệt đối không dùng offsetTop trần khiến nhảy xuống cuối danh sách!)
      if (scrollStepListIfNeeded) {
        const playlist = this.rootEl?.querySelector?.('#guide-desktop-playlist');
        if (
          playlist &&
          activeDesktopBtn &&
          typeof playlist.getBoundingClientRect === 'function' &&
          typeof activeDesktopBtn.getBoundingClientRect === 'function'
        ) {
          const listRect = playlist.getBoundingClientRect();
          const btnRect = activeDesktopBtn.getBoundingClientRect();
          if (listRect.height > 0 && btnRect.height > 0) {
            if (btnRect.top < listRect.top) {
              playlist.scrollTop = Math.max(0, (playlist.scrollTop || 0) - (listRect.top - btnRect.top) - 4);
            } else if (btnRect.bottom > listRect.bottom) {
              playlist.scrollTop = (playlist.scrollTop || 0) + (btnRect.bottom - listRect.bottom) + 4;
            }
          }
        }
      }
    }

    this._updateTypewriterFrame();
    this._syncProgressBars();
  }

  _syncProgressBars() {
    if (Array.isArray(this._progressBars)) {
      const pct = Math.min(100, Math.max(0, (this.sceneElapsedMs / SCENE_DURATION_MS) * 100));
      this._progressBars.forEach((bar, idx) => {
        if (!bar || !bar.style) return;
        if (idx < this.sceneIdx) {
          bar.style.width = '100%';
        } else if (idx === this.sceneIdx) {
          bar.style.width = `${pct.toFixed(1)}%`;
        } else {
          bar.style.width = '0%';
        }
      });
    }

    if (this._timecodeEl) {
      const currentTotalMs = this.sceneIdx * SCENE_DURATION_MS + this.sceneElapsedMs;
      const maxTotalMs = GUIDE_VIDEO_SCENES.length * SCENE_DURATION_MS;
      this._timecodeEl.textContent = `${formatVideoTimecode(currentTotalMs)} / ${formatVideoTimecode(maxTotalMs)}`;
    }
  }

  _syncPlayButtonUI() {
    if (this._toggleBtn) {
      this._toggleBtn.innerHTML = this.isPlaying
        ? `${IconPause('w-3 h-3')}<span id="guide-player-toggle-label">Tạm dừng</span>`
        : `${IconPlaySolid('w-3 h-3 text-[#d71920]')}<span id="guide-player-toggle-label">Phát tiếp</span>`;
    }
    if (this._pausedBadgeEl && this._pausedBadgeEl.classList) {
      if (this.isPlaying) {
        this._pausedBadgeEl.classList.add('hidden');
        this._pausedBadgeEl.classList.remove('inline-flex');
      } else {
        this._pausedBadgeEl.classList.remove('hidden');
        this._pausedBadgeEl.classList.add('inline-flex');
      }
    }
  }

  goToScene(index, keepPlaying = true) {
    const safeIdx = ((index % GUIDE_VIDEO_SCENES.length) + GUIDE_VIDEO_SCENES.length) % GUIDE_VIDEO_SCENES.length;
    this.sceneIdx = safeIdx;
    this.phase = 0;
    this.sceneElapsedMs = 0;
    this._lastTs = null;
    this._renderCurrentSceneAndPhase(true, { scrollStepListIfNeeded: true });
    if (keepPlaying) {
      this.play();
    } else {
      this._syncPlayButtonUI();
    }
  }

  play() {
    this.isPlaying = true;
    this._syncPlayButtonUI();
    if (this._rafId || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      return;
    }

    this._lastTs = null;
    const tick = (ts) => {
      if (!this.isPlaying) {
        this._rafId = null;
        return;
      }
      if (this._lastTs === null) this._lastTs = ts;
      const rawDt = Math.min(100, Math.max(0, ts - this._lastTs));
      this._lastTs = ts;
      this.sceneElapsedMs += rawDt * (this.playbackRate || 1);

      const nextPhase = this.sceneElapsedMs >= PHASE_2_MS ? 2 : (this.sceneElapsedMs >= PHASE_1_MS ? 1 : 0);
      if (nextPhase !== this.phase) {
        this.phase = nextPhase;
        this._renderCurrentSceneAndPhase(true);
      } else {
        this._updateTypewriterFrame();
        this._syncProgressBars();
      }

      if (this.sceneElapsedMs >= SCENE_DURATION_MS) {
        this.sceneIdx = (this.sceneIdx + 1) % GUIDE_VIDEO_SCENES.length;
        this.phase = 0;
        this.sceneElapsedMs = 0;
        this._renderCurrentSceneAndPhase(true, { scrollStepListIfNeeded: true });
      }

      this._rafId = window.requestAnimationFrame(tick);
    };

    this._rafId = window.requestAnimationFrame(tick);
  }

  pause() {
    this.isPlaying = false;
    this._lastTs = null;
    clearTimeout(this._arrivalClickTimer);
    if (this._rafId && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this._syncPlayButtonUI();
  }

  destroy() {
    this.pause();
    clearTimeout(this._rippleTimer);
    clearTimeout(this._arrivalClickTimer);
    clearTimeout(this._deviceSwitchTimer);
    if (this._boundResizeSync && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('resize', this._boundResizeSync);
      this._boundResizeSync = null;
    }
  }
}

/**
 * Chế độ Thực Hành Chỉ Dẫn Trực Tiếp Trên Giao Diện Chính (Tự động thích ứng vị trí cho cả Điện thoại & Máy tính!)
 */
export function startLiveMainPageTour(config = {}) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;

  const existing = typeof document.getElementById === 'function' ? document.getElementById('live-page-tour-overlay') : null;
  if (existing) {
    unregisterOpenModal('live-page-tour');
    existing.remove?.();
  }

  const displayPhone = escapeHtml(config?.hotline || '0985194873');

  const steps = [
    {
      selector: '#category-tabs',
      cursorSubSelector: 'button',
      anchorX: 0.5,
      title: 'Bước 1/6: Giao Diện Thực Đơn & Thanh Danh Mục',
      desc: 'Đây là giao diện Thực Đơn chính! Bạn chạm các danh mục đỏ (Combo, Gà Giòn, Mì Ý, Nước...) hoặc gõ vào ô Tìm kiếm phía trên để chọn món.',
      cursorLabel: 'Chạm chọn nhóm món'
    },
    {
      selector: '.product-card img',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: 'Bước 2/6: Bấm Vào Ảnh Để Xem Chi Tiết Món Ăn',
      desc: 'Chạm trực tiếp vào Ảnh món ăn để phóng to, đọc kỹ danh sách từng thành phần bên trong Combo và xem mức giá đã giảm!',
      cursorLabel: 'Bấm xem chi tiết món'
    },
    {
      selector: '.product-card .btn-select-product',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: 'Bước 3/6: Tùy Chỉnh Up Gà Sốt Cay, Up Size Mì & Nước',
      desc: 'Bấm nút vàng "Tùy Chỉnh Combo" để đổi vị Gà Sốt Cay, nâng cỡ Mì Ý Lớn hoặc đổi Pepsi / 7Up / Mirinda theo ý thích!',
      cursorLabel: 'Bấm tùy chỉnh vị'
    },
    {
      selector: '#floating-cart-bar',
      cursorSubSelector: null,
      anchorX: 0.28,
      title: 'Bước 4/6: Theo Dõi Mốc Giảm Giá & Freeship',
      desc: 'Nhìn vào thanh này để biết đơn đang được giảm bao nhiêu (-15k mỗi 100k gốc) và cần mua thêm bao nhiêu để đạt Mốc 200k FREESHIP!',
      cursorLabel: 'Xem mốc giảm & Freeship'
    },
    {
      selector: '#btn-open-cart-drawer',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: 'Bước 5/6: Mở Giỏ Hàng, Điền Họ Tên & Sao Chép Đơn',
      desc: 'Bấm nút đỏ này để chọn Giao tận nơi / Ăn tại quán, xem gợi ý món bù đủ mốc, điền Họ, Tên, SĐT rồi bấm Sao Chép Đơn.',
      cursorLabel: 'Mở giỏ & sao chép đơn'
    },
    {
      selector: '#header-zalo-btn',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: `Bước 6/6: Bấm Mở Zalo (${displayPhone}) / Facebook Gửi Đơn`,
      desc: 'Sau khi sao chép đơn, bấm vào nút Zalo hoặc Facebook ở đây rồi Dán (Paste) tin nhắn gửi cho chủ shop xác nhận lên đơn ngay!',
      cursorLabel: 'Mở Zalo gửi đơn'
    }
  ];

  let currentIdx = 0;
  let sparkTimer = null;

  const overlay = document.createElement('div');
  overlay.id = 'live-page-tour-overlay';
  overlay.className = 'fixed inset-0 z-[190] pointer-events-auto';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Hướng dẫn trực tiếp trên giao diện chính');

  overlay.innerHTML = `
    <div id="live-tour-spotlight" class="guide-tour-spotlight fixed rounded-2xl pointer-events-none"
      style="top: 16px; left: 16px; width: 200px; height: 44px;"></div>

    <div id="live-tour-cursor" aria-hidden="true" class="guide-virtual-cursor fixed z-[195] pointer-events-none"
      style="left: 50%; top: 50%;">
      ${buildClickSparkEffectsHtml()}
      ${buildSleekCursorSvg('Bấm vào đây')}
    </div>

    <div id="live-tour-card" class="fixed z-[196] left-3 right-3 sm:left-auto sm:right-6 bottom-24 sm:bottom-28 sm:w-96 bg-white rounded-3xl p-4 shadow-2xl border-2 border-[#ffc72c] space-y-3 animate-guide-pop">
      <div class="flex items-center justify-between gap-2">
        <span id="live-tour-step-badge" class="bg-[#d71920] text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">
          Chỉ dẫn trực tiếp • 1/${steps.length}
        </span>
        <button type="button" id="btn-live-tour-close" aria-label="Đóng hướng dẫn thực tế"
          class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-800 flex items-center justify-center transition active:scale-95 flex-shrink-0">
          ${IconX('w-4 h-4')}
        </button>
      </div>
      <div>
        <h4 id="live-tour-title" class="font-black text-sm text-gray-950 leading-snug"></h4>
        <p id="live-tour-desc" class="text-xs text-gray-700 mt-1 leading-relaxed"></p>
      </div>
      <div class="flex items-center justify-between gap-2 pt-1 border-t border-gray-100">
        <button type="button" id="btn-live-tour-prev"
          class="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-extrabold text-xs transition active:scale-95">
          ← Bước trước
        </button>
        <button type="button" id="btn-live-tour-next"
          class="flex-1 py-2 px-4 rounded-xl bg-[#d71920] hover:bg-[#b81218] text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-1.5 transition active:scale-95">
          <span id="live-tour-next-label">Bước tiếp theo →</span>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const spotlightEl = overlay.querySelector('#live-tour-spotlight');
  const cursorEl = overlay.querySelector('#live-tour-cursor');
  const badgeEl = overlay.querySelector('#live-tour-step-badge');
  const titleEl = overlay.querySelector('#live-tour-title');
  const descEl = overlay.querySelector('#live-tour-desc');
  const prevBtn = overlay.querySelector('#btn-live-tour-prev');
  const nextLabelEl = overlay.querySelector('#live-tour-next-label');
  const cardEl = overlay.querySelector('#live-tour-card');

  const triggerTourClickSpark = () => {
    if (!cursorEl || !cursorEl.querySelector) return;
    const r1 = cursorEl.querySelector('#guide-cursor-ripple');
    const r2 = cursorEl.querySelector('#guide-cursor-ripple-outer');
    const sp = cursorEl.querySelector('#guide-click-sparks');
    cursorEl.classList?.remove('is-pressing');
    r1?.classList?.remove('animate-guide-ripple');
    r2?.classList?.remove('animate-guide-ripple-outer');
    sp?.classList?.remove('animate-click-sparks');
    if (r1) void r1.offsetWidth;
    cursorEl.classList?.add('is-pressing');
    r1?.classList?.add('animate-guide-ripple');
    r2?.classList?.add('animate-guide-ripple-outer');
    sp?.classList?.add('animate-click-sparks');
    clearTimeout(sparkTimer);
    sparkTimer = setTimeout(() => cursorEl.classList?.remove('is-pressing'), 370);
  };

  const applyTargetRect = () => {
    const step = steps[currentIdx];
    if (!step) return;
    const target = typeof document.querySelector === 'function' ? document.querySelector(step.selector) : null;
    if (!target || typeof target.getBoundingClientRect !== 'function') return;

    const viewH = (typeof window !== 'undefined' && window.innerHeight) || 800;
    const viewW = (typeof window !== 'undefined' && window.innerWidth) || 1024;
    const r = target.getBoundingClientRect();
    const pad = 6;

    if (spotlightEl && spotlightEl.style) {
      spotlightEl.style.top = `${Math.max(4, r.top - pad)}px`;
      spotlightEl.style.left = `${Math.max(4, r.left - pad)}px`;
      spotlightEl.style.width = `${Math.min(viewW - 8, r.width + pad * 2)}px`;
      spotlightEl.style.height = `${r.height + pad * 2}px`;
    }

    const cursorTarget =
      step.cursorSubSelector && typeof target.querySelector === 'function'
        ? target.querySelector(step.cursorSubSelector) || target
        : target;
    const cr = typeof cursorTarget.getBoundingClientRect === 'function' ? cursorTarget.getBoundingClientRect() : r;

    if (cursorEl && cursorEl.style) {
      const anchorX = step.anchorX ?? 0.5;
      const cx = Math.min(viewW - 24, Math.max(16, cr.left + cr.width * anchorX));
      const cy = Math.min(viewH - 24, Math.max(16, cr.top + cr.height * 0.5));
      cursorEl.style.left = `${Math.round(cx)}px`;
      cursorEl.style.top = `${Math.round(cy)}px`;

      const pill = cursorEl.querySelector?.('#guide-cursor-action-pill');
      const pillText = cursorEl.querySelector?.('[data-cursor-pill-text]');
      if (pillText) {
        pillText.textContent = step.cursorLabel;
      } else if (pill) {
        pill.textContent = step.cursorLabel;
      }
      if (pill && pill.className !== undefined) {
        const horizCls = cx > viewW * 0.6 ? 'right-3' : 'left-4';
        const vertCls = cy > viewH * 0.8 ? '-top-7' : 'top-3.5';
        pill.className = `opacity-100 absolute ${horizCls} ${vertCls} bg-[#ffc72c] text-gray-950 border-2 border-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md whitespace-nowrap inline-flex items-center gap-1`;
      }
    }

    if (cardEl && cardEl.style) {
      if (r.top > viewH * 0.58) {
        cardEl.style.bottom = 'auto';
        cardEl.style.top = '112px';
      } else {
        cardEl.style.top = 'auto';
        cardEl.style.bottom = '96px';
      }
    }
  };

  const positionAtCurrentTarget = () => {
    const step = steps[currentIdx];
    if (!step) return;

    if (badgeEl) badgeEl.textContent = `Chỉ dẫn trực tiếp • ${currentIdx + 1}/${steps.length}`;
    if (titleEl) titleEl.textContent = step.title;
    if (descEl) descEl.textContent = step.desc;
    if (prevBtn && prevBtn.style) prevBtn.style.visibility = currentIdx === 0 ? 'hidden' : 'visible';
    if (nextLabelEl) {
      nextLabelEl.textContent = currentIdx === steps.length - 1 ? '✓ Đã hiểu — Bắt đầu đặt món!' : 'Bước tiếp theo →';
    }

    const target = typeof document.querySelector === 'function' ? document.querySelector(step.selector) : null;
    if (!target || typeof target.getBoundingClientRect !== 'function') return;

    const firstRect = target.getBoundingClientRect();
    const viewH = (typeof window !== 'undefined' && window.innerHeight) || 800;
    if (firstRect.top < 110 || firstRect.bottom > viewH - 120) {
      target.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    }

    applyTargetRect();
    setTimeout(() => {
      applyTargetRect();
      triggerTourClickSpark();
    }, 360);
  };

  let isClosed = false;
  const closeTour = () => {
    if (isClosed) return;
    isClosed = true;
    clearTimeout(sparkTimer);
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('resize', applyTargetRect);
      window.removeEventListener('scroll', applyTargetRect);
    }
    unregisterOpenModal('live-page-tour');
    overlay.remove?.();
  };

  registerOpenModal('live-page-tour', closeTour, { lockScroll: false });

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('resize', applyTargetRect);
    window.addEventListener('scroll', applyTargetRect, { passive: true });
  }

  overlay.querySelector('#btn-live-tour-close')?.addEventListener('click', closeTour);
  overlay.querySelector('#btn-live-tour-prev')?.addEventListener('click', () => {
    if (currentIdx > 0) {
      currentIdx--;
      positionAtCurrentTarget();
    }
  });
  overlay.querySelector('#btn-live-tour-next')?.addEventListener('click', () => {
    if (currentIdx < steps.length - 1) {
      currentIdx++;
      positionAtCurrentTarget();
    } else {
      closeTour();
    }
  });

  positionAtCurrentTarget();
  return { close: closeTour };
}
