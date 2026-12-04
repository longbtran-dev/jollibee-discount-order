/**
 * Trình phát Video Hướng Dẫn Đặt Đơn Bằng Code (Interactive Motion Guide Video Player)
 * Mô phỏng trực quan, sinh động 100% quy trình 5 bước từ duyệt web tới gửi tin nhắn Zalo/Messenger cho chủ shop:
 *  - Bước 1: Chọn món & Tùy chỉnh vị gà/nước trong Combo (Giảm 15k mỗi 100k)
 *  - Bước 2: Mở Giỏ hàng & Chọn hình thức Giao Tận Nơi / Ăn Tại Quán (hẹn giờ 09:00–21:00)
 *  - Bước 3: Điền Họ, Tên (tách 2 ô chuẩn App Jollibee), SĐT & Địa chỉ nhận hàng + Xem báo giá minh bạch
 *  - Bước 4: Bấm "Sao Chép Đơn & Gửi Shop Đặt Ngay" (Tự động copy đơn vào bộ nhớ tạm)
 *  - Bước 5: Mô phỏng mở Zalo (0985194873) / Messenger -> Dán (Paste) gửi đơn & Shop xác nhận lên đơn nóng giòn!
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
  IconZalo,
  IconFacebook
} from '../icons.js';

const SCENE_DURATION_MS = 6500;

export const GUIDE_VIDEO_SCENES = [
  {
    step: 1,
    shortLabel: '1. Chọn món',
    badge: 'Bước 1/5 • Chọn món & Tùy chỉnh',
    title: 'Chọn món lẻ hoặc bấm "Tùy Chỉnh Combo" theo sở thích',
    desc: 'Bạn tự do chọn vị gà (Giòn Vui Vẻ / Sốt Cay), đổi nước ngọt, upsize khoai. Gom đơn từ 100k tự động giảm ngay 15.000đ (từ 200k giảm 30.000đ + Freeship)!'
  },
  {
    step: 2,
    shortLabel: '2. Giỏ & Hình thức',
    badge: 'Bước 2/5 • Mở giỏ & Chọn cách nhận',
    title: 'Bấm "Xem Giỏ & Chốt Đơn" → Chọn Giao Tận Nơi hoặc Ăn Tại Quán',
    desc: 'Giao tận nơi được Freeship cho đơn gốc từ 200k (dưới 200k ship chỉ 10k). Nếu chọn Ăn tại quán (0đ ship), bạn cuộn chọn giờ nhận từ 09:00–21:00 (chuẩn bị tối thiểu 30 phút).'
  },
  {
    step: 3,
    shortLabel: '3. Điền thông tin',
    badge: 'Bước 3/5 • Điền Họ Tên & Kiểm tra giá',
    title: 'Điền ô Họ, Tên, SĐT & kiểm tra số tiền thực trả minh bạch',
    desc: 'Điền tách riêng ô Họ và Tên (đúng chuẩn App Jollibee), SĐT 10 số và Địa chỉ giao hàng. Hệ thống tính sẵn Giá gốc, Chiết khấu (-15k/100k) và Tổng thực trả rõ ràng.'
  },
  {
    step: 4,
    shortLabel: '4. Sao chép đơn',
    badge: 'Bước 4/5 • Sao chép đơn 1 chạm',
    title: 'Bấm nút đỏ "Sao Chép Đơn & Gửi Shop Đặt Ngay"',
    desc: 'Toàn bộ danh sách món, tùy chọn vị gà/nước, thông tin nhận hàng và giá ưu đãi sẽ tự động được chép sẵn vào bộ nhớ tạm — sau đó bạn bấm mở Zalo hoặc Facebook của shop.'
  },
  {
    step: 5,
    shortLabel: '5. Gửi Zalo/FB',
    badge: 'Bước 5/5 • Dán gửi Shop xác nhận',
    title: 'Nhấn giữ "Dán (Paste)" vào khung chat Zalo / Messenger & Bấm Gửi!',
    desc: 'Trong khung chat Zalo (0985194873) hoặc Facebook của shop, bạn chỉ cần Dán tin nhắn vừa sao chép và gửi đi — chủ shop sẽ phản hồi xác nhận và đặt đơn nóng giòn ngay!'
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

function IconHandPointer() {
  return `
    <div class="relative flex items-center justify-center">
      <div class="w-7 h-7 rounded-full bg-white/95 border-2 border-[#d71920] shadow-[0_4px_14px_rgba(215,25,32,0.45)] flex items-center justify-center text-[#d71920]">
        <svg aria-hidden="true" focusable="false" class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 11.24V7.5a2.5 2.5 0 0 1 5 0v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.37-.08-.76.04-1.03.31-.43.44-.43 1.14 0 1.58l4.01 4.01c.47.47 1.1.73 1.77.73h6.1c1.1 0 2.03-.83 2.15-1.93l.44-4.07c.1-.89-.4-1.74-1.17-2.28z"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * Dựng HTML minh họa cho từng pha (phase 0 -> 1 -> 2) bên trong từng Cảnh (0..4)
 */
function buildSceneStageHtml(sceneIdx, phase, config = {}) {
  const displayPhone = escapeHtml(config.hotline || '0985194873');

  // ==================== CẢNH 1: DUYỆT MENU & TÙY CHỈNH COMBO ====================
  if (sceneIdx === 0) {
    const showComboSheet = phase >= 1;
    const addedToCart = phase >= 2;
    return `
      <div class="w-full h-full flex flex-col justify-between gap-2 text-left select-none">
        <!-- Mini App Top Bar -->
        <div class="flex items-center justify-between bg-[#d71920] text-white px-3 py-1.5 rounded-xl shadow-xs">
          <span class="font-black text-[11px] flex items-center gap-1">
            ${IconFlame('w-3.5 h-3.5 text-[#ffc72c]')} longbtran.shop
          </span>
          <span class="bg-[#ffc72c] text-gray-950 text-[9px] font-black px-1.5 py-0.5 rounded-full">-15K / 100K</span>
        </div>

        ${!showComboSheet ? `
          <!-- Thẻ món Cặp Đôi Ăn Ý -->
          <div class="bg-white rounded-2xl p-2.5 border-2 border-amber-300 shadow-md space-y-2 animate-guide-pop">
            <div class="flex items-start gap-2.5">
              <div class="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-xl flex-shrink-0">🍗</div>
              <div class="flex-1 min-w-0">
                <span class="inline-block bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase">Bán chạy #1</span>
                <div class="font-black text-xs text-gray-900 mt-0.5">Combo Cặp Đôi Ăn Ý (x2 phần)</div>
                <div class="flex items-baseline gap-1.5 mt-0.5">
                  <span class="text-[10px] text-gray-400 line-through font-bold">290.000đ</span>
                  <span class="text-xs font-black text-[#d71920]">Chỉ còn: 260.000đ</span>
                  <span class="text-[9px] font-black text-emerald-700 bg-emerald-50 px-1 rounded">Tiết kiệm -30k</span>
                </div>
              </div>
            </div>
            <div class="flex items-center justify-between pt-1.5 border-t border-gray-100">
              <span class="text-[10px] text-gray-500 font-bold">Chọn vị gà & nước uống</span>
              <span class="bg-[#ffc72c] text-gray-950 font-black text-[10px] px-2.5 py-1 rounded-lg border border-amber-400 shadow-xs">
                ⚙ Tùy Chỉnh Combo
              </span>
            </div>
          </div>
        ` : `
          <!-- Bảng chọn vị gà & nước trong Combo -->
          <div class="bg-white rounded-2xl p-2.5 border border-amber-200 shadow-md space-y-1.5 animate-guide-pop">
            <div class="flex items-center justify-between text-[10px] font-black text-gray-900 bg-amber-100/80 px-2 py-1 rounded-lg">
              <span>🍗 TÙY CHỈNH VỊ GÀ & NƯỚC UỐNG</span>
              <span class="text-[#d71920]">Đã chọn ✓</span>
            </div>
            <div class="grid grid-cols-2 gap-1.5 text-[10px]">
              <div class="p-1.5 rounded-lg bg-red-50 border border-[#d71920]/40 font-extrabold text-gray-900 flex items-center justify-between">
                <span>🌶️ Gà Sốt Cay</span>
                <span class="w-3.5 h-3.5 rounded-full bg-[#d71920] text-white flex items-center justify-center">${IconCheck('w-2.5 h-2.5')}</span>
              </div>
              <div class="p-1.5 rounded-lg bg-red-50 border border-[#d71920]/40 font-extrabold text-gray-900 flex items-center justify-between">
                <span>🥤 2 Pepsi Vừa</span>
                <span class="w-3.5 h-3.5 rounded-full bg-[#d71920] text-white flex items-center justify-center">${IconCheck('w-2.5 h-2.5')}</span>
              </div>
            </div>
            <div class="flex items-center justify-between pt-1">
              <span class="text-[10px] font-bold text-emerald-700">🎉 Đủ mốc giảm 30k + Freeship!</span>
              <span class="${addedToCart ? 'bg-emerald-600' : 'bg-[#d71920]'} text-white font-black text-[10px] px-2.5 py-1 rounded-lg shadow-xs transition-colors">
                ${addedToCart ? '✓ Đã thêm vào giỏ!' : '+ Thêm Vào Giỏ'}
              </span>
            </div>
          </div>
        `}

        <!-- Mini Floating Cart Bar -->
        <div class="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-xl border border-gray-200 shadow-sm">
          <div class="flex items-center gap-2">
            <div class="relative w-7 h-7 rounded-lg bg-[#ffc72c] text-gray-900 flex items-center justify-center">
              ${IconShoppingBag('w-3.5 h-3.5')}
              <span class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#d71920] text-white text-[9px] font-black flex items-center justify-center">${addedToCart ? '2' : '0'}</span>
            </div>
            <div>
              <div class="text-[10px] font-black text-[#d71920]">${addedToCart ? '260.000đ' : '0đ'} ${addedToCart ? '<span class="text-[9px] text-gray-400 line-through font-semibold">290.000đ</span>' : ''}</div>
              <div class="text-[9px] font-bold ${addedToCart ? 'text-emerald-700' : 'text-gray-500'}">${addedToCart ? 'Đã giảm -30.000đ • Freeship!' : 'Chưa chọn món'}</div>
            </div>
          </div>
          <span class="bg-[#d71920] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg">Xem Giỏ →</span>
        </div>
      </div>
    `;
  }

  // ==================== CẢNH 2: MỞ GIỎ HÀNG & CHỌN HÌNH THỨC NHẬN ĐƠN ====================
  if (sceneIdx === 1) {
    const pickedDelivery = phase === 1;
    const previewDinein = phase >= 2;
    return `
      <div class="w-full h-full flex flex-col justify-between gap-2 text-left select-none animate-guide-pop">
        <div class="flex items-center justify-between bg-[#d71920] text-white px-3 py-1.5 rounded-xl">
          <span class="font-extrabold text-[11px] flex items-center gap-1.5">${IconShoppingBag('w-3.5 h-3.5')} Giỏ Hàng & Ưu Đãi</span>
          <span class="text-[9px] bg-white/20 px-2 py-0.5 rounded-full font-bold">Bước quan trọng</span>
        </div>

        <div class="bg-white rounded-2xl p-2.5 border border-gray-200 shadow-md space-y-2">
          <div class="text-[10px] font-black text-gray-800 uppercase flex items-center justify-between">
            <span>👆 Chạm chọn 1 trong 2 cách nhận đơn:</span>
            <span class="text-[#d71920] text-[9px]">Bắt buộc *</span>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <!-- Thẻ Giao Tận Nơi -->
            <div class="p-2 rounded-xl border-2 transition-all ${pickedDelivery ? 'border-[#d71920] bg-red-50/80 shadow-xs scale-[1.02]' : 'border-gray-200 bg-gray-50/70'}">
              <div class="flex items-center gap-1.5 font-black text-[11px] ${pickedDelivery ? 'text-[#d71920]' : 'text-gray-800'}">
                ${IconBike('w-4 h-4')}
                <span>Giao Tận Nơi</span>
              </div>
              <div class="text-[9px] text-emerald-700 font-extrabold mt-0.5">Đơn từ 200k FREESHIP</div>
              <div class="text-[9px] text-gray-500">Shipper Jollibee giao</div>
            </div>

            <!-- Thẻ Ăn Tại Quán -->
            <div class="p-2 rounded-xl border-2 transition-all ${previewDinein ? 'border-[#d71920] bg-amber-50/90 shadow-xs scale-[1.02]' : 'border-gray-200 bg-gray-50/70'}">
              <div class="flex items-center gap-1.5 font-black text-[11px] ${previewDinein ? 'text-[#d71920]' : 'text-gray-800'}">
                ${IconUtensils('w-4 h-4')}
                <span>Ăn Tại Quán</span>
              </div>
              <div class="text-[9px] text-emerald-700 font-extrabold mt-0.5">Luôn 0đ phí ship</div>
              <div class="text-[9px] text-gray-500">Hẹn giờ ra quầy nhận</div>
            </div>
          </div>

          ${previewDinein ? `
            <div class="p-2 rounded-xl bg-amber-50 border border-amber-300 flex items-center justify-between text-[10px] animate-guide-pop">
              <span class="font-bold text-amber-950 flex items-center gap-1">${IconClock('w-3.5 h-3.5 text-[#d71920]')} Vòng cuộn giờ (09:00–21:00):</span>
              <span class="bg-[#d71920] text-white font-black px-2 py-0.5 rounded-lg">18:30 hôm nay ✓</span>
            </div>
          ` : `
            <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-[10px]">
              <span class="font-extrabold text-emerald-900">🎉 Đơn 290k → Kích hoạt FREESHIP 0đ!</span>
              <span class="font-black text-emerald-700">-30.000đ</span>
            </div>
          `}
        </div>
      </div>
    `;
  }

  // ==================== CẢNH 3: ĐIỀN HỌ, TÊN, SĐT & XEM BÁO GIÁ ====================
  if (sceneIdx === 2) {
    const filledIdentity = phase >= 1;
    const filledAddress = phase >= 2;
    return `
      <div class="w-full h-full flex flex-col justify-between gap-2 text-left select-none animate-guide-pop">
        <!-- Form thông tin khách -->
        <div class="bg-white rounded-2xl p-2.5 border border-gray-200 shadow-md space-y-1.5">
          <div class="text-[10px] font-black text-gray-800 uppercase flex items-center justify-between">
            <span>📝 Thông tin nhận hàng (Chuẩn App Jollibee)</span>
            <span class="text-[9px] text-emerald-700 font-extrabold">Tự lưu lần sau</span>
          </div>

          <!-- Hàng Họ + Tên tách đôi -->
          <div class="grid grid-cols-2 gap-1.5">
            <div class="px-2 py-1.5 rounded-lg border ${filledIdentity ? 'border-emerald-400 bg-emerald-50/30' : 'border-gray-300 bg-gray-50'} text-[10px]">
              <span class="block text-[8px] text-gray-500 font-bold">Họ *</span>
              <span class="font-extrabold text-gray-900">${filledIdentity ? 'Nguyễn Văn' : 'Nhập họ...'}</span>
            </div>
            <div class="px-2 py-1.5 rounded-lg border ${filledIdentity ? 'border-emerald-400 bg-emerald-50/30' : 'border-gray-300 bg-gray-50'} text-[10px]">
              <span class="block text-[8px] text-gray-500 font-bold">Tên *</span>
              <span class="font-extrabold text-gray-900">${filledIdentity ? 'Minh' : 'Nhập tên...'}</span>
            </div>
          </div>

          <div class="grid grid-cols-12 gap-1.5">
            <div class="col-span-5 px-2 py-1.5 rounded-lg border ${filledIdentity ? 'border-emerald-400 bg-emerald-50/30' : 'border-gray-300 bg-gray-50'} text-[10px]">
              <span class="block text-[8px] text-gray-500 font-bold">Số điện thoại *</span>
              <span class="font-extrabold text-gray-900">${filledIdentity ? '0912 345 678' : '10 chữ số...'}</span>
            </div>
            <div class="col-span-7 px-2 py-1.5 rounded-lg border ${filledAddress ? 'border-emerald-400 bg-emerald-50/30' : 'border-gray-300 bg-gray-50'} text-[10px]">
              <span class="block text-[8px] text-gray-500 font-bold">Địa chỉ nhận hàng chi tiết *</span>
              <span class="font-extrabold text-gray-900 truncate block">${filledAddress ? '125 Cầu Giấy, Hà Nội' : 'Số nhà, đường, phường...'}</span>
            </div>
          </div>
        </div>

        <!-- Bảng Báo Giá Minh Bạch -->
        <div class="bg-gradient-to-r from-amber-50 to-red-50/60 rounded-2xl p-2.5 border border-amber-200 shadow-xs flex items-center justify-between">
          <div class="text-[10px] space-y-0.5">
            <div class="text-gray-600">Giá gốc Jollibee: <b class="line-through">290.000đ</b> • Ship: <b class="text-emerald-700">0đ</b></div>
            <div class="text-emerald-700 font-black">✨ Đã chiết khấu đặt hộ: -30.000đ</div>
          </div>
          <div class="text-right">
            <span class="block text-[9px] font-bold text-gray-600">Khách thực trả:</span>
            <span class="font-black text-base text-[#d71920]">260.000đ</span>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== CẢNH 4: BẤM SAO CHÉP ĐƠN 1 CHẠM ====================
  if (sceneIdx === 3) {
    const copiedPopup = phase >= 1;
    const highlightZalo = phase >= 2;
    return `
      <div class="w-full h-full flex flex-col justify-center items-center gap-2.5 text-center select-none">
        ${!copiedPopup ? `
          <div class="w-full bg-white rounded-2xl p-3.5 border border-gray-200 shadow-md space-y-2.5 animate-guide-pop">
            <div class="text-xs font-extrabold text-gray-800">Kiểm tra xong xuôi → Bấm nút chốt đơn bên dưới:</div>
            <div class="p-2 rounded-xl bg-gray-50 border border-gray-200 text-[10px] text-left font-mono text-gray-700 space-y-0.5">
              <div>🍗 Combo Cặp Đôi Ăn Ý x2 → 290.000đ</div>
              <div class="text-emerald-700 font-bold">💰 Chiết khấu: -30.000đ | Ship: 0đ (Freeship)</div>
              <div class="text-[#d71920] font-black">👉 THỰC TRẢ: 260.000đ</div>
            </div>
            <div class="w-full py-2.5 px-4 rounded-xl bg-[#d71920] text-white font-black text-xs shadow-md flex items-center justify-center gap-2 shimmer-effect">
              ${IconCopy('w-4 h-4')}
              <span>Sao Chép Đơn & Gửi Shop Đặt Ngay</span>
            </div>
          </div>
        ` : `
          <!-- Hộp thoại Đã Sao Chép Thành Công -->
          <div class="w-full bg-white rounded-2xl p-3 border-2 border-emerald-400 shadow-lg space-y-2 animate-guide-pop">
            <div class="flex items-center justify-center gap-1.5 text-emerald-700 font-black text-xs">
              ${IconCheckCircle('w-4 h-4 text-emerald-600')}
              <span>Đã Sao Chép Đơn Hàng Vào Bộ Nhớ! 🎉</span>
            </div>
            <p class="text-[10px] text-gray-600">Bây giờ bấm chọn <b>Chat Zalo</b> hoặc <b>Facebook</b> để mở cuộc trò chuyện với chủ shop:</p>
            <div class="grid grid-cols-2 gap-2 pt-0.5">
              <div class="py-2 px-2.5 rounded-xl bg-[#0068FF] text-white font-black text-[11px] flex items-center justify-center gap-1.5 shadow-sm transition-transform ${highlightZalo ? 'ring-4 ring-blue-300 scale-[1.03]' : ''}">
                ${IconZalo('w-4 h-4 rounded bg-white p-0.5')}
                <span>Zalo ${displayPhone}</span>
              </div>
              <div class="py-2 px-2.5 rounded-xl bg-[#1877F2] text-white font-black text-[11px] flex items-center justify-center gap-1.5 shadow-sm">
                ${IconFacebook('w-3.5 h-3.5')}
                <span>Nhắn Facebook</span>
              </div>
            </div>
          </div>
        `}
      </div>
    `;
  }

  // ==================== CẢNH 5: MÔ PHỎNG NHẮN TIN ZALO / MESSENGER GỬI SHOP ====================
  const sentOrderBubble = phase >= 1;
  const shopReplied = phase >= 2;
  return `
    <div class="w-full h-full flex flex-col justify-between bg-[#eef4ff] rounded-2xl border border-blue-200 overflow-hidden shadow-md text-left select-none animate-guide-pop">
      <!-- Zalo / Messenger Chat Header -->
      <div class="bg-[#0068FF] text-white px-3 py-1.5 flex items-center justify-between">
        <div class="flex items-center gap-2 min-w-0">
          ${IconZalo('w-5 h-5 rounded-md bg-white p-0.5 flex-shrink-0')}
          <div class="min-w-0">
            <div class="font-black text-[11px] truncate">longbtran.shop - Đặt Hộ Jollibee</div>
            <div class="text-[9px] text-blue-100 flex items-center gap-1">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-300 inline-block"></span> SĐT/Zalo: ${displayPhone} • Phản hồi ngay
            </div>
          </div>
        </div>
        <span class="text-[9px] font-black bg-white/20 px-2 py-0.5 rounded-full">Chat trực tiếp</span>
      </div>

      <!-- Chat Messages Body -->
      <div class="flex-1 p-2.5 space-y-2 overflow-hidden flex flex-col justify-center">
        ${!sentOrderBubble ? `
          <div class="mx-auto my-2 px-3 py-2 rounded-xl bg-white/90 border border-blue-200 text-center text-[10px] text-gray-700 font-bold shadow-xs">
            👇 Chạm vào ô tin nhắn bên dưới → Nhấn <b>"Dán (Paste)"</b> & bấm <b>Gửi</b>!
          </div>
        ` : `
          <!-- Bong bóng tin nhắn đơn hàng của Khách gửi đi -->
          <div class="self-end max-w-[88%] bg-[#d7ebff] border border-blue-300/80 text-gray-900 rounded-2xl rounded-br-sm px-2.5 py-1.5 text-[9.5px] leading-snug shadow-xs animate-guide-pop">
            <div class="font-black text-[#0052cc]">🍗 ĐƠN ĐẶT HỘ JOLLIBEE (Giao tận nơi)</div>
            <div class="text-gray-700">• KH: Nguyễn Văn Minh - 0912345678</div>
            <div class="text-gray-700">• Cặp Đôi Ăn Ý x2 (Gà Sốt Cay, Pepsi)</div>
            <div class="font-black text-[#d71920]">👉 Tổng thực trả: 260.000đ (Đã giảm 30k + Freeship)</div>
          </div>
        `}

        ${sentOrderBubble && !shopReplied ? `
          <!-- Hiệu ứng Shop đang gõ phản hồi (...) -->
          <div class="self-start bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-3 py-1.5 inline-flex items-center gap-1 shadow-xs animate-guide-pop">
            <span class="text-[9px] font-bold text-gray-500 mr-1">Shop đang trả lời</span>
            <span class="w-1.5 h-1.5 rounded-full bg-[#0068FF] guide-typing-dot"></span>
            <span class="w-1.5 h-1.5 rounded-full bg-[#0068FF] guide-typing-dot"></span>
            <span class="w-1.5 h-1.5 rounded-full bg-[#0068FF] guide-typing-dot"></span>
          </div>
        ` : ''}

        ${shopReplied ? `
          <!-- Bong bóng phản hồi xác nhận từ Chủ Shop -->
          <div class="self-start max-w-[90%] bg-white border border-emerald-300 text-gray-900 rounded-2xl rounded-bl-sm px-2.5 py-1.5 text-[9.5px] leading-snug shadow-sm animate-guide-pop">
            <div class="font-black text-emerald-700 flex items-center gap-1">
              ${IconSparkles('w-3 h-3 text-amber-500')} Chủ shop xác nhận ngay:
            </div>
            <div>Dạ shop nhận đơn <b>260.000đ</b> của mình rồi ạ! Shop lên đơn Jollibee chính hãng nóng giòn giao tới ngay nhé ❤️🍗</div>
          </div>
        ` : ''}
      </div>

      <!-- Simulated Chat Input Bar -->
      <div class="bg-white px-2.5 py-1.5 border-t border-blue-100 flex items-center justify-between gap-2">
        <span class="text-[10px] truncate flex-1 ${!sentOrderBubble ? 'text-blue-700 font-extrabold bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200' : 'text-gray-400'}">
          ${!sentOrderBubble ? '📋 [Dán nội dung đơn hàng vừa chép...]' : 'Nhập tin nhắn...'}
        </span>
        <span class="bg-[#0068FF] text-white text-[10px] font-black px-2.5 py-1 rounded-lg">Gửi ➤</span>
      </div>
    </div>
  `;
}

/**
 * Trả về tọa độ bàn tay ảo (left %, top %) ứng với từng Cảnh & Pha để khách nhìn thấy rõ điểm cần bấm
 */
function getCursorTargetPosition(sceneIdx, phase) {
  const map = [
    // Cảnh 1: Nút Tùy chỉnh Combo -> Nút + Thêm Vào Giỏ -> Thanh Giỏ hàng
    [
      { left: '78%', top: '63%' },
      { left: '80%', top: '62%' },
      { left: '84%', top: '88%' }
    ],
    // Cảnh 2: Thẻ Giao Tận Nơi -> Thẻ Giao Tận Nơi active -> Thẻ Ăn Tại Quán & Giờ nhận
    [
      { left: '28%', top: '52%' },
      { left: '28%', top: '52%' },
      { left: '73%', top: '52%' }
    ],
    // Cảnh 3: Ô Họ & Tên -> Ô Địa chỉ -> Khung thực trả 260.000đ
    [
      { left: '35%', top: '34%' },
      { left: '68%', top: '56%' },
      { left: '82%', top: '84%' }
    ],
    // Cảnh 4: Nút đỏ Sao Chép Đơn -> Nút Zalo xanh -> Nhấn mở Zalo
    [
      { left: '52%', top: '76%' },
      { left: '30%', top: '74%' },
      { left: '30%', top: '74%' }
    ],
    // Cảnh 5: Nút Dán & Gửi ở thanh chat -> Góc phải bong bóng đơn khách -> Khoảng trống cạnh phản hồi của Shop (không che chữ)
    [
      { left: '86%', top: '89%' },
      { left: '88%', top: '44%' },
      { left: '84%', top: '68%' }
    ]
  ];
  return map[sceneIdx]?.[phase] || { left: '50%', top: '50%' };
}

export class GuideVideoPlayer {
  constructor(rootEl, config = {}) {
    this.rootEl = rootEl;
    this.config = config || {};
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
    const progressSegmentsHtml = GUIDE_VIDEO_SCENES.map(
      (s, idx) => `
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
        <!-- Thanh tiêu đề trình phát Video -->
        <div class="px-3 py-2 bg-gradient-to-r from-slate-900 via-[#2a0c10] to-slate-900 border-b border-white/10 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="inline-flex items-center gap-1 bg-[#d71920] text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0">
              <span class="w-1.5 h-1.5 rounded-full bg-[#ffc72c] animate-pulse"></span> Video Mô Phỏng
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

        <!-- Thanh tiến trình 5 chương (Story Progress Bar) -->
        <div class="px-3 pt-2 bg-slate-900/95 flex items-center gap-1.5" aria-hidden="true">
          ${progressSegmentsHtml}
        </div>

        <!-- Khung hình Sân khấu Mô phỏng Thao tác (Stage) -->
        <div class="relative px-3 py-3 bg-gradient-to-br from-slate-900 via-[#1f1324] to-slate-900 min-h-[238px] sm:min-h-[252px] flex items-center justify-center overflow-hidden">
          <!-- Ánh sáng trang trí nền nhẹ -->
          <div class="pointer-events-none absolute -top-10 -left-10 w-36 h-36 rounded-full bg-[#d71920]/20 blur-2xl" aria-hidden="true"></div>
          <div class="pointer-events-none absolute -bottom-10 -right-10 w-36 h-36 rounded-full bg-[#ffc72c]/15 blur-2xl" aria-hidden="true"></div>

          <div id="guide-player-stage" class="relative z-10 w-full max-w-[400px]">
            ${buildSceneStageHtml(0, 0, config)}
          </div>

          <!-- Con trỏ bàn tay hướng dẫn trực quan + Vòng sóng chạm -->
          <div id="guide-virtual-cursor" aria-hidden="true"
            class="guide-virtual-cursor pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
            style="left: 78%; top: 63%;">
            <span id="guide-cursor-ripple" class="pointer-events-none absolute left-1/2 top-1/2 w-8 h-8 rounded-full border-2 border-[#ffc72c] bg-[#ffc72c]/30 opacity-0"></span>
            ${IconHandPointer()}
          </div>
        </div>

        <!-- Phụ đề thuyết minh chi tiết từng bước (Rõ ràng, dễ đọc cho mọi khách hàng) -->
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

          <!-- Hàng nút chọn nhanh từng bước (1..5) -->
          <div id="guide-steps-strip" class="mouse-drag-scroll pt-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Chọn bước trong video hướng dẫn">
            ${stepPillsHtml}
          </div>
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
    this._rippleEl = this.rootEl.querySelector('#guide-cursor-ripple');
    this._toggleBtn = this.rootEl.querySelector('#guide-player-toggle');
    this._toggleBtn?.addEventListener('click', () => {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    });

    const replayBtn = this.rootEl.querySelector('#guide-player-replay');
    replayBtn?.addEventListener('click', () => {
      this.goToScene(0, true);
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
    }, 200);
  }

  _renderCurrentSceneAndPhase(triggerTap = false) {
    const scene = GUIDE_VIDEO_SCENES[this.sceneIdx] || GUIDE_VIDEO_SCENES[0];

    if (this._stageEl) {
      this._stageEl.innerHTML = buildSceneStageHtml(this.sceneIdx, this.phase, this.config);
    }
    if (this._badgeEl) this._badgeEl.textContent = scene.badge;
    if (this._stepNumEl) this._stepNumEl.textContent = String(scene.step);
    if (this._titleEl) this._titleEl.textContent = scene.title;
    if (this._descEl) this._descEl.textContent = scene.desc;

    if (this._cursorEl && this._cursorEl.style) {
      const pos = getCursorTargetPosition(this.sceneIdx, this.phase);
      this._cursorEl.style.left = pos.left;
      this._cursorEl.style.top = pos.top;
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

      // Mỗi cảnh 6.5s chia làm 3 nhịp thao tác: 0s..1.8s (pha 0), 1.8s..3.8s (pha 1), 3.8s..6.5s (pha 2)
      const nextPhase = this.sceneElapsedMs >= 3800 ? 2 : (this.sceneElapsedMs >= 1800 ? 1 : 0);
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
