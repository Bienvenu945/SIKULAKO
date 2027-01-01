import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

// Pure Node PNG generator (zero external deps) for SIKU LAKO geometric brand mark & OG cover.

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', zlib.deflateSync(raw, {level: 6})),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

// Distance to circular arc centered at (0,0) with radius R from angle a0 to a1 (CCW or CW)
function sdArc(x, y, r, startRad, endRad) {
  const dist = Math.sqrt(x * x + y * y);
  let ang = Math.atan2(y, x);
  const norm = (a) => {
    let v = a % (Math.PI * 2);
    if (v < 0) v += Math.PI * 2;
    return v;
  };
  const s = norm(startRad);
  let span = endRad - startRad;
  if (span < 0) span += Math.PI * 2;
  const rel = norm(ang - s);
  if (rel <= span) {
    return Math.abs(dist - r);
  }
  const ex0 = Math.cos(startRad) * r;
  const ey0 = Math.sin(startRad) * r;
  const ex1 = Math.cos(endRad) * r;
  const ey1 = Math.sin(endRad) * r;
  const d0 = Math.hypot(x - ex0, y - ey0);
  const d1 = Math.hypot(x - ex1, y - ey1);
  return Math.min(d0, d1);
}

function renderMarkIcon(size, maskable = false) {
  const rgba = Buffer.alloc(size * size * 4);
  const cx = size * 0.5;
  const cy = size * 0.5;
  // Geometric proportions match public/icon.svg & BrandMark.tsx
  const unit = maskable ? size * 0.34 : size * 0.42;
  const arcRadius = 0.54;
  const arcHalfThick = 0.088;
  const dotRadius = 0.145;
  const aa = Math.max(0.008, 2.0 / size);

  // Arc 1: left (180deg = PI) sweeping clockwise to ~310deg (-50deg)
  const a1Start = Math.PI;
  const a1End = -0.87;
  // Arc 2: right (0deg) sweeping clockwise to ~130deg
  const a2Start = 0;
  const a2End = 2.27;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const ux = x / size;
      const uy = y / size;

      // Subtle architectural diagonal Midnight Blue gradient (#123052 -> #071426)
      const tBg = clamp((ux * 0.55 + uy * 0.65));
      let r = lerp(18, 7, tBg);
      let g = lerp(48, 20, tBg);
      let b = lerp(82, 38, tBg);

      // Gentle ambient highlight top-left
      const glow = Math.exp(-((ux - 0.28) ** 2 + (uy - 0.22) ** 2) * 3.8) * 0.12;
      r = lerp(r, 217, glow);
      g = lerp(g, 224, glow);
      b = lerp(b, 231, glow);

      const px = (x - cx) / unit;
      const py = (y - cy) / unit;

      const dArc1 = sdArc(px, py, arcRadius, a1Start, a1End) - arcHalfThick;
      const dArc2 = sdArc(px, py, arcRadius, a2Start, a2End) - arcHalfThick;
      const dDot = Math.hypot(px, py) - dotRadius;
      const dMin = Math.min(dArc1, dArc2, dDot);

      const mask = 1 - smoothstep(-aa, aa, dMin);
      if (mask > 0) {
        const tMetal = clamp((px + py) * 0.45 + 0.5);
        const mr = dDot < Math.min(dArc1, dArc2) ? 245 : lerp(242, 186, tMetal);
        const mg = dDot < Math.min(dArc1, dArc2) ? 248 : lerp(245, 198, tMetal);
        const mb = dDot < Math.min(dArc1, dArc2) ? 252 : lerp(248, 212, tMetal);
        r = lerp(r, mr, mask);
        g = lerp(g, mg, mask);
        b = lerp(b, mb, mask);
      }

      rgba[idx] = Math.round(clamp(r, 0, 255));
      rgba[idx + 1] = Math.round(clamp(g, 0, 255));
      rgba[idx + 2] = Math.round(clamp(b, 0, 255));
      rgba[idx + 3] = 255;
    }
  }
  return encodePNG(size, size, rgba);
}

function renderOGCover(width = 1200, height = 630) {
  const rgba = Buffer.alloc(width * height * 4);
  const cx = width * 0.5;
  const cy = height * 0.5;
  const unit = 230;
  const arcRadius = 0.54;
  const arcHalfThick = 0.082;
  const dotRadius = 0.135;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const ux = x / width;
      const uy = y / height;

      const tBg = clamp(Math.hypot(ux - 0.5, uy - 0.42) * 1.35);
      let r = lerp(20, 7, tBg);
      let g = lerp(52, 20, tBg);
      let b = lerp(88, 38, tBg);

      // Hairline frame
      const m = 42;
      const onX = x >= m && x <= width - m && (y === m || y === height - m);
      const onY = y >= m && y <= height - m && (x === m || x === width - m);
      if (onX || onY) {
        r = lerp(r, 217, 0.22);
        g = lerp(g, 224, 0.22);
        b = lerp(b, 231, 0.22);
      }

      const px = (x - cx) / unit;
      const py = (y - cy) / unit;

      // Subtle outer compass halo
      const halo = 1 - smoothstep(0, 0.012, Math.abs(Math.hypot(px, py) - 0.92));
      r = lerp(r, 217, halo * 0.16);
      g = lerp(g, 224, halo * 0.16);
      b = lerp(b, 231, halo * 0.16);

      const dArc1 = sdArc(px, py, arcRadius, Math.PI, -0.87) - arcHalfThick;
      const dArc2 = sdArc(px, py, arcRadius, 0, 2.27) - arcHalfThick;
      const dDot = Math.hypot(px, py) - dotRadius;
      const mask = 1 - smoothstep(-0.008, 0.008, Math.min(dArc1, dArc2, dDot));
      if (mask > 0) {
        const tMetal = clamp((px + py) * 0.4 + 0.5);
        r = lerp(r, lerp(244, 186, tMetal), mask);
        g = lerp(g, lerp(247, 198, tMetal), mask);
        b = lerp(b, lerp(250, 212, tMetal), mask);
      }

      rgba[idx] = Math.round(clamp(r, 0, 255));
      rgba[idx + 1] = Math.round(clamp(g, 0, 255));
      rgba[idx + 2] = Math.round(clamp(b, 0, 255));
      rgba[idx + 3] = 255;
    }
  }
  return encodePNG(width, height, rgba);
}

const outDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(outDir, {recursive: true});
fs.writeFileSync(path.join(outDir, 'pwa-192x192.png'), renderMarkIcon(192, false));
fs.writeFileSync(path.join(outDir, 'pwa-512x512.png'), renderMarkIcon(512, false));
fs.writeFileSync(path.join(outDir, 'pwa-maskable-512x512.png'), renderMarkIcon(512, true));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), renderMarkIcon(180, false));
fs.writeFileSync(path.join(outDir, 'og-cover.png'), renderOGCover(1200, 630));
console.log('Regenerated SIKU LAKO geometric brand mark PNG icons and OG cover.');
