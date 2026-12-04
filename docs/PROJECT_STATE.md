# Trạng Thái Dự Án & Bàn Giao Giữa Các Phiên (`docs/PROJECT_STATE.md`)

> **Hướng dẫn cho mọi AI Agent:** Đọc tệp này đầu tiên khi bắt đầu phiên mới để nắm ngay trạng thái mới nhất của dự án. Sau khi hoàn thành bất kỳ thay đổi nào, hãy cập nhật lại mục **1. Snapshot Hiện Tại** và ghi thêm 1 dòng ngắn gọn vào đầu mục **2. Nhật Ký Thay Đổi Gần Nhất** trước khi commit!

---

## 1. Snapshot Hiện Tại
- **Cập nhật lần cuối:** `2026-12-04`
- **Nhánh triển khai:** `master` (tự động deploy lên Vercel `https://jollibee-discount-order.vercel.app`)
- **Phiên bản Cache-Busting hiện hành:**
  - `css/tailwind.min.css?v=4.3` (`index.html`)
  - `config.js?v=3.6` & `js/app.js?v=4.3` (`index.html`)
  - `info-modal.js?v=4.3`, `guide-video-player.js?v=4.3`, `image-modal.js?v=4.3` & `combo-modal.js?v=4.3` (`js/app.js` / `js/components/info-modal.js`)
  - `cart-drawer.js?v=3.8` (`js/app.js`) & `time-picker.js?v=3.3` (`js/components/cart-drawer.js`)
- **Trạng thái kiểm thử:** **100% PASS** (`node --test tests/*.test.js` — 14 bộ test bao gồm `tests/info_modal.test.js`, `tests/motion_and_states.test.js` và `tests/docs_sync.test.js`).
- **Thông tin vận hành đang cấu hình (`config.js`):**
  - Shop: `longbtran.shop - Đặt Hộ Jollibee Giá Rẻ`
  - SĐT / Zalo / Hotline: `0985194873` | Facebook: `https://www.facebook.com/trnblng`
  - Giảm giá: `-15.000đ` mỗi `100.000đ` tiền gốc (đơn tối thiểu `100.000đ`) | Freeship đơn gốc từ `200.000đ` (dưới `200.000đ` ship `10.000đ`, ăn tại quán `0đ`).
  - Giờ hoạt động nhận đơn ăn tại quán: `09:00 – 21:00` (giờ Việt Nam, chuẩn bị đơn tối thiểu `30 phút`).
  - Bảo vệ chống F12 / chuột phải: **Đang bật** (`enableContentProtection: true`).
  - Video hướng dẫn: Mặc định chạy sẵn **Trình phát Video Clip Hướng Dẫn 9 Bước / 27 Nhịp Phụ Đề Cho Cả 2 Phiên Bản Điện Thoại & Máy Tính (`GuideVideoPlayer` v4.3)** kèm chế độ **Thực Hành Chỉ Dẫn Trực Tiếp Trên Giao Diện Chính (`startLiveMainPageTour`)**.

---

## 2. Nhật Ký Thay Đổi Gần Nhất (Mới Nhất Ở Trên)
- **`2026-12-04` — Nâng cấp Video Hướng Dẫn v4.3 Lộ Trình 9 Bước Chi Tiết & Thiết Kế Riêng Cho 2 Phiên Bản Điện Thoại / Máy Tính (`js/components/guide-video-player.js`, `js/components/info-modal.js`, `js/components/image-modal.js`, `js/app.js`, `tests/info_modal.test.js`):** Bổ sung hiển thị đầy đủ thành phần chi tiết món ăn trong `ImageModal` thật; mở rộng Video hướng dẫn thành 9 chương / 27 nhịp đầy đủ (1. Giao diện Menu thực đơn chính → 2. Bấm xem chi tiết thành phần món → 3. Up Gà Sốt Cay, Up size Mì Ý Lớn & đổi 7Up/Mirinda/Pepsi → 4. Xem mốc đơn hiện tại, số tiền đang giảm & cần mua thêm bao nhiêu để giảm sâu + Freeship → 5..9. Chọn cách nhận, hẹn giờ, điền Họ/Tên & dán gửi Zalo); đồng thời thiết kế bố cục chuyên biệt cho cả **Điện thoại** (khung Smartphone 1 cột dọc + thanh bước ngang) và **Máy tính** (Studio 2 cột rộng `lg:max-w-5xl` + thực đơn 2 cột + danh sách phát dọc) kèm nút chuyển đổi 1 chạm.
- **`2026-12-04` — Chuẩn hóa Màu Jollibee Thuần (0 Gradient) & Đo Tọa Độ Mũi Chuột Trúng Tâm Phần Tử Thật (`js/components/guide-video-player.js`, `css/input.css`, `tests/info_modal.test.js`):** Loại bỏ toàn bộ gradient lòe loẹt, chuyển con trỏ cánh én sang Đỏ Jollibee `#d71920` viền trắng sắc nét kèm nhãn Vàng `#ffc72c` và tia `ClickSpark` Đỏ–Vàng; đồng thời nâng cấp `_syncCursorPositionToTarget()` tự đo `getBoundingClientRect()` của phần tử `[data-guide-target="true"]` để đầu mũi chuột đặt trúng tâm `0px` sai lệch ở cả 24 nhịp video lẫn chế độ Tour trực tiếp trên trang chính.
- **`2026-12-04` — Nâng cấp Video Clip Hướng Dẫn v4.1: Con Trỏ Aceternity/Magic UI, Pháo Sáng ClickSpark 4 Lớp & Phụ Đề 24 Nhịp (`js/components/guide-video-player.js`, `css/input.css`, `tests/info_modal.test.js`):** Thay mới hoàn toàn con trỏ sang thiết kế mũi tên cánh én Gradient kiểu Aceternity UI `FollowingPointer` / Magic UI `Pointer` kèm thẻ hành động nổi tự lật chống tràn viền; thêm hiệu ứng Click 4 lớp kiểu React Bits `ClickSpark` (8 tia pháo sáng hướng tâm, sóng xung kích kép, lò xo nhún nẩy & nhãn `✦ CLICK!`); bổ sung hộp chú thích trực quan ngay tại từng ô/nút (*"Chỗ này làm gì / Bấm nút này"*), hộp phụ đề Video Clip 24 nhịp nổi bật từ khóa vàng kiểu CapCut/YouTube, gõ chữ trực tiếp từng ký tự, chạm màn hình Tạm dừng/Phát và chỉnh tốc độ `0.75x / 1x / 1.5x`.
- **`2026-12-04` — Nâng cấp Video Hướng Dẫn v4.0 Chi Tiết 8 Chương Giao Diện Thật, Con Trỏ Mũi Tên Mới & Tour Trực Tiếp (`js/components/guide-video-player.js`, `js/components/info-modal.js`, `js/utils.js`, `css/input.css`, `tests/info_modal.test.js`):** Thay con trỏ bàn tay tròn đỏ bằng mũi tên chuột sắc nét chuẩn macOS/Figma (`buildSleekCursorSvg`, neo đúng mũi nhọn `(0,0)` không che chữ, tự lật nhãn hành động sang trái khi gần mép phải); nâng cấp video lên 8 chương chi tiết lấy nguyên giao diện chính & ảnh món thật từ `data/menu.json` (Tìm món → Tùy chỉnh Combo → Gom 200k Freeship → Chọn Giao tận nơi / Ăn tại quán → Vòng cuộn giờ `09:00 – 21:00` → Điền 2 ô `Họ` & `Tên` chuẩn App Jollibee → Bảng thanh toán & Sao chép đơn → Chat Zalo `0985194873` chủ shop phản hồi xác nhận ngay); bổ sung nút *"Thực Hành Chỉ Dẫn Trực Tiếp Trên Giao Diện Chính"* (`startLiveMainPageTour`) soi sáng từng nút thật trên trang.
- **`2026-12-04` — Trình phát Video Hướng Dẫn Đặt Đơn 5 Bước Bằng Code (`js/components/guide-video-player.js`, `js/components/info-modal.js`, `css/input.css`, `tests/info_modal.test.js`):** Xây dựng video mô phỏng tương tác 60fps ngay trong tab *Hướng Dẫn* gồm 5 chương chi tiết (Chọn món & Tùy chỉnh Combo → Mở Giỏ & Chọn Giao tận nơi / Ăn tại quán → Điền Họ/Tên/SĐT & Báo giá → Sao chép đơn 1 chạm → Mô phỏng khung chat Zalo `0985194873` khách dán gửi đơn và chủ shop phản hồi xác nhận ngay), kèm con trỏ bàn tay ảo, sóng chạm, thanh tiến trình Story, nút Tạm dừng / Xem lại và tự động tạm dừng khi đổi tab.
- **`2026-12-04` — Khắc phục mã hóa SVG dự phòng & tải tức thì ảnh tùy chọn trong `ComboModal` (`js/utils.js`, `js/components/combo-modal.js`, `js/app.js`):** Mã hóa chuẩn `%22` cho `FALLBACK_FOOD_IMAGE` (tránh lỗi nháy đơn trong `onerror`), thêm trình nghe `error` toàn cục dự phòng khi đứt mạng/tắt localhost, và gỡ `loading="lazy"` cho ảnh nhỏ `48x48` bên trong `ComboModal` để hiện tức thì ngay khi mở.
- **`2026-12-04` — Shimmer Skeleton, Empty States thông minh, View Transitions & Hiệu ứng Magic UI (`index.html`, `css/input.css`, `js/effects.js`, `js/app.js`, `js/components/cart-drawer.js`, `tests/motion_and_states.test.js`):** Nâng cấp khung xương Shimmer khớp bố cục thẻ món thật & ảnh hiện dần êm ái; bổ sung chip lọc nhanh 1 chạm khi Tìm kiếm trống và gợi ý chọn ngay Combo bán chạy khi Giỏ hàng trống; tích hợp Browser View Transitions API + Staggered Spring khi lọc món/đổi hình thức giỏ hàng, Number Ticker lăn số tiền mượt mà và viền tia sáng `.magic-border-beam` cho thẻ *Bán chạy #1*.
- **`2026-12-01` — Hệ thống Tài liệu Đa-AI & Tự động đồng bộ (`AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/PROJECT_STATE.md`, `tests/docs_sync.test.js`):** Thiết lập bộ tài liệu chuẩn giúp chuyển đổi mượt giữa mọi AI (Claude, Cursor, Codex, Antigravity...) và giữa các phiên mà không mất ngữ cảnh; thêm test tự động cảnh báo khi thêm module mới hoặc đổi cấu hình nhưng quên cập nhật docs.
- **`2026-11-27` (`823d514`) — Bảo mật HTTP Headers & Chống F12 thông minh (`vercel.json`, `js/protection.js`, `config.js`):** Bổ sung `X-Frame-Options: DENY`, `Content-Security-Policy` (`frame-ancestors 'none'`), `HSTS`, `nosniff` chống nhúng iframe giả mạo; chặn `F12`, `Ctrl+Shift+I/J/C/K`, `Ctrl+U`, `Ctrl+S`, kéo ảnh và chuột phải trên nền trang nhưng vẫn cho phép chuột phải / nhấn giữ **Dán (Paste)** trong `<input>` & `<textarea>`.
- **`2026-11-27` (`cc41835`, `3fcea14`) — Thanh danh mục trượt mượt 60fps & Cuộn rAF chuẩn đích (`js/app.js`, `css/input.css`):** Thêm viên thuốc đỏ `#category-tab-indicator` lướt mượt giữa các nút danh mục; chuyển cuộn ngang & cuộn dọc sang `requestAnimationFrame` hoạt động mượt kể cả khi Windows tắt hiệu ứng hệ điều hành và chặn sự kiện `scrollend` sớm không cắt ngang hành trình cuộn (sai số `0px` trên cả 8 danh mục).
- **`2026-11-27` (`49fd1cb`) — Khung giờ hoạt động Jollibee `09:00 – 21:00` (`js/components/time-picker.js`):** Điều chỉnh vòng cuộn giờ nhận món *Ăn Tại Quán* đúng lịch `09:00 – 21:00` (nếu khách vào xem trước `09:00` sáng thì tính `+30p/+45p/+60p` từ mốc mở cửa `09:00` → `09:30`, `09:45`, `10:00`).
- **`2026-11-27` (`60df111`) — Sửa lỗi giao diện Mobile nút Lên đầu trang đè thanh Giỏ hàng (`index.html`):** Neo `#btn-scroll-top` vào bên trong `#floating-cart-bar` (`bottom-full mb-3`) để tự động nâng/hạ đồng bộ theo `env(safe-area-inset-bottom)` khi thanh địa chỉ Chrome/Safari iOS thu gọn.
- **`2026-11-27` (`0360f67`) — Khắc phục triệt để lệch tâm Vòng cuộn thời gian (`js/components/time-picker.js`):** Tách viền khỏi khung cuộn `200px`, dùng `<div role="option">` và cuộn rAF khóa đúng tâm `80px..120px`, chặn 100% giờ/phút đã qua.
- **`2026-11-26` (`609ee34`..`114b045`) — Marquee liên tục, Liên hệ Zalo/FB & InfoModal 3 tab (`index.html`, `js/components/info-modal.js`, `images/zalo-icon.svg`):** Thêm dòng thông báo chạy liên tục đầu trang (không dừng khi rê chuột), logo Zalo vector chuẩn chính thức, cụm nút Zalo/Facebook và hộp thoại 3 tab *Hướng Dẫn • Feedback 5★ • Chính Sách* chuyển tab tại chỗ 60fps.
- **`2026-11-26` (`77034db`..`8ccf339`) — Tối ưu chuyển đổi Giỏ hàng & Thực đơn:** Đổi danh mục đầu thành *"Combo Bán Chạy Nhất"* ưu tiên combo nhóm (`158` Cặp Đôi Ăn Ý lên đầu), bắt buộc khách chọn *Giao Tận Nơi / Ăn Tại Quán* trong giỏ, tách 2 ô `Họ` – `Tên` ngang hàng chuẩn App Jollibee và thêm nút cuộn nhanh lên đầu trang.

---

## 3. Ý Tưởng Đang Chờ Quyết Định (Backlog Gợi Ý — Chưa Triển Khai)
Các ý tưởng đã đề xuất cho chủ shop tham khảo (chỉ triển khai khi chủ shop yêu cầu):
1. **Open Graph Thumbnail (`og:image`) & Favicon thương hiệu:** Tạo ảnh banner xem trước đẹp mắt và icon trình duyệt để khi gửi link `longbtran.shop` qua Zalo / Facebook hiển thị khung preview chuyên nghiệp.
2. **Nhãn trạng thái hoạt động trực tiếp (`🟢 Đang mở nhận đơn` / `🌙 Nhận đơn đặt trước sáng mai`):** Hiển thị rõ trạng thái đóng/mở `09:00 – 21:00` cho cả khách chọn *Giao Tận Nơi* vào đêm khuya.
3. **Mã QR chuyển khoản VietQR tĩnh tự điền số tiền thực trả:** Tạo ảnh QR tự khớp số tiền sau chiết khấu ngay bước chốt đơn (tùy quy trình thu tiền trước hay kiểm tra chi nhánh trước của chủ shop).
4. **Đặt lại đơn cũ 1 chạm & Chia sẻ link giỏ hàng nhóm:** Lưu 3 đơn gần nhất trong `localStorage` và mã hóa giỏ hàng qua URL để nhóm bạn/văn phòng gom đơn chung đạt mốc Freeship 200k–300k.

---

## 4. Mẫu Ghi Chép Khi Kết Thúc Phiên Mới
Mỗi khi hoàn tất một yêu cầu mới, AI Agent ghi thêm vào đầu mục **2. Nhật Ký Thay Đổi Gần Nhất** theo mẫu:
```markdown
- **`YYYY-MM-DD` (`<commit-ngắn-nếu-có>`) — <Tên tóm tắt thay đổi> (`<các-file-chính>`):** <Mô tả ngắn gọn 1–2 câu về hành vi mới hoặc lỗi đã sửa>.
```
