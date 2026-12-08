# Car model dataset: shared brief for research agents

Purpose: a Vietnamese mechanics' app ("Xưởng chẩn đoán xe xăng") gets a "Dòng xe" (car models) tab.
Mechanics use it at the bay to look up a car's engine, oil, tyres and known faults. Wrong numbers are worse
than missing numbers: **never guess a value; leave it `null` and list the field in `chua_xac_minh`.**

## Nguồn (sources)
- **bonbanh.com không bao giờ là nguồn** (quyết định của người dùng).
- Ưu tiên: trang hãng hoặc nhà phân phối chính thức tại Việt Nam, sổ tay chủ xe, brochure.
- Chấp nhận: báo chí Việt Nam (oto.com.vn, zigwheels, doanhnhanplus, VnExpress, và tương tự) khi không có trang hãng.
- Trang của thị trường khác (Philippines, Thái Lan, Trung Đông, Malaysia, ...) chỉ dùng cho đúng mẫu xe đó, và phải ghi rõ thị trường trong `ghi_chu`.
- Không dùng suy đoán. Cùng mẫu nhưng khác đời hoặc khác năm: không sao chép giá trị.

## Scope
- Petrol (xăng) and petrol-hybrid passenger cars **sold new in Vietnam**, generations on sale between about 2015 and 2025.
- Skip diesel-only models and diesel variants (mention in `ghi_chu` if the model also had a diesel version). Skip pure EVs.
- One entry per **generation or major facelift whose powertrain changed** (engine or gearbox). If only styling changed, keep one entry and widen `doi`.
- `doi` = the years that generation was sold in Vietnam (not global years), e.g. "2018–2023" or "2024–nay".

## Output
Write ONE JSON file (UTF-8, an array of objects) to the absolute path given in your task. Validate it with:
`node -e "const a=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));console.log(a.length)" <path>`
Do not create or edit any other file.

## Object shape (all text values in Vietnamese, numbers as numbers)
```json
{
  "id": "toyota-vios-2018",                 // hang-ten-năm đầu, lowercase ascii, hyphens
  "hang": "Toyota",
  "ten": "Vios",
  "doi": "2018–2023",
  "the_he": "XP150 (nâng cấp)",              // generation / chassis code, null if unknown
  "kieu": "Sedan hạng B",                    // body + segment: Sedan hạng A/B/C/D, Hatchback hạng A/B/C, SUV/CUV cỡ A/B/C/D, MPV 7 chỗ...
  "xuat_xu": "Lắp ráp trong nước",           // or "Nhập khẩu Thái Lan" etc. (VN market), null if unsure
  "dong_co": [
    {
      "ma": "2NR-FE",                        // engine code
      "dung_tich_cc": 1496,
      "cong_suat": "107 mã lực tại 6.000 vòng/phút",   // as published for VN market (hp/PS as the brand writes it)
      "momen": "140 Nm tại 4.200 vòng/phút",
      "phun_xang": "Phun đa điểm",           // "Phun đa điểm" | "Phun trực tiếp" | "Phun kép (D-4S)"
      "tang_ap": false,                      // turbo
      "hybrid": false,
      "dan_dong_cam": "Xích",                // "Xích" | "Curoa" — timing drive; verify, mechanics rely on this
      "phien_ban": "1.5E, 1.5G"              // which VN trims use it
    }
  ],
  "hop_so": ["5MT", "CVT"],                  // codes: 5MT, 6MT, 4AT, 6AT, 8AT, CVT, 6DCT, 7DCT, e-CVT ...
  "dan_dong": "Cầu trước",                   // "Cầu trước" | "Cầu sau" | "4 bánh toàn thời gian" | "Cầu trước / AWD tùy bản"
  "dau_may": {
    "cap": "0W-20",                          // grade the owner's manual recommends (list alternates if manual does: "0W-20 (hoặc 5W-30)")
    "dung_tich": "3,4 L có thay lọc"          // refill capacity WITH filter, from owner's manual / service data
  },
  "xang": "RON 91 trở lên",                  // minimum octane per manual / fuel flap
  "binh_xang_l": 42,
  "lop": ["185/60R15"],                      // all tyre sizes by trim
  "ap_lop": "2,3 bar trước / 2,3 bar sau",   // placard cold pressure, null if not verified
  "benh": [                                  // 2–5 well-documented common faults of THIS model/generation, mechanic language, 1 sentence each
    "Bơm xăng Denso lỗi gây chết máy khi đang chạy (đã triệu hồi, xem trieu_hoi)."
  ],
  "trieu_hoi": [                             // recall campaigns announced in Vietnam (Cục Đăng kiểm / brand VN), short: "2020: bơm nhiên liệu ..."
  ],
  "ghi_chu": null,                           // one short useful note or null
  "nguon": ["https://...", "https://..."],   // URLs actually used (brand VN site, brochure, owner's manual, recall notice, reputable press)
  "chua_xac_minh": ["ap_lop"],               // fields left null or still uncertain
  "anh": {                                   // ảnh ngoại thất; null nếu chưa có ảnh đúng đời xe
    "url": "https://upload.wikimedia.org/...", // ảnh thumbnail từ Wikimedia Commons (giấy phép mở)
    "trang": "https://commons.wikimedia.org/wiki/File:...", // trang gốc của ảnh
    "ten_file": "Ten file.jpg",
    "tac_gia": "Tên tác giả",
    "giay_phep": "CC BY-SA 4.0"              // bắt buộc ghi để giữ quyền tác giả
  }
}
```
Ảnh được thêm bằng `node tools/add-images.js` (chỉ nhận giấy phép CC/Public domain không NC, đúng hãng và mẫu, năm khớp đời xe ±1). Xe loại thủ công vì sai đời hoặc sai mẫu nằm trong danh sách REJECT của script.

## Source rules
- Engine output, gearbox, tank, tyres: Vietnamese brand site / brochure / reputable VN press (vnexpress, oto.com.vn, danhgiaxe, autopro…), matched to the VN trims.
- Oil grade and capacity, octane, tyre pressure: the owner's manual (any ASEAN/global manual for the same engine and generation is fine), or reputable service data. Capacity must be "with filter".
- Timing drive (xích/curoa): engine documentation or reputable technical source. Most modern Toyota/Honda/Mazda/Hyundai engines use chains; some (e.g. Mitsubishi 4A91, Ford 1.0/1.5 EcoBoost, VW/PSA some) use belts or wet belts — verify each.
- Common faults: only issues documented in several owner/mechanic reports, technical service bulletins or recalls. No generic issues every car has.
- Recalls: Vietnamese recall notices (vr.org.vn / Cục Đăng kiểm, brand press releases, VN press).
- If two sources disagree, use the brand/manual figure and mention the disagreement in `ghi_chu`.

## Final report (your reply)
Under 150 words: path written, number of entries, which fields are most often null, anything you doubt.
