# Đặt Hộ Jollibee Giá Rẻ, Chiết Khấu Cao (`longbtran.shop`)

Ứng dụng web tĩnh (Static Web App) siêu nhẹ, tối ưu tốc độ 60fps trên Mobile & Desktop, hỗ trợ khách hàng xem thực đơn Jollibee chính hãng, tùy chỉnh Combo, tính chiết khấu tự động theo thời gian thực và sao chép đơn gửi nhanh qua **Zalo (`0985194873`)** hoặc **Facebook (`fb.com/trnblng`)**.

- **Website trực tiếp (Vercel):** [https://jollibee-discount-order.vercel.app](https://jollibee-discount-order.vercel.app)
- **Tài liệu dành cho AI & Lập trình viên:**
  - [`AGENTS.md`](AGENTS.md) / [`CLAUDE.md`](CLAUDE.md) — Quy tắc bắt buộc & ngữ cảnh chuẩn cho mọi AI Coding Agent.
  - [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Bản đồ kiến trúc từng module, luồng dữ liệu & các lưu ý kỹ thuật quan trọng.
  - [`docs/PROJECT_STATE.md`](docs/PROJECT_STATE.md) — Trạng thái hiện tại, lịch sử nâng cấp gần nhất & danh sách ý tưởng dự kiến.

---

## Tính Năng Chính
- **Thực đơn chuẩn Jollibee & Tùy chỉnh Combo thời gian thực:**
  - Hỗ trợ tìm kiếm nhanh không dấu (VD: `ga gion`, `mi y`, `ban chay`), thanh danh mục có viên thuốc đỏ trượt mượt 60fps và kéo chuột ngang trên máy tính.
  - Tùy chỉnh vị gà, đổi nước, upsize khoai/nước, thêm sốt và sửa lại cấu hình Combo ngay trong giỏ hàng.
- **Tính chiết khấu & Phí giao hàng tự động, minh bạch:**
  - **Giảm 15.000đ cho mỗi 100.000đ** tổng tiền gốc Jollibee (áp dụng cho đơn từ `100.000đ` trở lên).
  - **Freeship tận nơi** cho đơn có tổng tiền gốc từ `200.000đ` (dưới `200.000đ` phí ship `10.000đ`; *Ăn tại quán* luôn `0đ` ship).
  - Gợi ý thông minh *"Món bù đủ mốc 1 chạm"* ngay trong giỏ hàng khi khách còn thiếu ít tiền để chạm mốc giảm giá tiếp theo.
- **Hai hình thức nhận đơn chuẩn quy trình App Jollibee & Giờ hoạt động thông minh (`09:00 – 21:00`):**
  - **Giao Tận Nơi:** Nhập `Họ *`, `Tên *` (tách 2 ô cùng hàng chuẩn App Jollibee), `Số điện thoại *`, `Địa chỉ nhận hàng *`; tự động hiển thị trạng thái mở cửa trực tiếp và hỗ trợ ghi nhận đơn đặt trước khi ngoài khung giờ `09:00 – 21:00`.
  - **Ăn Tại Quán / Tới Lấy:** Nhập `Họ *`, `Tên *`, `Số điện thoại *` và chọn giờ nhận qua **Vòng cuộn thời gian (`09:00 – 21:00`)** tự động chặn các giờ đã qua và đảm bảo tối thiểu **30 phút** chuẩn bị đơn.
- **Tiện ích Gom đơn nhóm & Khách hàng thân thiết (100% Client-side, 0 Server):**
  - **Link gom đơn nhóm (`?cart=...`):** Tạo đường dẫn ngắn gọn gửi qua Zalo/Messenger để bạn bè/văn phòng mở lên thấy sẵn giỏ hàng và chọn thêm món cán mốc 200k Freeship.
  - **Đặt lại đơn cũ 1 chạm:** Lưu tối đa 3 đơn gần nhất ngay trên trình duyệt của khách, tự đồng bộ giá mới nhất từ `data/menu.json` khi bấm đặt lại.
- **Siêu nhẹ cho mạng 4G & Chuẩn SEO Chia sẻ Zalo/Facebook:**
  - Toàn bộ ảnh thực đơn được chuẩn hóa sang `.webp` và gộp file trùng lặp (tổng thư mục `images/` chỉ **~1.94 MB**), kèm `favicon.svg`, `apple-touch-icon.png` và ảnh bìa `og-banner.jpg` (`1200×630`).
- **Trung tâm Thông tin & Uy tín (`InfoModal` 3 tab mượt 60fps):**
  - Tab **Hướng Dẫn & Video** (tự động nhúng YouTube / Shorts / MP4 khi dán link vào `config.js`), **Feedback 5★** từ khách cũ và **Chính Sách** đặt hộ.
- **Bảo mật & Chống sao chép giao diện:**
  - Cấu hình đầy đủ HTTP Security Headers (`X-Frame-Options: DENY`, `Content-Security-Policy`, `HSTS`) trong `vercel.json` chống nhúng `iframe` lừa đảo.
  - Chặn `F12`, `Ctrl+Shift+I/J/C`, `Ctrl+U`, `Ctrl+S`, chuột phải & kéo ảnh, nhưng vẫn giữ nguyên quyền chuột phải / nhấn giữ **Dán (Paste)** trong các ô nhập liệu của khách.

---

## Tùy Chỉnh Nhanh Cho Chủ Shop (`config.js`)
Mọi thông tin liên hệ, chữ chạy đầu trang, thứ tự ưu tiên món, nhãn *Bán chạy*, link video hướng dẫn, đánh giá khách hàng và chính sách đều tập trung tại file duy nhất [`config.js`](config.js):

```javascript
window.JOLLIBEE_CONFIG = {
  shopName: "longbtran.shop - Đặt Hộ Jollibee Giá Rẻ",
  zaloPhone: "0985194873",
  zaloLink: "https://zalo.me/0985194873",
  facebookUrl: "https://www.facebook.com/trnblng",
  facebookMessengerUrl: "https://m.me/trnblng",
  hotline: "0985194873",
  enableContentProtection: true, // Đổi thành false khi chủ shop cần mở F12 tự kiểm tra
  discountStep: 100000,
  discountPerStep: 15000,
  freeshipThreshold: 200000,
  standardShippingFee: 10000,
  guideVideoUrl: "" // Dán link YouTube / Shorts / .mp4 vào đây là web tự hiện video hướng dẫn
};
```

---

## Phát Triển & Kiểm Thử
Dự án không sử dụng `node_modules` để giữ kho mã nguồn gọn nhẹ tuyệt đối.

1. **Biên dịch CSS tĩnh (khi sửa giao diện / class Tailwind):**
   ```powershell
   npx --yes tailwindcss@3.4.17 -c tailwind.config.js -i css/input.css -o css/tailwind.min.css --minify
   ```
2. **Chạy toàn bộ bộ kiểm thử tự động (Node.js >= 20):**
   ```powershell
   node --test tests/*.test.js
   ```
3. **Xem trước tại máy cục bộ (khi cần):**
   ```powershell
   python -m http.server 8080
   ```
