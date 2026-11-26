/**
 * Cartoon real-life subjects drawn with canvas paths.
 * Higher tiers = more parts / detail, not random clutter.
 */

export type SubjectId =
  | 'apple'
  | 'balloon'
  | 'sun'
  | 'heart'
  | 'icecream'
  | 'tree'
  | 'house'
  | 'fish'
  | 'mushroom'
  | 'cupcake'
  | 'sailboat'
  | 'cat'
  | 'flowerpot'
  | 'rocket'
  | 'burger'
  | 'owl'
  | 'castle'
  | 'cactus'
  | 'penguin'
  | 'bicycle'
  | 'cake'
  | 'robot'
  | 'landscape'
  | 'fishbowl';

export interface SubjectDef {
  id: SubjectId;
  name: string;
  tier: 1 | 2 | 3 | 4 | 5;
  basePay: number;
  timeBonus: number; // extra seconds
  draw: (ctx: CanvasRenderingContext2D, size: number, rand: () => number) => void;
}

function paper(ctx: CanvasRenderingContext2D, size: number): void {
  ctx.fillStyle = '#FFFDF8';
  ctx.fillRect(0, 0, size, size);
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot = 0,
): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

const SUBJECTS: SubjectDef[] = [
  // —— Tier 1 ——
  {
    id: 'apple',
    name: 'Apple',
    tier: 1,
    basePay: 90,
    timeBonus: 8,
    draw(ctx, size) {
      paper(ctx, size);
      const cx = size * 0.5;
      const cy = size * 0.55;
      ctx.fillStyle = '#E63946';
      ellipse(ctx, cx, cy, size * 0.28, size * 0.26);
      ctx.fillStyle = '#C1121F';
      ellipse(ctx, cx - size * 0.08, cy - size * 0.02, size * 0.1, size * 0.18);
      ctx.strokeStyle = '#6B4226';
      ctx.lineWidth = size * 0.025;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.24);
      ctx.quadraticCurveTo(cx + size * 0.04, cy - size * 0.38, cx + size * 0.02, cy - size * 0.42);
      ctx.stroke();
      ctx.fillStyle = '#2A9D8F';
      ctx.beginPath();
      ctx.ellipse(cx + size * 0.12, cy - size * 0.3, size * 0.1, size * 0.05, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ellipse(ctx, cx - size * 0.12, cy - size * 0.08, size * 0.06, size * 0.1);
    },
  },
  {
    id: 'balloon',
    name: 'Balloon',
    tier: 1,
    basePay: 85,
    timeBonus: 10,
    draw(ctx, size, rand) {
      paper(ctx, size);
      const colors = ['#FF5C8A', '#4CC9F0', '#FFD166', '#9B5DE5'];
      const c = colors[Math.floor(rand() * colors.length)];
      const cx = size * 0.5;
      const cy = size * 0.4;
      ctx.fillStyle = c;
      ellipse(ctx, cx, cy, size * 0.22, size * 0.26);
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.04, cy + size * 0.24);
      ctx.lineTo(cx, cy + size * 0.3);
      ctx.lineTo(cx + size * 0.04, cy + size * 0.24);
      ctx.fill();
      ctx.strokeStyle = '#5B6475';
      ctx.lineWidth = size * 0.012;
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.3);
      ctx.quadraticCurveTo(cx + size * 0.08, cy + size * 0.5, cx - size * 0.02, cy + size * 0.72);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ellipse(ctx, cx - size * 0.08, cy - size * 0.08, size * 0.05, size * 0.08);
    },
  },
  {
    id: 'sun',
    name: 'Sunny Day',
    tier: 1,
    basePay: 95,
    timeBonus: 8,
    draw(ctx, size) {
      paper(ctx, size);
      const cx = size * 0.5;
      const cy = size * 0.48;
      ctx.strokeStyle = '#FFB703';
      ctx.lineWidth = size * 0.035;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * size * 0.22, cy + Math.sin(a) * size * 0.22);
        ctx.lineTo(cx + Math.cos(a) * size * 0.34, cy + Math.sin(a) * size * 0.34);
        ctx.stroke();
      }
      ctx.fillStyle = '#FFD166';
      ellipse(ctx, cx, cy, size * 0.2, size * 0.2);
      ctx.fillStyle = '#1F2430';
      ellipse(ctx, cx - size * 0.07, cy - size * 0.02, size * 0.025, size * 0.035);
      ellipse(ctx, cx + size * 0.07, cy - size * 0.02, size * 0.025, size * 0.035);
      ctx.strokeStyle = '#1F2430';
      ctx.lineWidth = size * 0.02;
      ctx.beginPath();
      ctx.arc(cx, cy + size * 0.04, size * 0.08, 0.15, Math.PI - 0.15);
      ctx.stroke();
    },
  },
  {
    id: 'heart',
    name: 'Heart',
    tier: 1,
    basePay: 80,
    timeBonus: 10,
    draw(ctx, size) {
      paper(ctx, size);
      const cx = size * 0.5;
      const cy = size * 0.48;
      ctx.fillStyle = '#FF5C8A';
      ctx.beginPath();
      ctx.moveTo(cx, cy + size * 0.22);
      ctx.bezierCurveTo(cx - size * 0.4, cy + size * 0.02, cx - size * 0.35, cy - size * 0.28, cx, cy - size * 0.08);
      ctx.bezierCurveTo(cx + size * 0.35, cy - size * 0.28, cx + size * 0.4, cy + size * 0.02, cx, cy + size * 0.22);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ellipse(ctx, cx - size * 0.1, cy - size * 0.05, size * 0.06, size * 0.04, -0.4);
    },
  },
  {
    id: 'icecream',
    name: 'Ice Cream',
    tier: 1,
    basePay: 100,
    timeBonus: 6,
    draw(ctx, size) {
      paper(ctx, size);
      const cx = size * 0.5;
      ctx.fillStyle = '#E9C46A';
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.14, size * 0.52);
      ctx.lineTo(cx + size * 0.14, size * 0.52);
      ctx.lineTo(cx, size * 0.88);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#C9A227';
      ctx.lineWidth = size * 0.012;
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.06, size * 0.58);
      ctx.lineTo(cx + size * 0.02, size * 0.72);
      ctx.moveTo(cx + size * 0.05, size * 0.56);
      ctx.lineTo(cx - size * 0.02, size * 0.7);
      ctx.stroke();
      ctx.fillStyle = '#FF85A1';
      ellipse(ctx, cx, size * 0.42, size * 0.16, size * 0.14);
      ctx.fillStyle = '#4CC9F0';
      ellipse(ctx, cx, size * 0.3, size * 0.14, size * 0.12);
      ctx.fillStyle = '#FFF';
      ellipse(ctx, cx + size * 0.04, size * 0.24, size * 0.04, size * 0.03);
    },
  },

  // —— Tier 2 ——
  {
    id: 'tree',
    name: 'Tree',
    tier: 2,
    basePay: 140,
    timeBonus: 4,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#8B5E3C';
      roundRectPath(ctx, size * 0.44, size * 0.55, size * 0.12, size * 0.3, 6);
      ctx.fill();
      ctx.fillStyle = '#2A9D8F';
      ellipse(ctx, size * 0.5, size * 0.42, size * 0.28, size * 0.24);
      ctx.fillStyle = '#06D6A0';
      ellipse(ctx, size * 0.38, size * 0.48, size * 0.16, size * 0.14);
      ellipse(ctx, size * 0.62, size * 0.46, size * 0.15, size * 0.13);
      ctx.fillStyle = '#E63946';
      ellipse(ctx, size * 0.4, size * 0.4, size * 0.035, size * 0.035);
      ellipse(ctx, size * 0.58, size * 0.36, size * 0.03, size * 0.03);
      ctx.fillStyle = '#A8DADC';
      ctx.fillRect(0, size * 0.82, size, size * 0.18);
    },
  },
  {
    id: 'house',
    name: 'Cozy House',
    tier: 2,
    basePay: 160,
    timeBonus: 2,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#4CC9F0';
      ctx.fillRect(0, 0, size, size * 0.55);
      ctx.fillStyle = '#FFD166';
      ellipse(ctx, size * 0.78, size * 0.18, size * 0.08, size * 0.08);
      ctx.fillStyle = '#E9C46A';
      ctx.fillRect(0, size * 0.7, size, size * 0.3);
      ctx.fillStyle = '#F4A261';
      roundRectPath(ctx, size * 0.22, size * 0.42, size * 0.56, size * 0.38, 4);
      ctx.fill();
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(size * 0.16, size * 0.44);
      ctx.lineTo(size * 0.5, size * 0.18);
      ctx.lineTo(size * 0.84, size * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#264653';
      roundRectPath(ctx, size * 0.42, size * 0.58, size * 0.14, size * 0.22, 3);
      ctx.fill();
      ctx.fillStyle = '#4CC9F0';
      roundRectPath(ctx, size * 0.28, size * 0.5, size * 0.12, size * 0.1, 3);
      ctx.fill();
      roundRectPath(ctx, size * 0.6, size * 0.5, size * 0.12, size * 0.1, 3);
      ctx.fill();
    },
  },
  {
    id: 'fish',
    name: 'Fish',
    tier: 2,
    basePay: 145,
    timeBonus: 4,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#A8DADC';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#457B9D';
      ellipse(ctx, size * 0.48, size * 0.5, size * 0.26, size * 0.16);
      ctx.beginPath();
      ctx.moveTo(size * 0.22, size * 0.5);
      ctx.lineTo(size * 0.08, size * 0.35);
      ctx.lineTo(size * 0.08, size * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.36);
      ctx.lineTo(size * 0.58, size * 0.22);
      ctx.lineTo(size * 0.62, size * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFF';
      ellipse(ctx, size * 0.6, size * 0.46, size * 0.045, size * 0.045);
      ctx.fillStyle = '#1F2430';
      ellipse(ctx, size * 0.62, size * 0.46, size * 0.02, size * 0.02);
    },
  },
  {
    id: 'mushroom',
    name: 'Mushroom',
    tier: 2,
    basePay: 135,
    timeBonus: 5,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#E9C46A';
      ctx.fillRect(0, size * 0.78, size, size * 0.22);
      ctx.fillStyle = '#FFF8E7';
      roundRectPath(ctx, size * 0.4, size * 0.48, size * 0.2, size * 0.35, 10);
      ctx.fill();
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.ellipse(size * 0.5, size * 0.42, size * 0.28, size * 0.2, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#FFF';
      ellipse(ctx, size * 0.4, size * 0.38, size * 0.045, size * 0.04);
      ellipse(ctx, size * 0.55, size * 0.32, size * 0.05, size * 0.045);
      ellipse(ctx, size * 0.62, size * 0.42, size * 0.035, size * 0.03);
    },
  },
  {
    id: 'cupcake',
    name: 'Cupcake',
    tier: 2,
    basePay: 150,
    timeBonus: 3,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#F4A261';
      ctx.beginPath();
      ctx.moveTo(size * 0.3, size * 0.55);
      ctx.lineTo(size * 0.7, size * 0.55);
      ctx.lineTo(size * 0.62, size * 0.85);
      ctx.lineTo(size * 0.38, size * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FF85A1';
      ellipse(ctx, size * 0.5, size * 0.48, size * 0.22, size * 0.12);
      ellipse(ctx, size * 0.5, size * 0.4, size * 0.18, size * 0.1);
      ctx.fillStyle = '#E63946';
      ellipse(ctx, size * 0.5, size * 0.3, size * 0.05, size * 0.05);
      ctx.fillStyle = '#FFD166';
      ctx.fillRect(size * 0.48, size * 0.18, size * 0.04, size * 0.12);
    },
  },

  // —— Tier 3 ——
  {
    id: 'sailboat',
    name: 'Sailboat',
    tier: 3,
    basePay: 210,
    timeBonus: 0,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#4CC9F0';
      ctx.fillRect(0, 0, size, size * 0.62);
      ctx.fillStyle = '#FFF';
      ellipse(ctx, size * 0.22, size * 0.2, size * 0.1, size * 0.06);
      ellipse(ctx, size * 0.3, size * 0.2, size * 0.08, size * 0.05);
      ctx.fillStyle = '#457B9D';
      ctx.fillRect(0, size * 0.62, size, size * 0.38);
      ctx.fillStyle = '#E9C46A';
      ctx.beginPath();
      ctx.moveTo(size * 0.22, size * 0.62);
      ctx.lineTo(size * 0.78, size * 0.62);
      ctx.lineTo(size * 0.68, size * 0.74);
      ctx.lineTo(size * 0.32, size * 0.74);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6B4226';
      ctx.lineWidth = size * 0.02;
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.62);
      ctx.lineTo(size * 0.5, size * 0.22);
      ctx.stroke();
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.moveTo(size * 0.52, size * 0.24);
      ctx.lineTo(size * 0.78, size * 0.55);
      ctx.lineTo(size * 0.52, size * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(size * 0.48, size * 0.3);
      ctx.lineTo(size * 0.28, size * 0.55);
      ctx.lineTo(size * 0.48, size * 0.55);
      ctx.closePath();
      ctx.fill();
    },
  },
  {
    id: 'cat',
    name: 'Kitty',
    tier: 3,
    basePay: 220,
    timeBonus: -2,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#F4A261';
      ellipse(ctx, size * 0.5, size * 0.58, size * 0.28, size * 0.22);
      ellipse(ctx, size * 0.5, size * 0.38, size * 0.2, size * 0.18);
      ctx.beginPath();
      ctx.moveTo(size * 0.34, size * 0.32);
      ctx.lineTo(size * 0.3, size * 0.12);
      ctx.lineTo(size * 0.44, size * 0.28);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(size * 0.66, size * 0.32);
      ctx.lineTo(size * 0.7, size * 0.12);
      ctx.lineTo(size * 0.56, size * 0.28);
      ctx.fill();
      ctx.fillStyle = '#FF85A1';
      ctx.beginPath();
      ctx.moveTo(size * 0.34, size * 0.28);
      ctx.lineTo(size * 0.33, size * 0.18);
      ctx.lineTo(size * 0.4, size * 0.26);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(size * 0.66, size * 0.28);
      ctx.lineTo(size * 0.67, size * 0.18);
      ctx.lineTo(size * 0.6, size * 0.26);
      ctx.fill();
      ctx.fillStyle = '#1F2430';
      ellipse(ctx, size * 0.43, size * 0.36, size * 0.03, size * 0.04);
      ellipse(ctx, size * 0.57, size * 0.36, size * 0.03, size * 0.04);
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.4);
      ctx.lineTo(size * 0.46, size * 0.46);
      ctx.lineTo(size * 0.54, size * 0.46);
      ctx.fill();
      ctx.strokeStyle = '#1F2430';
      ctx.lineWidth = size * 0.012;
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.46);
      ctx.lineTo(size * 0.5, size * 0.5);
      ctx.moveTo(size * 0.38, size * 0.44);
      ctx.lineTo(size * 0.22, size * 0.4);
      ctx.moveTo(size * 0.62, size * 0.44);
      ctx.lineTo(size * 0.78, size * 0.4);
      ctx.stroke();
    },
  },
  {
    id: 'flowerpot',
    name: 'Flower Pot',
    tier: 3,
    basePay: 200,
    timeBonus: 0,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#E76F51';
      ctx.beginPath();
      ctx.moveTo(size * 0.32, size * 0.58);
      ctx.lineTo(size * 0.68, size * 0.58);
      ctx.lineTo(size * 0.62, size * 0.88);
      ctx.lineTo(size * 0.38, size * 0.88);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(size * 0.28, size * 0.54, size * 0.44, size * 0.06);
      ctx.strokeStyle = '#2A9D8F';
      ctx.lineWidth = size * 0.025;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.54);
      ctx.lineTo(size * 0.5, size * 0.32);
      ctx.stroke();
      const petals = ['#FF5C8A', '#FFD166', '#9B5DE5', '#4CC9F0', '#FF5C8A'];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.fillStyle = petals[i];
        ellipse(
          ctx,
          size * 0.5 + Math.cos(a) * size * 0.1,
          size * 0.28 + Math.sin(a) * size * 0.1,
          size * 0.07,
          size * 0.05,
          a,
        );
      }
      ctx.fillStyle = '#FFD166';
      ellipse(ctx, size * 0.5, size * 0.28, size * 0.05, size * 0.05);
    },
  },
  {
    id: 'rocket',
    name: 'Rocket',
    tier: 3,
    basePay: 230,
    timeBonus: -4,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#1D3557';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#FFF';
      for (let i = 0; i < 12; i++) {
        ellipse(ctx, ((i * 67) % size), ((i * 97) % (size * 0.7)), 2, 2);
      }
      ctx.fillStyle = '#E8EEF5';
      roundRectPath(ctx, size * 0.4, size * 0.22, size * 0.2, size * 0.42, 20);
      ctx.fill();
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(size * 0.4, size * 0.26);
      ctx.lineTo(size * 0.5, size * 0.08);
      ctx.lineTo(size * 0.6, size * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4CC9F0';
      ellipse(ctx, size * 0.5, size * 0.4, size * 0.055, size * 0.055);
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(size * 0.4, size * 0.55);
      ctx.lineTo(size * 0.28, size * 0.7);
      ctx.lineTo(size * 0.4, size * 0.62);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(size * 0.6, size * 0.55);
      ctx.lineTo(size * 0.72, size * 0.7);
      ctx.lineTo(size * 0.6, size * 0.62);
      ctx.fill();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.moveTo(size * 0.42, size * 0.64);
      ctx.lineTo(size * 0.5, size * 0.88);
      ctx.lineTo(size * 0.58, size * 0.64);
      ctx.fill();
      ctx.fillStyle = '#F77F00';
      ctx.beginPath();
      ctx.moveTo(size * 0.45, size * 0.64);
      ctx.lineTo(size * 0.5, size * 0.8);
      ctx.lineTo(size * 0.55, size * 0.64);
      ctx.fill();
    },
  },
  {
    id: 'burger',
    name: 'Burger',
    tier: 3,
    basePay: 215,
    timeBonus: -2,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#E9C46A';
      ctx.beginPath();
      ctx.ellipse(size * 0.5, size * 0.38, size * 0.28, size * 0.14, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#2A9D8F';
      roundRectPath(ctx, size * 0.24, size * 0.4, size * 0.52, size * 0.06, 4);
      ctx.fill();
      ctx.fillStyle = '#E63946';
      roundRectPath(ctx, size * 0.26, size * 0.46, size * 0.48, size * 0.05, 3);
      ctx.fill();
      ctx.fillStyle = '#6B4226';
      roundRectPath(ctx, size * 0.25, size * 0.51, size * 0.5, size * 0.08, 6);
      ctx.fill();
      ctx.fillStyle = '#FFD166';
      roundRectPath(ctx, size * 0.28, size * 0.58, size * 0.44, size * 0.04, 3);
      ctx.fill();
      ctx.fillStyle = '#E9C46A';
      roundRectPath(ctx, size * 0.24, size * 0.62, size * 0.52, size * 0.1, 8);
      ctx.fill();
      ctx.fillStyle = '#FFF';
      ellipse(ctx, size * 0.4, size * 0.32, size * 0.02, size * 0.015);
      ellipse(ctx, size * 0.55, size * 0.3, size * 0.02, size * 0.015);
    },
  },

  // —— Tier 4 ——
  {
    id: 'owl',
    name: 'Owl',
    tier: 4,
    basePay: 300,
    timeBonus: -6,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#8B5E3C';
      ellipse(ctx, size * 0.5, size * 0.55, size * 0.26, size * 0.3);
      ellipse(ctx, size * 0.5, size * 0.35, size * 0.22, size * 0.2);
      ctx.fillStyle = '#E9C46A';
      ellipse(ctx, size * 0.4, size * 0.34, size * 0.09, size * 0.1);
      ellipse(ctx, size * 0.6, size * 0.34, size * 0.09, size * 0.1);
      ctx.fillStyle = '#1F2430';
      ellipse(ctx, size * 0.4, size * 0.34, size * 0.04, size * 0.045);
      ellipse(ctx, size * 0.6, size * 0.34, size * 0.04, size * 0.045);
      ctx.fillStyle = '#F77F00';
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.4);
      ctx.lineTo(size * 0.45, size * 0.46);
      ctx.lineTo(size * 0.55, size * 0.46);
      ctx.fill();
      ctx.fillStyle = '#C9A227';
      ellipse(ctx, size * 0.5, size * 0.62, size * 0.14, size * 0.16);
      ctx.fillStyle = '#6B4226';
      ctx.beginPath();
      ctx.moveTo(size * 0.32, size * 0.28);
      ctx.lineTo(size * 0.28, size * 0.12);
      ctx.lineTo(size * 0.42, size * 0.24);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(size * 0.68, size * 0.28);
      ctx.lineTo(size * 0.72, size * 0.12);
      ctx.lineTo(size * 0.58, size * 0.24);
      ctx.fill();
    },
  },
  {
    id: 'castle',
    name: 'Castle',
    tier: 4,
    basePay: 320,
    timeBonus: -8,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#A8DADC';
      ctx.fillRect(0, 0, size, size * 0.7);
      ctx.fillStyle = '#2A9D8F';
      ctx.fillRect(0, size * 0.7, size, size * 0.3);
      ctx.fillStyle = '#ADB5BD';
      ctx.fillRect(size * 0.22, size * 0.4, size * 0.56, size * 0.4);
      ctx.fillRect(size * 0.18, size * 0.28, size * 0.16, size * 0.52);
      ctx.fillRect(size * 0.66, size * 0.28, size * 0.16, size * 0.52);
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(size * 0.16, size * 0.3);
      ctx.lineTo(size * 0.26, size * 0.14);
      ctx.lineTo(size * 0.36, size * 0.3);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(size * 0.64, size * 0.3);
      ctx.lineTo(size * 0.74, size * 0.14);
      ctx.lineTo(size * 0.84, size * 0.3);
      ctx.fill();
      ctx.fillStyle = '#1F2430';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(size * (0.28 + i * 0.12), size * 0.36, size * 0.06, size * 0.06);
      }
      roundRectPath(ctx, size * 0.44, size * 0.58, size * 0.12, size * 0.22, 2);
      ctx.fill();
      ctx.fillStyle = '#FFD166';
      ellipse(ctx, size * 0.5, size * 0.18, size * 0.06, size * 0.06);
    },
  },
  {
    id: 'cactus',
    name: 'Cactus',
    tier: 4,
    basePay: 280,
    timeBonus: -4,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#E9C46A';
      ctx.fillRect(0, size * 0.75, size, size * 0.25);
      ctx.fillStyle = '#2A9D8F';
      roundRectPath(ctx, size * 0.42, size * 0.28, size * 0.16, size * 0.5, 16);
      ctx.fill();
      roundRectPath(ctx, size * 0.22, size * 0.4, size * 0.22, size * 0.12, 12);
      ctx.fill();
      roundRectPath(ctx, size * 0.22, size * 0.4, size * 0.12, size * 0.22, 12);
      ctx.fill();
      roundRectPath(ctx, size * 0.56, size * 0.36, size * 0.22, size * 0.12, 12);
      ctx.fill();
      roundRectPath(ctx, size * 0.66, size * 0.28, size * 0.12, size * 0.2, 12);
      ctx.fill();
      ctx.fillStyle = '#E63946';
      ellipse(ctx, size * 0.5, size * 0.24, size * 0.05, size * 0.05);
      ctx.fillStyle = '#FFD166';
      ellipse(ctx, size * 0.5, size * 0.24, size * 0.025, size * 0.025);
    },
  },
  {
    id: 'penguin',
    name: 'Penguin',
    tier: 4,
    basePay: 310,
    timeBonus: -6,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#1F2430';
      ellipse(ctx, size * 0.5, size * 0.55, size * 0.22, size * 0.28);
      ellipse(ctx, size * 0.5, size * 0.32, size * 0.16, size * 0.15);
      ctx.fillStyle = '#FFF';
      ellipse(ctx, size * 0.5, size * 0.58, size * 0.14, size * 0.2);
      ellipse(ctx, size * 0.5, size * 0.34, size * 0.12, size * 0.11);
      ctx.fillStyle = '#1F2430';
      ellipse(ctx, size * 0.44, size * 0.32, size * 0.025, size * 0.03);
      ellipse(ctx, size * 0.56, size * 0.32, size * 0.025, size * 0.03);
      ctx.fillStyle = '#F77F00';
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.36);
      ctx.lineTo(size * 0.44, size * 0.42);
      ctx.lineTo(size * 0.56, size * 0.42);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(size * 0.4, size * 0.8);
      ctx.lineTo(size * 0.48, size * 0.8);
      ctx.lineTo(size * 0.44, size * 0.88);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(size * 0.52, size * 0.8);
      ctx.lineTo(size * 0.6, size * 0.8);
      ctx.lineTo(size * 0.56, size * 0.88);
      ctx.fill();
      ctx.fillStyle = '#E63946';
      roundRectPath(ctx, size * 0.38, size * 0.48, size * 0.24, size * 0.08, 4);
      ctx.fill();
    },
  },
  {
    id: 'bicycle',
    name: 'Bicycle',
    tier: 4,
    basePay: 330,
    timeBonus: -8,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.strokeStyle = '#1F2430';
      ctx.lineWidth = size * 0.03;
      ctx.beginPath();
      ctx.arc(size * 0.28, size * 0.62, size * 0.14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(size * 0.72, size * 0.62, size * 0.14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#E63946';
      ctx.lineWidth = size * 0.025;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(size * 0.28, size * 0.62);
      ctx.lineTo(size * 0.48, size * 0.42);
      ctx.lineTo(size * 0.66, size * 0.62);
      ctx.lineTo(size * 0.48, size * 0.42);
      ctx.lineTo(size * 0.52, size * 0.28);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(size * 0.48, size * 0.42);
      ctx.lineTo(size * 0.36, size * 0.32);
      ctx.stroke();
      ctx.strokeStyle = '#1F2430';
      ctx.beginPath();
      ctx.moveTo(size * 0.3, size * 0.28);
      ctx.lineTo(size * 0.42, size * 0.28);
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ellipse(ctx, size * 0.52, size * 0.26, size * 0.04, size * 0.025);
    },
  },

  // —— Tier 5 ——
  {
    id: 'cake',
    name: 'Birthday Cake',
    tier: 5,
    basePay: 420,
    timeBonus: -10,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#FF85A1';
      roundRectPath(ctx, size * 0.22, size * 0.48, size * 0.56, size * 0.28, 8);
      ctx.fill();
      ctx.fillStyle = '#FFF';
      roundRectPath(ctx, size * 0.22, size * 0.42, size * 0.56, size * 0.1, 6);
      ctx.fill();
      ctx.fillStyle = '#4CC9F0';
      roundRectPath(ctx, size * 0.28, size * 0.3, size * 0.44, size * 0.16, 8);
      ctx.fill();
      ctx.fillStyle = '#FFD166';
      for (let i = 0; i < 3; i++) {
        const x = size * (0.38 + i * 0.12);
        ctx.fillRect(x, size * 0.18, size * 0.03, size * 0.14);
        ctx.beginPath();
        ctx.moveTo(x + size * 0.015, size * 0.12);
        ctx.quadraticCurveTo(x + size * 0.04, size * 0.1, x + size * 0.015, size * 0.06);
        ctx.quadraticCurveTo(x - size * 0.01, size * 0.1, x + size * 0.015, size * 0.12);
        ctx.fillStyle = '#F77F00';
        ctx.fill();
        ctx.fillStyle = '#FFD166';
      }
      ctx.fillStyle = '#E63946';
      ellipse(ctx, size * 0.35, size * 0.55, size * 0.03, size * 0.03);
      ellipse(ctx, size * 0.5, size * 0.6, size * 0.03, size * 0.03);
      ellipse(ctx, size * 0.65, size * 0.55, size * 0.03, size * 0.03);
    },
  },
  {
    id: 'robot',
    name: 'Robot Friend',
    tier: 5,
    basePay: 450,
    timeBonus: -12,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#ADB5BD';
      roundRectPath(ctx, size * 0.3, size * 0.22, size * 0.4, size * 0.28, 10);
      ctx.fill();
      roundRectPath(ctx, size * 0.28, size * 0.5, size * 0.44, size * 0.28, 8);
      ctx.fill();
      ctx.fillStyle = '#4CC9F0';
      ellipse(ctx, size * 0.4, size * 0.34, size * 0.05, size * 0.05);
      ellipse(ctx, size * 0.6, size * 0.34, size * 0.05, size * 0.05);
      ctx.fillStyle = '#1F2430';
      roundRectPath(ctx, size * 0.4, size * 0.42, size * 0.2, size * 0.04, 4);
      ctx.fill();
      ctx.fillStyle = '#E63946';
      roundRectPath(ctx, size * 0.38, size * 0.58, size * 0.24, size * 0.08, 4);
      ctx.fill();
      ctx.strokeStyle = '#6C757D';
      ctx.lineWidth = size * 0.04;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(size * 0.28, size * 0.58);
      ctx.lineTo(size * 0.14, size * 0.7);
      ctx.moveTo(size * 0.72, size * 0.58);
      ctx.lineTo(size * 0.86, size * 0.7);
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ellipse(ctx, size * 0.5, size * 0.16, size * 0.03, size * 0.03);
      ctx.strokeStyle = '#ADB5BD';
      ctx.lineWidth = size * 0.02;
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.22);
      ctx.lineTo(size * 0.5, size * 0.16);
      ctx.stroke();
    },
  },
  {
    id: 'landscape',
    name: 'Mountain View',
    tier: 5,
    basePay: 480,
    timeBonus: -14,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#4CC9F0';
      ctx.fillRect(0, 0, size, size * 0.55);
      ctx.fillStyle = '#FFD166';
      ellipse(ctx, size * 0.78, size * 0.18, size * 0.08, size * 0.08);
      ctx.fillStyle = '#FFF';
      ellipse(ctx, size * 0.2, size * 0.2, size * 0.12, size * 0.06);
      ellipse(ctx, size * 0.3, size * 0.2, size * 0.1, size * 0.05);
      ctx.fillStyle = '#457B9D';
      ctx.beginPath();
      ctx.moveTo(size * 0.05, size * 0.7);
      ctx.lineTo(size * 0.35, size * 0.32);
      ctx.lineTo(size * 0.55, size * 0.7);
      ctx.fill();
      ctx.fillStyle = '#1D3557';
      ctx.beginPath();
      ctx.moveTo(size * 0.4, size * 0.7);
      ctx.lineTo(size * 0.7, size * 0.28);
      ctx.lineTo(size * 0.95, size * 0.7);
      ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.moveTo(size * 0.7, size * 0.28);
      ctx.lineTo(size * 0.62, size * 0.4);
      ctx.lineTo(size * 0.78, size * 0.4);
      ctx.fill();
      ctx.fillStyle = '#2A9D8F';
      ctx.beginPath();
      ctx.moveTo(0, size * 0.7);
      ctx.quadraticCurveTo(size * 0.4, size * 0.58, size, size * 0.72);
      ctx.lineTo(size, size);
      ctx.lineTo(0, size);
      ctx.fill();
      ctx.fillStyle = '#4CC9F0';
      ctx.beginPath();
      ctx.moveTo(0, size * 0.85);
      ctx.quadraticCurveTo(size * 0.5, size * 0.75, size, size * 0.95);
      ctx.fill();
    },
  },
  {
    id: 'fishbowl',
    name: 'Fishbowl',
    tier: 5,
    basePay: 460,
    timeBonus: -12,
    draw(ctx, size) {
      paper(ctx, size);
      ctx.fillStyle = '#A8DADC';
      ellipse(ctx, size * 0.5, size * 0.52, size * 0.3, size * 0.28);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ellipse(ctx, size * 0.38, size * 0.4, size * 0.08, size * 0.12);
      ctx.fillStyle = '#E9C46A';
      ctx.beginPath();
      ctx.ellipse(size * 0.5, size * 0.7, size * 0.26, size * 0.08, 0, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#2A9D8F';
      ellipse(ctx, size * 0.35, size * 0.68, size * 0.04, size * 0.06);
      ellipse(ctx, size * 0.55, size * 0.66, size * 0.05, size * 0.07);
      ctx.fillStyle = '#E63946';
      ellipse(ctx, size * 0.55, size * 0.48, size * 0.12, size * 0.07);
      ctx.beginPath();
      ctx.moveTo(size * 0.43, size * 0.48);
      ctx.lineTo(size * 0.34, size * 0.4);
      ctx.lineTo(size * 0.34, size * 0.56);
      ctx.fill();
      ctx.fillStyle = '#1F2430';
      ellipse(ctx, size * 0.6, size * 0.46, size * 0.02, size * 0.02);
      ctx.fillStyle = '#CED4DA';
      roundRectPath(ctx, size * 0.35, size * 0.22, size * 0.3, size * 0.06, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(69,123,157,0.5)';
      ctx.lineWidth = size * 0.02;
      ctx.beginPath();
      ctx.ellipse(size * 0.5, size * 0.52, size * 0.3, size * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    },
  },
];

export function subjectsForTier(tier: number): SubjectDef[] {
  const max = Math.max(1, Math.min(5, tier));
  return SUBJECTS.filter((s) => s.tier <= max);
}

export function pickSubject(tier: number, seed: number): SubjectDef {
  const pool = subjectsForTier(tier);
  const idx = seed % pool.length;
  return pool[idx];
}

export function getSubject(id: SubjectId): SubjectDef | undefined {
  return SUBJECTS.find((s) => s.id === id);
}
