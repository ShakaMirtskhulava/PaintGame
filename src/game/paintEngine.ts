import type { ToolId } from '../types';
import { haptic, Sfx } from '../audio/sfx';

export interface PaintEngineOptions {
  canvas: HTMLCanvasElement;
  size?: number;
  haptics?: boolean;
}

export class PaintEngine {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private size: number;
  private drawing = false;
  private lastX = 0;
  private lastY = 0;
  private lineStart: { x: number; y: number } | null = null;
  private undoStack: ImageData[] = [];
  private maxUndo = 12;
  private paintTick = 0;

  color = '#FF6B9D';
  tool: ToolId = 'basic-brush';
  brushSize = 18;
  hapticsEnabled = true;

  constructor(opts: PaintEngineOptions) {
    this.canvas = opts.canvas;
    this.size = opts.size ?? 360;
    this.hapticsEnabled = opts.haptics ?? true;
    this.canvas.width = this.size;
    this.canvas.height = this.size;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true })!;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';

    this.clearPaper();
    this.bind();
  }

  clearPaper(): void {
    this.ctx.fillStyle = '#FFFDF8';
    this.ctx.fillRect(0, 0, this.size, this.size);
    // subtle paper grain
    const g = this.ctx.createLinearGradient(0, 0, this.size, this.size);
    g.addColorStop(0, 'rgba(255,182,193,0.04)');
    g.addColorStop(1, 'rgba(76,201,240,0.05)');
    this.ctx.fillStyle = g;
    this.ctx.fillRect(0, 0, this.size, this.size);
    this.undoStack = [];
    this.pushUndo();
  }

  setTool(tool: ToolId): void {
    this.tool = tool;
    if (tool === 'fine-brush') this.brushSize = 6;
    else if (tool === 'wide-brush') this.brushSize = 36;
    else if (tool === 'paint-roller') this.brushSize = 56;
    else if (tool === 'basic-eraser') this.brushSize = 28;
    else if (tool === 'basic-brush') this.brushSize = 18;
  }

  private pushUndo(): void {
    this.undoStack.push(this.ctx.getImageData(0, 0, this.size, this.size));
    if (this.undoStack.length > this.maxUndo) this.undoStack.shift();
  }

  undo(): void {
    if (this.undoStack.length < 2) return;
    this.undoStack.pop();
    const prev = this.undoStack[this.undoStack.length - 1];
    this.ctx.putImageData(prev, 0, 0);
    Sfx.tap();
  }

  private bind(): void {
    const el = this.canvas;
    el.style.touchAction = 'none';

    const pos = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const scaleX = this.size / rect.width;
      const scaleY = this.size / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    };

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const p = pos(e);
      this.drawing = true;
      this.lastX = p.x;
      this.lastY = p.y;
      this.pushUndo();

      if (this.tool === 'paint-bucket') {
        this.floodFill(Math.floor(p.x), Math.floor(p.y));
        this.drawing = false;
        Sfx.fill();
        if (this.hapticsEnabled) haptic([8, 20, 8]);
        return;
      }

      if (this.tool === 'straight-line') {
        this.lineStart = { ...p };
        return;
      }

      this.strokeTo(p.x, p.y, true);
      Sfx.paint();
      if (this.hapticsEnabled) haptic(8);
    });

    el.addEventListener('pointermove', (e) => {
      if (!this.drawing) return;
      const p = pos(e);

      if (this.tool === 'straight-line' && this.lineStart) {
        this.redrawWithPreview(this.lineStart.x, this.lineStart.y, p.x, p.y);
        return;
      }

      this.strokeTo(p.x, p.y, false);
      this.lastX = p.x;
      this.lastY = p.y;
      this.paintTick++;
      if (this.paintTick % 3 === 0) {
        Sfx.paint();
        if (this.hapticsEnabled) haptic(6);
      }
    });

    const end = (e: PointerEvent) => {
      if (!this.drawing) return;
      const p = pos(e);
      if (this.tool === 'straight-line' && this.lineStart) {
        this.ctx.putImageData(this.undoStack[this.undoStack.length - 1], 0, 0);
        this.drawLine(this.lineStart.x, this.lineStart.y, p.x, p.y);
        this.lineStart = null;
        Sfx.paint();
      }
      this.drawing = false;
    };

    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  private redrawWithPreview(x0: number, y0: number, x1: number, y1: number): void {
    const base = this.undoStack[this.undoStack.length - 1];
    this.ctx.putImageData(base, 0, 0);
    this.drawLine(x0, y0, x1, y1);
  }

  private drawLine(x0: number, y0: number, x1: number, y1: number): void {
    this.ctx.save();
    this.applyToolStyle();
    this.ctx.beginPath();
    this.ctx.moveTo(x0, y0);
    this.ctx.lineTo(x1, y1);
    this.ctx.stroke();
    this.ctx.restore();
  }

  private strokeTo(x: number, y: number, start: boolean): void {
    this.ctx.save();
    this.applyToolStyle();
    this.ctx.beginPath();
    if (start) {
      this.ctx.moveTo(x, y);
      this.ctx.lineTo(x + 0.01, y);
    } else {
      const mx = (this.lastX + x) / 2;
      const my = (this.lastY + y) / 2;
      this.ctx.moveTo(this.lastX, this.lastY);
      this.ctx.quadraticCurveTo(this.lastX, this.lastY, mx, my);
    }
    this.ctx.stroke();

    // Soft dab for roller / wide brush — more paint coverage feel
    if (this.tool === 'paint-roller' || this.tool === 'wide-brush') {
      this.ctx.globalAlpha = 0.18;
      this.ctx.beginPath();
      this.ctx.arc(x, y, this.brushSize * 0.55, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.restore();
  }

  private applyToolStyle(): void {
    const erasing = this.tool === 'basic-eraser';
    this.ctx.globalCompositeOperation = erasing ? 'destination-out' : 'source-over';
    this.ctx.strokeStyle = erasing ? 'rgba(0,0,0,1)' : this.color;
    this.ctx.fillStyle = erasing ? 'rgba(0,0,0,1)' : this.color;
    this.ctx.lineWidth = this.brushSize;
    this.ctx.globalAlpha = this.tool === 'paint-roller' ? 0.92 : 0.98;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
  }

  private floodFill(sx: number, sy: number): void {
    if (sx < 0 || sy < 0 || sx >= this.size || sy >= this.size) return;
    const image = this.ctx.getImageData(0, 0, this.size, this.size);
    const data = image.data;
    const w = this.size;
    const h = this.size;
    const i0 = (sy * w + sx) * 4;
    const tr = data[i0];
    const tg = data[i0 + 1];
    const tb = data[i0 + 2];
    const ta = data[i0 + 3];

    const [fr, fg, fb] = hexToRgb(this.color);
    if (tr === fr && tg === fg && tb === fb && ta === 255) return;

    const match = (i: number) =>
      Math.abs(data[i] - tr) < 18 &&
      Math.abs(data[i + 1] - tg) < 18 &&
      Math.abs(data[i + 2] - tb) < 18 &&
      Math.abs(data[i + 3] - ta) < 18;

    const stack = [sx, sy];
    const seen = new Uint8Array(w * h);
    let painted = 0;
    const max = w * h;

    while (stack.length && painted < max) {
      const y = stack.pop()!;
      const x = stack.pop()!;
      const idx = y * w + x;
      if (x < 0 || y < 0 || x >= w || y >= h || seen[idx]) continue;
      const di = idx * 4;
      if (!match(di)) continue;
      seen[idx] = 1;
      data[di] = fr;
      data[di + 1] = fg;
      data[di + 2] = fb;
      data[di + 3] = 255;
      painted++;
      stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    }

    this.ctx.putImageData(image, 0, 0);
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
