/**
 * Trình phát Video Clip Hướng Dẫn Đặt Hàng + Tour Thực Hành Trực Tiếp (GuideVideoPlayer v4.2)
 * - Thiết kế chuẩn màu thương hiệu Jollibee (Đỏ #d71920, Vàng #ffc72c, Trắng & Kem ấm — 0% Gradient lòe loẹt)
 * - Con trỏ cánh én bo cong sắc nét (Magic UI Pointer geometry), đầu mũi nhọn khớp tuyệt đối tọa độ (0,0)
 * - Tự động đo tọa độ thực tế (getBoundingClientRect) của đúng phần tử [data-guide-target="true"] trong từng nhịp
 *   để mũi chuột luôn đặt trúng tâm nút bấm / ô nhập với sai số 0px trên mọi kích cỡ màn hình!
 * - Hiệu ứng Click 4 lớp kiểu ClickSpark (8 tia pháo sáng Đỏ-Vàng + sóng xung kích kép + lò xo đàn hồi + nhãn CLICK!)
 * - Phụ đề Video Clip 24 nhịp (CapCut / YouTube Subtitle) + Chú thích tại chỗ ("Chỗ này làm gì") + Tốc độ 0.75x / 1x / 1.5x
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
  IconX
} from '../icons.js';

const SCENE_DURATION_MS = 7600;
const PHASE_1_MS = 2200;
const PHASE_2_MS = 4600;
const PLAYBACK_SPEEDS = [1, 0.75, 1.5];

export const GUIDE_VIDEO_SCENES = [
  {
    step: 1,
    shortLabel: '1. Tìm & Xem menu',
    badge: 'Bước 1/8 • Tìm món trên giao diện chính',
    title: 'Gõ tìm món (có dấu / không dấu) hoặc bấm thanh Danh mục đỏ',
    desc: 'Chạm vào ô Tìm kiếm để lọc nhanh món yêu thích, hoặc bấm các nút danh mục. Món từ 100k tự hiển thị sẵn mức giá ưu đãi (-15k mỗi 100k)!'
  },
  {
    step: 2,
    shortLabel: '2. Đổi vị Combo',
    badge: 'Bước 2/8 • Chọn vị Gà, Mì Ý & Nước uống',
    title: 'Bấm thanh vàng để đổi Gà Sốt Cay, nâng cỡ Mì Ý / Nước rồi Thêm vào giỏ',
    desc: 'Trong hộp thoại Combo, chạm từng thanh vàng để chọn vị gà giòn/sốt cay, cỡ nước ngọt hoặc thêm sốt. Giá cập nhật tức thì trước khi bấm "+ Thêm Vào Giỏ".'
  },
  {
    step: 3,
    shortLabel: '3. Gom mốc Freeship',
    badge: 'Bước 3/8 • Gom đơn nhận Freeship & giảm sâu',
    title: 'Đơn gốc từ 200.000đ mở khóa FREESHIP 0đ → Bấm "Xem Giỏ & Chốt Đơn"',
    desc: 'Cứ mỗi 100.000đ tiền gốc được giảm 15.000đ (200k giảm 30k + FREESHIP, 300k giảm 45k + FREESHIP). Chọn đủ món xong bấm nút đỏ góc dưới phải.'
  },
  {
    step: 4,
    shortLabel: '4. Chọn cách nhận',
    badge: 'Bước 4/8 • Chọn Giao Tận Nơi hoặc Ăn Tại Quán',
    title: 'Chạm chọn 1 trong 2 ô bắt buộc: "Giao Tận Nơi" hoặc "Ăn Tại Quán"',
    desc: 'Trong giỏ hàng, bạn chủ động chạm chọn cách nhận đơn. Bạn cũng có thể bấm nút "Đổi món" ngay trên dòng sản phẩm nếu muốn đổi lại vị gà.'
  },
  {
    step: 5,
    shortLabel: '5. Hẹn giờ tại quán',
    badge: 'Bước 5/8 • Hẹn giờ nhận (nếu chọn Ăn Tại Quán)',
    title: 'Nếu Ăn Tại Quán: Cuộn chọn giờ nhận trong khung 09:00 – 21:00',
    desc: 'Ăn tại quán luôn miễn phí ship 0đ và không cần điền địa chỉ quán (shop sẽ hỏi chi nhánh khi chat). Chỉ cần hẹn giờ nhận sau ít nhất 30 phút.'
  },
  {
    step: 6,
    shortLabel: '6. Điền Họ Tên & Đ/C',
    badge: 'Bước 6/8 • Điền Họ, Tên, SĐT & Địa chỉ nhận',
    title: 'Nhập tách riêng ô "Họ *" và ô "Tên *", kèm SĐT 10 số & Địa chỉ chi tiết',
    desc: 'Ô Họ và Tên tách đôi giống hệt App Jollibee chính hãng để shop lên đơn nhanh chuẩn xác. Hệ thống tự lưu lại cho những lần đặt tiếp theo.'
  },
  {
    step: 7,
    shortLabel: '7. Sao chép đơn',
    badge: 'Bước 7/8 • Kiểm tra Thực trả & Sao chép đơn',
    title: 'Xem bảng Chi Tiết Thanh Toán → Bấm "Sao Chép Đơn" → Mở Zalo / FB Shop',
    desc: 'Kiểm tra rõ Giá gốc, Chiết khấu đặt hộ và số tiền Khách thực trả (cam kết 0 phụ phí). Bấm nút đỏ để chép đơn tự động rồi mở Zalo hoặc Facebook.'
  },
  {
    step: 8,
    shortLabel: '8. Gửi Zalo & Nhận đơn',
    badge: 'Bước 8/8 • Dán gửi Zalo & Chủ shop xác nhận',
    title: 'Nhấn giữ "Dán (Paste)" vào ô chat Zalo (0985194873) → Bấm Gửi là xong!',
    desc: 'Dán nội dung đơn vừa sao chép vào cửa sổ chat Zalo / Messenger rồi bấm Gửi. Chủ shop xác nhận chi nhánh còn đủ món và giao gà nóng giòn sau ~30 phút!'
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

function formatVideoTimecode(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Con trỏ cánh én sắc nét chuẩn màu thương hiệu Jollibee (Đỏ #d71920 thuần + Viền trắng dày 2.3px + Thẻ Vàng #ffc72c, 0 Gradient)
 * - Trong viewBox="0 0 24 24" kích thước 24x24px (tỉ lệ 1:1), đỉnh mũi nhọn nằm tại (3.6, 3.6).
 * - Đặt SVG tại left: -3.6px; top: -3.6px giúp điểm chạm thực tế của mũi chuột trùng khít tuyệt đối với gốc (0, 0)!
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

      <!-- Thẻ hành động màu Vàng Jollibee (#ffc72c) viền trắng sắc nét, không dùng gradient -->
      <div id="guide-cursor-action-pill"
        class="${actionLabel ? 'opacity-100' : 'opacity-0'} absolute left-4 top-3.5 bg-[#ffc72c] text-gray-950 border-2 border-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md whitespace-nowrap inline-flex items-center gap-1 transition-opacity duration-150">
        <span class="w-1.5 h-1.5 rounded-full bg-[#d71920] flex-shrink-0"></span>
        <span data-cursor-pill-text>${escapeHtml(actionLabel)}</span>
      </div>
    </div>
  `;
}

/**
 * Tổ hợp hiệu ứng Click 4 lớp tông Đỏ #d71920 & Vàng #ffc72c Jollibee đồng tâm đúng mũi chuột (0, 0)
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
 * Hộp chú thích trực quan ngay trong màn hình ("Chỗ này làm gì / Bấm nút này") tông màu Jollibee thuần
 */
function buildInSceneCalloutHtml({ arrow = 'up', tag = 'CHỖ NÀY', html = '', tone = 'red' }) {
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
 * Khung trình duyệt thu nhỏ tái hiện giao diện thật longbtran.shop
 */
function wrapMiniBrowserFrame(innerHtml, urlLabel = 'jollibee-discount-order.vercel.app') {
  return `
    <div class="w-full rounded-2xl overflow-hidden border border-gray-700 shadow-xl bg-gray-50 text-gray-800 select-none">
      <div class="bg-gray-800 text-gray-200 px-2.5 py-1 flex items-center justify-between gap-2 border-b border-gray-700">
        <div class="flex items-center gap-1">
          <span class="w-2 h-2 rounded-full bg-[#d71920]"></span>
          <span class="w-2 h-2 rounded-full bg-[#ffc72c]"></span>
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
        </div>
        <div class="flex-1 max-w-[240px] bg-gray-900 text-[9px] font-bold text-gray-200 px-2.5 py-0.5 rounded-md text-center truncate border border-gray-700">
          🔒 ${escapeHtml(urlLabel)}
        </div>
        <span class="text-[8.5px] font-extrabold text-[#ffc72c]">-15k/100k</span>
      </div>
      ${innerHtml}
    </div>
  `;
}

/**
 * Phụ đề Video Clip (24 nhịp chi tiết ứng với 8 chương × 3 nhịp)
 * Lưu ý: left/top dưới đây chỉ là giá trị dự phòng cho môi trường test không có DOM layout;
 * trên trình duyệt thật, con trỏ tự đo chính xác tâm của phần tử [data-guide-target="true"]!
 */
function getSceneBeatMeta(sceneIdx, phase, config = {}) {
  const displayPhone = escapeHtml(config.hotline || '0985194873');

  const matrix = [
    // ==================== CHƯƠNG 1: TÌM MÓN & XEM MENU ====================
    [
      {
        left: '30%',
        top: '29%',
        click: true,
        pill: 'Bấm ô Tìm kiếm',
        actionTag: '🔍 BƯỚC 1/8 • TÌM MÓN NHANH',
        subtitleHtml: 'Chạm vào <mark class="guide-sub-hl">ô Tìm kiếm</mark> ở đầu trang — bạn gõ <mark class="guide-sub-hl">có dấu hay không dấu</mark> đều ra món ngay!'
      },
      {
        left: '42%',
        top: '29%',
        click: false,
        typewriterTarget: 'cap doi',
        pill: 'Gõ: "cap doi"',
        actionTag: '⌨️ ĐANG GÕ TỪ KHÓA',
        subtitleHtml: 'Gõ thử <mark class="guide-sub-hl">"cap doi"</mark> (hoặc chạm thanh Danh mục đỏ) → Món từ 100k hiện sẵn giá giảm <mark class="guide-sub-hl">-15k/100k</mark>!'
      },
      {
        left: '80%',
        top: '88%',
        click: true,
        pill: 'Bấm: Tùy Chỉnh Combo',
        actionTag: '👆 THAO TÁC CẦN BẤM',
        subtitleHtml: 'Ưng món nào, bạn bấm nút vàng <mark class="guide-sub-hl">"Tùy Chỉnh Combo"</mark> ở góc phải thẻ món để chọn vị Gà & Nước uống!'
      }
    ],
    // ==================== CHƯƠNG 2: TÙY CHỈNH COMBO ====================
    [
      {
        left: '48%',
        top: '25%',
        click: true,
        pill: 'Mở mục Chọn Gà',
        actionTag: '🍗 BƯỚC 2/8 • XEM TÙY CHỌN',
        subtitleHtml: 'Trong bảng Combo, bấm vào <mark class="guide-sub-hl">thanh tiêu đề màu vàng</mark> để xổ danh sách vị Gà, Mì Ý và Nước ngọt.'
      },
      {
        left: '90%',
        top: '44%',
        click: true,
        pill: 'Tích: Gà Sốt Cay (+2k)',
        actionTag: '👆 CHỌN VỊ YÊU THÍCH',
        subtitleHtml: 'Chạm tích tròn <mark class="guide-sub-hl">"Gà Sốt Cay (+2.000đ)"</mark> hoặc nâng cỡ <mark class="guide-sub-hl">Mì Ý Lớn (+10k)</mark> — giá tự cộng tức thì!'
      },
      {
        left: '80%',
        top: '88%',
        click: true,
        pill: 'Bấm: + Thêm Vào Giỏ',
        actionTag: '🛒 LƯU VÀO GIỎ HÀNG',
        subtitleHtml: 'Chọn xong vị Gà & Nước theo ý thích, bấm nút đỏ <mark class="guide-sub-hl">"+ Thêm Vào Giỏ"</mark> ở góc dưới phải!'
      }
    ],
    // ==================== CHƯƠNG 3: GOM MỐC FREESHIP 200K ====================
    [
      {
        left: '84%',
        top: '28%',
        click: true,
        pill: 'Thêm món đủ 200k',
        actionTag: '💡 BƯỚC 3/8 • MẸO ĐẶT HỜI NHẤT',
        subtitleHtml: 'Gom đơn gốc từ <mark class="guide-sub-hl">100k giảm 15k</mark> • Đặc biệt từ <mark class="guide-sub-hl">200.000đ gốc</mark> được giảm 30k–45k + <mark class="guide-sub-hl">FREESHIP 0đ</mark>!'
      },
      {
        left: '36%',
        top: '86%',
        click: false,
        pill: 'Đã mở khóa FREESHIP!',
        actionTag: '🎉 ĐÃ ĐẠT MỐC FREESHIP',
        subtitleHtml: 'Nhìn thanh dưới đáy: Đơn gốc 314k đã tự giảm <mark class="guide-sub-hl">-45.000đ</mark> (còn 269k) kèm <mark class="guide-sub-hl">Miễn phí giao hàng</mark>!'
      },
      {
        left: '80%',
        top: '84%',
        click: true,
        pill: 'Bấm: Xem Giỏ & Chốt Đơn',
        actionTag: '👆 MỞ GIỎ HÀNG CHỐT ĐƠN',
        subtitleHtml: 'Chọn xong món ăn, bạn bấm nút đỏ <mark class="guide-sub-hl">"Xem Giỏ & Chốt Đơn →"</mark> ở góc dưới cùng màn hình!'
      }
    ],
    // ==================== CHƯƠNG 4: CHỌN HÌNH THỨC NHẬN ĐƠN ====================
    [
      {
        left: '28%',
        top: '44%',
        click: false,
        pill: 'Chọn 1 trong 2 ô',
        actionTag: '⚠️ BƯỚC 4/8 • CHỌN CÁCH NHẬN',
        subtitleHtml: 'Khi Giỏ hàng mở ra, chỗ này <mark class="guide-sub-hl">bắt buộc chạm chọn 1 trong 2 ô</mark>: Giao Tận Nơi hoặc Ăn Tại Quán.'
      },
      {
        left: '28%',
        top: '44%',
        click: true,
        pill: 'Chọn: Giao Tận Nơi',
        actionTag: '🛵 CHỌN GIAO TẬN NƠI',
        subtitleHtml: 'Chạm ô <mark class="guide-sub-hl">"Giao Tận Nơi"</mark> để shipper Jollibee giao tới cửa (hoặc chạm ô bên phải nếu muốn <mark class="guide-sub-hl">Ăn Tại Quán</mark>).'
      },
      {
        left: '26%',
        top: '88%',
        click: true,
        pill: 'Bấm: Đổi món',
        actionTag: '⚙️ ĐỔI MÓN NGAY TRONG GIỎ',
        subtitleHtml: 'Muốn đổi lại vị gà hay tăng giảm phần ăn? Bấm nút <mark class="guide-sub-hl">"Đổi món"</mark> hoặc <mark class="guide-sub-hl">[- / +]</mark> ngay tại dòng món!'
      }
    ],
    // ==================== CHƯƠNG 5: VÒNG CUỘN HẸN GIỜ ĂN TẠI QUÁN ====================
    [
      {
        left: '50%',
        top: '28%',
        click: true,
        pill: 'Bấm nhanh: +45 phút',
        actionTag: '⏰ BƯỚC 5/8 • NẾU ĂN TẠI QUÁN',
        subtitleHtml: 'Nếu chọn <mark class="guide-sub-hl">Ăn Tại Quán</mark>, bảng chọn giờ hiện ra — bấm nút nhanh <mark class="guide-sub-hl">+45 phút</mark> hoặc tự cuộn bên dưới.'
      },
      {
        left: '66%',
        top: '49%',
        click: true,
        pill: 'Cuộn giờ 09:00–21:00',
        actionTag: '🕘 GIỜ HOẠT ĐỘNG 09:00 – 21:00',
        subtitleHtml: 'Cuộn chọn Giờ & Phút trong khung <mark class="guide-sub-hl">09:00 – 21:00</mark> (báo trước ít nhất <mark class="guide-sub-hl">30 phút</mark>, không cần nhập địa chỉ quán).'
      },
      {
        left: '50%',
        top: '88%',
        click: true,
        pill: 'Bấm: Xác nhận giờ',
        actionTag: '✅ XÁC NHẬN GIỜ GHÉ QUÁN',
        subtitleHtml: 'Bấm nút đỏ <mark class="guide-sub-hl">"Xác nhận: 18:45 hôm nay"</mark> để lưu giờ nhận (Ăn tại quán luôn được <mark class="guide-sub-hl">0đ phí ship</mark>!).'
      }
    ],
    // ==================== CHƯƠNG 6: ĐIỀN HỌ + TÊN, SĐT & ĐỊA CHỈ ====================
    [
      {
        left: '26%',
        top: '38%',
        click: true,
        typewriterTarget: 'Nguyễn Văn',
        pill: 'Điền ô Họ *',
        actionTag: '✍️ BƯỚC 6/8 • ĐIỀN Ô HỌ (BÊN TRÁI)',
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
        subtitleHtml: 'Ghi rõ <mark class="guide-sub-hl">Số nhà, Tên đường, Phường/Quận</mark> vào ô Địa chỉ — thông tin sẽ tự lưu cho lần đặt sau!'
      }
    ],
    // ==================== CHƯƠNG 7: XEM THỰC TRẢ & SAO CHÉP ĐƠN ====================
    [
      {
        left: '50%',
        top: '88%',
        click: true,
        pill: 'Bấm: Sao Chép Đơn',
        actionTag: '🧾 BƯỚC 7/8 • KIỂM TRA & SAO CHÉP',
        subtitleHtml: 'Xem rõ <mark class="guide-sub-hl">Khách thực trả: 269.000đ</mark> (cam kết 0 phụ phí) → Bấm nút đỏ <mark class="guide-sub-hl">"Sao Chép Đơn & Gửi Shop"</mark>!'
      },
      {
        left: '50%',
        top: '34%',
        click: false,
        pill: 'Đã chép vào máy!',
        actionTag: '✅ ĐÃ LƯU ĐƠN VÀO BỘ NHỚ TẠM',
        subtitleHtml: 'Bảng thông báo <mark class="guide-sub-hl">"Đã Sao Chép Đơn Thành Công!"</mark> hiện lên — toàn bộ món & địa chỉ đã chép sẵn!'
      },
      {
        left: '50%',
        top: '64%',
        click: true,
        pill: `Mở Zalo (${displayPhone})`,
        actionTag: '👆 CHỌN KÊNH GỬI ĐƠN CHO SHOP',
        subtitleHtml: `Bấm nút xanh <mark class="guide-sub-hl">"Mở Zalo Shop (${displayPhone})"</mark> hoặc <mark class="guide-sub-hl">"Mở Facebook Shop"</mark> để sang khung nhắn tin!`
      }
    ],
    // ==================== CHƯƠNG 8: DÁN GỬI ZALO & CHỦ SHOP XÁC NHẬN ====================
    [
      {
        left: '88%',
        top: '90%',
        click: true,
        pill: 'Dán (Paste) & Bấm Gửi',
        actionTag: '📋 BƯỚC 8/8 • DÁN ĐƠN & GỬI ZALO',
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
        subtitleHtml: 'Chủ shop <mark class="guide-sub-hl">phản hồi xác nhận ngay</mark> — hướng dẫn thanh toán đúng 269k & đặt gà nóng giòn giao tận tay bạn! ❤️'
      }
    ]
  ];

  return matrix[sceneIdx]?.[phase] || matrix[0][0];
}

/**
 * Dựng giao diện chính thực tế + Đánh dấu chính xác phần tử mục tiêu [data-guide-target="true"] cho từng Nhịp (0..2)
 */
function buildDetailedSceneHtml(sceneIdx, phase, config = {}) {
  const displayPhone = escapeHtml(config.hotline || '0985194873');
  const imgCapDoi = 'images/products/4000742_cap-oi-an-y.jpg';
  const imgCangCay = 'images/products/70145_cang-cay-cang-me.jpg';
  const imgGaGion = 'images/options/1_1-mieng-ga-gion-vui-ve.png';
  const imgGaSotCay = 'images/options/668_1-mieng-ga-sot-cay.jpg';
  const imgMiJollyUp = 'images/options/395_mi-y-jolly-lon-up.jpg';

  // ==================== BƯỚC 1: GIAO DIỆN CHÍNH + Ô TÌM KIẾM + THẺ MÓN THẬT ====================
  if (sceneIdx === 0) {
    const isTypingSearch = phase === 1;
    const isClickingComboBtn = phase >= 2;

    return wrapMiniBrowserFrame(`
      <div class="bg-[#ffc72c] text-gray-950 font-extrabold text-[8.5px] px-2.5 py-0.5 truncate border-b border-amber-300">
        🔥 Giảm ngay 15.000đ cho mỗi 100.000đ tiền gốc Jollibee • 🛵 Đơn từ 200.000đ được FREESHIP tận nơi
      </div>

      <div class="bg-[#d71920] text-white px-2.5 py-1.5 space-y-1.5">
        <div class="flex items-center justify-between gap-1">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-5 h-5 rounded-full bg-white text-[#d71920] font-black text-[9px] flex items-center justify-center border border-[#ffc72c] flex-shrink-0">JB</span>
            <span class="font-black text-[10px] truncate">longbtran.shop - Đặt Hộ Jollibee</span>
            <span class="bg-[#ffc72c] text-gray-900 text-[8px] font-black px-1 py-0.2 rounded-full flex-shrink-0">-15k/100k</span>
          </div>
          <div class="flex items-center gap-1 flex-shrink-0">
            <span class="bg-white text-[#0068FF] text-[8px] font-black px-1.5 py-0.5 rounded-full">Zalo</span>
            <span class="bg-[#1877F2] text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full">FB</span>
          </div>
        </div>

        <!-- Ô Tìm kiếm thật được gắn data-guide-target ở nhịp 0 & 1 -->
        <div ${phase <= 1 ? `data-guide-target="true" data-guide-anchor-x="${phase === 0 ? '0.28' : '0.38'}" data-guide-anchor-y="0.5"` : ''}
          class="relative flex items-center bg-white rounded-lg px-2 py-1 text-[9.5px] ${phase <= 1 ? 'guide-target-active' : ''}">
          <span class="text-gray-400 mr-1.5">${IconSearch('w-3 h-3')}</span>
          ${phase === 0 ? `
            <span class="text-gray-500 font-semibold truncate">Tìm món (VD: ga gion, mi y, cap doi)...</span>
          ` : isTypingSearch ? `
            <span class="text-gray-950 font-black"><span data-guide-typewriter="cap doi">c</span><span class="guide-typing-caret"></span></span>
          ` : `
            <span class="text-gray-950 font-black">cap doi</span>
          `}
        </div>
      </div>

      <div class="p-2 space-y-1.5 bg-gray-50">
        ${phase <= 1 ? buildInSceneCalloutHtml({
          arrow: 'up',
          tag: phase === 0 ? 'CHỖ NÀY GÕ TÌM MÓN' : 'ĐANG LỌC TỨC THÌ',
          tone: 'amber',
          html: phase === 0
            ? 'Bấm ô trắng phía trên để tìm món — gõ <b>không dấu</b> vẫn ra chuẩn!'
            : 'Gõ <b>"cap doi"</b> → Hệ thống lọc ngay Combo giảm sẵn <b>-15.000đ</b> bên dưới!'
        }) : ''}

        <!-- Thẻ món thật Cặp Đôi Ăn Ý -->
        <div class="bg-white rounded-xl p-2 border-2 border-[#ffc72c] shadow-xs">
          <div class="flex gap-2 items-start">
            <img src="${imgCapDoi}" alt="Cặp Đôi Ăn Ý" class="w-12 h-12 rounded-lg bg-amber-50 p-0.5 border border-amber-100 object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
            <div class="flex-1 min-w-0">
              <span class="inline-flex items-center gap-0.5 bg-[#d71920] text-white text-[7.5px] font-black px-1.5 py-0.5 rounded-full uppercase">🔥 Bán chạy #1</span>
              <div class="font-black text-[11px] text-gray-900 leading-tight mt-0.5">Cặp Đôi Ăn Ý</div>
              <div class="text-[8.5px] text-gray-600 truncate">• 2 Gà Giòn Vui Vẻ • 2 Mì Ý Jolly vừa • 1 Khoai + 2 Nước</div>
              <div class="flex items-baseline gap-1.5 mt-0.5">
                <span class="text-[8.5px] text-gray-400 line-through font-bold">145.000đ</span>
                <span class="text-[11px] font-black text-[#d71920]">Chỉ còn: 130.000đ</span>
                <span class="text-[8px] font-black text-green-800 bg-green-50 px-1 rounded border border-green-200">Giảm -15k</span>
              </div>
            </div>
          </div>

          ${isClickingComboBtn ? `<div class="mt-1.5">${buildInSceneCalloutHtml({
            arrow: 'down',
            tag: 'BẤM NÚT VÀNG NÀY',
            tone: 'amber',
            html: 'Chạm <b>"Tùy Chỉnh Combo"</b> bên dưới để tự chọn vị Gà & Nước ngọt!'
          })}</div>` : ''}

          <div class="mt-1.5 pt-1.5 border-t border-gray-100 flex items-center justify-between">
            <span class="text-[8.5px] text-gray-500 font-bold flex items-center gap-1">${IconSliders('w-2.5 h-2.5 text-[#d71920]')} Chọn vị gà & nước</span>
            <span ${isClickingComboBtn ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
              class="px-2.5 py-1 rounded-lg bg-[#ffc72c] text-gray-950 font-extrabold text-[9.5px] flex items-center gap-1 shadow-xs ${isClickingComboBtn ? 'guide-target-active' : ''}">
              ${IconSliders('w-2.5 h-2.5')} Tùy Chỉnh Combo
            </span>
          </div>
        </div>
      </div>
    `);
  }

  // ==================== BƯỚC 2: COMBOMODAL THẬT + ĐỔI GÀ SỐT CAY & MÌ LỚN ====================
  if (sceneIdx === 1) {
    const pickedSpicy = phase >= 1;
    const clickingAddBtn = phase >= 2;
    const totalPrice = pickedSpicy ? '157.000đ' : '145.000đ';

    return wrapMiniBrowserFrame(`
      <div class="bg-black/45 p-2">
        <div class="bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-200">
          <div class="bg-[#d71920] text-white px-3 py-1.5 flex items-center justify-between">
            <span class="font-extrabold text-[10px] truncate">Cặp Đôi Ăn Ý — Tùy chỉnh món trong Combo</span>
            <span class="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[9px]">✕</span>
          </div>

          <div class="p-2 space-y-1.5 bg-amber-50/20">
            <!-- Thanh vàng CHỌN GÀ 1 -->
            <div class="rounded-xl overflow-hidden border border-amber-200 bg-white">
              <div ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.35" data-guide-anchor-y="0.5"' : ''}
                class="bg-[#ffc72c] px-2.5 py-1 flex items-center justify-between text-[9px] font-black text-gray-900 ${phase === 0 ? 'guide-target-active' : ''}">
                <span class="flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-[#d71920]"></span> CHỌN GÀ 1</span>
                <span class="bg-white px-1.5 py-0.2 rounded-full text-[8px] border border-amber-300 truncate">${pickedSpicy ? '1 Miếng Gà Sốt Cay' : '1 miếng Gà Giòn Vui Vẻ'}</span>
              </div>
              <div class="divide-y divide-amber-100/70 text-[9px]">
                <div class="px-2.5 py-1 flex items-center justify-between ${!pickedSpicy ? 'bg-amber-50/70 font-bold' : ''}">
                  <div class="flex items-center gap-2">
                    <img src="${imgGaGion}" alt="Gà Giòn" class="w-6 h-6 rounded border border-amber-100 bg-white object-contain" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                    <span>1 miếng Gà Giòn Vui Vẻ (Mặc định)</span>
                  </div>
                  <span class="w-3.5 h-3.5 rounded-full border-2 ${!pickedSpicy ? 'border-[#d71920] bg-[#d71920]' : 'border-gray-300'}"></span>
                </div>
                <div class="px-2.5 py-1 flex items-center justify-between ${pickedSpicy ? 'bg-amber-50 font-extrabold' : ''} ${phase === 1 ? 'guide-target-active rounded-lg' : ''}">
                  <div class="flex items-center gap-2">
                    <img src="${imgGaSotCay}" alt="Gà Sốt Cay" class="w-6 h-6 rounded border border-amber-100 bg-white object-contain" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                    <span>1 Miếng Gà Sốt Cay</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <span class="text-[#d71920] font-extrabold">+2.000đ</span>
                    <span ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                      class="w-3.5 h-3.5 rounded-full border-2 ${pickedSpicy ? 'border-[#d71920] bg-[#d71920]' : 'border-gray-300'}"></span>
                  </div>
                </div>
              </div>
            </div>

            ${buildInSceneCalloutHtml({
              arrow: clickingAddBtn ? 'down' : 'up',
              tag: phase === 0 ? 'BẤM THANH VÀNG' : phase === 1 ? 'TÍCH ĐỔI MÓN' : 'BẤM NÚT ĐỎ DƯỚI',
              tone: 'amber',
              html: phase === 0
                ? 'Chạm vào các thanh vàng để xem danh sách đổi vị Gà, Mì Ý, Khoai & Nước!'
                : phase === 1
                  ? 'Tích tròn vào <b>Gà Sốt Cay (+2k)</b> hoặc <b>Mì Ý Lớn (+10k)</b> — giá tự tính lại ngay!'
                  : 'Đã chọn xong vị ưng ý → Bấm nút đỏ <b>"+ Thêm Vào Giỏ"</b> bên dưới!'
            })}

            <div class="rounded-xl overflow-hidden border border-amber-200 bg-white px-2.5 py-1 flex items-center justify-between text-[8.5px]">
              <div class="flex items-center gap-2">
                <img src="${imgMiJollyUp}" alt="Mì Ý Lớn" class="w-6 h-6 rounded border border-amber-100 bg-white object-contain" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                <span class="font-bold">Nâng cấp Mì Ý Jolly Lớn (Up) + Pepsi</span>
              </div>
              <span class="text-[#d71920] font-black">${pickedSpicy ? '✓ +10.000đ' : '+10.000đ'}</span>
            </div>
          </div>

          <!-- Footer Thêm Vào Giỏ -->
          <div class="px-3 py-2 bg-white border-t border-gray-100 flex items-center justify-between">
            <div>
              <div class="text-[8px] text-gray-500">Giá combo đã chọn:</div>
              <div class="font-black text-xs text-[#d71920]">${totalPrice} <span class="text-[8px] text-emerald-700 font-bold">(Giảm -15k!)</span></div>
            </div>
            <div ${clickingAddBtn ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
              class="px-3 py-1.5 rounded-xl bg-[#d71920] text-white font-extrabold text-[9.5px] flex items-center gap-1 shadow-sm ${clickingAddBtn ? 'guide-target-active' : ''}">
              ${IconPlus('w-3 h-3')} Thêm Vào Giỏ
            </div>
          </div>
        </div>
      </div>
    `);
  }

  // ==================== BƯỚC 3: GOM ĐƠN >= 200K MỞ KHÓA FREESHIP & BẤM XEM GIỎ ====================
  if (sceneIdx === 2) {
    const unlockedFreeship = phase >= 1;
    const clickingOpenCart = phase >= 2;

    return wrapMiniBrowserFrame(`
      <div class="p-2.5 bg-gray-50 space-y-2">
        <div class="bg-white rounded-xl p-2 border border-gray-200 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <img src="${imgCangCay}" alt="Càng Cay Càng Mê" class="w-11 h-11 rounded-lg bg-amber-50 p-0.5 border border-amber-100 object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
            <div class="min-w-0">
              <div class="font-black text-[10px] text-gray-900 truncate">CÀNG CAY CÀNG MÊ</div>
              <div class="text-[8.5px] text-gray-500 truncate">2 Mì Ý Sốt Cay + 2 Gà + Khoai + 2 Nước</div>
              <div class="text-[9.5px] font-black text-[#d71920]">Chỉ còn: 142.000đ <span class="text-[8px] text-gray-400 line-through font-normal">157.000đ</span></div>
            </div>
          </div>
          <span ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
            class="px-2 py-1 rounded-lg ${unlockedFreeship ? 'bg-emerald-600 text-white' : 'bg-[#ffc72c] text-gray-950 guide-target-active'} font-extrabold text-[8.5px] flex-shrink-0">
            ${unlockedFreeship ? '✓ Đã gom (2 món)' : '+ Thêm Combo'}
          </span>
        </div>

        ${buildInSceneCalloutHtml({
          arrow: 'down',
          tag: phase === 0 ? 'MẸO FREESHIP 200K' : phase === 1 ? 'ĐÃ GIẢM -45K + 0Đ SHIP' : 'BẤM NÚT ĐỎ GÓC PHẢI',
          tone: unlockedFreeship ? 'emerald' : 'amber',
          html: phase === 0
            ? 'Đơn gốc từ <b>100k giảm 15k</b> • Gom từ <b>200.000đ gốc</b> được <b>FREESHIP 0đ</b> tận nơi!'
            : phase === 1
              ? 'Đơn đạt <b>314.000đ gốc</b> → Tự động giảm <b>-45.000đ</b> và mở khóa <b>FREESHIP</b>!'
              : 'Chọn xong món ăn → Bấm nút đỏ <b>"Xem Giỏ & Chốt Đơn →"</b> ngay bên dưới!'
        })}

        <div class="p-2 rounded-2xl bg-white border-2 border-red-200 shadow-md flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <div class="relative w-8 h-8 rounded-xl bg-[#ffc72c] text-gray-900 flex items-center justify-center flex-shrink-0">
              ${IconShoppingBag('w-4 h-4')}
              <span class="absolute -top-1.5 -right-1.5 bg-[#d71920] text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center">${unlockedFreeship ? '2' : '1'}</span>
            </div>
            <div ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.45" data-guide-anchor-y="0.5"' : ''} class="min-w-0">
              <div class="flex items-baseline gap-1">
                <span class="font-black text-xs text-[#d71920]">${unlockedFreeship ? '269.000đ' : '142.000đ'}</span>
                <span class="text-[8px] text-gray-400 line-through">${unlockedFreeship ? '314.000đ' : '157.000đ'}</span>
              </div>
              <div class="text-[8px] font-extrabold ${unlockedFreeship ? 'text-emerald-700' : 'text-amber-800'} truncate">
                ${unlockedFreeship ? '🎉 Giảm 45k + Đã mở khóa FREESHIP!' : 'Thêm 43k để giảm 30k & Freeship!'}
              </div>
            </div>
          </div>
          <div ${clickingOpenCart ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
            class="px-2.5 py-1.5 rounded-xl bg-[#d71920] text-white font-extrabold text-[9.5px] flex items-center gap-1 flex-shrink-0 ${clickingOpenCart ? 'guide-target-active' : ''}">
            <span>Xem Giỏ & Chốt Đơn</span>
            ${IconArrowRight('w-3 h-3')}
          </div>
        </div>
      </div>
    `);
  }

  // ==================== BƯỚC 4: CHỌN GIAO TẬN NƠI / ĂN TẠI QUÁN & ĐỔI MÓN TRONG GIỎ ====================
  if (sceneIdx === 3) {
    const pickedDelivery = phase >= 1;
    const focusEditBtn = phase >= 2;

    return wrapMiniBrowserFrame(`
      <div class="bg-white">
        <div class="bg-[#d71920] text-white px-3 py-1.5 flex items-center justify-between">
          <span class="font-extrabold text-[10px] flex items-center gap-1">${IconShoppingBag('w-3.5 h-3.5 text-[#ffc72c]')} Giỏ Hàng & Thông Tin Đặt Đơn</span>
          <span class="text-[8px] bg-white/20 px-1.5 py-0.5 rounded-full font-bold">2 Combo</span>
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
                  <div class="text-[7.5px] text-emerald-700 font-bold">Freeship từ 200k</div>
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
                <div class="font-extrabold text-[9.5px] text-gray-900 truncate">Cặp Đôi Ăn Ý (Gà Sốt Cay, Mì Lớn)</div>
                <span ${focusEditBtn ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                  class="inline-flex items-center gap-0.5 text-[8px] font-black px-1.5 py-0.5 rounded mt-0.5 ${focusEditBtn ? 'bg-[#ffc72c] text-gray-950 guide-target-active' : 'text-amber-800 bg-amber-100/80'}">⚙ Đổi món</span>
              </div>
            </div>
            <div class="flex items-center gap-1 border border-gray-200 bg-white rounded-lg px-1.5 py-0.5 text-[9.5px] font-black">
              <span class="text-gray-500">${IconMinus('w-2.5 h-2.5')}</span>
              <span>2</span>
              <span class="text-[#d71920]">${IconPlus('w-2.5 h-2.5')}</span>
            </div>
          </div>
        </div>
      </div>
    `);
  }

  // ==================== BƯỚC 5: VÒNG CUỘN HẸN GIỜ ĂN TẠI QUÁN (09:00 – 21:00) ====================
  if (sceneIdx === 4) {
    const pickedQuick45 = phase >= 1;
    const confirmedTime = phase >= 2;

    return wrapMiniBrowserFrame(`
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
    `);
  }

  // ==================== BƯỚC 6: ĐIỀN FORM HỌ + TÊN TÁCH ĐÔI, SĐT & ĐỊA CHỈ ====================
  if (sceneIdx === 5) {
    return wrapMiniBrowserFrame(`
      <div class="p-2.5 bg-white space-y-1.5">
        <div class="p-2.5 rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-[9.5px] font-black text-gray-900 uppercase">🛵 Điền Thông Tin Nhận Đơn</span>
            <span class="text-[8px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">⏱ Chuẩn bị >= 30 phút</span>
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

          <div class="grid grid-cols-12 gap-1.5">
            <div class="col-span-5">
              <label class="block text-[8px] font-extrabold text-gray-800 mb-0.5">Số điện thoại (10 số) <span class="text-[#d71920]">*</span></label>
              <div class="px-2 py-1 rounded-lg border bg-white text-[9.5px] font-extrabold text-gray-900 ${phase === 1 ? 'border-[#ffc72c]' : phase > 1 ? 'border-emerald-500' : 'border-gray-300'}">
                ${phase >= 1 ? '0912345678' : '<span class="text-gray-400 font-normal">09xxxxxxxx</span>'}
              </div>
            </div>
            <div class="col-span-7">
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
    `);
  }

  // ==================== BƯỚC 7: BẢNG CHI TIẾT THANH TOÁN & MODAL SAO CHÉP ĐƠN ====================
  if (sceneIdx === 6) {
    const showCopiedModal = phase >= 1;
    const clickingZaloBtn = phase >= 2;

    return wrapMiniBrowserFrame(`
      ${!showCopiedModal ? `
        <div class="p-2.5 bg-white space-y-1.5">
          <div class="p-2.5 rounded-2xl bg-gray-50 border border-gray-200 space-y-1 text-[9.5px]">
            <div class="font-black text-gray-900 text-[10px] uppercase pb-1 border-b border-gray-200">🧾 Chi Tiết Thanh Toán</div>
            <div class="flex justify-between text-gray-600">
              <span>Tổng giá gốc Jollibee (2 Combo):</span>
              <span class="line-through font-bold">314.000đ</span>
            </div>
            <div class="flex justify-between text-emerald-700 font-extrabold">
              <span>Chiết khấu đặt hộ (-15k mỗi 100k):</span>
              <span>-45.000đ</span>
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
              <span class="font-black text-base text-[#d71920]">269.000đ</span>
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
    `);
  }

  // ==================== BƯỚC 8: KHUNG CHAT ZALO DÁN GỬI ĐƠN & CHỦ SHOP XÁC NHẬN NGAY ====================
  const sentOrder = phase >= 1;
  const shopConfirmed = phase >= 2;

  return wrapMiniBrowserFrame(
    `
    <div class="bg-[#e9f1ff] flex flex-col justify-between min-h-[228px]">
      <div class="bg-[#0068FF] text-white px-3 py-1.5 flex items-center justify-between">
        <div class="flex items-center gap-2 min-w-0">
          ${IconZalo('w-5 h-5 rounded-md bg-white p-0.5 flex-shrink-0')}
          <div class="min-w-0">
            <div class="font-black text-[10.5px] truncate">longbtran.shop - Đặt Hộ Jollibee</div>
            <div class="text-[8.5px] text-blue-100 flex items-center gap-1">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-300"></span> Zalo: ${displayPhone} • Trực tuyến (09:00–21:00)
            </div>
          </div>
        </div>
        <span class="text-[8.5px] font-black bg-white/20 px-2 py-0.5 rounded-full">Zalo Chat</span>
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
            📋 Bộ nhớ tạm đã có sẵn nội dung đơn 269.000đ của bạn!
          </div>
        ` : `
          <div ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.65" data-guide-anchor-y="0.5"' : ''}
            class="self-end max-w-[90%] bg-[#d5e9ff] border border-blue-300 text-gray-900 rounded-2xl rounded-br-xs px-2.5 py-1.5 text-[8.5px] leading-snug shadow-xs animate-guide-pop">
            <div class="font-black text-[#0052cc]">🍗 ĐƠN ĐẶT HỘ JOLLIBEE (Giao tận nơi)</div>
            <div>• Họ: <b>Nguyễn Văn</b> | Tên: <b>Minh</b> - <b>0912345678</b></div>
            <div>• Đ/C: 125 Cầu Giấy, P. Quan Hoa, HN</div>
            <div>• 1. Cặp Đôi Ăn Ý x2 (Gà Sốt Cay, Mì Lớn) → 314.000đ</div>
            <div class="font-black text-[#d71920] mt-0.5">👉 THỰC TRẢ: 269.000đ (Đã giảm -45k + Freeship)</div>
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
            <div>Dạ shop nhận đơn <b>269.000đ</b> của anh Minh rồi ạ! Chi nhánh Jollibee Cầu Giấy còn đủ món nóng giòn nhé ạ.</div>
            <div class="text-emerald-800 font-extrabold">✓ Shop đặt đơn ngay — khoảng 30 phút shipper Jollibee giao tận tay anh nhé! ❤️</div>
          </div>
        ` : ''}
      </div>

      <div class="bg-white px-2.5 py-1.5 border-t border-blue-100 flex items-center justify-between gap-2">
        <div class="flex-1 text-[9px] truncate ${!sentOrder ? 'bg-blue-50 text-[#0052cc] font-extrabold px-2 py-0.5 rounded border border-blue-300' : 'text-gray-400'}">
          ${!sentOrder ? '📋 Dán: === ĐƠN ĐẶT HỘ JOLLIBEE === (269.000đ)...' : 'Nhập tin nhắn...'}
        </div>
        <span ${!sentOrder ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
          class="bg-[#0068FF] text-white text-[9.5px] font-black px-2.5 py-1 rounded-lg ${!sentOrder ? 'guide-target-active' : ''}">Gửi ➤</span>
      </div>
    </div>
  `,
    `zalo.me/${displayPhone}`
  );
}

export class GuideVideoPlayer {
  constructor(rootEl, config = {}, { onStartLiveTour = null } = {}) {
    this.rootEl = rootEl;
    this.config = config || {};
    this.onStartLiveTour = onStartLiveTour;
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

  static buildShellHtml(config = {}) {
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

    const stepPillsHtml = GUIDE_VIDEO_SCENES.map(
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

    return `
      <div id="guide-coded-video-player" class="rounded-2xl overflow-hidden border border-gray-300 shadow-lg bg-gray-900 text-white">
        <!-- Thanh điều khiển trình phát Video Clip chuẩn tông Đỏ - Vàng Jollibee (0 Gradient) -->
        <div class="px-3 py-2 bg-[#d71920] border-b border-red-800 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="inline-flex items-center gap-1 bg-[#ffc72c] text-gray-950 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0">
              <span class="w-1.5 h-1.5 rounded-full bg-[#d71920] animate-pulse"></span> Video Clip
            </span>
            <span id="guide-player-badge" class="text-[11px] font-extrabold text-white truncate">
              ${escapeHtml(first.badge)}
            </span>
          </div>

          <div class="flex items-center gap-1 flex-shrink-0">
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

        <!-- Thanh tua 8 chương + Đồng hồ thời lượng Video -->
        <div class="px-3 pt-1.5 pb-0.5 bg-gray-900 flex items-center gap-2">
          <div class="flex-1 flex items-center gap-1">
            ${progressSegmentsHtml}
          </div>
          <span id="guide-player-timecode" class="text-[9.5px] font-bold text-gray-300 tabular-nums flex-shrink-0">
            00:00 / ${totalDurationStr}
          </span>
        </div>

        <!-- Khung hình Sân khấu Video Clip (chạm màn hình để Tạm dừng / Xem tiếp) -->
        <div id="guide-stage-viewport" class="relative px-2.5 sm:px-3.5 pt-2 pb-2.5 bg-gray-900 flex items-center justify-center overflow-hidden cursor-pointer" title="Chạm vào màn hình video để Tạm dừng đọc kỹ hoặc Phát tiếp">
          <!-- Khung tọa độ 1:1 khóa chặt con trỏ vào đúng tâm phần tử mục tiêu -->
          <div id="guide-stage-canvas" class="relative z-10 w-full max-w-[450px] mx-auto">
            <div id="guide-player-stage">
              ${buildDetailedSceneHtml(0, 0, config)}
            </div>

            <!-- Con trỏ Đỏ-Vàng Jollibee + Pháo sáng ClickSpark -->
            <div id="guide-virtual-cursor" aria-hidden="true"
              class="guide-virtual-cursor pointer-events-none absolute z-20"
              style="left: ${firstBeat.left}; top: ${firstBeat.top};">
              ${buildClickSparkEffectsHtml()}
              ${buildSleekCursorSvg(firstBeat.pill)}
            </div>

            <!-- Nhãn báo đang Tạm dừng gọn ở góc phải trên -->
            <div id="guide-paused-badge" class="hidden absolute top-2 right-2 z-30 bg-gray-950/95 text-[#ffc72c] border border-[#ffc72c] px-2.5 py-1 rounded-full text-[9.5px] font-black shadow-lg items-center gap-1">
              ${IconPlaySolid('w-2.5 h-2.5')} Đang tạm dừng — Chạm để xem tiếp
            </div>
          </div>
        </div>

        <!-- HỘP PHỤ ĐỀ VIDEO CLIP (Hiển thị rõ từng bước làm gì, chỗ nào bấm gì) -->
        <div id="guide-video-subtitle-bar" class="px-3.5 py-2.5 bg-gray-950 border-t border-gray-800 space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span id="guide-subtitle-action-tag" class="inline-flex items-center gap-1 bg-[#d71920] text-white text-[9.5px] font-black px-2 py-0.5 rounded-md uppercase tracking-wide">
              ${escapeHtml(firstBeat.actionTag)}
            </span>
            <span class="text-[9px] font-bold text-[#ffc72c]">CC Phụ đề hướng dẫn</span>
          </div>
          <p id="guide-subtitle-html" class="text-xs sm:text-[13px] font-extrabold text-white leading-relaxed animate-guide-subtitle">
            ${firstBeat.subtitleHtml}
          </p>
        </div>

        <!-- Thanh tóm tắt bước + Chọn nhanh 8 chương + Nút Thực hành trực tiếp trên giao diện chính -->
        <div class="p-3 bg-[#fffbeb] text-gray-900 border-t border-amber-200 space-y-2.5">
          <div class="flex items-start gap-2">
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

          <div id="guide-steps-strip" class="mouse-drag-scroll pt-0.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Chọn bước trong video hướng dẫn">
            ${stepPillsHtml}
          </div>

          <button type="button" id="btn-start-live-tour"
            class="w-full py-2.5 px-3 rounded-xl bg-[#ffc72c] hover:bg-[#ffbf1a] text-gray-950 border border-amber-400 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95">
            ${IconSparkles('w-3.5 h-3.5 text-[#d71920]')}
            <span>Thực Hành Chỉ Dẫn Trực Tiếp Trên Giao Diện Chính</span>
            ${IconArrowRight('w-3.5 h-3.5')}
          </button>
        </div>
      </div>
    `;
  }

  mount() {
    if (!this.rootEl || typeof this.rootEl.querySelector !== 'function') return this;

    this._canvasEl = this.rootEl.querySelector('#guide-stage-canvas');
    this._stageEl = this.rootEl.querySelector('#guide-player-stage');
    this._stageViewportEl = this.rootEl.querySelector('#guide-stage-viewport');
    this._pausedBadgeEl = this.rootEl.querySelector('#guide-paused-badge');
    this._badgeEl = this.rootEl.querySelector('#guide-player-badge');
    this._timecodeEl = this.rootEl.querySelector('#guide-player-timecode');
    this._speedBtn = this.rootEl.querySelector('#guide-player-speed');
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
      const timelineBtns = Array.from(this.rootEl.querySelectorAll('[data-guide-timeline-jump]'));

      this._stepBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset?.guideStep || 0);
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
    }

    this._boundResizeSync = () => {
      const beat = getSceneBeatMeta(this.sceneIdx, this.phase, this.config);
      this._syncCursorPositionToTarget(beat);
    };
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', this._boundResizeSync);
    }

    this._renderCurrentSceneAndPhase(true);
    this.play();
    return this;
  }

  /**
   * Đo trực tiếp tọa độ thực tế của phần tử [data-guide-target="true"] bên trong #guide-stage-canvas
   * theo tỉ lệ % bất biến thu phóng (scale-invariant), đảm bảo đầu mũi chuột luôn trúng tâm mục tiêu 0px sai lệch!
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
      const horizCls = pctX > 56 ? 'right-3' : 'left-4';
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

  _renderCurrentSceneAndPhase(triggerTap = false) {
    const scene = GUIDE_VIDEO_SCENES[this.sceneIdx] || GUIDE_VIDEO_SCENES[0];
    const beat = getSceneBeatMeta(this.sceneIdx, this.phase, this.config);

    if (this._stageEl) {
      this._stageEl.innerHTML = buildDetailedSceneHtml(this.sceneIdx, this.phase, this.config);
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

    // Đo ngay lập tức và đồng bộ lại sau khi ảnh con tải xong (nếu chưa cache)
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

      const strip = this.rootEl?.querySelector?.('#guide-steps-strip');
      if (strip && activeBtnEl && strip.scrollWidth > strip.clientWidth && typeof activeBtnEl.offsetLeft === 'number') {
        const targetLeft = activeBtnEl.offsetLeft - (strip.clientWidth - activeBtnEl.offsetWidth) / 2;
        if (typeof strip.scrollTo === 'function') {
          strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        } else {
          strip.scrollLeft = Math.max(0, targetLeft);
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
    this._renderCurrentSceneAndPhase(true);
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
        this._renderCurrentSceneAndPhase(true);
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
    if (this._boundResizeSync && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('resize', this._boundResizeSync);
      this._boundResizeSync = null;
    }
  }
}

/**
 * Chế độ Thực Hành Chỉ Dẫn Trực Tiếp Trên Giao Diện Chính (Spotlight + Con trỏ Đỏ-Vàng Jollibee chuẩn tâm phần tử thật)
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
      selector: '#menu-search-input',
      cursorSubSelector: null,
      anchorX: 0.25,
      title: 'Bước 1/5: Ô Tìm Kiếm Thông Minh (Chỗ này gõ tên món)',
      desc: 'Bấm vào đây để gõ tên món có dấu hoặc không dấu (VD: "ga gion", "mi y", "cap doi") — thực đơn bên dưới sẽ lọc tức thì!',
      cursorLabel: 'Bấm gõ tìm món tại đây'
    },
    {
      selector: '#category-tabs',
      cursorSubSelector: 'button',
      anchorX: 0.5,
      title: 'Bước 2/5: Thanh Danh Mục Trượt Mượt',
      desc: 'Chạm vào từng danh mục đỏ để cuộn thẳng tới khu vực Combo, Gà Giòn, Mì Ý hoặc Burger tương ứng.',
      cursorLabel: 'Chạm chọn danh mục'
    },
    {
      selector: '.product-card .btn-select-product',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: 'Bước 3/5: Nút Tùy Chỉnh Combo & Thêm Món',
      desc: 'Bấm nút vàng "Tùy Chỉnh Combo" chỗ này để tự chọn vị gà giòn/sốt cay & nước uống. Đơn từ 100k tự giảm 15k!',
      cursorLabel: 'Bấm chọn vị gà & nước'
    },
    {
      selector: '#btn-open-cart-drawer',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: 'Bước 4/5: Mở Giỏ Hàng, Điền Họ Tên & Sao Chép Đơn',
      desc: 'Gom đủ từ 200k gốc để được FREESHIP! Sau đó bấm nút đỏ này để chọn Giao tận nơi / Ăn tại quán, điền Họ, Tên, SĐT rồi bấm Sao Chép Đơn.',
      cursorLabel: 'Bấm mở giỏ & chốt đơn'
    },
    {
      selector: '#header-zalo-btn',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: `Bước 5/5: Bấm Mở Zalo (${displayPhone}) / Facebook Gửi Đơn`,
      desc: 'Sau khi sao chép đơn, bấm vào nút Zalo hoặc Facebook ở đây rồi Dán (Paste) tin nhắn gửi cho chủ shop xác nhận ngay!',
      cursorLabel: 'Bấm mở Zalo gửi đơn'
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
          class="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition active:scale-95">
          ${IconX('w-3.5 h-3.5')}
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

    // Đặt đầu mũi chuột trúng chính giữa (50%, 50%) của nút con mục tiêu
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
        const horizCls = cx > viewW * 0.62 ? 'right-3' : 'left-4';
        const vertCls = cy > viewH * 0.82 ? '-top-7' : 'top-3.5';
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
