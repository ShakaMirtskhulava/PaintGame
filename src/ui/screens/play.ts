import { BASIC_COLORS, EXTENDED_COLORS, SHOP_ITEMS } from '../../data/shop';
import { PaintEngine } from '../../game/paintEngine';
import { createOrder, drawReference } from '../../game/referenceGen';
import { payForAccuracy, scorePainting } from '../../game/scoring';
import { LocalStore } from '../../storage/localStore';
import { haptic, Sfx } from '../../audio/sfx';
import type { OrderBrief, PaintResult, ToolId } from '../../types';
import { navigate } from '../router';

const CANVAS_SIZE = 512;

let lastResult: PaintResult | null = null;

export function getLastResult(): PaintResult | null {
  return lastResult;
}

export function renderPlay(root: HTMLElement): (() => void) | void {
  const user = LocalStore.getCurrentUser();
  if (!user) {
    navigate('auth');
    return;
  }

  const order = createOrder(user.stats.level, user.stats.completedOrders);
  const owned = new Set(user.stats.ownedTools);
  const colors = owned.has('extended-palette') ? EXTENDED_COLORS : BASIC_COLORS;
  const tools = SHOP_ITEMS.filter((i) => i.available && owned.has(i.id) && i.id !== 'extended-palette');

  let timeLeft = order.timeLimit;
  let timerId: number | null = null;
  let engine: PaintEngine | null = null;
  let adUsed = false;
  let submitted = false;
  let selectedTool: ToolId = 'basic-brush';
  let selectedColor = colors[2] ?? '#FF6B9D';
  let refCollapsed = false;

  root.innerHTML = `
    <div class="screen play-screen play-immersive">
      <div class="paint-stage">
        <div class="paper-frame full-bleed">
          <canvas id="paint-canvas" width="${CANVAS_SIZE}" height="${CANVAS_SIZE}"></canvas>
          <div class="paint-sheen" aria-hidden="true"></div>
          <div class="paper-grain" aria-hidden="true"></div>
        </div>

        <header class="play-hud">
          <div class="customer-chip glass">
            <span class="face" aria-hidden="true">${moodFace(order.customerMood)}</span>
            <div class="customer-meta">
              <strong>${order.customerName}</strong>
              <span>${order.subjectName} · $${order.maxPay}</span>
            </div>
          </div>
          <div class="hud-right">
            <div class="level-pill glass" title="Painter level">Lv ${order.level}</div>
            <div class="timer glass" id="timer"><span id="timer-val">${timeLeft}</span>s</div>
          </div>
        </header>

        <aside class="ref-float" id="ref-float">
          <button type="button" class="ref-toggle" id="ref-toggle" aria-label="Toggle reference">−</button>
          <div class="ref-polaroid" id="ref-body">
            <span class="ref-stamp">Reference</span>
            <canvas id="ref-canvas" width="${CANVAS_SIZE}" height="${CANVAS_SIZE}"></canvas>
            <p class="ref-caption">${order.subjectName}</p>
          </div>
        </aside>
      </div>

      <div class="paint-dock glass-dock">
        <div class="tool-row" id="tool-row">
          ${tools
            .map(
              (t) => `
            <button type="button" class="tool-btn ${t.id === selectedTool ? 'active' : ''}" data-tool="${t.id}" title="${t.name}">
              <span>${t.icon}</span>
            </button>`,
            )
            .join('')}
          <button type="button" class="tool-btn" id="undo-btn" title="Undo">↩️</button>
        </div>

        ${
          owned.has('adjustable-brush')
            ? `<div class="size-row" id="size-row">
          <label>Size <input type="range" id="brush-size" min="4" max="64" value="18" /></label>
        </div>`
            : `<div class="size-row hidden" id="size-row"></div>`
        }

        <div class="palette" id="palette">
          ${colors
            .map(
              (c) => `
            <button type="button" class="swatch ${c === selectedColor ? 'active' : ''}" data-color="${c}" style="--c:${c}" aria-label="${c}"></button>`,
            )
            .join('')}
        </div>

        <button type="button" class="btn btn-primary btn-block dock-submit" id="btn-submit">Submit</button>
      </div>

      <div class="modal hidden" id="time-modal">
        <div class="modal-card">
          <h3>Time’s up!</h3>
          <p>Submit now, or watch a quick ad for +30 seconds.</p>
          <button type="button" class="btn btn-primary btn-block" id="btn-finish">Finish painting</button>
          <button type="button" class="btn btn-ad btn-block" id="btn-ad-time">▶ Watch ad (+30s)</button>
        </div>
      </div>

      <div class="modal hidden" id="ad-modal">
        <div class="modal-card ad-card">
          <p class="ad-label">Sponsored</p>
          <div class="fake-ad">
            <div class="fake-ad-art"></div>
            <p>Paint Pro Brushes</p>
            <span>Mock rewarded ad</span>
          </div>
          <div class="ad-progress"><div id="ad-bar"></div></div>
          <p class="muted" id="ad-status">Watching… 3</p>
        </div>
      </div>
    </div>
  `;

  const refCanvas = root.querySelector<HTMLCanvasElement>('#ref-canvas')!;
  const paintCanvas = root.querySelector<HTMLCanvasElement>('#paint-canvas')!;
  drawReference(refCanvas, order, CANVAS_SIZE);

  engine = new PaintEngine({
    canvas: paintCanvas,
    size: CANVAS_SIZE,
    haptics: user.stats.hapticsEnabled,
  });
  engine.color = selectedColor;
  engine.setTool(selectedTool);

  const timerEl = root.querySelector<HTMLElement>('#timer')!;
  const timerVal = root.querySelector<HTMLElement>('#timer-val')!;
  const timeModal = root.querySelector<HTMLElement>('#time-modal')!;
  const adModal = root.querySelector<HTMLElement>('#ad-modal')!;
  const refFloat = root.querySelector<HTMLElement>('#ref-float')!;
  const refToggle = root.querySelector<HTMLButtonElement>('#ref-toggle')!;

  refToggle.addEventListener('click', () => {
    refCollapsed = !refCollapsed;
    refFloat.classList.toggle('collapsed', refCollapsed);
    refToggle.textContent = refCollapsed ? '+' : '−';
    Sfx.tap();
  });

  const tick = () => {
    timeLeft -= 1;
    timerVal.textContent = String(Math.max(0, timeLeft));
    if (timeLeft <= 10) timerEl.classList.add('urgent');
    if (timeLeft <= 5 && timeLeft > 0) Sfx.tick();
    if (timeLeft <= 0) {
      stopTimer();
      if (!submitted) timeModal.classList.remove('hidden');
    }
  };

  const startTimer = () => {
    stopTimer();
    timerId = window.setInterval(tick, 1000);
  };

  const stopTimer = () => {
    if (timerId != null) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  startTimer();

  root.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTool = btn.dataset.tool as ToolId;
      engine?.setTool(selectedTool);
      root.querySelectorAll('.tool-btn[data-tool]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const sizeRow = root.querySelector('#size-row');
      if (sizeRow && selectedTool === 'adjustable-brush') sizeRow.classList.remove('hidden');
      Sfx.tap();
      haptic(8);
    });
  });

  root.querySelector('#undo-btn')?.addEventListener('click', () => {
    engine?.undo();
  });

  const sizeInput = root.querySelector<HTMLInputElement>('#brush-size');
  sizeInput?.addEventListener('input', () => {
    if (!engine) return;
    engine.brushSize = Number(sizeInput.value);
  });

  root.querySelectorAll<HTMLButtonElement>('[data-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedColor = btn.dataset.color!;
      if (engine) engine.color = selectedColor;
      root.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
      btn.classList.add('active');
      Sfx.tap();
    });
  });

  const submit = () => {
    if (submitted || !engine) return;
    submitted = true;
    stopTimer();
    timeModal.classList.add('hidden');
    adModal.classList.add('hidden');

    const accuracy = scorePainting(paintCanvas, refCanvas);
    const pay = payForAccuracy(order.maxPay, accuracy);
    lastResult = { accuracy, pay, maxPay: order.maxPay, doubled: false, order };
    if (accuracy >= 70) Sfx.success();
    else Sfx.fail();
    haptic(accuracy >= 70 ? [12, 40, 12] : 30);
    navigate('result');
  };

  root.querySelector('#btn-submit')!.addEventListener('click', () => {
    Sfx.tap();
    submit();
  });

  root.querySelector('#btn-finish')!.addEventListener('click', () => {
    Sfx.tap();
    submit();
  });

  root.querySelector('#btn-ad-time')!.addEventListener('click', () => {
    if (adUsed) return;
    runMockAd(adModal, () => {
      adUsed = true;
      timeLeft += 30;
      timerVal.textContent = String(timeLeft);
      timerEl.classList.remove('urgent');
      timeModal.classList.add('hidden');
      Sfx.ad();
      startTimer();
      const adBtn = root.querySelector<HTMLButtonElement>('#btn-ad-time');
      if (adBtn) adBtn.disabled = true;
    });
  });

  return () => {
    stopTimer();
    engine = null;
  };
}

function moodFace(mood: OrderBrief['customerMood']): string {
  if (mood === 'happy') return '😊';
  if (mood === 'grumpy') return '😤';
  return '😐';
}

function runMockAd(modal: HTMLElement, onDone: () => void): void {
  modal.classList.remove('hidden');
  const bar = modal.querySelector<HTMLElement>('#ad-bar')!;
  const status = modal.querySelector<HTMLElement>('#ad-status')!;
  bar.style.width = '0%';
  let left = 3;
  status.textContent = `Watching… ${left}`;
  const id = window.setInterval(() => {
    left -= 1;
    bar.style.width = `${((3 - left) / 3) * 100}%`;
    if (left <= 0) {
      clearInterval(id);
      bar.style.width = '100%';
      modal.classList.add('hidden');
      onDone();
    } else {
      status.textContent = `Watching… ${left}`;
    }
  }, 1000);
}
