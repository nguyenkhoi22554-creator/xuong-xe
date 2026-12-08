# Working method for JDM and classic Japanese cars (overrides SCHEMA.md where they differ)

## Scope
- Japanese domestic market (JDM) cars and classic Japanese cars, production about 1983 to 2008, petrol only, that enthusiasts commonly modify.
- Use the exact models in your task list. Split an entry only where the engine or gearbox changed.
- These cars were not sold new in Vietnam. Most in Vietnam are used or privately imported. Say so in `ghi_chu`: "Xe JDM đã qua sử dụng hoặc nhập tư nhân; thông số theo bản Nhật."

## Fields that differ from SCHEMA.md
- `"nhom": "jdm"`: required on every object.
- `"xuat_xu"`: "Nhật Bản (JDM)".
- `"doi"`: years of production in Japan, e.g. "1995–1998".
- `"cong_suat"`: the Japanese rating as published. Keep the unit the source uses (PS or kW). Do not convert it.
- `"trieu_hoi"`: Japanese recalls only (MLIT or the manufacturer), with year and a short description. Empty list if none is documented.
- `"dong_co"`: the engine code is essential (e.g. SR20DET, RB26DETT, 4A-GE, 4G63T, 2JZ-GTE, 13B-REW). Keep it exact.

## Sources, in order of preference
1. Manufacturer heritage or archive pages (Toyota, Nissan, Honda, Mazda, Mitsubishi, Subaru), and Japanese catalogues.
2. Japanese or global service manuals and owner's manuals (PDF), if you can read them.
3. Wikipedia only for production years and generation names.
4. Enthusiast databases only for engine codes or common faults, and label them as secondary in `ghi_chu`.

Never guess a number. Null plus `chua_xac_minh` is correct.

## Common faults
Only faults documented in several independent sources (recall, technical bulletin, or several enthusiast or mechanic reports). For iconic engines, check known points such as oil leaks, turbo wastegate or boost problems, head gasket, timing belt or chain interval, and rust, if they are documented.

## Everything else follows WORKFLOW.md
- One file per model in the folder given in your task. Each file holds one JSON object.
- Write incrementally, one model at a time, so finished work survives if you are stopped.
- Search budget: WebSearch with mode "standard" first; "extended" only when standard results are thin. About 3 searches per model.
- If you hit a usage limit or run out of budget, stop and report which models are done.
- Final reply under 120 words.
