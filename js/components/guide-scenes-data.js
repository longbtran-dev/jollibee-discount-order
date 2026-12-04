/**
 * Dữ liệu kịch bản 9 chương / 27 nhịp phụ đề và bộ dựng cảnh HTML cho GuideVideoPlayer (v6.0)
 * Tách riêng khỏi bộ máy phát video để giữ kiến trúc sạch sẽ, dễ bảo trì & tuân thủ CSP (0 inline onerror).
 */
import { escapeHtml } from '../utils.js';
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
} from '../icons.js?v=6.0';

export const GUIDE_PRELOAD_IMAGES = [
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
export function buildClickSparkEffectsHtml() {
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

function wrapDeviceFrame(innerHtml, { deviceMode = 'desktop', urlLabel = 'jollibee-discount-order.vercel.app' } = {}) {
  if (deviceMode === 'mobile') {
    return `
      <div data-simulated-device="mobile" class="w-full max-w-[332px] mx-auto rounded-[26px] p-1.5 bg-gray-800 border-2 border-gray-600 shadow-2xl select-none">
        <div class="rounded-[20px] overflow-hidden bg-gray-50 text-gray-800">
          <div class="bg-[#d71920] text-white px-3 pt-1 pb-0.5 flex items-center justify-between text-[8.5px] font-black">
            <span>09:41</span>
            <span class="w-14 h-2.5 rounded-full bg-gray-950/90 inline-block"></span>
            <span>5G • 100%</span>
          </div>
          ${innerHtml}
          <div class="bg-white py-1 flex justify-center border-t border-gray-100">
            <span class="w-20 h-1 rounded-full bg-gray-300"></span>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div data-simulated-device="desktop" class="w-full rounded-2xl overflow-hidden border border-gray-700 shadow-xl bg-gray-50 text-gray-800 select-none">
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
export function getSceneBeatMeta(sceneIdx, phase, config = {}) {
  const displayPhone = escapeHtml(config.hotline || '0985194873');

  const matrix = [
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
export function buildDetailedSceneHtml(sceneIdx, phase, config = {}, deviceMode = 'desktop') {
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

  if (sceneIdx === 0) {
    const focusTabsOrSearch = phase === 1;
    const focusProductImg = phase >= 2;

    return wrapDeviceFrame(
      `
      <div class="bg-[#ffc72c] text-gray-950 font-extrabold text-[8.5px] px-2.5 py-0.5 truncate border-b border-amber-300">
        🔥 Giảm ngay 15.000đ mỗi 100.000đ tiền gốc • 🛵 Đơn từ 200.000đ FREESHIP tận nơi
      </div>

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

      <div ${focusTabsOrSearch ? 'data-guide-target="true" data-guide-anchor-x="0.32" data-guide-anchor-y="0.5"' : ''}
        class="bg-white px-2 py-1 border-b border-gray-200 flex items-center gap-1 overflow-hidden text-[8px] font-extrabold ${focusTabsOrSearch ? 'guide-target-active' : ''}">
        <span class="bg-[#d71920] text-white px-2 py-0.5 rounded-full flex items-center gap-0.5 flex-shrink-0">${IconFlame('w-2.5 h-2.5 text-[#ffc72c]')} Combo Bán Chạy (5)</span>
        <span class="bg-amber-50 text-gray-800 border border-amber-200 px-2 py-0.5 rounded-full flex-shrink-0">Gà Giòn Vui Vẻ (9)</span>
        <span class="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full flex-shrink-0">Mì Ý Sốt Bò (8)</span>
        ${!isMobile ? `<span class="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full flex-shrink-0">Burger & Cơm (8)</span>` : ''}
      </div>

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
          <div class="bg-white rounded-xl p-1.5 border-2 border-[#ffc72c] shadow-xs flex flex-col justify-between">
            <div class="flex gap-1.5 items-start">
              <div ${focusProductImg ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                class="relative flex-shrink-0 rounded-lg ${focusProductImg ? 'guide-target-active' : ''}">
                <img src="${imgCapDoi}" alt="Cặp Đôi Ăn Ý" class="w-11 h-11 rounded-lg bg-amber-50 p-0.5 border border-amber-200 object-contain">
                <span class="absolute bottom-0.5 right-0.5 bg-black/65 text-white rounded p-0.5">${IconZoomIn('w-2 h-2')}</span>
              </div>
              <div class="min-w-0 flex-1">
                <span class="bg-[#d71920] text-white text-[7px] font-black px-1.5 py-0.2 rounded-full uppercase">Bán chạy #1</span>
                <div class="font-black text-[9.5px] text-gray-900 truncate mt-0.5">Cặp Đôi Ăn Ý</div>
                <div class="text-[8px] text-gray-500 truncate">2 Gà Giòn + 2 Mì Ý + Khoai + 2 Nước</div>
                <div class="flex items-baseline gap-1 mt-0.5">
                  <span class="text-[10px] font-black text-[#d71920]">130.000đ</span>
                  <span class="text-[7.5px] text-gray-500 line-through">145.000đ</span>
                </div>
              </div>
            </div>
            <div class="mt-1 pt-1 border-t border-gray-100 flex items-center justify-between">
              <span class="text-[7.5px] font-bold text-emerald-700">Giảm -15k</span>
              <span class="px-2 py-0.5 rounded-md bg-[#ffc72c] text-gray-950 font-extrabold text-[8px]">Tùy Chỉnh Combo</span>
            </div>
          </div>

          <div class="bg-white rounded-xl p-1.5 border border-gray-200 shadow-xs flex flex-col justify-between">
            <div class="flex gap-1.5 items-start">
              <img src="${imgCangCay}" alt="Càng Cay Càng Mê" class="w-11 h-11 rounded-lg bg-amber-50 p-0.5 border border-amber-100 object-contain flex-shrink-0">
              <div class="min-w-0 flex-1">
                <span class="bg-amber-100 text-amber-900 text-[7px] font-black px-1.5 py-0.2 rounded-full">Khách hay gọi</span>
                <div class="font-black text-[9.5px] text-gray-900 truncate mt-0.5">CÀNG CAY CÀNG MÊ</div>
                <div class="text-[8px] text-gray-500 truncate">2 Mì Ý Cay + 2 Gà + Khoai + 2 Nước</div>
                <div class="flex items-baseline gap-1 mt-0.5">
                  <span class="text-[10px] font-black text-[#d71920]">142.000đ</span>
                  <span class="text-[7.5px] text-gray-500 line-through">157.000đ</span>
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

  if (sceneIdx === 1) {
    const focusDetails = phase === 1;
    const clickingActionBtn = phase >= 2;

    return wrapDeviceFrame(
      `
      <div class="bg-black/60 p-2">
        <div class="bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-200 ${isMobile ? '' : 'max-w-[430px] mx-auto'} animate-guide-pop">
          <div class="p-2.5 grid ${isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-12 gap-2.5'} items-center bg-amber-50/40">
            <div ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
              class="${isMobile ? 'flex justify-center' : 'col-span-5'} relative bg-white rounded-xl p-2 border border-amber-200 ${phase === 0 ? 'guide-target-active' : ''}">
              <span class="absolute top-1.5 left-1.5 bg-[#d71920] text-white text-[7px] font-black px-1.5 py-0.5 rounded uppercase">Combo tiết kiệm</span>
              <img src="${imgCapDoi}" alt="Chi tiết Cặp Đôi Ăn Ý" class="${isMobile ? 'w-20 h-20' : 'w-full h-24'} object-contain mx-auto">
            </div>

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

          <div class="p-2.5 bg-white flex items-center justify-between gap-2">
            <div>
              <div class="text-[8px] text-gray-500 font-bold">Giá đặt hộ ưu đãi:</div>
              <div class="flex items-baseline gap-1.5">
                <span class="font-black text-xs text-[#d71920]">130.000đ</span>
                <span class="text-[8.5px] text-gray-500 line-through">145.000đ</span>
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

  if (sceneIdx === 2) {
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
            <div class="rounded-xl overflow-hidden border border-amber-200 bg-white">
              <div class="bg-[#ffc72c] px-2.5 py-0.5 flex items-center justify-between text-[8.5px] font-black text-gray-900">
                <span>1. CHỌN VỊ GÀ (UP CAY TÙY Ý)</span>
                <span class="bg-white px-1.5 rounded-full text-[7.5px] border border-amber-300">1 Miếng Gà Sốt Cay (+2k)</span>
              </div>
              <div class="px-2.5 py-1 flex items-center justify-between text-[8.5px] bg-amber-50/70 font-extrabold ${phase === 0 ? 'guide-target-active' : ''}">
                <div class="flex items-center gap-1.5">
                  <img src="${imgGaSotCay}" alt="Gà Sốt Cay" class="w-6 h-6 rounded border border-amber-100 bg-white object-contain">
                  <img src="${imgGaGion}" alt="Gà Giòn" class="w-5 h-5 rounded border border-gray-100 bg-white object-contain opacity-65">
                  <span>Đổi sang: <b>1 Miếng Gà Sốt Cay</b></span>
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="text-[#d71920] font-black">+2.000đ</span>
                  <span ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                    class="w-3.5 h-3.5 rounded-full border-2 border-[#d71920] bg-[#d71920]"></span>
                </div>
              </div>
            </div>

            <div class="rounded-xl overflow-hidden border border-amber-200 bg-white ${phase === 1 ? 'guide-target-active' : ''}">
              <div class="bg-[#ffc72c] px-2.5 py-0.5 flex items-center justify-between text-[8.5px] font-black text-gray-900">
                <span>2. UP SIZE MÌ Ý & ĐỔI NƯỚC UỐNG</span>
                <span class="bg-white px-1.5 rounded-full text-[7.5px] border border-amber-300">${upPastaAndDrink ? 'Mì Lớn + 7Up / Pepsi' : 'Mặc định'}</span>
              </div>
              <div class="p-1.5 grid ${isMobile ? 'grid-cols-1 gap-1' : 'grid-cols-2 gap-1.5'} text-[8.5px]">
                <div class="px-2 py-1 rounded-lg bg-amber-50/70 border border-amber-200 flex items-center justify-between font-bold">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <img src="${imgMiJollyUp}" alt="Mì Ý Lớn" class="w-5 h-5 rounded bg-white object-contain flex-shrink-0">
                    <span class="truncate">Mì Ý Jolly Lớn (Up)</span>
                  </div>
                  <span class="text-[#d71920] font-black flex-shrink-0">${upPastaAndDrink ? '✓ +10k' : '+10k'}</span>
                </div>
                <div ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                  class="px-2 py-1 rounded-lg bg-amber-50/70 border border-amber-200 flex items-center justify-between font-bold">
                  <div class="flex items-center gap-1 min-w-0">
                    <img src="${img7Up}" alt="7Up" class="w-5 h-5 rounded bg-white object-contain flex-shrink-0">
                    <img src="${imgPepsi}" alt="Pepsi" class="w-4 h-4 rounded bg-white object-contain flex-shrink-0">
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

  if (sceneIdx === 3) {
    const unlocked200k = phase >= 2;

    return wrapDeviceFrame(
      `
      <div class="p-2.5 bg-gray-50 space-y-1.5">
        ${!unlocked200k ? `
          <div ${phase === 0 ? 'data-guide-target="true" data-guide-anchor-x="0.45" data-guide-anchor-y="0.5"' : ''}
            class="p-2.5 rounded-2xl bg-[#fffbeb] border-2 border-[#ffc72c] space-y-1.5 ${phase === 0 ? 'guide-target-active' : ''}">
            <div class="flex items-center justify-between gap-1">
              <span class="text-[9.5px] font-black text-gray-900">📊 Mốc đơn hiện tại: <span class="text-[#d71920]">157.000đ</span> (Giá gốc)</span>
              <span class="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[8px] font-black px-1.5 py-0.5 rounded-full">Đang giảm -15.000đ!</span>
            </div>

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

            <div class="pt-1 border-t border-amber-200/70">
              <div class="text-[8px] font-black text-amber-950 uppercase mb-1">⚡ Gợi ý mua thêm cho đủ mốc 200k:</div>
              <div class="grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-1.5">
                <div class="bg-white border border-amber-300 rounded-xl p-1.5 flex items-center justify-between gap-1.5 ${phase === 1 ? 'guide-target-active' : ''}">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <img src="${imgBurgerTom}" alt="Burger Tôm" class="w-7 h-7 rounded bg-amber-50 object-contain flex-shrink-0">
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
                      <img src="${imgKhoaiLon}" alt="Khoai tây lớn" class="w-7 h-7 rounded bg-amber-50 object-contain flex-shrink-0">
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

        <div class="p-2 rounded-2xl bg-white border-2 border-red-200 shadow-sm flex items-center justify-between gap-2">
          <div>
            <div class="flex items-baseline gap-1">
              <span class="font-black text-xs text-[#d71920]">${unlocked200k ? '172.000đ' : '142.000đ'}</span>
              <span class="text-[8px] text-gray-500 line-through">${unlocked200k ? '202.000đ' : '157.000đ'}</span>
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
                  <div class="text-[7.5px] text-gray-500">Hẹn giờ • 0đ ship</div>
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
              <img src="${imgCapDoi}" alt="Combo" class="w-9 h-9 rounded-lg bg-white border border-amber-100 object-contain flex-shrink-0">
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
              <div class="grid grid-cols-2 text-[8px] text-gray-500 font-bold">
                <span>17 giờ</span>
                <span>${pickedQuick45 ? '40 phút' : '25 phút'}</span>
              </div>
              <div ${phase === 1 ? 'data-guide-target="true" data-guide-anchor-x="0.72" data-guide-anchor-y="0.5"' : ''}
                class="grid grid-cols-2 items-center bg-red-50 border-y border-[#d71920]/30 rounded-lg py-0.5 font-black text-xs text-[#d71920] relative">
                <span>18 giờ</span>
                <span class="absolute left-1/2 -translate-x-1/2">:</span>
                <span>${pickedQuick45 ? '45 phút' : '30 phút'}</span>
              </div>
              <div class="grid grid-cols-2 text-[8px] text-gray-500 font-bold">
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
                  ? '<span class="text-gray-500 font-normal">VD: Minh</span>'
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
                ${phase >= 1 ? '0912345678' : '<span class="text-gray-500 font-normal">09xxxxxxxx</span>'}
              </div>
            </div>
            <div class="${isMobile ? '' : 'col-span-7'}">
              <label class="block text-[8px] font-extrabold text-gray-800 mb-0.5">Địa chỉ nhận hàng chi tiết <span class="text-[#d71920]">*</span></label>
              <div ${phase === 2 ? 'data-guide-target="true" data-guide-anchor-x="0.5" data-guide-anchor-y="0.5"' : ''}
                class="px-2 py-1 rounded-lg border bg-white text-[9.5px] font-extrabold text-gray-900 truncate ${phase === 2 ? 'border-[#d71920] guide-target-active' : 'border-gray-300'}">
                ${phase < 2
                  ? '<span class="text-gray-500 font-normal">Số nhà, tên đường, phường...</span>'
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
        <div class="flex-1 text-[9px] truncate ${!sentOrder ? 'bg-blue-50 text-[#0052cc] font-extrabold px-2 py-0.5 rounded border border-blue-300' : 'text-gray-500'}">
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
