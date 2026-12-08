// Tạo icon PNG cho PWA (không cần thư viện ngoài): nền đỏ, cờ lê trắng.
// Chạy: node tools/make-icons.js <thư mục ra>
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const out = process.argv[2] || 'pwa/icons';
fs.mkdirSync(out, { recursive: true });

const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(t, d) { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }
function png(w, h, px) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
// Hình cờ lê bằng hàm khoảng cách có dấu (SDF), toạ độ chuẩn hoá -1..1
const seg = (px, py, ax, ay, bx, by, r) => { const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay; const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / (bax * bax + bay * bay))); return Math.hypot(pax - bax * h, pay - bay * h) - r; };
function wrench(x, y, s) {
  // xoay 45°
  const c = Math.SQRT1_2, u = (x - y) * c / s, v = (x + y) * c / s;
  const head = Math.hypot(u, v + 0.52) - 0.30;          // đầu tròn
  const jaw = Math.max(Math.abs(u) - 0.11, v + 0.52); // rãnh hàm mở ra ngoài
  const handle = seg(u, v, 0, -0.35, 0, 0.62, 0.11);     // cán
  const tail = Math.hypot(u, v - 0.62) - 0.15;           // đuôi tròn
  const solid = Math.min(Math.min(head, handle), tail);
  return Math.max(solid, -Math.min(jaw, Math.hypot(u, v + 0.52) - 0.12));
}
function render(size, maskable) {
  const px = Buffer.alloc(size * size * 4), aa = 1.5 / size;
  const R = [0xd6, 0x2b, 0x1f];
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = (i + .5) / size * 2 - 1, y = (j + .5) / size * 2 - 1;
    // nền: maskable phủ kín; thường là hình vuông bo góc
    const r = 0.36, qx = Math.abs(x) - (1 - r), qy = Math.abs(y) - (1 - r);
    const bg = maskable ? -1 : Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    const aBg = Math.max(0, Math.min(1, 0.5 - bg / (2 * aa) * 1));
    const d = wrench(x, y, maskable ? 0.62 : 0.8);
    const aW = Math.max(0, Math.min(1, 0.5 - d / (2 * aa)));
    const o = (j * size + i) * 4;
    px[o] = Math.round(R[0] + (255 - R[0]) * aW); px[o + 1] = Math.round(R[1] + (255 - R[1]) * aW); px[o + 2] = Math.round(R[2] + (255 - R[2]) * aW);
    px[o + 3] = Math.round(255 * aBg);
  }
  return png(size, size, px);
}
for (const [name, size, mask] of [['icon-192.png', 192, false], ['icon-512.png', 512, false], ['maskable-512.png', 512, true], ['apple-touch-icon.png', 180, true]]) {
  fs.writeFileSync(path.join(out, name), render(size, mask));
  console.log('wrote', path.join(out, name));
}
