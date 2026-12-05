import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const name = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([len, name, data, crc]);
}

function pointInTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
  const u = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / d;
  const v = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / d;
  const w = 1 - u - v;
  return u >= 0 && v >= 0 && w >= 0;
}

function png(size, inset) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const top = [size * 0.5, size * inset];
  const left = [size * inset, size * (1 - inset)];
  const right = [size * (1 - inset), size * (1 - inset)];
  const samples = 3;

  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x++) {
      let cover = 0;
      let tone = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const px = x + (sx + 0.5) / samples;
          const py = y + (sy + 0.5) / samples;
          if (!pointInTriangle(px, py, top[0], top[1], left[0], left[1], right[0], right[1])) continue;
          cover += 1;
          tone += (py - top[1]) / (left[1] - top[1]);
        }
      }
      const o = row + 1 + x * 4;
      const n = samples * samples;
      if (cover === 0) {
        raw[o] = 0;
        raw[o + 1] = 0;
        raw[o + 2] = 0;
        raw[o + 3] = 255;
        continue;
      }
      const t = tone / cover;
      const alpha = cover / n;
      const r = 0x80 + (0x15 - 0x80) * t;
      const g = 0x52 + (0x84 - 0x52) * t;
      const b = 0xff + (0x6e - 0xff) * t;
      raw[o] = Math.round(r * alpha);
      raw[o + 1] = Math.round(g * alpha);
      raw[o + 2] = Math.round(b * alpha);
      raw[o + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const compressed = deflateSync(raw);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", compressed),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

writeFileSync("public/icon-192.png", png(192, 0.18));
writeFileSync("public/icon-512.png", png(512, 0.18));
writeFileSync("public/icon-maskable-512.png", png(512, 0.28));
writeFileSync("public/apple-touch-icon.png", png(180, 0.2));
