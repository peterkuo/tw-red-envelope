// Custom icon for tw-red-envelope: warm vermilion envelope silhouette with gold-paper seal line.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function blend(bg, fg, alpha) {
  const r = Math.round(((bg >> 16) & 255) * (1 - alpha) + ((fg >> 16) & 255) * alpha);
  const g = Math.round(((bg >> 8) & 255) * (1 - alpha) + ((fg >> 8) & 255) * alpha);
  const b = Math.round((bg & 255) * (1 - alpha) + (fg & 255) * alpha);
  return (r << 16) | (g << 8) | b;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0xf5f3ec;
  const red = 0x9e352b;
  const redDark = 0x7e271f;
  const gold = 0xe8d5a7;
  const ew = n * 0.54;
  const eh = n * 0.72;
  const left = (n - ew) / 2;
  const right = (n + ew) / 2;
  const top = (n - eh) / 2;
  const bottom = (n + eh) / 2;
  const rCorner = n * 0.045;
  const stroke = Math.max(1.5, n * 0.022);
  const cx = n / 2;
  const flapApexY = top + eh * 0.31;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let color = bg;

      const dx = Math.max(left + rCorner - px, 0, px - (right - rCorner));
      const dy = Math.max(top + rCorner - py, 0, py - (bottom - rCorner));
      const inEnv = Math.hypot(dx, dy) <= rCorner && px >= left && px <= right && py >= top && py <= bottom;

      if (inEnv) {
        const slope = (flapApexY - top) / (ew / 2);
        const flapY = top + Math.abs(px - cx) * slope;
        color = py < flapY ? redDark : red;

        // Gold hairline border inside envelope
        const margin = n * 0.045;
        const innerL = left + margin;
        const innerR = right - margin;
        const innerT = top + margin;
        const innerB = bottom - margin;
        const onBorder =
          (px >= innerL && px <= innerR && py >= innerT && py <= innerB) &&
          (Math.abs(px - innerL) < stroke * 0.65 ||
           Math.abs(px - innerR) < stroke * 0.65 ||
           Math.abs(py - innerT) < stroke * 0.65 ||
           Math.abs(py - innerB) < stroke * 0.65);

        // Flap V-line
        const distFlap = Math.abs(py - flapY) / Math.hypot(1, slope);
        const onFlap = py >= top && py <= flapApexY + stroke && distFlap < stroke * 0.7;

        // Center vertical calligraphy seal motif
        const onSealBox =
          Math.abs(px - cx) < n * 0.055 &&
          py >= flapApexY + eh * 0.14 &&
          py <= bottom - eh * 0.16 &&
          (Math.abs(px - cx) > n * 0.036 ||
           py < flapApexY + eh * 0.14 + stroke * 0.9 ||
           py > bottom - eh * 0.16 - stroke * 0.9);

        if (onFlap || onSealBox) color = gold;
        else if (onBorder) color = blend(color, gold, 0.55);
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
