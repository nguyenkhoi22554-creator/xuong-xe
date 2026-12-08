// Tìm ảnh xe trên Wikimedia Commons (ảnh có giấy phép mở) và ghi vào trường "anh" của data/parts/*.json.
// Chỉ nhận ảnh: giấy phép CC/Public domain không NC, tên file có đúng hãng + tên mẫu, và có năm khớp đời xe (±1 năm).
// Xe có ảnh sai đời/sai mẫu bị loại thủ công ở REJECT (xem ghi chú). Xe không có ảnh đạt yêu cầu thì anh = null.
// Chạy: node tools/add-images.js            (ghi file)
//       node tools/add-images.js --dry      (chỉ in kết quả)
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const src = path.join(root, 'data', 'parts');
const DRY = process.argv.includes('--dry');

// Ảnh đã kiểm tra bằng mắt là sai đời hoặc sai mẫu, hoặc là ảnh concept/EV/nội thất không đại diện cho xe.
const REJECT = new Set(`bmw-3-series-2020 bmw-5-series-2021 bmw-5-series-2019 chevrolet-captiva-2016 chevrolet-orlando-2015
chevrolet-trax-2017 ford-ecosport-2018 ford-explorer-2022 ford-fiesta-2013 ford-focus-2017 ford-focus-2015 honda-city-2020
honda-city-gm6-2015 honda-civic-fe-2022 honda-civic-fc-2016 honda-civic-fb-2015 honda-civic-eg6-sir-1992 honda-civic-ef9-1987
honda-civic-fd2-type-r-2007 honda-civic-ek9-type-r-1997 honda-nsx-na-1990 honda-s2000-ap-1999 hyundai-accent-2024
hyundai-accent-2021 hyundai-santa-fe-2021 hyundai-tucson-2019 hyundai-tucson-2015 kia-carens-2022 kia-cerato-2013 kia-k3-2021
mazda-cx-3-2021 mazda-cx-30-2021 mazda-cx-5-2012 mazda-cx-8-2019 mazda-2-2015 mazda-6-2017 mazda-rx7-fd3s-1991
mercedes-benz-c-class-2021 mercedes-benz-e-class-2017 nissan-sunny-2019 nissan-x-trail-t32-2016 subaru-forester-2016
subaru-impreza-wrx-sti-gdb-2000 subaru-legacy-b4-be5-1998 subaru-xv-2015 toyota-corolla-altis-2023 toyota-corolla-altis-2014
toyota-corolla-cross-2020 toyota-land-cruiser-300-2022 toyota-land-cruiser-prado-2024 toyota-innova-2015 vinfast-president-2020
mitsubishi-lancer-evo-iv-vi-1996 mitsubishi-lancer-evo-ix-2005 mitsubishi-lancer-evo-viii-2003 subaru-alcyone-svx-1991 mitsubishi-gto-z16a-1990`.split(/\s+/));

// Ảnh chọn tay (đã xem tên file và đúng đời xe). Ghi đè REJECT cho các mục này.
const OVERRIDE = {
  'bmw-5-series-2019': 'BMW 5 SERIES (G30) HONG KONG.jpg',
  'vinfast-president-2020': 'Newone - black VinFast President.jpg',
  'chevrolet-orlando-2015': 'Chevrolet Orlando II 003.jpg',
  'chevrolet-trax-2017': 'Chevrolet Trax Facelift 1X7A0307.jpg',
  'ford-ecosport-2018': '2018 Ford EcoSport SE in White Platinum, Front Left, 07-17-2022.jpg',
};

const free = l => /^(CC|Public domain|PD)/i.test(l) && !/NC/i.test(l);
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const clean = s => s.replace(/\(.*?\)/g, ' ').replace(/[–-].*$/, ' ').trim();
const yrs = s => [...String(s || '').matchAll(/\d{4}/g)].map(m => +m[0]);
const api = 'https://commons.wikimedia.org/w/api.php';
const UA = { 'User-Agent': 'XuongChanDoan-data-script/1.0' };

async function search(x) {
  const hangW = x.hang.split('-')[0];
  const toks = clean(x.ten).split(/\s+/).filter(t => t.length > 1).slice(0, 2);
  const q = `intitle:"${hangW} ${toks.join(' ')}"`;
  const u = `${api}?action=query&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=800&format=json&origin=*`;
  const r = await fetch(u, { headers: UA }).then(r => r.json()).catch(() => ({}));
  return Object.values(r.query?.pages || {}).map(p => {
    const i = p.imageinfo?.[0] || {}, m = i.extmetadata || {};
    return { t: p.title.replace(/^File:/, ''), thumb: i.thumburl, page: i.descriptionurl,
      lic: m.LicenseShortName?.value || '', art: (m.Artist?.value || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) };
  }).filter(h => h.thumb && norm(h.t).includes(norm(hangW)) && toks.every(t => norm(h.t).includes(norm(t))));
}

(async () => {
  const files = fs.readdirSync(src).filter(f => f.endsWith('.json')).sort();
  const report = [];
  for (let i = 0; i < files.length; i += 6) {
    const batch = files.slice(i, i + 6);
    await Promise.all(batch.map(async f => {
      const p = path.join(src, f), obj = JSON.parse(fs.readFileSync(p, 'utf8'));
      const id = obj.id || f.replace(/\.json$/, '');
      let anh = null;
      if (OVERRIDE[id]) {
        const u = `${api}?action=query&titles=${encodeURIComponent('File:' + OVERRIDE[id])}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=800&format=json&origin=*`;
        const r = await fetch(u, { headers: UA }).then(r => r.json()).catch(() => ({}));
        const p2 = Object.values(r.query?.pages || {})[0], i = p2?.imageinfo?.[0], m = i?.extmetadata || {};
        if (i?.thumburl && free(m.LicenseShortName?.value || '')) {
          anh = { url: i.thumburl.replace(/\?utm_.*$/, ''), trang: i.descriptionurl, ten_file: OVERRIDE[id],
            tac_gia: (m.Artist?.value || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80), giay_phep: m.LicenseShortName.value };
        }
      } else if (!REJECT.has(id)) {
        const [a, b] = [yrs(obj.doi)[0] || 0, yrs(obj.doi)[1] || 2026];
        const ok = h => free(h.lic) && yrs(h.t).some(y => y >= a - 1 && y <= b + 1);
        const best = (await search({ hang: obj.hang, ten: obj.ten })).filter(ok)[0];
        if (best) anh = { url: best.thumb.replace(/\?utm_.*$/, ''), trang: best.page, ten_file: best.t, tac_gia: best.art, giay_phep: best.lic };
      }
      // Không tìm được (kể cả lỗi mạng/API): giữ ảnh đã có, không xóa.
      if (!anh && obj.anh && !REJECT.has(id)) anh = obj.anh;
      report.push([id, anh ? anh.ten_file + ' | ' + anh.giay_phep : '(không có ảnh)']);
      if (!DRY) {
        const out = { ...obj }; delete out.anh; out.anh = anh;
        fs.writeFileSync(p, JSON.stringify(out, null, 2) + '\n');
      }
    }));
  }
  report.sort((x, y) => x[0].localeCompare(y[0]));
  for (const [id, s] of report) console.log(id.padEnd(34), s);
  console.log(`Có ảnh: ${report.filter(r => !r[1].startsWith('(')).length}/${report.length}`);
})();
