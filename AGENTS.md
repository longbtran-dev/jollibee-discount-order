# AGENTS.md — Hướng Dẫn Ngữ Cảnh & Quy Tắc Chuẩn Cho Mọi AI Agent

Tệp này được tự động nạp vào ngữ cảnh của hầu hết các AI Coding Agent (**Antigravity, Cursor, OpenAI Codex, Gemini CLI, GitHub Copilot, Windsurf, Cline, Roo Code**; đối với **Claude Code** có thêm `CLAUDE.md`).

> **QUY TẮC BẮT BUỘC SỐ 1 (LIVING DOCS CONTRACT):**
> 1. **Trước khi sửa code:** Luôn đọc [`docs/PROJECT_STATE.md`](docs/PROJECT_STATE.md) (trạng thái hiện tại, bàn giao phiên gần nhất) và [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) (bản đồ module & các bẫy kỹ thuật UI/UX không được làm hỏng lại).
> 2. **Sau mỗi thay đổi:** Bất cứ khi nào thêm/sửa tính năng, đổi quy tắc nghiệp vụ, thêm file `.js`, hoặc sửa lỗi, bạn **BẮT BUỘC** cập nhật lại `docs/PROJECT_STATE.md` (và `docs/ARCHITECTURE.md` / `AGENTS.md` / `README.md` nếu liên quan) **trong cùng một commit**. Bộ kiểm thử `tests/docs_sync.test.js` sẽ tự động báo lỗi đỏ nếu phát hiện file mới hoặc thông số chính bị lệch khỏi tài liệu!

---

## 1. Tổng Quan Dự Án & Thông Tin Chủ Shop
- **Tên dự án:** `longbtran.shop` — Website Đặt Hộ Jollibee Giá Rẻ, Chiết Khấu Cao.
- **Repository:** `https://github.com/longbtran-dev/jollibee-discount-order` (nhánh chính: `master`).
- **Triển khai tự động:** Vercel (`https://jollibee-discount-order.vercel.app` — tự động deploy mỗi khi `git push origin master`).
- **Kênh liên hệ chính thức (trong `config.js` & `index.html`):**
  - SĐT / Zalo / Hotline: `0985194873` (`https://zalo.me/0985194873`)
  - Facebook cá nhân: `https://www.facebook.com/trnblng` (`https://m.me/trnblng`)
- **Kiến trúc cốt lõi:** **100% Static Web App (Zero Runtime Dependencies, Zero Backend/Database)**. Chỉ sử dụng HTML5, Tailwind CSS biên dịch sẵn (`css/tailwind.min.css`), Vanilla ES Modules (`js/*.js`) và dữ liệu thực đơn tĩnh (`data/menu.json`).

---

## 2. Quy Tắc Nghiệp Vụ Cốt Lõi (Tuyệt Đối Không Tự Ý Thay Đổi)
1. **Công thức chiết khấu (`js/pricing.js`):**
   - Cứ mỗi **100.000đ** tổng tiền gốc Jollibee (`originalTotal`) được giảm **15.000đ**:
     `discountAmount = Math.floor(originalTotal / 100000) * 15000`.
   - **Đơn tối thiểu:** Đơn hàng phải đạt từ **100.000đ** tiền gốc trở lên mới đủ điều kiện đặt hộ giảm giá (`CartDrawer.validateForm()` chặn đơn `< 100.000đ` bằng thông báo in-app).
2. **Phí giao hàng (`js/pricing.js`):**
   - Luôn tính ngưỡng Freeship dựa trên **giá gốc ban đầu (`originalTotal`)**, KHÔNG tính trên giá sau giảm:
     - `orderType === null` (chưa chọn hình thức): tạm tính phí ship = `0đ`.
     - `orderType === 'dinein'` (Ăn tại quán / Tới lấy): phí ship luôn = `0đ`.
     - `orderType === 'delivery'` (Giao tận nơi): `originalTotal >= 200000` → **Freeship (`0đ`)**; dưới `200.000đ` → phí ship **`10.000đ`**.
3. **Luồng chọn hình thức nhận đơn & Thông tin khách (`js/components/cart-drawer.js`):**
   - Không để thanh chọn hình thức trên Header; khi mở Giỏ hàng, khách **bắt buộc chủ động chạm chọn** 1 trong 2 thẻ: **Giao Tận Nơi** hoặc **Ăn Tại Quán** (`orderType` khởi tạo là `null`).
   - Ô nhập tên khách tách thành 2 ô nằm cùng 1 hàng ngang: **`Họ *`** (`#customer-lastname`) và **`Tên *`** (`#customer-firstname`) đúng chuẩn định dạng App Jollibee Việt Nam, kèm **`Số điện thoại *`** (10 số chuẩn ĐTDĐ Việt Nam).
   - **Giao Tận Nơi:** Bắt buộc nhập `Địa chỉ nhận hàng chi tiết *`.
   - **Ăn Tại Quán:** Không bắt khách điền địa chỉ chi nhánh trên form (shop sẽ hỏi chi nhánh riêng khi chat), nhưng **bắt buộc chọn `Thời gian nhận hôm nay *`** qua vòng cuộn giờ (`js/components/time-picker.js`).
4. **Khung giờ hoạt động & Thời gian chuẩn bị (`js/components/time-picker.js`):**
   - Khung giờ làm việc chuẩn của Jollibee: **`09:00 – 21:00`** (múi giờ `Asia/Ho_Chi_Minh`).
   - Thời gian chuẩn bị đơn ít nhất **30 phút** tính từ lúc mở cửa (`09:00`) hoặc từ thời điểm hiện tại (`>= max(09:00, now) + 30 phút`, làm tròn lên bội số 5 phút, tối đa `21:00`).
   - Tuyệt đối không hiển thị hoặc cho phép chọn các giờ/phút đã trôi qua.

---

## 3. Lệnh Làm Việc Chuẩn (Build CSS, Chạy Test & Cache-Busting)
Môi trường phát triển của chủ dự án chạy **Windows (PowerShell)** (dùng `;` hoặc `if ($LASTEXITCODE -eq 0)` thay vì `&&` khi nối lệnh trên PowerShell).

### Biên dịch lại CSS tĩnh (bắt buộc chạy mỗi khi thêm/sửa class Tailwind trong `index.html`, `js/**/*.js`, hoặc sửa `css/input.css`)
```powershell
npx --yes tailwindcss@3.4.17 -c tailwind.config.js -i css/input.css -o css/tailwind.min.css --minify
```
- **Lưu ý cực kỳ quan trọng:** **KHÔNG BAO GIỜ** tạo hay commit `package.json`, `package-lock.json`, hoặc `node_modules` vào kho mã nguồn. Dự án giữ sạch 100% không phụ thuộc npm cục bộ.

### Chạy kiểm thử tự động (Node.js Built-in Test Runner — 0 thư viện ngoài)
```powershell
node --test tests/*.test.js
```
- Luôn đảm bảo **100% bài test PASS (`fail 0`)** sau lần chỉnh sửa cuối cùng trước khi `git commit`.
- (Tùy chọn cho script Python cào menu): `pytest tests/test_scrape_jollibee.py`.

### Quy tắc Cache-Busting khi sửa JS / CSS / Config
- Mỗi khi cập nhật `css/tailwind.min.css`, `config.js`, `js/app.js`, `js/components/cart-drawer.js`, hoặc `js/components/time-picker.js`, hãy tăng đồng bộ hậu tố phiên bản `?v=X.Y` trong `index.html`, `js/app.js` và `js/components/cart-drawer.js` để trình duyệt điện thoại của khách nhận bản mới tức thì.

### Máy chủ xem trước cục bộ (Localhost)
- Chỉ bật `python -m http.server 8080` khi cần kiểm tra giao diện trực tiếp trên trình duyệt; khi xong việc hoặc khi chủ dự án yêu cầu dừng thì tắt tiến trình nền để không chiếm cổng.

---

## 4. Ràng Buộc Kỹ Thuật & Chất Lượng Giao Diện (Guardrails)
1. **Cấm tuyệt đối hộp thoại gốc của trình duyệt:** Không bao giờ dùng `alert()`, `confirm()`, hay `prompt()`. Luôn dùng hệ thống Toast & Modal nội bộ trong `js/components/ui-feedback.js`.
2. **Bảo mật XSS & CSP (`js/utils.js`, `vercel.json`, `js/protection.js`):**
   - Mọi chuỗi nội suy vào `innerHTML` phải qua `escapeHtml()`, mọi URL ảnh phải qua `safeImageUrl()`.
   - Không thêm thẻ `<script>` inline vào `index.html` (sẽ bị chặn bởi `script-src-elem 'self' blob:` trong `vercel.json`).
   - Giữ nguyên cơ chế trong `js/protection.js`: chặn `F12`, `Ctrl+Shift+I/J/C/K`, `Ctrl+U`, `Ctrl+S` và chuột phải ngoài giao diện, nhưng **luôn cho phép chuột phải / nhấn giữ Dán (Paste)** bên trong `<input>` và `<textarea>`.
3. **Ngăn xếp Modal LIFO & Bẫy Focus (`js/utils.js`):**
   - Mọi modal mở lên phải đăng ký `registerOpenModal(id, closeFn)` và `trapFocusInModal(...)`, khi đóng phải gọi `unregisterOpenModal(id)` để phím `Escape` chỉ đóng đúng lớp modal nằm trên cùng và không làm kẹt `overflow-hidden` trên `<body>`.
4. **Hiệu năng 60fps & Khả năng tương thích Mobile (iOS Safari/Chrome) + Windows:**
   - **Không dùng `backdrop-blur-*`** trên các lớp phủ modal toàn màn hình (gây tụt FPS nặng trên điện thoại tầm trung khi đè lên banner chữ chạy).
   - **Nút Lên đầu trang (`#btn-scroll-top`):** Bắt buộc nằm **bên trong** `#floating-cart-bar` với `absolute right-3 bottom-full mb-3` để luôn trượt đồng bộ với vùng `env(safe-area-inset-bottom)` khi thanh công cụ iOS ẩn/hiện (tuyệt đối không tách ra `fixed` riêng).
   - **Thanh danh mục (`#category-tabs`) & Cuộn trang (`js/app.js`):** Giữ viên thuốc đỏ trượt mượt `#category-tab-indicator` và bộ cuộn `requestAnimationFrame` (`_smoothScrollTabBarTo`, `_smoothScrollWindowTo`) độc lập với cài đặt tắt hoạt ảnh của Windows; không để sự kiện `scrollend` sớm hủy vòng lặp `_windowScrollRaf`.

---

## 5. Quy Trình Bàn Giao Giữa Các Phiên & Các AI (Checklist Trước Khi Commit)
Trước mỗi lần `git commit`, mọi AI Agent phải kiểm tra đủ 4 mục sau:
- [ ] Đã biên dịch lại `css/tailwind.min.css` (nếu có thay đổi giao diện/class) và nâng hậu tố `?v=...` hợp lý.
- [ ] Đã cập nhật [`docs/PROJECT_STATE.md`](docs/PROJECT_STATE.md) (mục *Trạng thái hiện tại* & thêm 1 dòng vào *Nhật ký thay đổi gần nhất*).
- [ ] Nếu có thêm/xóa/đổi tên file hoặc đổi luồng kiến trúc, đã cập nhật [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) và [`README.md`](README.md).
- [ ] Đã chạy `node --test tests/*.test.js` xác nhận **100% PASS** (bao gồm `tests/docs_sync.test.js`).
