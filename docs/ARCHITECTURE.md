# Kiến Trúc Hệ Thống & Bản Đồ Mã Nguồn (`docs/ARCHITECTURE.md`)

Tài liệu này giúp bất kỳ lập trình viên hoặc AI Agent nào nắm bắt 100% cấu trúc mã nguồn, luồng dữ liệu và các quyết định kỹ thuật quan trọng của dự án chỉ trong 2 phút đọc, không cần dò lại từ đầu.

---

## 1. Sơ Đồ Thư Mục & Trách Nhiệm Từng Tệp

### Thư mục gốc (`/`)
| Tệp | Vai trò |
|---|---|
| `index.html` | Khung HTML chính: Top Marquee Banner chạy liên tục, Header thương hiệu + cụm nút Zalo/Facebook/Gọi, Sticky Search + Category Tabs (`#category-tabs`), thanh 3 nút Thông tin (`#info-hub-bar`), lưới thực đơn (`#menu-sections-container`), thanh giỏ hàng đáy (`#floating-cart-bar` chứa `#btn-scroll-top`) và các điểm gắn Modal. |
| `config.js` | Tệp cấu hình tập trung duy nhất cho chủ shop (`window.JOLLIBEE_CONFIG`): SĐT/Zalo/FB, bậc giảm giá, phí ship, mảng câu chữ chạy `bannerMessages`, đổi tên danh mục `categoryTitleOverrides`, sắp xếp ưu tiên `priorityProductIds`, nhãn `productBadges`, `guideVideoUrl`, `customerReviews`, `shopPolicies`, và `enableContentProtection`. |
| `vercel.json` | Cấu hình HTTP Security Headers (`X-Frame-Options: DENY`, `Content-Security-Policy` chống nhúng iframe & XSS, `HSTS`, `nosniff`, `Permissions-Policy`) và `Cache-Control` (HTML/JS/CSS/JSON luôn kiểm tra bản mới, ảnh `/images/*` lưu đệm 7 ngày). |
| `tailwind.config.js` | Cấu hình Tailwind CSS v3.4.17 quét `./index.html` và `./js/**/*.js`, định nghĩa bảng màu thương hiệu Jollibee (`#d71920`, `#ffc72c`, font `Quicksand`). |
| `AGENTS.md` / `CLAUDE.md` | Bộ quy tắc ngữ cảnh tự động nạp vào mọi AI Agent (Cursor, Antigravity, Codex, Claude Code, Copilot...). |

### Giao diện & Dữ liệu (`css/`, `data/`, `images/`, `scripts/`)
| Đường dẫn | Vai trò |
|---|---|
| `css/input.css` | Nguồn CSS đầu vào chứa `@tailwind` và các hiệu ứng tối ưu GPU 60fps: `.marquee-track` (chữ chạy liên tục không dừng khi hover), `.category-tab-indicator` (viên thuốc đỏ trượt mượt), `.skeleton-shimmer` (khung xương ánh sáng GPU), `.magic-border-beam` (viền tia sáng chạy quanh thẻ #1), quy tắc `::view-transition`, `.animate-tab-fade`, `.animate-drawer-panel`, `.animate-modal-panel`, `.shimmer-effect`. |
| `css/tailwind.min.css` | File CSS tĩnh đã biên dịch & nén từ `css/input.css` (được nhúng trực tiếp vào `index.html`, giúp tải trang tức thì không cần CDN runtime). |
| `data/menu.json` | Cơ sở dữ liệu thực đơn tĩnh gồm 8 danh mục chính thức của Jollibee Việt Nam, thông tin món lẻ và cấu trúc `option_groups` / `base_price` cho từng Combo. |
| `images/` | Toàn bộ ảnh món ăn & tùy chọn Jollibee đã nén chuẩn `.webp` siêu nhẹ (~1.9MB cho toàn bộ thực đơn) + bộ nhận diện thương hiệu `images/zalo-icon.svg`, `images/favicon.svg`, `images/apple-touch-icon.png` và ảnh bìa chia sẻ link `images/og-banner.jpg` (`1200x630`). |
| `scripts/scrape_jollibee.py` | Script Python thu thập dữ liệu thực đơn gốc từ Jollibee (đi kèm test `tests/test_scrape_jollibee.py`). |
| `scripts/prepare_menu_data.py` | Script Python chuẩn hóa dữ liệu `data/menu.json` (tính `base_price`, chuẩn hóa nhóm mặc định *Thêm món / Thêm sốt* về `0đ`). |
| `scripts/optimize_images.py` | Script Python chuyển đổi toàn bộ ảnh sang `.webp`, gộp file trùng điểm ảnh SHA-256 (giảm >94% dung lượng từ `34.2MB` còn `~1.9MB`), đồng bộ `data/menu.json` và sinh tự động `favicon.svg`, `apple-touch-icon.png`, `og-banner.jpg`. |

### Lõi JavaScript ES Modules (`js/`)
| Tệp (`js/...`) | Trách nhiệm chính |
|---|---|
| `js/app.js` | Lớp điều phối trung tâm `JollibeeApp`: tải `data/menu.json`, áp dụng `categoryTitleOverrides` / `priorityProductIds` / `productBadges`, dựng thanh Category Tabs kèm viên thuốc trượt `#category-tab-indicator`, cuộn mượt rAF (`_smoothScrollTabBarTo`, `_smoothScrollWindowTo`), ScrollSpy theo dõi danh mục đang xem, tìm kiếm không dấu, điều khiển nút `#btn-scroll-top` và gợi ý món bù mốc 1 chạm (`getUpsellSuggestions`). |
| `js/pricing.js` | Thuật toán tính tiền thuần túy (pure functions): `calculateDiscount`, `calculateShipping`, `calculateOrderTotals`. |
| `js/cart.js` | Lớp `Cart` quản lý trạng thái giỏ hàng, gộp thông minh các Combo có cùng tùy chọn, lưu/khôi phục an toàn với `localStorage` (lọc chống dữ liệu hỏng/`NaN`), hỗ trợ `updateItemOptions` (đổi món tại chỗ) và `undoLastAdd` (hoàn tác). |
| `js/order-message.js` | Định dạng văn bản đơn hàng xuất ra clipboard (`formatOrderText`), định dạng tiền tệ VNĐ (`formatCurrency`), và tạo URL mở Zalo / Messenger (`generateZaloUrl`, `generateMessengerUrl`). |
| `js/icons.js` | Bộ biểu tượng SVG nội tuyến sắc nét (Lucide-style + `IconZalo` dẫn tới `images/zalo-icon.svg` và `IconFacebook`). |
| `js/effects.js` | Hiệu ứng tương tác & chuyển cảnh 60fps: Browser View Transitions (`runViewTransition`), xuất hiện lệch nhịp lò xo (`staggerAnimateCards`), số tiền cuộn mượt kiểu Magic UI (`animateNumberTicker`), bay ảnh món vào giỏ (`flyToCart`), rung giỏ hàng (`bounceCartBadge`), và pháo hoa chúc mừng (`fireFreeshipMilestone`, `fireOrderCelebration`). |
| `js/confetti.js` | Thư viện `canvas-confetti` gọn nhẹ (~10KB, chạy trên Web Worker `blob:` không chặn luồng chính). |
| `js/mouse-drag-scroll.js` | Hỗ trợ nhấn giữ kéo chuột cuộn ngang mượt mà trên máy tính cho thanh danh mục (`bindMouseDragScroll`), tự chặn click nhầm vào nút con khi vừa kéo. |
| `js/protection.js` | Chống mở DevTools / sao chép giao diện (`initContentProtection`, `isBlockedShortcut`): chặn `F12`, `Ctrl+Shift+I/J/C/K`, `Ctrl+U`, `Ctrl+S`, kéo ảnh `dragstart` và chuột phải ngoài giao diện, nhưng giữ nguyên quyền Dán (`Paste`) trong `<input>` và `<textarea>`. |
| `js/store-features.js` | Bộ 3 tính năng thông minh 100% Client-side: xác định trạng thái giờ hoạt động `09:00 – 21:00` VN (`getStoreOperatingStatus`), mã hóa/giải mã Link chia sẻ giỏ hàng nhóm (`?cart=...`, `encodeSharedCartParam`, `decodeSharedCartParam`, `buildSharedCartUrl`) và lưu/khôi phục lịch sử 3 đơn gần nhất để Đặt lại 1 chạm (`saveRecentOrderSnapshot`, `applyRecentOrderToCart`). |
| `js/utils.js` | Các hàm tiện ích cốt lõi & A11y: `escapeHtml`, `safeImageUrl` (chặn `javascript:` URI + SVG fallback nội tuyến), `bindGlobalImageFallback` (bắt lỗi ảnh toàn cục ở pha Capture, 0 inline `onerror`), `normalizeVietnamese`, `formatDescriptionHtml`, `sanitizeVietnamesePhone` & `isValidVietnamesePhone` (chuẩn hóa tự động `+84`/dấu gạch), `triggerHaptic`, `copyToClipboard`, quản lý khóa cuộn `lockBodyScroll`/`unlockBodyScroll`, ngăn xếp LIFO Modal (`registerOpenModal`/`unregisterOpenModal`) và bẫy phím Tab theo ngăn xếp (`trapFocusInModal`). |

### Các Thành Phần Giao Diện (`js/components/`)
| Tệp (`js/components/...`) | Trách nhiệm chính |
|---|---|
| `js/components/cart-drawer.js` | Ngăn kéo Giỏ hàng & Chốt đơn (`CartDrawer`): thẻ chọn bắt buộc *Giao Tận Nơi / Ăn Tại Quán*, danh sách món (tăng/giảm/xóa/đổi món Combo), thanh tiến trình mốc giảm giá & gợi ý món bù 1 chạm, biểu mẫu thông tin khách (`Họ`, `Tên`, `SĐT`, `Địa chỉ` hoặc `Giờ nhận hôm nay`), kiểm tra hợp lệ `validateForm()` và sao chép đơn hàng. |
| `js/components/time-picker.js` | Vòng cuộn chọn giờ nhận đơn *Ăn Tại Quán* (`openTimeWheelPicker`): giới hạn đúng khung giờ hoạt động Jollibee **`09:00 – 21:00`** theo giờ Việt Nam (`Asia/Ho_Chi_Minh`), lọc sạch giờ/phút đã qua (`< max(09:00, now) + 30 phút`), hỗ trợ 3 nút chọn nhanh (`⚡ Sau 30 phút`, `+45 phút`, `+1 tiếng`), kéo chuột dọc và cuộn rAF chuẩn tâm `200px = 80 + 40 + 80`. |
| `js/components/combo-modal.js` | Hộp thoại tùy chỉnh món trong Combo (`ComboModal` & `createComboState`): chọn vị gà, nước uống, món ăn kèm, tính phụ thu tức thì và hỗ trợ nạp lại cấu hình cũ khi khách bấm *"Đổi món"* từ trong giỏ. |
| `js/components/info-modal.js` | Hộp thoại 3 tab thông tin Shop đáp ứng Điện thoại & Máy tính (`InfoModal`, `sm:max-w-2xl lg:max-w-5xl`): *Hướng Dẫn & Video* (mặc định chạy `GuideVideoPlayer` v4.3 tương tác 9 chương / 27 nhịp phụ đề + nút kích hoạt `startLiveMainPageTour`, hoặc tự nhúng YouTube / Shorts / MP4 nếu điền `guideVideoUrl`), *Feedback 5★* và *Chính Sách*. |
| `js/components/guide-video-player.js` | Bộ máy phát Video Clip Hướng Dẫn 9 Bước Cho Cả Điện Thoại & Máy Tính (`GuideVideoPlayer` v6.0, `detectDefaultGuideDevice` & `startLiveMainPageTour`): điều khiển tiến trình rAF, phụ đề 27 nhịp, con trỏ tự đo tọa độ phần tử thật, chuyển đổi mượt 60fps giữa *Bản Điện Thoại* và *Bản Máy Tính*, và chế độ Tour trực tiếp trên giao diện chính. |
| `js/components/guide-scenes-data.js` | Dữ liệu kịch bản 9 chương / 27 nhịp phụ đề (`GUIDE_VIDEO_SCENES`, `getSceneBeatMeta`) và bộ dựng cảnh HTML mô phỏng Điện thoại / Máy tính (`buildDetailedSceneHtml`, `buildSleekCursorSvg`, `buildClickSparkEffectsHtml`) tách độc lập khỏi bộ máy phát video. |
| `js/components/image-modal.js` | Hộp thoại phóng to xem chi tiết ảnh & thành phần chi tiết từng món ăn (`ImageModal`), hiển thị mức giảm tiết kiệm đối với món `>= 100k` và nút tùy chỉnh / thêm nhanh vào giỏ. |
| `js/components/ui-feedback.js` | Hệ thống thông báo nội bộ thay thế hoàn toàn hộp thoại trình duyệt: `showToast`, `showUndoToast`, `showConfirmDialog`, `showCopyFallbackModal`, và `showOrderCopiedModal` (hiện nút mở thẳng Zalo `0985194873` hoặc Facebook sau khi sao chép đơn). |

### Bộ Kiểm Thử Tự Động (`tests/`)
Chạy bằng `node --test tests/*.test.js` (không cần cài Jest/Vitest):
- `tests/pricing.test.js` — Kiểm thử công thức chiết khấu bậc 100k và ngưỡng Freeship 200k.
- `tests/menu_data.test.js` — Kiểm thử tính toàn vẹn của `data/menu.json`, `base_price` và `config.js`.
- `tests/combo_modal.test.js` — Kiểm thử logic chọn tùy chọn Combo & nạp lại cấu hình cũ.
- `tests/cart_and_message.test.js` — Kiểm thử giỏ hàng, `CartDrawer`, `validateForm`, xuất tin nhắn Zalo/Messenger.
- `tests/time_picker.test.js` — Kiểm thử khung giờ `09:00 – 21:00` VN, chặn giờ quá khứ và các nút chọn nhanh `+30p/+45p/+60p`.
- `tests/info_modal.test.js` — Kiểm thử nhúng video an toàn & chuyển tab mượt không reload.
- `tests/image_modal.test.js` — Kiểm thử lightbox xem ảnh & chống XSS URL ảnh.
- `tests/mouse_drag_scroll.test.js` — Kiểm thử kéo chuột cuộn ngang thanh danh mục.
- `tests/protection.test.js` — Kiểm thử HTTP Security Headers trong `vercel.json` và module chống F12 (`js/protection.js`).
- `tests/utils.test.js` — Kiểm thử chuẩn hóa tiếng Việt, SĐT, Modal Stack LIFO & Focus Trap.
- `tests/e2e_flow.test.js` — Kiểm thử tích hợp toàn luồng từ duyệt menu, lọc tìm kiếm, cuộn rAF danh mục tới chốt đơn.
- `tests/motion_and_states.test.js` — Kiểm thử Shimmer Skeleton, Empty States thông minh (Tìm kiếm & Giỏ hàng), View Transitions, Number Ticker và viền sáng Magic UI.
- `tests/store_features.test.js` — Kiểm thử ảnh `.webp` & dung lượng `< 4MB`, thẻ `og:image` / `favicon`, chia sẻ giỏ hàng nhóm `?cart=...`, đặt lại đơn cũ 1 chạm và trạng thái giờ hoạt động `09:00 – 21:00`.
- `tests/audit_v6_fixes.test.js` — Kiểm thử toàn bộ các bản vá Kiểm toán Kiến trúc v6.0 (giá ảnh sau giảm trong `ComboModal`/`CartDrawer`, chống race condition `AbortController`, dọn món ngừng bán trong `syncWithMenu`, CSP `script-src-attr 'none'` & 0 inline `onerror`, chống double-submit, chuẩn hóa SĐT `+84`, phím tắt `/` & `Escape`, `aria-activedescendant` và chống chồng lấp Toast).
- `tests/docs_sync.test.js` — Kiểm thử tự động đảm bảo tài liệu dự án (`AGENTS.md`, `CLAUDE.md`, `docs/*`) luôn đồng bộ với mã nguồn thực tế.

---

## 2. Luồng Dữ Liệu Chính (Data Flow)
```
[data/menu.json] + [config.js]
       │
       ▼
  JollibeeApp (js/app.js)
   ├─ Áp dụng categoryTitleOverrides ("Combo Bán Chạy Nhất"), priorityProductIds & productBadges
   ├─ Render #category-tabs (với #category-tab-indicator trượt 60fps) + #menu-sections-container
   ├─ Món lẻ ──────────────────────────► Cart.addItem() ──► localStorage ('jb_cart_v1')
   └─ Món Combo ─► ComboModal.open() ──► Cart.addItem() / Cart.updateItemOptions()
                                                │
                                                ▼
                                   CartDrawer (js/components/cart-drawer.js)
                                    ├─ Chọn bắt buộc: 'delivery' | 'dinein'
                                    ├─ Điền Họ, Tên, SĐT + Địa chỉ (hoặc TimePicker 09:00–21:00)
                                    ├─ pricing.js tính gốc / chiết khấu (-15k/100k) / phí ship
                                    └─ validateForm() ─► formatOrderText() ─► Clipboard + Modal mở Zalo / Facebook
```

---

## 3. Sáu "Bẫy Kỹ Thuật" Đã Xử Lý (Tuyệt Đối Không Để Tái Phát!)

1. **Lỗi nút Lên đầu trang đè lên thanh Giỏ hàng trên iPhone (iOS Safari / Chrome):**
   - *Nguyên nhân:* Khi cuộn xuống trên iOS, thanh công cụ trình duyệt thu gọn làm `env(safe-area-inset-bottom)` tăng từ `0px` lên `34px`, khiến `#floating-cart-bar` cao thêm `24px`. Nếu `#btn-scroll-top` đặt `position: fixed` độc lập ở đáy, nó sẽ bị chìm vào mép trên của thanh giỏ hàng.
   - *Giải pháp chuẩn đang dùng:* Đặt `#btn-scroll-top` **nằm bên trong `#floating-cart-bar`** với `class="absolute right-3 sm:right-5 bottom-full mb-3 sm:mb-3.5"`. Như vậy nút luôn cách mép trên thanh giỏ hàng đúng `12px` trên cùng một lớp GPU ở mọi trạng thái.
2. **Lỗi nhảy lệch tâm ở Vòng cuộn chọn giờ (`js/components/time-picker.js`):**
   - *Nguyên nhân:* Đặt `border` trực tiếp lên thẻ cao `200px` làm chiều cao lọt lòng còn `198px` (lệch `2px`), cộng với dùng thẻ `<button>` cho từng mốc giờ khiến trình duyệt tự cuộn focus trước khi nhận `click` và xung đột với `scroll-snap-type: y mandatory`.
   - *Giải pháp chuẩn đang dùng:* Tách khung viền ra thẻ cha bên ngoài, giữ vùng cuộn bên trong chính xác `200px = 80px (spacer) + 40px (tâm) + 80px (spacer)`, dùng `<div role="option">` thay cho `<button>`, và cuộn bằng `animateColumnToIndex` (`requestAnimationFrame` tạm đặt `scrollSnapType = 'none'` cho tới khi đáp trúng `idx * 40`).
3. **Lỗi dừng cuộn giữa chừng hoặc mất hiệu ứng trượt trên máy Windows (`js/app.js`, `css/input.css`):**
   - *Nguyên nhân 1:* Nhiều máy Windows tắt *Animation effects* của hệ điều hành khiến trình duyệt bật `prefers-reduced-motion: reduce` (vô hiệu hóa `window.scrollTo({ behavior: 'smooth' })` và ép mọi `transition` về `0ms` nếu dùng CSS reset quá mạnh).
   - *Nguyên nhân 2:* Khi tự cuộn dọc từng bước bằng `window.scrollTo(0, y)` trong `requestAnimationFrame`, Chrome tự bắn sự kiện `scrollend` sớm sau ~100ms; nếu trình nghe `scrollend` hủy vòng lặp rAF thì trang sẽ dừng ở 1/4 quãng đường!
   - *Giải pháp chuẩn đang dùng:* Dùng `_smoothScrollWindowTo` & `_smoothScrollTabBarTo` bằng `requestAnimationFrame`, và trong `setupScrollSpy()` **bỏ qua sự kiện `scrollend` khi `this._windowScrollRaf` đang chạy** (chỉ nhường quyền khi người dùng thực sự tác động `wheel` hoặc `touchmove`).
4. **Lỗi giật/chớp trắng khi mở & chuyển tab Thông tin (`js/components/info-modal.js`):**
   - *Giải pháp chuẩn đang dùng:* Không dùng `backdrop-blur-sm` trên lớp nền tối toàn màn hình; dựng sẵn cả 3 tab panel vào DOM ngay lần mở đầu tiên và chỉ bật/tắt `hidden` + trượt thanh `#info-tab-indicator`.
5. **Tương thích Cache-Busting của ES Modules (`index.html`, `js/app.js`, `js/components/cart-drawer.js`):**
   - Vì trình duyệt cache riêng từng URL ES Module, khi sửa `time-picker.js` hoặc `cart-drawer.js` cần đồng bộ hậu tố `?v=...` trên chuỗi `import` tương ứng (hoặc `app.js?v=...` trong `index.html`) để thiết bị di động không dùng lại module cũ trong bộ nhớ đệm.
6. **Lỗi mất nút `X`, đè lớp phủ Top-Layer trên iOS Chrome & chớp tải lại ảnh khi ấn `+/-` (`js/components/*.js`, `js/effects.js`, `css/input.css`):**
   - *Nguyên nhân 1 (Mất nút `X` trên iOS Chrome):* Trên iOS Chrome (`WKWebView`), `1vh` tính theo *Large Viewport* (`~844px`) trong khi vùng hiển thị thực của `fixed inset-0` khi thanh địa chỉ + thanh đáy đang mở chỉ cao `~674px`. Đặt `h-[94vh]` / `max-h-[92vh]` bên trong `flex items-end` khiến panel cao hơn cả khung cha `fixed inset-0` và tràn ngược lên phía trên `-110px` (chui khuất dưới thanh URL của trình duyệt, che mất toàn bộ thanh tiêu đề đỏ và nút `X`). **Giải pháp bắt buộc:** Đặt `pt-[max(0.75rem,env(safe-area-inset-top))]` trên lớp nền `fixed inset-0` và chỉ dùng `max-h-full` / `h-full max-h-full` (`100%` của cha, **tuyệt đối không dùng `vh` cho chiều cao panel Modal/Drawer**) kết hợp `flex-shrink-0` ở Header/Footer và `min-h-0` ở vùng cuộn.
   - *Nguyên nhân 2 (Thanh tìm kiếm & thanh giỏ nổi đè lên `CartDrawer`):* Gắn `view-transition-name` cho `#sticky-nav-bar` / `#floating-cart-bar` rồi gọi `document.startViewTransition` khi bấm nút trong `CartDrawer` sẽ nhấc 2 thanh này lên `::view-transition` **Browser Top-Layer nằm đè lên trên mọi `z-index` của `CartDrawer`**. **Giải pháp bắt buộc:** Không gắn `view-transition-name` lên các thanh cố định toàn trang và luôn khóa `runViewTransition()` khi `getActiveModalCount() > 0`.
   - *Nguyên nhân 3 (Reload ảnh khi bấm `+/-`):* Ghi đè `innerContainer.innerHTML` mỗi lần bấm `+/-` kèm `loading="lazy" decoding="async"` khiến trình duyệt hủy và giải mã lại thẻ `<img>`. **Giải pháp bắt buộc:** Dùng đối chiếu DOM theo khóa tại chỗ (`_patchNonEmptyDrawerDOM` trong `CartDrawer` và `_loadedImageSet` + cập nhật tại chỗ bộ đếm trong `JollibeeApp`) để giữ nguyên 100% nút `<img>` và `<input>` đang hiển thị.
