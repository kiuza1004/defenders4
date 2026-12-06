'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function generateIcon(size, outPath) {
  const pixels = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x - cx) / (size / 2);
      const ny = (y - cy) / (size / 2);
      const dist = Math.hypot(nx, ny);
      const angle = Math.atan2(ny, nx);

      // Deep space-navy base
      let r = Math.round(9 + (1 - y / size) * 14);
      let g = Math.round(13 + (1 - y / size) * 20);
      let b = Math.round(28 + (1 - y / size) * 34);

      // Tri-era ambient radial glow (Medieval gold / Modern cyan / Space purple)
      if (dist < 0.9) {
        if (nx < -0.18) {
          r += Math.round(26 * (1 - dist));
          g += Math.round(14 * (1 - dist));
        } else if (nx > 0.18) {
          r += Math.round(22 * (1 - dist));
          b += Math.round(38 * (1 - dist));
        } else {
          g += Math.round(24 * (1 - dist));
          b += Math.round(36 * (1 - dist));
        }
      }

      // Outer emblem ring
      if (dist > 0.84 && dist < 0.92) {
        if (angle < -Math.PI / 3 || angle > Math.PI * 0.72) {
          r = 245; g = 158; b = 11; // Medieval amber
        } else if (angle < Math.PI / 3) {
          r = 168; g = 85; b = 247; // Space purple
        } else {
          r = 56; g = 189; b = 248; // Modern cyan
        }
      }

      // Central tri-sector shield crest
      const shieldY = (ny + 0.56) / 1.18;
      const halfWidth = shieldY < 0.55
        ? 0.50
        : Math.max(0, 0.50 * (1 - Math.pow((shieldY - 0.55) / 0.45, 1.35)));
      const inShield = shieldY >= 0 && shieldY <= 1 && Math.abs(nx) <= halfWidth;
      const onBorder = inShield && (
        shieldY < 0.06 ||
        Math.abs(Math.abs(nx) - halfWidth) < 0.055
      );

      if (onBorder) {
        r = 226; g = 232; b = 240;
      } else if (inShield) {
        // 3 vertical era columns inside the shield
        if (nx < -0.15) {
          r = 217; g = 119; b = 6; // Medieval gold
        } else if (nx > 0.15) {
          r = 126; g = 34; b = 206; // Space violet
        } else {
          r = 14; g = 165; b = 233; // Modern cyan
        }
        // Subtle metallic highlight
        if (shieldY < 0.35) {
          r = Math.min(255, r + 24);
          g = Math.min(255, g + 24);
          b = Math.min(255, b + 24);
        }
        // Divider lines between eras
        if (Math.abs(nx + 0.15) < 0.018 || Math.abs(nx - 0.15) < 0.018) {
          r = 15; g = 23; b = 42;
        }
      }

      // Center diamond core
      if (Math.abs(nx) + Math.abs(ny + 0.04) < 0.14) {
        r = 248; g = 250; b = 252;
      }

      const idx = (y * size + x) * 4;
      pixels[idx] = Math.min(255, Math.max(0, r));
      pixels[idx + 1] = Math.min(255, Math.max(0, g));
      pixels[idx + 2] = Math.min(255, Math.max(0, b));
      pixels[idx + 3] = 255;
    }
  }

  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    makeChunk('IEND', Buffer.alloc(0))
  ]);

  fs.writeFileSync(outPath, png);
  console.log(`Generated ${outPath} (${png.length} bytes)`);
}

const root = path.resolve(__dirname, '..');
generateIcon(192, path.join(root, 'icon-192.png'));
generateIcon(512, path.join(root, 'icon-512.png'));
