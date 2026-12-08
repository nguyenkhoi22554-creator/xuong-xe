// Gộp dữ liệu dòng xe từ data/parts/*.json thành pwa/data/xe.json, kiểm tra cấu trúc.
// Mỗi file là một object (hoặc một mảng). Chạy: node tools/build-xe.js
// Chạy: node tools/build-xe.js
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const src = path.join(root, 'data', 'parts'), out = path.join(root, 'data', 'xe.json');
const files = fs.readdirSync(src).filter(f => f.endsWith('.json')).sort();
const all = [], ids = new Set(), warn = [];
const isStr = v => typeof v === 'string' && v.trim() !== '';
const strOrNull = v => (v === null || v === undefined) ? null : (isStr(v) ? v.trim() : String(v));
const arrStr = v => Array.isArray(v) ? v.filter(isStr).map(s => s.trim()) : [];
// chua_xac_minh: agent hay ghi kèm chú thích trong ngoặc hoặc chỉ số [0]. Đưa về tên trường chuẩn để app hiển thị gọn.
const ENG = new Set(['ma', 'momen', 'cong_suat', 'cong_suat_kw', 'phun_xang', 'dan_dong_cam', 'tang_ap', 'hybrid', 'dung_tich_cc', 'phien_ban']);
const canonMiss = s => {
  let k = String(s).replace(/\(.*$/, '').replace(/\[[^\]]*\]/g, '').trim().split(/\s+/)[0] || '';
  if (k.startsWith('dong_co.') || ENG.has(k)) k = 'dong_co';
  return k;
};

for (const f of files) {
  let arr;
  try { arr = JSON.parse(fs.readFileSync(path.join(src, f), 'utf8')); } catch (e) { warn.push(`${f}: JSON lỗi: ${e.message}`); continue; }
  if (arr && typeof arr === 'object' && !Array.isArray(arr)) arr = [arr];
  if (!Array.isArray(arr)) { warn.push(`${f}: không phải object hoặc mảng`); continue; }
  for (const x of arr) {
    const tag = `${f}:${x && x.id}`;
    if (!x || !isStr(x.hang) || !isStr(x.ten)) { warn.push(`${tag}: thiếu hang/ten`); continue; }
    let id = isStr(x.id) ? x.id.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') : `${x.hang}-${x.ten}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    while (ids.has(id)) id += '-b';
    ids.add(id);
    const dc = (Array.isArray(x.dong_co) ? x.dong_co : []).map(e => ({
      ma: strOrNull(e.ma), dung_tich_cc: Number.isFinite(+e.dung_tich_cc) && e.dung_tich_cc !== null ? +e.dung_tich_cc : null,
      cong_suat: strOrNull(e.cong_suat), momen: strOrNull(e.momen), phun_xang: strOrNull(e.phun_xang),
      tang_ap: typeof e.tang_ap === 'boolean' ? e.tang_ap : null, hybrid: e.hybrid === true, dan_dong_cam: strOrNull(e.dan_dong_cam), phien_ban: strOrNull(e.phien_ban)
    }));
    if (!dc.length) warn.push(`${tag}: không có động cơ`);
    const yrs = [...String(x.doi || '').matchAll(/\d{4}/g)].map(m => +m[0]);
    if (x.nhom !== 'jdm' && yrs.length && yrs[0] > 2025) { warn.push(`${tag}: bắt đầu bán từ ${yrs[0]}, sau năm 2025 nên bỏ khỏi dữ liệu`); continue; }
    if (yrs.some(y => y > 2025)) warn.push(`${tag}: doi "${x.doi}" vượt năm 2025 (phạm vi yêu cầu)`);
    for (const e of dc) if (e.dan_dong_cam && !/^(xích|curoa)/i.test(e.dan_dong_cam)) warn.push(`${tag}: dan_dong_cam lạ "${e.dan_dong_cam}"`);
    const dm = x.dau_may || {};
    all.push({
      id, nhom: x.nhom === 'jdm' ? 'jdm' : 'vn', hang: x.hang.trim(), ten: x.ten.trim(), doi: strOrNull(x.doi), the_he: strOrNull(x.the_he), kieu: strOrNull(x.kieu), xuat_xu: strOrNull(x.xuat_xu),
      dong_co: dc, hop_so: arrStr(x.hop_so), dan_dong: strOrNull(x.dan_dong),
      dau_may: { cap: strOrNull(dm.cap), dung_tich: strOrNull(dm.dung_tich) },
      xang: strOrNull(x.xang), binh_xang_l: Number.isFinite(+x.binh_xang_l) && x.binh_xang_l !== null ? +x.binh_xang_l : null,
      lop: arrStr(x.lop), ap_lop: strOrNull(x.ap_lop), benh: arrStr(x.benh), trieu_hoi: arrStr(x.trieu_hoi),
      ghi_chu: strOrNull(x.ghi_chu), nguon: arrStr(x.nguon).filter(u => /^https?:\/\//i.test(u)), chua_xac_minh: [...new Set(arrStr(x.chua_xac_minh).map(canonMiss).filter(Boolean))],
      anh: x.anh && /^https:\/\//.test(x.anh.url || '') ? { url: x.anh.url, trang: strOrNull(x.anh.trang), ten_file: strOrNull(x.anh.ten_file), tac_gia: strOrNull(x.anh.tac_gia), giay_phep: strOrNull(x.anh.giay_phep) } : null
    });
  }
}
const year = s => { const m = /(\d{4})/.exec(s || ''); return m ? +m[1] : 0; };
all.sort((a, b) => a.hang.localeCompare(b.hang, 'vi') || a.ten.localeCompare(b.ten, 'vi') || year(b.doi) - year(a.doi));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(all));

const brands = [...new Set(all.map(x => x.hang))];
const nulls = {};
for (const x of all) for (const k of ['the_he', 'xuat_xu', 'dan_dong', 'xang', 'binh_xang_l', 'ap_lop']) if (x[k] === null) nulls[k] = (nulls[k] || 0) + 1;
for (const x of all) { if (!x.dau_may.cap) nulls['dau_may.cap'] = (nulls['dau_may.cap'] || 0) + 1; if (!x.dau_may.dung_tich) nulls['dau_may.dung_tich'] = (nulls['dau_may.dung_tich'] || 0) + 1; if (!x.lop.length) nulls.lop = (nulls.lop || 0) + 1; if (!x.nguon.length) nulls.nguon = (nulls.nguon || 0) + 1; }
console.log(`Tệp: ${files.join(', ')}`);
console.log(`${all.length} dòng xe, ${brands.length} hãng: ${brands.join(', ')}`);
console.log(`Kích thước: ${(fs.statSync(out).size / 1024).toFixed(1)} KB -> ${path.relative(root, out)}`);
console.log('Số mục để trống:', JSON.stringify(nulls));
if (warn.length) console.log('Cảnh báo:\n  ' + warn.join('\n  '));
