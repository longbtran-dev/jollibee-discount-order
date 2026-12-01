import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { STORE_HOURS } from '../js/components/time-picker.js';

describe('Living Documentation & Multi-AI Context Sync', () => {
  const requiredDocs = [
    'AGENTS.md',
    'CLAUDE.md',
    'README.md',
    'docs/ARCHITECTURE.md',
    'docs/PROJECT_STATE.md'
  ];

  it('tồn tại đầy đủ bộ tài liệu chuẩn đa-AI (AGENTS.md, CLAUDE.md, README.md, ARCHITECTURE.md, PROJECT_STATE.md) và AGENTS.md dưới ngưỡng 24KB', () => {
    for (const relPath of requiredDocs) {
      assert.ok(fs.existsSync(relPath), `Thiếu tệp tài liệu bắt buộc: ${relPath}`);
      const content = fs.readFileSync(relPath, 'utf8').trim();
      assert.ok(content.length > 200, `Tệp tài liệu ${relPath} không được để rỗng`);
    }

    const agentsBytes = Buffer.byteLength(fs.readFileSync('AGENTS.md', 'utf8'), 'utf8');
    assert.ok(
      agentsBytes < 24000,
      `AGENTS.md hiện nặng ${agentsBytes} bytes — phải giữ dưới 24.000 bytes để các AI Agent không cắt bớt ngữ cảnh!`
    );

    const claudeMd = fs.readFileSync('CLAUDE.md', 'utf8');
    assert.ok(claudeMd.includes('@AGENTS.md'), 'CLAUDE.md phải liên kết @AGENTS.md');
    assert.ok(claudeMd.includes('@docs/PROJECT_STATE.md'), 'CLAUDE.md phải liên kết @docs/PROJECT_STATE.md');
    assert.ok(claudeMd.includes('@docs/ARCHITECTURE.md'), 'CLAUDE.md phải liên kết @docs/ARCHITECTURE.md');
  });

  it('mọi module JavaScript trong js/ và js/components/ đều phải được ghi nhận trong docs/ARCHITECTURE.md', () => {
    const archDoc = fs.readFileSync('docs/ARCHITECTURE.md', 'utf8');

    const collectJsFiles = (dir) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      const files = [];
      for (const entry of entries) {
        const full = path.posix.join(dir, entry.name);
        if (entry.isDirectory()) {
          files.push(...collectJsFiles(full));
        } else if (entry.isFile() && entry.name.endsWith('.js')) {
          files.push(full);
        }
      }
      return files;
    };

    const allJsModules = collectJsFiles('js');
    assert.ok(allJsModules.length > 0, 'Phải quét được danh sách module trong js/');

    for (const modPath of allJsModules) {
      assert.ok(
        archDoc.includes(modPath),
        `Phát hiện module mới "${modPath}" chưa được mô tả trong docs/ARCHITECTURE.md! Hãy cập nhật docs/ARCHITECTURE.md và docs/PROJECT_STATE.md.`
      );
    }
  });

  it('thông số nghiệp vụ cốt lõi trong config.js và time-picker.js khớp với AGENTS.md & docs/PROJECT_STATE.md', () => {
    const sandbox = { window: {} };
    vm.runInNewContext(fs.readFileSync('config.js', 'utf8'), sandbox);
    const cfg = sandbox.window.JOLLIBEE_CONFIG;

    const agentsDoc = fs.readFileSync('AGENTS.md', 'utf8');
    const stateDoc = fs.readFileSync('docs/PROJECT_STATE.md', 'utf8');

    // Kiểm tra SĐT/Zalo chính thức không bị lệch như bản README cũ (0900000000)
    assert.ok(agentsDoc.includes(cfg.zaloPhone), `AGENTS.md phải ghi đúng SĐT Zalo hiện hành (${cfg.zaloPhone})`);
    assert.ok(stateDoc.includes(cfg.zaloPhone), `docs/PROJECT_STATE.md phải ghi đúng SĐT Zalo hiện hành (${cfg.zaloPhone})`);

    // Kiểm tra khung giờ hoạt động thực tế từ STORE_HOURS
    const openHourLabel = `${STORE_HOURS[0]}:00`;
    const closeHourLabel = `${STORE_HOURS[STORE_HOURS.length - 1]}:00`;
    assert.ok(
      agentsDoc.includes(`${openHourLabel} – ${closeHourLabel}`),
      `AGENTS.md phải phản ánh đúng khung giờ hoạt động ${openHourLabel} – ${closeHourLabel} của time-picker.js`
    );
    assert.ok(
      stateDoc.includes(`${openHourLabel} – ${closeHourLabel}`),
      `docs/PROJECT_STATE.md phải phản ánh đúng khung giờ hoạt động ${openHourLabel} – ${closeHourLabel}`
    );
  });
});
