# Working method (this overrides the "Output" section of SCHEMA.md)

1. Read SCHEMA.md first. Follow its object shape, scope and source rules exactly.

2. Output: ONE FILE PER CAR MODEL OR GENERATION.
   - Each file holds ONE JSON object (not an array).
   - Write it with the Write tool to the folder given in your task, named after the id, e.g. `toyota-vios-2018.json`.
   - Do not write any other file, and do not edit files written by other agents.
   - One file per model means finished work survives if you are stopped partway.

3. Order: work through your list in the priority order given in your task. Finish one model completely (every field, with sources) before starting the next.

4. Searching, to keep cost down:
   - Use WebSearch with mode "standard" by default.
   - Use mode "extended" only when standard results for one model are thin, outdated or contradictory.
   - Budget about 3 searches per model.
   - Prefer WebFetch on official brand sites (Vietnam pages first), owner's manuals, recall notices (Cục Đăng kiểm / vr.org.vn) and reputable Vietnamese press.

5. Never guess. A value without a reliable source is null, and its field name goes into `chua_xac_minh`. Every object needs at least one URL in `nguon`.

6. After writing each file, check that it parses as JSON and that `id`, `hang`, `ten` and `dong_co` are present.

7. If you hit a usage or rate limit, or your budget runs out, stop. Do not start a model you cannot finish.

8. Final reply, under 120 words:
   - number of files written,
   - ids you did not finish,
   - any values you doubt.
