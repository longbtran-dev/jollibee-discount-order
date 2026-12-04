/**
 * Trình phát Video Hướng Dẫn Chi Tiết Trên Giao Diện Chính + Tour Thực Tế (GuideVideoPlayer v4.0)
 * - Tái hiện sắc nét 100% giao diện chính thực tế của longbtran.shop (kèm ảnh món thật từ thực đơn)
 * - Con trỏ mũi tên hiện đại chuẩn macOS/Figma (mũi nhọn chỉ đúng tâm nút bấm, không che chữ, có nhãn hành động động)
 * - Đầy đủ 8 chương chi tiết từ tìm món, đổi vị Combo, gom Freeship, chọn Giao tận nơi / Hẹn giờ Ăn tại quán,
 *   điền Họ + Tên chuẩn App Jollibee, sao chép đơn đến mô phỏng nhắn tin Zalo 0985194873 & chủ shop phản hồi!
 * - Tích hợp thêm chế độ "Thực Hành Trực Tiếp Trên Giao Diện Chính" (startLiveMainPageTour) soi sáng từng nút thật trên trang.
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
  IconX
} from '../icons.js';

const SCENE_DURATION_MS = 7200;

export const GUIDE_VIDEO_SCENES = [
  {
    step: 1,
    shortLabel: '1. Tìm & Xem menu',
    badge: 'Bước 1/8 • Giao diện chính & Tìm món',
    title: 'Lướt danh mục hoặc gõ tìm món (có dấu / không dấu đều được)',
    desc: 'Trên màn hình chính, bạn có thể gõ nhanh tên món vào thanh Tìm kiếm (VD: "cap doi", "ga sot cay", "mi y") hoặc chạm các nút danh mục đỏ. Món từ 100k hiển thị sẵn giá sau giảm (-15k/100k)!'
  },
  {
    step: 2,
    shortLabel: '2. Đổi vị Combo',
    badge: 'Bước 2/8 • Tùy chỉnh chi tiết Combo',
    title: 'Bấm "Tùy Chỉnh Combo" để chọn vị Gà, Mì Ý, Khoai & Nước uống',
    desc: 'Mỗi Combo cho phép bạn bấm mở từng mục vàng để đổi Gà Giòn sang Gà Sốt Cay, nâng cỡ Mì Ý / Khoai / Pepsi Lớn hoặc thêm tương. Giá cập nhật tức thì trước khi bấm "+ Thêm Vào Giỏ".'
  },
  {
    step: 3,
    shortLabel: '3. Gom mốc Freeship',
    badge: 'Bước 3/8 • Tối ưu giảm sâu & Freeship',
    title: 'Theo dõi thanh Giỏ hàng dưới đáy để mở khóa Freeship & giảm thêm',
    desc: 'Cứ mỗi 100.000đ tiền gốc được giảm 15.000đ (100k giảm 15k, 200k giảm 30k, 300k giảm 45k...). Đặc biệt đơn gốc từ 200.000đ được FREESHIP 0đ tận nơi! Chọn xong bấm "Xem Giỏ & Chốt Đơn".'
  },
  {
    step: 4,
    shortLabel: '4. Chọn cách nhận',
    badge: 'Bước 4/8 • Giao Tận Nơi hoặc Ăn Tại Quán',
    title: 'Trong Giỏ hàng: Chạm chọn "Giao Tận Nơi" hoặc "Ăn Tại Quán"',
    desc: 'Bạn cũng có thể bấm nút "Đổi món" để sửa lại vị gà hoặc thêm nhanh các "Món bù đủ mốc" gợi ý sẵn. Sau đó chạm chọn 1 trong 2 thẻ: Giao Tận Nơi hoặc Ăn Tại Quán.'
  },
  {
    step: 5,
    shortLabel: '5. Hẹn giờ tại quán',
    badge: 'Bước 5/8 • Vòng cuộn hẹn giờ (nếu Ăn Tại Quán)',
    title: 'Nếu chọn "Ăn Tại Quán": Chạm chọn giờ nhận trong khung 09:00 – 21:00',
    desc: 'Ăn tại quán luôn miễn phí ship (0đ) và không cần nhập địa chỉ chi nhánh (shop sẽ hỏi chi nhánh riêng khi chat). Bạn chỉ cần cuộn chọn giờ nhận hôm nay (chuẩn bị đơn tối thiểu 30 phút).'
  },
  {
    step: 6,
    shortLabel: '6. Điền Họ Tên & Đ/C',
    badge: 'Bước 6/8 • Nhập thông tin chuẩn App Jollibee',
    title: 'Điền riêng 2 ô "Họ *" và "Tên *", Số điện thoại & Địa chỉ chi tiết',
    desc: 'Ô Họ và Tên được tách làm 2 ô ngang hàng giống hệt App Jollibee chính hãng để shop lên đơn nhanh chính xác. Thông tin sẽ tự lưu trên máy bạn cho những lần đặt sau.'
  },
  {
    step: 7,
    shortLabel: '7. Sao chép đơn',
    badge: 'Bước 7/8 • Kiểm tra báo giá & Sao chép 1 chạm',
    title: 'Kiểm tra bảng "Chi Tiết Thanh Toán" → Bấm "Sao Chép Đơn"',
    desc: 'Xem lại Giá gốc, Chiết khấu đặt hộ, Phí giao hàng và số tiền Khách thực trả (cam kết không phụ phí). Bấm nút đỏ để tự động chép toàn bộ đơn rồi chọn Mở Zalo hoặc Facebook Shop.'
  },
  {
    step: 8,
    shortLabel: '8. Gửi Zalo & Nhận đơn',
    badge: 'Bước 8/8 • Dán tin nhắn gửi Shop xác nhận ngay',
    title: 'Nhấn giữ "Dán (Paste)" vào khung chat Zalo (0985194873) / Messenger & Gửi!',
    desc: 'Khi cửa sổ chat mở ra, bạn dán nội dung đơn vừa sao chép rồi bấm Gửi. Chủ shop kiểm tra chi nhánh ngay lập tức, hướng dẫn thanh toán đúng số tiền thực trả và đặt gà nóng giòn giao tới bạn!'
  }
];

function IconPause(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
}

function IconPlaySolid(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
}

function IconRotateCcw(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`;
}

/**
 * Con trỏ chuột mũi tên sắc nét kiểu macOS / Figma (mũi nhọn tại đúng tọa độ (0,0), không che nội dung bên dưới)
 */
export function buildSleekCursorSvg(actionLabel = '') {
  return `
    <div class="relative select-none pointer-events-none">
      <!-- Mũi tên chuột sắc nét viền trắng đổ bóng sâu -->
      <svg aria-hidden="true" focusable="false" width="26" height="28" viewBox="0 0 26 28" fill="none"
        style="filter: drop-shadow(0 4px 8px rgba(0,0,0,0.42));">
        <path d="M3.2 2.1L22.4 11.8C23.7 12.45 23.45 14.38 22.02 14.68L14.25 16.32L17.65 23.38C18.12 24.36 17.71 25.54 16.73 26.01L15.18 26.75C14.2 27.22 13.02 26.81 12.55 25.83L9.18 18.82L4.22 23.62C3.18 24.63 1.44 23.89 1.44 22.44V3.64C1.44 2.38 2.08 1.54 3.2 2.1Z"
          fill="#0F172A" stroke="#FFFFFF" stroke-width="2.1" stroke-linejoin="round"/>
      </svg>
      <!-- Nhãn hành động nổi gọn bên cạnh đuôi chuột -->
      <div id="guide-cursor-action-pill"
        class="${actionLabel ? 'opacity-100' : 'opacity-0'} absolute left-5 top-4 bg-slate-950/95 text-[#ffc72c] border border-amber-400/50 text-[9.5px] font-black px-2 py-0.5 rounded-full shadow-lg whitespace-nowrap transition-opacity duration-150">
        ${escapeHtml(actionLabel)}
      </div>
    </div>
  `;
}

/**
 * Thanh trình duyệt thu nhỏ giống thật 100% giao diện longbtran.shop
 */
function wrapMiniBrowserFrame(innerHtml, urlLabel = 'jollibee-discount-order.vercel.app') {
  return `
    <div class="w-full rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-gray-50 text-gray-800 select-none">
      <!-- Mini Browser Chrome Bar -->
      <div class="bg-slate-800 text-slate-200 px-2.5 py-1 flex items-center justify-between gap-2 border-b border-slate-700">
        <div class="flex items-center gap-1">
          <span class="w-2 h-2 rounded-full bg-rose-400"></span>
          <span class="w-2 h-2 rounded-full bg-amber-400"></span>
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
        </div>
        <div class="flex-1 max-w-[240px] bg-slate-900/90 text-[9px] font-bold text-slate-300 px-2.5 py-0.5 rounded-md text-center truncate border border-slate-700">
          🔒 ${escapeHtml(urlLabel)}
        </div>
        <span class="text-[8.5px] font-extrabold text-amber-300">-15k/100k</span>
      </div>
      ${innerHtml}
    </div>
  `;
}

/**
 * Dựng giao diện chính thực tế chi tiết cho từng Cảnh (0..7) và từng Nhịp (phase 0..2)
 */
function buildDetailedSceneHtml(sceneIdx, phase, config = {}) {
  const displayPhone = escapeHtml(config.hotline || '0985194873');
  const imgCapDoi = 'images/products/4000742_cap-oi-an-y.jpg';
  const imgCangCay = 'images/products/70145_cang-cay-cang-me.jpg';
  const imgGaGion = 'images/options/1_1-mieng-ga-gion-vui-ve.png';
  const imgGaSotCay = 'images/options/668_1-mieng-ga-sot-cay.jpg';
  const imgMiJollyUp = 'images/options/395_mi-y-jolly-lon-up.jpg';
  const imgPepsi = 'images/options/9_pepsi-vua.png';

  // ==================== BƯỚC 1: GIAO DIỆN CHÍNH (MARQUEE + HEADER + SEARCH + TABS + MENU THẬT) ====================
  if (sceneIdx === 0) {
    const typedSearch = phase === 1 ? 'cap doi' : '';
    const highlightBtn = phase >= 2;

    return wrapMiniBrowserFrame(`
      <!-- Dòng Marquee Vàng Thật -->
      <div class="bg-[#ffc72c] text-gray-950 font-extrabold text-[8.5px] px-2.5 py-0.5 truncate border-b border-amber-300">
        🔥 Giảm ngay 15.000đ cho mỗi 100.000đ tiền gốc Jollibee • 🛵 Đơn từ 200.000đ được FREESHIP tận nơi
      </div>

      <!-- Header Đỏ + Ô Tìm Kiếm Thật -->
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
        <!-- Thanh Search thực tế -->
        <div class="relative flex items-center bg-white rounded-lg px-2 py-1 text-[9.5px] ${phase === 1 ? 'ring-2 ring-[#ffc72c]' : ''}">
          <span class="text-gray-400 mr-1.5">${IconSearch('w-3 h-3')}</span>
          <span class="${typedSearch ? 'text-gray-900 font-extrabold' : 'text-gray-400'} truncate">
            ${typedSearch ? `${typedSearch} |` : 'Tìm món (VD: ga gion, mi y, burger, nuoc)...'}
          </span>
        </div>
      </div>

      <!-- Thanh Category Tabs có viên thuốc đỏ -->
      <div class="bg-white px-2 py-1 border-b border-gray-200 flex items-center gap-1 overflow-hidden text-[8.5px] font-extrabold">
        <span class="bg-[#d71920] text-white px-2 py-0.5 rounded-full flex items-center gap-0.5 flex-shrink-0">${IconFlame('w-2.5 h-2.5 text-amber-300')} Combo Bán Chạy Nhất (5)</span>
        <span class="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full flex-shrink-0">Gà Giòn Vui Vẻ (9)</span>
        <span class="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full flex-shrink-0">Mì Ý Sốt Bò Bằm (8)</span>
      </div>

      <!-- Thẻ món thật trên giao diện chính -->
      <div class="p-2 space-y-1.5 bg-gray-50">
        <div class="bg-white rounded-xl p-2 border-2 border-amber-300 shadow-xs">
          <div class="flex gap-2 items-start">
            <img src="${imgCapDoi}" alt="Cặp Đôi Ăn Ý" class="w-14 h-14 rounded-lg bg-amber-50 p-0.5 border border-amber-100 object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
            <div class="flex-1 min-w-0">
              <span class="inline-flex items-center gap-0.5 bg-gradient-to-r from-[#d71920] to-orange-500 text-white text-[7.5px] font-black px-1.5 py-0.5 rounded-full uppercase">🔥 Bán chạy #1</span>
              <div class="font-black text-[11px] text-gray-900 leading-tight mt-0.5">Cặp Đôi Ăn Ý</div>
              <div class="text-[8.5px] text-gray-600 truncate">• 2 Gà Giòn Vui Vẻ • 2 Mì Ý Jolly vừa • 1 Khoai + 2 Nước</div>
              <div class="flex items-baseline gap-1.5 mt-0.5">
                <span class="text-[8.5px] text-gray-400 line-through font-bold">145.000đ</span>
                <span class="text-[11px] font-black text-[#d71920]">Chỉ còn: 130.000đ</span>
                <span class="text-[8px] font-black text-green-800 bg-green-50 px-1 rounded border border-green-200">Tiết kiệm -15k</span>
              </div>
            </div>
          </div>
          <div class="mt-1.5 pt-1.5 border-t border-gray-100 flex items-center justify-between">
            <span class="text-[8.5px] text-gray-500 font-semibold flex items-center gap-1">${IconSliders('w-2.5 h-2.5 text-amber-600')} Chọn vị gà & nước</span>
            <span class="bg-[#ffc72c] text-gray-950 font-black text-[9.5px] px-2.5 py-1 rounded-lg border border-amber-400 flex items-center gap-1 transition-transform ${highlightBtn ? 'ring-2 ring-[#d71920] scale-105 shadow-sm' : ''}">
              ${IconSliders('w-2.5 h-2.5')} Tùy Chỉnh Combo
            </span>
          </div>
        </div>
      </div>
    `);
  }

  // ==================== BƯỚC 2: HỘP THOẠI COMBOMODAL THẬT (ẢNH THẬT TỪNG TÙY CHỌN) ====================
  if (sceneIdx === 1) {
    const pickedSpicy = phase >= 1;
    const upgradedPasta = phase >= 2;
    const comboPrice = 145000 + (pickedSpicy ? 2000 : 0) + (upgradedPasta ? 10000 : 0);

    return wrapMiniBrowserFrame(`
      <div class="bg-black/45 p-2">
        <div class="bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-200 animate-guide-pop">
          <!-- Modal Header đỏ thật -->
          <div class="bg-[#d71920] text-white px-3 py-1.5 flex items-center justify-between">
            <span class="font-extrabold text-[10.5px]">Cặp Đôi Ăn Ý — Tùy chỉnh món</span>
            <span class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">${IconX('w-3 h-3')}</span>
          </div>

          <!-- Nhóm 1: CHỌN GÀ 1 (Màu vàng chuẩn ComboModal thật) -->
          <div class="p-2 space-y-1.5 bg-gray-50">
            <div class="rounded-xl overflow-hidden border border-amber-200 bg-white">
              <div class="bg-[#ffc72c] px-2.5 py-1 flex items-center justify-between text-[9px] font-black text-gray-900">
                <span>● CHỌN GÀ 1</span>
                <span class="bg-white/90 px-1.5 py-0.2 rounded-full text-[8px] border border-amber-300">${pickedSpicy ? '1 Miếng Gà Sốt Cay' : '1 miếng Gà Giòn Vui Vẻ'}</span>
              </div>
              <div class="divide-y divide-amber-100/70 text-[9.5px]">
                <div class="px-2.5 py-1 flex items-center justify-between ${!pickedSpicy ? 'bg-amber-50/70 font-bold' : ''}">
                  <div class="flex items-center gap-2">
                    <img src="${imgGaGion}" alt="Gà Giòn" class="w-7 h-7 rounded bg-white p-0.5 border border-amber-100 object-contain" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                    <span>1 miếng Gà Giòn Vui Vẻ</span>
                  </div>
                  <span class="w-3.5 h-3.5 rounded-full border ${!pickedSpicy ? 'border-4 border-[#d71920]' : 'border-gray-300'}"></span>
                </div>
                <div class="px-2.5 py-1 flex items-center justify-between ${pickedSpicy ? 'bg-amber-50/90 font-extrabold' : ''}">
                  <div class="flex items-center gap-2">
                    <img src="${imgGaSotCay}" alt="Gà Sốt Cay" class="w-7 h-7 rounded bg-white p-0.5 border border-amber-100 object-contain" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                    <span>1 Miếng Gà Sốt Cay</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <span class="text-[9px] font-extrabold text-red-600">+2.000đ</span>
                    <span class="w-3.5 h-3.5 rounded-full border ${pickedSpicy ? 'border-4 border-[#d71920]' : 'border-gray-300'}"></span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Nhóm 2: CHỌN MÌ 1 -->
            <div class="rounded-xl overflow-hidden border border-amber-200 bg-white">
              <div class="bg-[#ffc72c] px-2.5 py-1 flex items-center justify-between text-[9px] font-black text-gray-900">
                <span>● CHỌN MÌ 1 & NƯỚC NGỌT</span>
                <span class="bg-white/90 px-1.5 py-0.2 rounded-full text-[8px] border border-amber-300">${upgradedPasta ? 'Mì Ý Jolly lớn (+10k)' : 'Mì Ý Jolly vừa'}</span>
              </div>
              <div class="px-2.5 py-1 flex items-center justify-between text-[9.5px] ${upgradedPasta ? 'bg-amber-50/90 font-extrabold' : ''}">
                <div class="flex items-center gap-2">
                  <img src="${imgMiJollyUp}" alt="Mì Ý Lớn" class="w-7 h-7 rounded bg-white p-0.5 border border-amber-100 object-contain" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
                  <span>Nâng cấp Mì Ý Jolly lớn (Up) + Pepsi</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="text-[9px] font-extrabold text-red-600">+10.000đ</span>
                  <span class="w-3.5 h-3.5 rounded-full border ${upgradedPasta ? 'border-4 border-[#d71920]' : 'border-gray-300'}"></span>
                </div>
              </div>
            </div>
          </div>

          <!-- Sticky Footer ComboModal thật -->
          <div class="px-2.5 py-2 bg-white border-t border-gray-200 flex items-center justify-between gap-2">
            <div>
              <div class="text-[8.5px] text-gray-500">Giá combo đã chọn:</div>
              <div class="font-black text-xs text-[#d71920] tabular-nums">${comboPrice.toLocaleString('vi-VN')}đ</div>
              <div class="text-[8px] font-extrabold text-emerald-700">🔥 Được giảm ngay 15.000đ khi chốt!</div>
            </div>
            <span class="bg-[#d71920] text-white font-extrabold text-[10px] px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1 ${upgradedPasta ? 'ring-2 ring-amber-300 scale-105' : ''}">
              ${IconPlus('w-3 h-3')} Thêm Vào Giỏ
            </span>
          </div>
        </div>
      </div>
    `);
  }

  // ==================== BƯỚC 3: GOM ĐƠN >= 200K MỞ KHÓA GIẢM 30K + FREESHIP & MỞ GIỎ ====================
  if (sceneIdx === 2) {
    const addedSecond = phase >= 1;
    const clickOpenCart = phase >= 2;

    return wrapMiniBrowserFrame(`
      <div class="p-2.5 space-y-2 bg-gray-50">
        <!-- Toast thông báo đen giống thật -->
        <div class="mx-auto max-w-[290px] bg-gray-950 text-white text-[9px] font-bold px-3 py-1.5 rounded-xl shadow-md flex items-center justify-between">
          <span class="truncate">✓ ${addedSecond ? '🎉 Đạt mốc 200k: Giảm 30k + FREESHIP!' : 'Đã thêm "Cặp Đôi Ăn Ý" vào giỏ!'}</span>
          <span class="bg-[#ffc72c] text-gray-950 text-[8px] font-black px-1.5 py-0.5 rounded-md ml-1">Hoàn tác</span>
        </div>

        <!-- 2 thẻ món trên giao diện chính -->
        <div class="grid grid-cols-2 gap-1.5">
          <div class="bg-white rounded-xl p-2 border border-amber-300 shadow-xs space-y-1">
            <div class="flex items-center gap-1.5">
              <img src="${imgCapDoi}" alt="Cặp Đôi Ăn Ý" class="w-10 h-10 rounded-lg object-contain border border-amber-100" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
              <div class="min-w-0">
                <div class="font-black text-[9.5px] text-gray-900 truncate">Cặp Đôi Ăn Ý</div>
                <div class="font-black text-[10px] text-[#d71920]">130.000đ</div>
              </div>
            </div>
            <div class="bg-[#ffc72c] text-gray-950 text-[8.5px] font-black py-1 rounded-lg text-center">Tùy Chỉnh Combo (1)</div>
          </div>

          <div class="bg-white rounded-xl p-2 border ${addedSecond ? 'border-[#d71920] bg-red-50/20' : 'border-gray-200'} shadow-xs space-y-1">
            <div class="flex items-center gap-1.5">
              <img src="${imgCangCay}" alt="Càng Cay Càng Mê" class="w-10 h-10 rounded-lg object-contain border border-amber-100" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
              <div class="min-w-0">
                <div class="font-black text-[9.5px] text-gray-900 truncate">Càng Cay Càng Mê</div>
                <div class="font-black text-[10px] text-[#d71920]">142.000đ</div>
              </div>
            </div>
            <div class="bg-[#d71920] text-white text-[8.5px] font-black py-1 rounded-lg text-center">${addedSecond ? '✓ Đã chọn (1)' : '+ Thêm vào giỏ'}</div>
          </div>
        </div>

        <!-- Thanh Floating Cart Bar thật dưới đáy -->
        <div class="bg-white rounded-xl p-2 border-2 ${addedSecond ? 'border-emerald-400' : 'border-gray-200'} shadow-md flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <div class="relative w-8 h-8 rounded-xl bg-[#ffc72c] text-gray-900 flex items-center justify-center flex-shrink-0">
              ${IconShoppingBag('w-4 h-4')}
              <span class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#d71920] text-white text-[8.5px] font-black flex items-center justify-center">${addedSecond ? '2' : '1'}</span>
            </div>
            <div class="min-w-0">
              <div class="flex items-baseline gap-1">
                <span class="text-[9px] text-gray-600 font-bold">Tạm tính:</span>
                <span class="text-xs font-black text-[#d71920] tabular-nums">${addedSecond ? '272.000đ' : '142.000đ'}</span>
                <span class="text-[8.5px] text-gray-400 line-through">${addedSecond ? '302.000đ' : '157.000đ'}</span>
              </div>
              <div class="text-[8.5px] font-extrabold ${addedSecond ? 'text-emerald-700' : 'text-amber-800'} truncate">
                ${addedSecond ? 'Đã giảm 45k • FREESHIP tận nơi!' : 'Đã giảm 15k • Thêm 43k để giảm 30k & Freeship!'}
              </div>
            </div>
          </div>
          <span class="bg-[#d71920] text-white text-[9.5px] font-extrabold px-2.5 py-1.5 rounded-xl flex items-center gap-1 flex-shrink-0 transition-transform ${clickOpenCart ? 'ring-2 ring-amber-300 scale-105' : ''}">
            <span>Xem Giỏ & Chốt Đơn</span>
            ${IconArrowRight('w-3 h-3')}
          </span>
        </div>
      </div>
    `);
  }

  // ==================== BƯỚC 4: NGĂN KÉO GIỎ HÀNG THẬT (CHỌN GIAO TẬN NƠI / ĂN TẠI QUÁN + ĐỔI MÓN) ====================
  if (sceneIdx === 3) {
    const selectedDelivery = phase >= 1;

    return wrapMiniBrowserFrame(`
      <div class="bg-white">
        <!-- Header Giỏ Hàng Đỏ Thật -->
        <div class="bg-[#d71920] text-white px-3 py-1.5 flex items-center justify-between">
          <span class="font-extrabold text-[10.5px] flex items-center gap-1.5">${IconShoppingBag('w-3.5 h-3.5')} Giỏ Hàng & Ưu Đãi</span>
          <span class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">${IconX('w-3 h-3')}</span>
        </div>

        <div class="p-2.5 space-y-2">
          <!-- Khung chọn bắt buộc 2 thẻ thật -->
          <div class="p-2 rounded-xl border ${selectedDelivery ? 'border-gray-200 bg-gray-50/70' : 'border-2 border-[#d71920] bg-red-50/40'} space-y-1.5">
            <div class="flex items-center justify-between text-[9px] font-black">
              <span class="text-gray-900 uppercase">1. Chọn hình thức nhận đơn *</span>
              <span class="${selectedDelivery ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-[#d71920] bg-amber-100 border-amber-300'} px-1.5 py-0.2 rounded-full border text-[8px]">
                ${selectedDelivery ? '✓ Đã chọn Giao Tận Nơi' : 'Chạm chọn 1 trong 2'}
              </span>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              <div class="p-2 rounded-xl border-2 transition-all ${selectedDelivery ? 'border-[#d71920] bg-red-50/90 shadow-xs' : 'border-gray-200 bg-white'}">
                <div class="flex items-center gap-1 font-black text-[10px] ${selectedDelivery ? 'text-[#d71920]' : 'text-gray-800'}">${IconBike('w-3.5 h-3.5')} Giao Tận Nơi</div>
                <div class="text-[8.5px] text-emerald-700 font-extrabold">Đơn >= 200k FREESHIP</div>
                <div class="text-[8px] text-gray-500">Dưới 200k phí ship 10k</div>
              </div>
              <div class="p-2 rounded-xl border-2 border-gray-200 bg-white">
                <div class="flex items-center gap-1 font-black text-[10px] text-gray-800">${IconUtensils('w-3.5 h-3.5')} Ăn Tại Quán</div>
                <div class="text-[8.5px] text-emerald-700 font-extrabold">Luôn 0đ phí ship</div>
                <div class="text-[8px] text-gray-500">Hẹn giờ ra quầy nhận</div>
              </div>
            </div>
          </div>

          <!-- Dòng sản phẩm trong giỏ kèm nút Đổi món & tăng giảm -->
          <div class="p-2 rounded-xl border border-gray-200 bg-white flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <img src="${imgCapDoi}" alt="Cặp Đôi Ăn Ý" class="w-10 h-10 rounded-lg border border-amber-100 object-contain flex-shrink-0" onerror="this.onerror=null;this.src='${FALLBACK_FOOD_IMAGE}'">
              <div class="min-w-0">
                <div class="font-extrabold text-[10px] text-gray-900 truncate">Cặp Đôi Ăn Ý (Gà Sốt Cay, Mì Lớn)</div>
                <div class="flex items-center gap-1.5 mt-0.5">
                  <span class="font-black text-[10px] text-[#d71920]">314.000đ</span>
                  <span class="text-[8px] font-extrabold text-amber-900 bg-amber-100 px-1.5 py-0.2 rounded border border-amber-300">⚙ Đổi món</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-1 border border-gray-200 rounded-lg px-1 py-0.5 text-[9.5px] font-black">
              <span class="w-4 h-4 flex items-center justify-center text-gray-500">${IconMinus('w-2.5 h-2.5')}</span>
              <span>2</span>
              <span class="w-4 h-4 flex items-center justify-center text-[#d71920]">${IconPlus('w-2.5 h-2.5')}</span>
            </div>
          </div>
        </div>
      </div>
    `);
  }

  // ==================== BƯỚC 5: NẾU CHỌN ĂN TẠI QUÁN -> VÒNG CUỘN HẸN GIỜ 09:00–21:00 ====================
  if (sceneIdx === 4) {
    const pickedQuick45 = phase >= 1;
    const confirmedTime = phase >= 2;

    return wrapMiniBrowserFrame(`
      <div class="bg-black/50 p-2">
        <div class="bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-100 max-w-[310px] mx-auto animate-guide-pop">
          <div class="bg-[#d71920] text-white px-3 py-1.5 flex items-center justify-between">
            <span class="font-extrabold text-[10px] flex items-center gap-1">${IconClock('w-3.5 h-3.5 text-amber-300')} Chọn Giờ Nhận Hôm Nay (Ăn Tại Quán)</span>
            <span class="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center">${IconX('w-2.5 h-2.5')}</span>
          </div>

          <div class="p-2.5 space-y-2">
            <!-- 3 nút chọn nhanh thật -->
            <div class="grid grid-cols-3 gap-1.5 text-[8.5px] text-center">
              <span class="py-1 rounded-lg border ${!pickedQuick45 ? 'bg-[#ffc72c] border-amber-400 font-black text-gray-950' : 'bg-gray-50 border-gray-200 font-bold text-gray-600'}">⚡ Sau 30 phút</span>
              <span class="py-1 rounded-lg border ${pickedQuick45 ? 'bg-[#ffc72c] border-amber-400 font-black text-gray-950 shadow-xs' : 'bg-gray-50 border-gray-200 font-bold text-gray-600'}">+45 phút</span>
              <span class="py-1 rounded-lg border bg-gray-50 border-gray-200 font-bold text-gray-600">+1 tiếng</span>
            </div>

            <!-- Vòng cuộn 2 cột Giờ : Phút chuẩn -->
            <div class="rounded-xl border border-gray-200 bg-gray-50 p-1.5 text-center space-y-0.5">
              <div class="grid grid-cols-2 text-[8.5px] text-gray-400 font-bold">
                <span>17 giờ</span>
                <span>${pickedQuick45 ? '40 phút' : '25 phút'}</span>
              </div>
              <div class="grid grid-cols-2 items-center bg-red-50 border-y border-[#d71920]/30 rounded-lg py-1 font-black text-xs text-[#d71920] relative">
                <span>18 giờ</span>
                <span class="absolute left-1/2 -translate-x-1/2">:</span>
                <span>${pickedQuick45 ? '45 phút' : '30 phút'}</span>
              </div>
              <div class="grid grid-cols-2 text-[8.5px] text-gray-400 font-bold">
                <span>19 giờ</span>
                <span>${pickedQuick45 ? '50 phút' : '35 phút'}</span>
              </div>
            </div>

            <div class="text-[8px] text-center bg-amber-50 border border-amber-200 text-amber-950 font-semibold py-1 px-2 rounded-lg">
              ⏱ Khung giờ hoạt động <b>09:00 – 21:00</b> (chuẩn bị đơn <b>ít nhất 30 phút</b>)
            </div>

            <div class="${confirmedTime ? 'bg-emerald-600' : 'bg-[#d71920]'} text-white font-extrabold text-[9.5px] py-1.5 rounded-xl text-center flex items-center justify-center gap-1 transition-colors">
              ${IconCheck('w-3 h-3')}
              <span>${confirmedTime ? 'Đã lưu giờ nhận: 18:45 hôm nay!' : `Xác nhận: 18:${pickedQuick45 ? '45' : '30'} hôm nay`}</span>
            </div>
          </div>
        </div>
      </div>
    `);
  }

  // ==================== BƯỚC 6: ĐIỀN FORM HỌ + TÊN TÁCH ĐÔI, SĐT & ĐỊA CHỈ THẬT ====================
  if (sceneIdx === 5) {
    const stepName = phase >= 1;
    const stepAddr = phase >= 2;

    return wrapMiniBrowserFrame(`
      <div class="p-2.5 bg-white space-y-2">
        <div class="p-2.5 rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-[9.5px] font-black text-gray-900 uppercase">🛵 Thông tin Giao Tận Nơi</span>
            <span class="text-[8px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">0đ Freeship</span>
          </div>

          <!-- Lưu ý 30 phút thật -->
          <div class="p-1.5 rounded-lg bg-amber-100/70 border border-amber-300/80 text-[8px] font-bold text-amber-950">
            ⏱ Thời gian chuẩn bị đơn hàng <b>ít nhất 30 phút</b> tính từ lúc đặt thành công.
          </div>

          <!-- Hàng đôi Họ * + Tên * giống hệt CartDrawer thật -->
          <div class="grid grid-cols-2 gap-1.5">
            <div>
              <label class="block text-[8px] font-bold text-gray-700 mb-0.5">Họ (chuẩn App Jollibee) *</label>
              <div class="px-2 py-1 rounded-lg border ${stepName ? 'border-emerald-500 bg-white' : 'border-[#d71920] bg-white ring-1 ring-red-200'} text-[9.5px] font-bold text-gray-900">
                ${stepName ? 'Nguyễn Văn' : 'Nguyễn|'}
              </div>
            </div>
            <div>
              <label class="block text-[8px] font-bold text-gray-700 mb-0.5">Tên *</label>
              <div class="px-2 py-1 rounded-lg border ${stepName ? 'border-emerald-500 bg-white' : 'border-gray-300 bg-white'} text-[9.5px] font-bold text-gray-900">
                ${stepName ? 'Minh' : '<span class="text-gray-400 font-normal">VD: Minh</span>'}
              </div>
            </div>
          </div>

          <!-- SĐT + Địa chỉ chi tiết -->
          <div class="grid grid-cols-12 gap-1.5">
            <div class="col-span-5">
              <label class="block text-[8px] font-bold text-gray-700 mb-0.5">Số điện thoại (10 số) *</label>
              <div class="px-2 py-1 rounded-lg border ${stepName ? 'border-emerald-500 bg-white' : 'border-gray-300 bg-white'} text-[9.5px] font-bold text-gray-900">
                ${stepName ? '0912345678' : '<span class="text-gray-400 font-normal">09xxxxxxxx</span>'}
              </div>
            </div>
            <div class="col-span-7">
              <label class="block text-[8px] font-bold text-gray-700 mb-0.5">Địa chỉ nhận hàng chi tiết *</label>
              <div class="px-2 py-1 rounded-lg border ${stepAddr ? 'border-emerald-500 bg-white' : 'border-gray-300 bg-white'} text-[9.5px] font-bold text-gray-900 truncate">
                ${stepAddr ? '125 Cầu Giấy, P. Quan Hoa, HN' : '<span class="text-gray-400 font-normal">Số nhà, tên đường, phường...</span>'}
              </div>
            </div>
          </div>
        </div>
      </div>
    `);
  }

  // ==================== BƯỚC 7: BẢNG CHI TIẾT THANH TOÁN & MODAL ĐÃ SAO CHÉP ĐƠN THẬT ====================
  if (sceneIdx === 6) {
    const showCopiedModal = phase >= 1;
    const hoverZaloBtn = phase >= 2;

    return wrapMiniBrowserFrame(`
      ${!showCopiedModal ? `
        <div class="p-2.5 bg-white space-y-2">
          <!-- Bảng Chi Tiết Thanh Toán giống thật 100% -->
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

          <div class="w-full py-2 px-3 rounded-xl bg-[#d71920] text-white font-black text-[10.5px] shadow-md flex items-center justify-center gap-1.5 shimmer-effect">
            ${IconCopy('w-3.5 h-3.5')}
            <span>Sao Chép Đơn & Gửi Shop Đặt Ngay</span>
          </div>
        </div>
      ` : `
        <!-- Hộp thoại showOrderCopiedModal giống thật 100% -->
        <div class="bg-black/50 p-2.5">
          <div class="bg-white rounded-2xl p-3 text-center shadow-xl max-w-[290px] mx-auto space-y-2 animate-guide-pop">
            <div class="w-9 h-9 mx-auto rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              ${IconCheckCircle('w-5 h-5')}
            </div>
            <div>
              <div class="font-black text-xs text-gray-900">Đã Sao Chép Đơn Thành Công!</div>
              <p class="text-[8.5px] text-gray-600 mt-0.5">Bấm mở <b>Zalo</b> hoặc <b>Facebook</b> bên dưới, sau đó <b>Dán (Paste)</b> nội dung vừa sao chép để chốt đơn ngay nhé!</p>
            </div>
            <div class="space-y-1.5">
              <div class="py-2 px-3 rounded-xl bg-[#0068FF] text-white font-extrabold text-[10px] flex items-center justify-center gap-1.5 shadow-sm transition-transform ${hoverZaloBtn ? 'ring-3 ring-blue-300 scale-[1.03]' : ''}">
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

  // ==================== BƯỚC 8: MÔ PHỎNG ĐẦY ĐỦ DÁN TIN NHẮN & CHAT VỚI CHỦ SHOP TRÊN ZALO ====================
  const sentOrder = phase >= 1;
  const shopConfirmed = phase >= 2;

  return wrapMiniBrowserFrame(
    `
    <div class="bg-[#e9f1ff] flex flex-col justify-between min-h-[224px]">
      <!-- Thanh tiêu đề Zalo thật -->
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

      <!-- Nội dung hội thoại chi tiết -->
      <div class="p-2 space-y-1.5 flex-1 flex flex-col justify-center">
        ${!sentOrder ? `
          <div class="mx-auto px-3 py-2 rounded-xl bg-white border border-blue-200 text-center space-y-1 shadow-xs animate-guide-pop">
            <div class="text-[9.5px] font-black text-[#0068FF]">📋 Đơn hàng đã nằm sẵn trong bộ nhớ tạm!</div>
            <div class="text-[8.5px] text-gray-600">Chạm giữ vào ô <b>Nhập tin nhắn</b> bên dưới → chọn <b>"Dán (Paste)"</b> rồi bấm <b>Gửi ➤</b></div>
          </div>
        ` : `
          <!-- Tin nhắn đơn hàng chuẩn formatOrderText khách gửi -->
          <div class="self-end max-w-[90%] bg-[#d5e9ff] border border-blue-300 text-gray-900 rounded-2xl rounded-br-xs px-2.5 py-1.5 text-[8.5px] leading-snug shadow-xs animate-guide-pop">
            <div class="font-black text-[#0052cc]">🍗 ĐƠN ĐẶT HỘ JOLLIBEE (Giao tận nơi)</div>
            <div>• Họ: <b>Nguyễn Văn</b> | Tên: <b>Minh</b> - <b>0912345678</b></div>
            <div>• Đ/C: 125 Cầu Giấy, P. Quan Hoa, HN</div>
            <div>• 1. Cặp Đôi Ăn Ý x2 (Gà Sốt Cay, Mì Lớn) → 314.000đ</div>
            <div class="font-black text-[#d71920] mt-0.5">👉 THỰC TRẢ: 269.000đ (Đã giảm -45k + Freeship)</div>
          </div>
        `}

        ${sentOrder && !shopConfirmed ? `
          <div class="self-start bg-white border border-gray-200 rounded-2xl rounded-bl-xs px-2.5 py-1 inline-flex items-center gap-1 shadow-xs animate-guide-pop">
            <span class="text-[8.5px] font-bold text-gray-500">Chủ shop đang kiểm tra chi nhánh</span>
            <span class="w-1.5 h-1.5 rounded-full bg-[#0068FF] guide-typing-dot"></span>
            <span class="w-1.5 h-1.5 rounded-full bg-[#0068FF] guide-typing-dot"></span>
            <span class="w-1.5 h-1.5 rounded-full bg-[#0068FF] guide-typing-dot"></span>
          </div>
        ` : ''}

        ${shopConfirmed ? `
          <div class="self-start max-w-[92%] bg-white border border-emerald-300 text-gray-900 rounded-2xl rounded-bl-xs px-2.5 py-1.5 text-[8.5px] leading-snug shadow-sm animate-guide-pop space-y-0.5">
            <div class="font-black text-emerald-700 flex items-center gap-1">${IconSparkles('w-3 h-3 text-amber-500')} longbtran.shop phản hồi ngay:</div>
            <div>Dạ shop nhận đơn <b>269.000đ</b> của anh Minh rồi ạ! Chi nhánh Jollibee Cầu Giấy còn đủ món nóng giòn nhé ạ.</div>
            <div class="text-emerald-800 font-bold">✓ Shop lên đơn ngay — khoảng 30 phút shipper Jollibee giao tận tay anh nhé! ❤️</div>
          </div>
        ` : ''}
      </div>

      <!-- Ô nhập chat Zalo dưới đáy -->
      <div class="bg-white px-2.5 py-1.5 border-t border-blue-100 flex items-center justify-between gap-2">
        <div class="flex-1 text-[9px] truncate ${!sentOrder ? 'bg-blue-50 text-[#0052cc] font-extrabold px-2 py-0.5 rounded border border-blue-300' : 'text-gray-400'}">
          ${!sentOrder ? '📋 Dán: === ĐƠN ĐẶT HỘ JOLLIBEE === (269.000đ)...' : 'Nhập tin nhắn...'}
        </div>
        <span class="bg-[#0068FF] text-white text-[9.5px] font-black px-2.5 py-1 rounded-lg">Gửi ➤</span>
      </div>
    </div>
  `,
    `zalo.me/${displayPhone}`
  );
}

/**
 * Tọa độ mũi nhọn con trỏ (left %, top %) & nhãn hành động cho từng Cảnh (0..7) x Nhịp (0..2)
 */
function getSceneCursorState(sceneIdx, phase) {
  const states = [
    // Bước 1: Thanh tìm kiếm -> Gõ từ khóa -> Trỏ vào nút Tùy Chỉnh Combo
    [
      { left: '26%', top: '31%', label: 'Tìm món không dấu' },
      { left: '34%', top: '31%', label: 'Gõ: "cap doi"' },
      { left: '74%', top: '85%', label: 'Bấm: Tùy Chỉnh Combo' }
    ],
    // Bước 2: Mở chọn Gà -> Tích chọn Gà Sốt Cay -> Bấm Thêm Vào Giỏ
    [
      { left: '62%', top: '43%', label: 'Xem vị gà' },
      { left: '76%', top: '53%', label: 'Chọn: Gà Sốt Cay (+2k)' },
      { left: '76%', top: '87%', label: 'Bấm: + Thêm Vào Giỏ' }
    ],
    // Bước 3: Thêm món thứ 2 -> Đủ 200k Freeship -> Bấm Xem Giỏ & Chốt Đơn
    [
      { left: '68%', top: '61%', label: 'Gom thêm đủ 200k' },
      { left: '36%', top: '84%', label: 'Mở khóa FREESHIP!' },
      { left: '76%', top: '84%', label: 'Bấm: Xem Giỏ & Chốt Đơn' }
    ],
    // Bước 4: Khung chọn hình thức -> Chạm Giao Tận Nơi -> Xem nút Đổi món
    [
      { left: '26%', top: '48%', label: 'Chọn cách nhận đơn' },
      { left: '26%', top: '48%', label: '✓ Giao Tận Nơi' },
      { left: '46%', top: '84%', label: 'Có thể Đổi món tại chỗ' }
    ],
    // Bước 5: Vòng cuộn giờ -> Bấm +45 phút -> Xác nhận giờ nhận
    [
      { left: '50%', top: '31%', label: 'Chọn nhanh +45 phút' },
      { left: '50%', top: '54%', label: 'Cuộn giờ 09:00–21:00' },
      { left: '52%', top: '85%', label: 'Xác nhận giờ nhận' }
    ],
    // Bước 6: Điền Họ & Tên tách 2 ô -> Điền SĐT & Địa chỉ chi tiết
    [
      { left: '24%', top: '56%', label: 'Điền ô Họ *' },
      { left: '62%', top: '56%', label: 'Điền Tên * & SĐT *' },
      { left: '58%', top: '82%', label: 'Nhập địa chỉ chi tiết' }
    ],
    // Bước 7: Xem thực trả -> Bấm Sao Chép Đơn -> Bấm Mở Zalo Shop
    [
      { left: '52%', top: '84%', label: 'Bấm: Sao Chép Đơn' },
      { left: '48%', top: '66%', label: 'Bấm: Mở Zalo Shop' },
      { left: '48%', top: '66%', label: 'Chuyển sang Zalo...' }
    ],
    // Bước 8: Dán & Gửi ở ô chat Zalo -> Đơn gửi đi -> Chủ shop xác nhận
    [
      { left: '84%', top: '89%', label: 'Dán (Paste) & Bấm Gửi' },
      { left: '76%', top: '42%', label: 'Đã gửi đơn sang Zalo!' },
      { left: '78%', top: '72%', label: 'Shop nhận đơn ngay!' }
    ]
  ];
  return states[sceneIdx]?.[phase] || { left: '50%', top: '50%', label: '' };
}

export class GuideVideoPlayer {
  constructor(rootEl, config = {}, { onStartLiveTour = null } = {}) {
    this.rootEl = rootEl;
    this.config = config || {};
    this.onStartLiveTour = onStartLiveTour;
    this.sceneIdx = 0;
    this.phase = 0;
    this.isPlaying = true;
    this.sceneElapsedMs = 0;
    this._rafId = null;
    this._lastTs = null;
    this._rippleTimer = null;
  }

  static buildShellHtml(config = {}) {
    const first = GUIDE_VIDEO_SCENES[0];
    const firstCursor = getSceneCursorState(0, 0);

    const progressSegmentsHtml = GUIDE_VIDEO_SCENES.map(
      (_, idx) => `
        <div class="h-1.5 flex-1 rounded-full bg-white/20 overflow-hidden">
          <div data-guide-progress="${idx}" class="h-full bg-gradient-to-r from-[#ffc72c] to-amber-300 rounded-full transition-none" style="width: ${idx === 0 ? '6%' : '0%'};"></div>
        </div>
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
      <div id="guide-coded-video-player" class="rounded-2xl overflow-hidden border border-gray-200 shadow-md bg-slate-950 text-white">
        <!-- Thanh điều khiển trình phát Video -->
        <div class="px-3 py-2 bg-gradient-to-r from-slate-900 via-[#2a0c10] to-slate-900 border-b border-white/10 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="inline-flex items-center gap-1 bg-[#d71920] text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0">
              <span class="w-1.5 h-1.5 rounded-full bg-[#ffc72c] animate-pulse"></span> Video Chi Tiết
            </span>
            <span id="guide-player-badge" class="text-[11px] font-extrabold text-amber-200 truncate">
              ${escapeHtml(first.badge)}
            </span>
          </div>

          <div class="flex items-center gap-1.5 flex-shrink-0">
            <button type="button" id="guide-player-toggle" aria-label="Tạm dừng hoặc phát tiếp video hướng dẫn"
              class="h-7 px-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[10px] font-extrabold flex items-center gap-1 transition active:scale-95">
              ${IconPause('w-3 h-3')}
              <span id="guide-player-toggle-label">Tạm dừng</span>
            </button>
            <button type="button" id="guide-player-replay" aria-label="Xem lại từ Bước 1" title="Xem lại từ đầu"
              class="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-amber-300 flex items-center justify-center transition active:scale-95">
              ${IconRotateCcw('w-3.5 h-3.5')}
            </button>
          </div>
        </div>

        <!-- Thanh tiến trình 8 chương (Story Timeline) -->
        <div class="px-3 pt-2 bg-slate-900/95 flex items-center gap-1" aria-hidden="true">
          ${progressSegmentsHtml}
        </div>

        <!-- Khung hình Sân khấu tái hiện Giao diện chính thực tế -->
        <div class="relative px-2.5 sm:px-3.5 py-3 bg-gradient-to-br from-slate-900 via-[#1b1220] to-slate-900 min-h-[268px] sm:min-h-[284px] flex items-center justify-center overflow-hidden">
          <div class="pointer-events-none absolute -top-10 -left-10 w-36 h-36 rounded-full bg-[#d71920]/20 blur-2xl" aria-hidden="true"></div>
          <div class="pointer-events-none absolute -bottom-10 -right-10 w-36 h-36 rounded-full bg-[#ffc72c]/15 blur-2xl" aria-hidden="true"></div>

          <div id="guide-player-stage" class="relative z-10 w-full max-w-[440px]">
            ${buildDetailedSceneHtml(0, 0, config)}
          </div>

          <!-- Con trỏ chuột mũi tên sắc nét (mũi nhọn tại đúng left/top, không che chữ) -->
          <div id="guide-virtual-cursor" aria-hidden="true"
            class="guide-virtual-cursor pointer-events-none absolute z-20"
            style="left: ${firstCursor.left}; top: ${firstCursor.top};">
            <span id="guide-cursor-ripple" class="pointer-events-none absolute left-1 top-1 w-8 h-8 rounded-full border-2 border-[#ffc72c] bg-[#ffc72c]/30 opacity-0"></span>
            ${buildSleekCursorSvg(firstCursor.label)}
          </div>
        </div>

        <!-- Hộp thuyết minh chi tiết + Nút nhảy bước & Nút Chỉ dẫn trực tiếp trên màn hình chính -->
        <div class="p-3.5 bg-gradient-to-r from-amber-50 via-white to-red-50/40 text-gray-900 border-t border-amber-200/80 space-y-2.5">
          <div class="flex items-start gap-2.5">
            <span id="guide-caption-step-num"
              class="w-7 h-7 rounded-xl bg-[#d71920] text-white font-black text-xs flex items-center justify-center flex-shrink-0 shadow-xs mt-0.5">
              1
            </span>
            <div class="min-w-0 flex-1">
              <h4 id="guide-caption-title" class="font-black text-xs sm:text-sm text-gray-950 leading-snug">
                ${escapeHtml(first.title)}
              </h4>
              <p id="guide-caption-desc" class="text-[11px] sm:text-xs text-gray-700 mt-0.5 leading-relaxed">
                ${escapeHtml(first.desc)}
              </p>
            </div>
          </div>

          <!-- Hàng nút 8 chương -->
          <div id="guide-steps-strip" class="mouse-drag-scroll pt-0.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Chọn bước trong video hướng dẫn">
            ${stepPillsHtml}
          </div>

          <!-- Nút kích hoạt Tour thực hành ngay trên giao diện chính thật của trang -->
          <button type="button" id="btn-start-live-tour"
            class="w-full py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-[#ffc72c] text-gray-950 border border-amber-300 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95">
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

    this._stageEl = this.rootEl.querySelector('#guide-player-stage');
    this._badgeEl = this.rootEl.querySelector('#guide-player-badge');
    this._stepNumEl = this.rootEl.querySelector('#guide-caption-step-num');
    this._titleEl = this.rootEl.querySelector('#guide-caption-title');
    this._descEl = this.rootEl.querySelector('#guide-caption-desc');
    this._cursorEl = this.rootEl.querySelector('#guide-virtual-cursor');
    this._cursorPillEl = this.rootEl.querySelector('#guide-cursor-action-pill');
    this._rippleEl = this.rootEl.querySelector('#guide-cursor-ripple');
    this._toggleBtn = this.rootEl.querySelector('#guide-player-toggle');
    const stepsStrip = this.rootEl.querySelector('#guide-steps-strip');
    if (stepsStrip) {
      bindMouseDragScroll(stepsStrip);
    }

    this._toggleBtn?.addEventListener('click', () => {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play();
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

      this._stepBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset?.guideStep || 0);
          this.goToScene(idx, true);
        });
      });
    } else {
      this._progressBars = [];
      this._stepBtns = [];
    }

    this._renderCurrentSceneAndPhase(true);
    this.play();
    return this;
  }

  _triggerTapEffect() {
    if (!this._cursorEl || !this._rippleEl) return;
    this._cursorEl.classList?.add('is-pressing');
    this._rippleEl.classList?.remove('animate-guide-ripple');
    void this._rippleEl.offsetWidth;
    this._rippleEl.classList?.add('animate-guide-ripple');

    clearTimeout(this._rippleTimer);
    this._rippleTimer = setTimeout(() => {
      this._cursorEl?.classList?.remove('is-pressing');
    }, 180);
  }

  _renderCurrentSceneAndPhase(triggerTap = false) {
    const scene = GUIDE_VIDEO_SCENES[this.sceneIdx] || GUIDE_VIDEO_SCENES[0];
    const cursorState = getSceneCursorState(this.sceneIdx, this.phase);

    if (this._stageEl) {
      this._stageEl.innerHTML = buildDetailedSceneHtml(this.sceneIdx, this.phase, this.config);
    }
    if (this._badgeEl) this._badgeEl.textContent = scene.badge;
    if (this._stepNumEl) this._stepNumEl.textContent = String(scene.step);
    if (this._titleEl) this._titleEl.textContent = scene.title;
    if (this._descEl) this._descEl.textContent = scene.desc;

    if (this._cursorEl && this._cursorEl.style) {
      this._cursorEl.style.left = cursorState.left;
      this._cursorEl.style.top = cursorState.top;
      // Tự lật nhãn sang trái khi con trỏ tiến sát mép phải sân khấu (> 62%) để không bao giờ tràn khung
      if (this._cursorPillEl) {
        this._cursorPillEl.textContent = cursorState.label || '';
        const pctX = parseFloat(cursorState.left) || 50;
        this._cursorPillEl.className = `${
          cursorState.label ? 'opacity-100' : 'opacity-0'
        } absolute top-4 ${
          pctX > 62 ? 'right-4' : 'left-5'
        } bg-slate-950/95 text-[#ffc72c] border border-amber-400/50 text-[9.5px] font-black px-2 py-0.5 rounded-full shadow-lg whitespace-nowrap transition-opacity duration-150`;
      }
    }

    if (triggerTap) {
      this._triggerTapEffect();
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

    this._syncProgressBars();
  }

  _syncProgressBars() {
    if (!Array.isArray(this._progressBars)) return;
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

  _syncPlayButtonUI() {
    if (!this._toggleBtn) return;
    this._toggleBtn.innerHTML = this.isPlaying
      ? `${IconPause('w-3 h-3')}<span id="guide-player-toggle-label">Tạm dừng</span>`
      : `${IconPlaySolid('w-3 h-3 text-[#ffc72c]')}<span id="guide-player-toggle-label">Phát tiếp</span>`;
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
      const dt = Math.min(100, Math.max(0, ts - this._lastTs));
      this._lastTs = ts;
      this.sceneElapsedMs += dt;

      // Mỗi cảnh 7.2s chia làm 3 nhịp thao tác: 0s..2.1s (pha 0), 2.1s..4.4s (pha 1), 4.4s..7.2s (pha 2)
      const nextPhase = this.sceneElapsedMs >= 4400 ? 2 : (this.sceneElapsedMs >= 2100 ? 1 : 0);
      if (nextPhase !== this.phase) {
        this.phase = nextPhase;
        this._renderCurrentSceneAndPhase(true);
      } else {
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
    if (this._rafId && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this._syncPlayButtonUI();
  }

  destroy() {
    this.pause();
    clearTimeout(this._rippleTimer);
  }
}

/**
 * Chế độ Thực Hành Chỉ Dẫn Trực Tiếp Trên Giao Diện Chính (Spotlight Coachmark + Con trỏ mũi tên di chuyển tới từng nút thật!)
 */
export function startLiveMainPageTour(config = {}) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;

  const existing = typeof document.getElementById === 'function' ? document.getElementById('live-page-tour-overlay') : null;
  if (existing) {
    unregisterOpenModal('live-page-tour');
    existing.remove();
  }

  const displayPhone = escapeHtml(config?.hotline || '0985194873');

  const steps = [
    {
      selector: '#menu-search-input',
      title: 'Bước 1/5: Thanh Tìm Kiếm Thông Minh',
      desc: 'Gõ tên món có dấu hoặc không dấu (VD: "ga gion", "mi y", "cap doi") để lọc món trong tích tắc.',
      cursorLabel: 'Gõ tìm món tại đây'
    },
    {
      selector: '#category-tabs',
      title: 'Bước 2/5: Thanh Danh Mục Trượt Mượt',
      desc: 'Chạm vào từng danh mục để lướt thẳng tới khu vực món ăn tương ứng.',
      cursorLabel: 'Chạm chọn danh mục'
    },
    {
      selector: '.product-card .btn-select-product',
      title: 'Bước 3/5: Tùy Chỉnh Combo & Thêm Món',
      desc: 'Bấm nút vàng "Tùy Chỉnh Combo" để đổi vị gà giòn/sốt cay, nước uống hoặc bấm "+ Thêm Ngay" với món lẻ. Đơn từ 100k tự giảm 15k!',
      cursorLabel: 'Bấm chọn vị gà & nước'
    },
    {
      selector: '#btn-open-cart-drawer',
      title: 'Bước 4/5: Mở Giỏ Hàng, Điền Họ Tên & Sao Chép Đơn',
      desc: 'Khi đã chọn đủ món (từ 200k được FREESHIP!), bấm nút này để chọn Giao tận nơi / Ăn tại quán, điền Họ, Tên, SĐT rồi bấm Sao Chép Đơn.',
      cursorLabel: 'Mở giỏ & chốt đơn'
    },
    {
      selector: '#header-zalo-btn',
      title: `Bước 5/5: Mở Zalo (${displayPhone}) / Facebook Dán Gửi Shop`,
      desc: 'Sau khi sao chép đơn, bấm vào nút Zalo hoặc Facebook ở đây rồi Dán (Paste) tin nhắn gửi cho shop xác nhận lên đơn nóng giòn ngay!',
      cursorLabel: 'Mở Zalo gửi đơn'
    }
  ];

  let currentIdx = 0;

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
      ${buildSleekCursorSvg('Bấm vào đây')}
    </div>

    <div id="live-tour-card" class="fixed z-[196] left-3 right-3 sm:left-auto sm:right-6 bottom-24 sm:bottom-28 sm:w-96 bg-white rounded-3xl p-4 shadow-2xl border-2 border-amber-300 space-y-3 animate-guide-pop">
      <div class="flex items-center justify-between gap-2">
        <span id="live-tour-step-badge" class="bg-[#d71920] text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">
          Hướng dẫn thực tế • 1/${steps.length}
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
    if (cursorEl && cursorEl.style) {
      const cx = Math.min(viewW - 140, Math.max(20, r.left + Math.min(r.width * 0.65, 180)));
      const cy = Math.min(viewH - 60, Math.max(20, r.top + r.height * 0.62));
      cursorEl.style.left = `${cx}px`;
      cursorEl.style.top = `${cy}px`;
      const pill = cursorEl.querySelector?.('#guide-cursor-action-pill');
      if (pill) pill.textContent = step.cursorLabel;
    }
    // Đặt hộp thoại hướng dẫn ở nửa trên màn hình nếu mục tiêu đang nằm ở đáy (như thanh giỏ hàng)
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

    if (badgeEl) badgeEl.textContent = `Hướng dẫn thực tế • ${currentIdx + 1}/${steps.length}`;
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
    setTimeout(applyTargetRect, 340);
  };

  let isClosed = false;
  const closeTour = () => {
    if (isClosed) return;
    isClosed = true;
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('resize', applyTargetRect);
      window.removeEventListener('scroll', applyTargetRect);
    }
    unregisterOpenModal('live-page-tour');
    overlay.remove?.();
  };

  // Không khóa cuộn trang để các bước tour có thể tự cuộn mượt tới phần tử thật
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
