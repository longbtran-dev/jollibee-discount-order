/**
 * Bộ máy phát Video Clip Hướng Dẫn Đặt Hàng 9 Bước + Tour Trực Tiếp (GuideVideoPlayer v6.0)
 * Kịch bản 9 chương / 27 nhịp phụ đề và HTML cảnh quay được tách sang ./guide-scenes-data.js.
 */
import {
  escapeHtml,
  registerOpenModal,
  unregisterOpenModal
} from '../utils.js';
import { bindMouseDragScroll } from '../mouse-drag-scroll.js';
import {
  IconSparkles,
  IconArrowRight,
  IconX
} from '../icons.js?v=6.0';
import {
  GUIDE_PRELOAD_IMAGES,
  GUIDE_VIDEO_SCENES,
  buildSleekCursorSvg,
  buildClickSparkEffectsHtml,
  getSceneBeatMeta,
  buildDetailedSceneHtml
} from './guide-scenes-data.js?v=6.0';

export { GUIDE_VIDEO_SCENES, buildSleekCursorSvg };

const SCENE_DURATION_MS = 7800;
const PHASE_1_MS = 2300;
const PHASE_2_MS = 4800;
const PLAYBACK_SPEEDS = [1, 0.75, 1.5];

let _preloadedGuideBitmaps = null;
function ensureGuideImagesPreloaded() {
  if (_preloadedGuideBitmaps || typeof Image !== 'function') return;
  _preloadedGuideBitmaps = GUIDE_PRELOAD_IMAGES.map(src => {
    const img = new Image();
    img.src = src;
    return img;
  });
}

function IconPause(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1.2"/><rect x="14" y="4" width="4" height="16" rx="1.2"/></svg>`;
}

function IconPlaySolid(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
}

function IconRotateCcw(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`;
}

function IconPhoneDevice(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M12 18h.01"/></svg>`;
}

function IconMonitorDevice(cls = 'w-3.5 h-3.5') {
  return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>`;
}

function formatVideoTimecode(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function detectDefaultGuideDevice() {
  if (typeof window !== 'undefined' && typeof window.innerWidth === 'number') {
    return window.innerWidth < 768 ? 'mobile' : 'desktop';
  }
  return 'desktop';
}

export class GuideVideoPlayer {
  constructor(rootEl, config = {}, { onStartLiveTour = null, initialDeviceMode = null } = {}) {
    this.rootEl = rootEl;
    this.config = config || {};
    this.onStartLiveTour = onStartLiveTour;
    this.deviceMode = initialDeviceMode || detectDefaultGuideDevice();
    this.sceneIdx = 0;
    this.phase = 0;
    this.isPlaying = true;
    this.playbackRate = 1;
    this.sceneElapsedMs = 0;
    this._rafId = null;
    this._lastTs = null;
    this._rippleTimer = null;
    this._arrivalClickTimer = null;
    this._deviceSwitchTimer = null;
    this._boundResizeSync = null;
  }

  static buildShellHtml(config = {}, initialDevice = null) {
    const deviceMode = initialDevice || detectDefaultGuideDevice();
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

    const mobileStepPillsHtml = GUIDE_VIDEO_SCENES.map(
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

    const desktopPlaylistHtml = GUIDE_VIDEO_SCENES.map(
      (s, idx) => `
        <button type="button" data-guide-desktop-step="${idx}"
          class="guide-desktop-step-btn w-full text-left px-3 py-2 rounded-xl border transition flex items-center gap-2.5 ${
            idx === 0
              ? 'bg-[#d71920] text-white border-[#d71920] shadow-sm'
              : 'bg-white text-gray-800 border-amber-200/80 hover:bg-amber-50'
          }">
          <span class="w-5 h-5 rounded-md text-[10px] font-black flex items-center justify-center flex-shrink-0 ${
            idx === 0 ? 'bg-[#ffc72c] text-gray-950' : 'bg-amber-100 text-[#d71920]'
          }" data-desktop-step-badge="${idx}">${s.step}</span>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-extrabold truncate">${escapeHtml(s.shortLabel.replace(/^\d+\.\s*/, ''))}</div>
          </div>
        </button>
      `
    ).join('');

    const devBtnCls = (targetMode) =>
      deviceMode === targetMode
        ? 'text-gray-950 font-black'
        : 'text-white/90 hover:text-white font-bold';

    return `
      <div id="guide-coded-video-player" class="rounded-2xl overflow-hidden border border-gray-300 shadow-lg bg-gray-900 text-white">
        <div class="px-3 py-2 bg-[#d71920] border-b border-red-800 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="inline-flex items-center gap-1 bg-[#ffc72c] text-gray-950 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0">
              <span class="w-1.5 h-1.5 rounded-full bg-[#d71920] animate-pulse"></span> Video Clip
            </span>
            <span id="guide-player-badge" class="text-[11px] sm:text-xs font-extrabold text-white truncate">
              ${escapeHtml(first.badge)}
            </span>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            <div id="guide-device-toggle-group" class="relative inline-grid grid-cols-2 items-center bg-black/25 p-0.5 rounded-xl border border-white/15 select-none" role="group" aria-label="Chọn giao diện Điện thoại hoặc Máy tính">
              <span id="guide-device-indicator" aria-hidden="true"
                class="guide-device-indicator pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-[9px] bg-[#ffc72c] shadow-xs"
                style="transform: translate3d(${deviceMode === 'desktop' ? '100%' : '0%'}, 0, 0);"></span>
              <button type="button" id="guide-device-mobile" data-device-mode="mobile"
                class="relative z-10 h-6 px-2.5 rounded-[9px] text-[10px] inline-flex items-center justify-center gap-1 transition-colors duration-200 ${devBtnCls('mobile')}">
                ${IconPhoneDevice('w-3 h-3 flex-shrink-0')}
                <span>Điện thoại</span>
              </button>
              <button type="button" id="guide-device-desktop" data-device-mode="desktop"
                class="relative z-10 h-6 px-2.5 rounded-[9px] text-[10px] inline-flex items-center justify-center gap-1 transition-colors duration-200 ${devBtnCls('desktop')}">
                ${IconMonitorDevice('w-3 h-3 flex-shrink-0')}
                <span>Máy tính</span>
              </button>
            </div>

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

        <div class="lg:grid lg:grid-cols-12">
          <div class="lg:col-span-7 flex flex-col justify-between bg-gray-900">
            <div>
              <div class="px-3 pt-1.5 pb-1 bg-gray-900 flex items-center gap-2">
                <div class="flex-1 flex items-center gap-1">
                  ${progressSegmentsHtml}
                </div>
                <span id="guide-player-timecode" class="text-[9.5px] font-bold text-gray-300 tabular-nums flex-shrink-0">
                  00:00 / ${totalDurationStr}
                </span>
              </div>

              <div class="lg:hidden px-2.5 py-1.5 bg-gray-950/90 border-y border-gray-800">
                <div id="guide-steps-strip" class="mouse-drag-scroll relative flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Chọn bước trong video hướng dẫn">
                  ${mobileStepPillsHtml}
                </div>
              </div>

              <div id="guide-stage-viewport" class="relative px-2.5 sm:px-4 pt-2 pb-2.5 bg-gray-900 flex items-center justify-center overflow-hidden cursor-pointer min-h-[275px] sm:min-h-[305px]" title="Chạm vào màn hình video để Tạm dừng đọc kỹ hoặc Phát tiếp">
                <div id="guide-stage-canvas" class="guide-stage-canvas relative z-10 w-full ${deviceMode === 'mobile' ? 'max-w-[332px]' : 'max-w-[500px]'} mx-auto">
                  <div id="guide-player-stage">
                    ${buildDetailedSceneHtml(0, 0, config, deviceMode)}
                  </div>

                  <div id="guide-virtual-cursor" aria-hidden="true"
                    class="guide-virtual-cursor pointer-events-none absolute z-20"
                    style="left: ${firstBeat.left}; top: ${firstBeat.top};">
                    ${buildClickSparkEffectsHtml()}
                    ${buildSleekCursorSvg(firstBeat.pill)}
                  </div>

                  <div id="guide-paused-badge" class="hidden absolute top-2 right-2 z-30 bg-gray-950/95 text-[#ffc72c] border border-[#ffc72c] px-2.5 py-1 rounded-full text-[9.5px] font-black shadow-lg items-center gap-1">
                    ${IconPlaySolid('w-2.5 h-2.5')} Đang tạm dừng — Chạm để xem tiếp
                  </div>
                </div>
              </div>
            </div>

            <div id="guide-video-subtitle-bar" class="px-3.5 py-2.5 bg-gray-950 border-t border-gray-800 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span id="guide-subtitle-action-tag" class="inline-flex items-center gap-1 bg-[#d71920] text-white text-[9.5px] font-black px-2 py-0.5 rounded-md uppercase tracking-wide">
                  ${escapeHtml(firstBeat.actionTag)}
                </span>
                <span id="guide-active-device-label" class="text-[9px] font-bold text-[#ffc72c]">
                  ${deviceMode === 'mobile' ? '📱 Đang xem: Bản Điện Thoại' : '💻 Đang xem: Bản Máy Tính'}
                </span>
              </div>
              <p id="guide-subtitle-html" class="text-xs sm:text-[13px] font-extrabold text-white leading-relaxed animate-guide-subtitle">
                ${firstBeat.subtitleHtml}
              </p>
            </div>
          </div>

          <div class="lg:col-span-5 p-3 sm:p-3.5 bg-[#fffbeb] text-gray-900 border-t lg:border-t-0 lg:border-l border-amber-200 flex flex-col justify-between gap-2.5">
            <div class="space-y-2.5">
              <div class="p-2.5 rounded-xl bg-white border border-amber-200 shadow-xs flex items-start gap-2">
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

              <div class="hidden lg:block space-y-1.5">
                <div class="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-gray-600 px-0.5">
                  <span>Lộ trình 9 bước chi tiết</span>
                  <span class="text-[#d71920]">Bấm để chuyển bước</span>
                </div>
                <div id="guide-desktop-playlist" class="relative grid grid-cols-1 gap-1 max-h-[250px] overflow-y-auto overscroll-contain pr-0.5">
                  ${desktopPlaylistHtml}
                </div>
              </div>
            </div>

            <button type="button" id="btn-start-live-tour"
              class="w-full py-2.5 px-3 rounded-xl bg-[#ffc72c] hover:bg-[#ffbf1a] text-gray-950 border border-amber-400 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95">
              ${IconSparkles('w-3.5 h-3.5 text-[#d71920]')}
              <span>Thực Hành Chỉ Dẫn Trực Tiếp Trên Giao Diện Chính</span>
              ${IconArrowRight('w-3.5 h-3.5')}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  mount() {
    if (!this.rootEl || typeof this.rootEl.querySelector !== 'function') return this;
    ensureGuideImagesPreloaded();

    this._canvasEl = this.rootEl.querySelector('#guide-stage-canvas');
    this._stageEl = this.rootEl.querySelector('#guide-player-stage');
    this._stageViewportEl = this.rootEl.querySelector('#guide-stage-viewport');
    this._pausedBadgeEl = this.rootEl.querySelector('#guide-paused-badge');
    this._badgeEl = this.rootEl.querySelector('#guide-player-badge');
    this._timecodeEl = this.rootEl.querySelector('#guide-player-timecode');
    this._speedBtn = this.rootEl.querySelector('#guide-player-speed');
    this._mobileModeBtn = this.rootEl.querySelector('#guide-device-mobile');
    this._desktopModeBtn = this.rootEl.querySelector('#guide-device-desktop');
    this._deviceIndicatorEl = this.rootEl.querySelector('#guide-device-indicator');
    this._activeDeviceLabelEl = this.rootEl.querySelector('#guide-active-device-label');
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

    this._mobileModeBtn?.addEventListener('click', () => this.setDeviceMode('mobile'));
    this._desktopModeBtn?.addEventListener('click', () => this.setDeviceMode('desktop'));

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
      this._desktopStepBtns = Array.from(this.rootEl.querySelectorAll('[data-guide-desktop-step]'));
      const timelineBtns = Array.from(this.rootEl.querySelectorAll('[data-guide-timeline-jump]'));

      this._stepBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset?.guideStep || 0);
          this.goToScene(idx, true);
        });
      });

      this._desktopStepBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset?.guideDesktopStep || 0);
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
      this._desktopStepBtns = [];
    }

    this._boundResizeSync = () => {
      const beat = getSceneBeatMeta(this.sceneIdx, this.phase, this.config);
      this._syncCursorPositionToTarget(beat);
    };
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', this._boundResizeSync);
    }

    this._syncDeviceModeButtons();
    this._renderCurrentSceneAndPhase(true, { scrollStepListIfNeeded: true });
    this.play();
    return this;
  }

  setDeviceMode(mode) {
    if (mode !== 'mobile' && mode !== 'desktop') return;
    if (this.deviceMode === mode) return;
    this.deviceMode = mode;
    this._syncDeviceModeButtons();
    this._renderCurrentSceneAndPhase(false);

    if (this._stageEl && this._stageEl.classList) {
      this._stageEl.classList.remove('animate-guide-device-switch');
      void this._stageEl.offsetWidth;
      this._stageEl.classList.add('animate-guide-device-switch');
    }

    clearTimeout(this._deviceSwitchTimer);
    this._deviceSwitchTimer = setTimeout(() => {
      const beat = getSceneBeatMeta(this.sceneIdx, this.phase, this.config);
      this._syncCursorPositionToTarget(beat);
    }, 340);
  }

  _syncDeviceModeButtons() {
    const activeCls = 'relative z-10 h-6 px-2.5 rounded-[9px] text-[10px] inline-flex items-center justify-center gap-1 transition-colors duration-200 text-gray-950 font-black';
    const inactiveCls = 'relative z-10 h-6 px-2.5 rounded-[9px] text-[10px] inline-flex items-center justify-center gap-1 transition-colors duration-200 text-white/90 hover:text-white font-bold';

    if (this._deviceIndicatorEl && this._deviceIndicatorEl.style) {
      this._deviceIndicatorEl.style.transform =
        this.deviceMode === 'desktop' ? 'translate3d(100%, 0, 0)' : 'translate3d(0%, 0, 0)';
    }
    if (this._mobileModeBtn) {
      this._mobileModeBtn.className = this.deviceMode === 'mobile' ? activeCls : inactiveCls;
      this._mobileModeBtn.setAttribute?.('aria-pressed', this.deviceMode === 'mobile' ? 'true' : 'false');
    }
    if (this._desktopModeBtn) {
      this._desktopModeBtn.className = this.deviceMode === 'desktop' ? activeCls : inactiveCls;
      this._desktopModeBtn.setAttribute?.('aria-pressed', this.deviceMode === 'desktop' ? 'true' : 'false');
    }
    if (this._activeDeviceLabelEl) {
      this._activeDeviceLabelEl.textContent =
        this.deviceMode === 'mobile' ? '📱 Đang xem: Bản Điện Thoại' : '💻 Đang xem: Bản Máy Tính';
    }
    if (this._canvasEl && this._canvasEl.classList) {
      this._canvasEl.classList.remove('max-w-[332px]', 'max-w-[500px]');
      this._canvasEl.classList.add(this.deviceMode === 'mobile' ? 'max-w-[332px]' : 'max-w-[500px]');
    }
  }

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
      const horizCls = pctX > 54 ? 'right-3' : 'left-4';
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

  _renderCurrentSceneAndPhase(triggerTap = false, { scrollStepListIfNeeded = false } = {}) {
    const scene = GUIDE_VIDEO_SCENES[this.sceneIdx] || GUIDE_VIDEO_SCENES[0];
    const beat = getSceneBeatMeta(this.sceneIdx, this.phase, this.config);

    if (this._stageEl) {
      this._stageEl.innerHTML = buildDetailedSceneHtml(this.sceneIdx, this.phase, this.config, this.deviceMode);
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

      if (scrollStepListIfNeeded) {
        const strip = this.rootEl?.querySelector?.('#guide-steps-strip');
        if (
          strip &&
          activeBtnEl &&
          typeof strip.getBoundingClientRect === 'function' &&
          typeof activeBtnEl.getBoundingClientRect === 'function'
        ) {
          const stripRect = strip.getBoundingClientRect();
          const btnRect = activeBtnEl.getBoundingClientRect();
          if (stripRect.width > 0 && btnRect.width > 0) {
            if (btnRect.left < stripRect.left) {
              strip.scrollLeft = Math.max(0, (strip.scrollLeft || 0) - (stripRect.left - btnRect.left) - 8);
            } else if (btnRect.right > stripRect.right) {
              strip.scrollLeft = (strip.scrollLeft || 0) + (btnRect.right - stripRect.right) + 8;
            }
          }
        }
      }
    }

    if (Array.isArray(this._desktopStepBtns)) {
      let activeDesktopBtn = null;
      this._desktopStepBtns.forEach((btn, idx) => {
        const active = idx === this.sceneIdx;
        if (active) activeDesktopBtn = btn;
        btn.className = `guide-desktop-step-btn w-full text-left px-3 py-2 rounded-xl border transition flex items-center gap-2.5 ${
          active
            ? 'bg-[#d71920] text-white border-[#d71920] shadow-sm'
            : 'bg-white text-gray-800 border-amber-200/80 hover:bg-amber-50'
        }`;
        const badge = btn.querySelector?.(`[data-desktop-step-badge="${idx}"]`);
        if (badge) {
          badge.className = `w-5 h-5 rounded-md text-[10px] font-black flex items-center justify-center flex-shrink-0 ${
            active ? 'bg-[#ffc72c] text-gray-950' : 'bg-amber-100 text-[#d71920]'
          }`;
        }
      });

      if (scrollStepListIfNeeded) {
        const playlist = this.rootEl?.querySelector?.('#guide-desktop-playlist');
        if (
          playlist &&
          activeDesktopBtn &&
          typeof playlist.getBoundingClientRect === 'function' &&
          typeof activeDesktopBtn.getBoundingClientRect === 'function'
        ) {
          const listRect = playlist.getBoundingClientRect();
          const btnRect = activeDesktopBtn.getBoundingClientRect();
          if (listRect.height > 0 && btnRect.height > 0) {
            if (btnRect.top < listRect.top) {
              playlist.scrollTop = Math.max(0, (playlist.scrollTop || 0) - (listRect.top - btnRect.top) - 4);
            } else if (btnRect.bottom > listRect.bottom) {
              playlist.scrollTop = (playlist.scrollTop || 0) + (btnRect.bottom - listRect.bottom) + 4;
            }
          }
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
    this._renderCurrentSceneAndPhase(true, { scrollStepListIfNeeded: true });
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
        this._renderCurrentSceneAndPhase(true, { scrollStepListIfNeeded: true });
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
    clearTimeout(this._deviceSwitchTimer);
    if (this._boundResizeSync && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('resize', this._boundResizeSync);
      this._boundResizeSync = null;
    }
  }
}

/**
 * Chế độ Thực Hành Chỉ Dẫn Trực Tiếp Trên Giao Diện Chính (Tự động thích ứng vị trí cho cả Điện thoại & Máy tính!)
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
      selector: '#category-tabs',
      cursorSubSelector: 'button',
      anchorX: 0.5,
      title: 'Bước 1/6: Giao Diện Thực Đơn & Thanh Danh Mục',
      desc: 'Đây là giao diện Thực Đơn chính! Bạn chạm các danh mục đỏ (Combo, Gà Giòn, Mì Ý, Nước...) hoặc gõ vào ô Tìm kiếm phía trên để chọn món.',
      cursorLabel: 'Chạm chọn nhóm món'
    },
    {
      selector: '.product-card img',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: 'Bước 2/6: Bấm Vào Ảnh Để Xem Chi Tiết Món Ăn',
      desc: 'Chạm trực tiếp vào Ảnh món ăn để phóng to, đọc kỹ danh sách từng thành phần bên trong Combo và xem mức giá đã giảm!',
      cursorLabel: 'Bấm xem chi tiết món'
    },
    {
      selector: '.product-card .btn-select-product',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: 'Bước 3/6: Tùy Chỉnh Up Gà Sốt Cay, Up Size Mì & Nước',
      desc: 'Bấm nút vàng "Tùy Chỉnh Combo" để đổi vị Gà Sốt Cay, nâng cỡ Mì Ý Lớn hoặc đổi Pepsi / 7Up / Mirinda theo ý thích!',
      cursorLabel: 'Bấm tùy chỉnh vị'
    },
    {
      selector: '#floating-cart-bar',
      cursorSubSelector: null,
      anchorX: 0.28,
      title: 'Bước 4/6: Theo Dõi Mốc Giảm Giá & Freeship',
      desc: 'Nhìn vào thanh này để biết đơn đang được giảm bao nhiêu (-15k mỗi 100k gốc) và cần mua thêm bao nhiêu để đạt Mốc 200k FREESHIP!',
      cursorLabel: 'Xem mốc giảm & Freeship'
    },
    {
      selector: '#btn-open-cart-drawer',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: 'Bước 5/6: Mở Giỏ Hàng, Điền Họ Tên & Sao Chép Đơn',
      desc: 'Bấm nút đỏ này để chọn Giao tận nơi / Ăn tại quán, xem gợi ý món bù đủ mốc, điền Họ, Tên, SĐT rồi bấm Sao Chép Đơn.',
      cursorLabel: 'Mở giỏ & sao chép đơn'
    },
    {
      selector: '#header-zalo-btn',
      cursorSubSelector: null,
      anchorX: 0.5,
      title: `Bước 6/6: Bấm Mở Zalo (${displayPhone}) / Facebook Gửi Đơn`,
      desc: 'Sau khi sao chép đơn, bấm vào nút Zalo hoặc Facebook ở đây rồi Dán (Paste) tin nhắn gửi cho chủ shop xác nhận lên đơn ngay!',
      cursorLabel: 'Mở Zalo gửi đơn'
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
          class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-800 flex items-center justify-center transition active:scale-95 flex-shrink-0">
          ${IconX('w-4 h-4')}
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
        const horizCls = cx > viewW * 0.6 ? 'right-3' : 'left-4';
        const vertCls = cy > viewH * 0.8 ? '-top-7' : 'top-3.5';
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
