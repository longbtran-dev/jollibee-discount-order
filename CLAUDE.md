# CLAUDE.md — Hướng Dẫn Dành Cho Claude Code

Dự án này sử dụng bộ tài liệu ngữ cảnh thống nhất cho mọi AI Agent để không bao giờ mất ngữ cảnh giữa các phiên làm việc.

## Tài Liệu Bắt Buộc Đọc Đầu Phiên
- Quy tắc cốt lõi, nghiệp vụ, lệnh build/test & guardrails: @AGENTS.md
- Trạng thái hiện tại, nhật ký bàn giao & backlog ý tưởng: @docs/PROJECT_STATE.md
- Kiến trúc chi tiết từng file & các bẫy kỹ thuật UI/UX: @docs/ARCHITECTURE.md

## Tóm Tắt Nhanh Cho Claude Code
1. **Không dùng npm package cục bộ:** Tuyệt đối không tạo/commit `package.json` hay `node_modules`.
2. **Build CSS tĩnh:** `npx --yes tailwindcss@3.4.17 -c tailwind.config.js -i css/input.css -o css/tailwind.min.css --minify`
3. **Chạy toàn bộ kiểm thử:** `node --test tests/*.test.js` (bắt buộc PASS 100% trước khi commit).
4. **Cập nhật tài liệu liên tục:** Mọi thay đổi code/nghiệp vụ/file mới đều **bắt buộc** cập nhật đồng thời vào `docs/PROJECT_STATE.md` (và `docs/ARCHITECTURE.md` nếu thêm/sửa module) ngay trong cùng commit. Bộ test `tests/docs_sync.test.js` sẽ kiểm tra tự động điều này.
