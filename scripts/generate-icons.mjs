import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '../public/icons');
mkdirSync(outDir, { recursive: true });

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : c >>> 1;
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function solidPng(size, rgba) {
  const [r, g, b, a = 255] = rgba;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x++) {
      const i = row + 1 + x * 4;
      const cx = x - size / 2;
      const cy = y - size / 2;
      const dist = Math.sqrt(cx * cx + cy * cy) / (size / 2);
      // soft paint-blob look
      const blob =
        Math.hypot(cx + size * 0.12, cy + size * 0.05) < size * 0.28 ||
        Math.hypot(cx - size * 0.15, cy - size * 0.12) < size * 0.22 ||
        Math.hypot(cx + size * 0.02, cy - size * 0.18) < size * 0.18 ||
        Math.hypot(cx - size * 0.05, cy + size * 0.16) < size * 0.2;
      if (dist < 0.92 && blob) {
        const palette = [
          [255, 209, 102],
          [6, 214, 160],
          [76, 201, 240],
          [247, 37, 133],
        ];
        const p = palette[(x + y) % palette.length];
        raw[i] = p[0];
        raw[i + 1] = p[1];
        raw[i + 2] = p[2];
        raw[i + 3] = 255;
      } else if (dist < 0.92) {
        raw[i] = r;
        raw[i + 1] = g;
        raw[i + 2] = b;
        raw[i + 3] = a;
      } else {
        raw[i + 3] = 0;
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const size of [192, 512]) {
  writeFileSync(join(outDir, `icon-${size}.png`), solidPng(size, [255, 107, 157, 255]));
}
console.log('Icons written to public/icons');
