# 06 - Kiến trúc phần mềm (kiến trúc sư web)

Phạm vi: cách dựng 3 game "Mật Thất Lam" trên Vite đa trang + JavaScript module thuần, chạy tĩnh, lưu localStorage, để 3 làn code song song không đè tệp, và để máy (không phải người) chứng minh được mọi câu đố giải được, không bế tắc.
Hiện trạng repo (đã đọc): `index.html`, `game1..3.html` (còn là trang giữ chỗ), `vite.config.js` (4 entry viết tay, `base: './'`), `src/shared/{storage,panzoom,theme.css}`, `src/hub/*`, `scripts/gen-image.mjs`, `assets-src/manifest.json` (khoá `style` + mảng `images`), `package.json` chỉ có `vite` và `sharp`, Node v24.18.0. Chưa có `tests/`, chưa có lint/tsc/playwright.

## 0. Năm quyết định cốt lõi

1. **Logic game là hàm thuần, tách khỏi DOM**: `step(state, action) -> state` + dữ liệu JSON. Cùng một mã chạy trong trình duyệt và trong `node --test`, nên solver tự động chạy đúng thứ người chơi chạy, không phải bản sao.
2. **Mọi game biên dịch ra một "đồ thị phụ thuộc"** (nút = vật, sự kiện, tri thức; cạnh = hành động cần/ban/tiêu). Solver duyệt đồ thị này: chứng minh đích tới được, không có trạng thái bế tắc, không có câu đố vô nghiệm hay đa nghiệm.
3. **Một envelope lưu tiến độ có phiên bản**, di trú theo chuỗi `v1 -> v2 -> ...`, có bản dự phòng `.bak`, có fixture bản lưu cũ trong test.
4. **Ba làn code sở hữu ba cây thư mục tách bạch** (`game1/`, `game2/`, `game3/` mỗi cái gồm `src/`, `data/`, `tests/`, manifest ảnh, chuỗi), engine đóng băng API v1; thứ chung (vite config, package.json, canon) chỉ làn engine sửa. `scripts/check-ownership.mjs` chặn commit lấn làn.
5. **Cổng `npm run gate`** chạy lint, tsc, test, build, ngân sách, ảnh chụp 390x844 và 1366x768 trong một lệnh, in JSON; không gộp khi gate đỏ (đúng lauren-agent: bằng chứng chạy được, không lời hứa).

## 1. Cấu trúc thư mục đề xuất

Giữ `src/shared` (đã tồn tại) thay vì đổi tên thành `engine/` để không phá mã hiện có.

```
escape-room/
  index.html  game1.html  game2.html  game3.html   # entry; vite.config.js tự quét game*.html
  vite.config.js  package.json  jsconfig.json  eslint.config.js
  public/
    manifest.webmanifest  icons/ (192, 512, maskable-512, apple-touch-180)
    fonts/ (woff2 đã subset latin + vietnamese)
    assets/ game1/ game2/ game3/ shared/            # ảnh đã nén, do scripts/gen-image.mjs ghi
  data/
    shared/canon.json            # sự thật chung của vụ án (fact id), CHỈ ĐỌC với các làn game
    shared/schema/*.json         # JSON schema: canon, save, asset-manifest
    game1/ *.json + schema.json  # tài liệu, sự kiện, câu hỏi, mâu thuẫn, kết luận
    game2/ *.json + schema.json  # phòng, vật, khoá, đồ thị
    game3/ *.json + schema.json  # trạm, mã, băng ghi âm
    strings/vi/ common.json game1.json game2.json game3.json
  src/
    shared/                      # ENGINE (làn engine sở hữu)
      store.js bus.js save.js migrate.js hints.js audio.js i18n.js
      input.js panzoom.js(có sẵn) graph.js rng.js clock.js dom.js a11y.js
      pwa.js debug.js types.d.ts theme.css base.css
    hub/                         # trang chủ (làn engine)
    game1/ main.js logic.js view/*.js game1.css
    game2/ main.js logic.js view/*.js game2.css
    game3/ main.js logic.js view/*.js game3.css
  scripts/
    gen-image.mjs  build-assets.mjs  build-sw.mjs
    gate.mjs  check-ownership.mjs  check-budget.mjs  check-build.mjs
    visual.mjs  lint-data.mjs
  tests/
    engine/ save.test.mjs migrate.test.mjs store.test.mjs hints.test.mjs i18n.test.mjs graph.test.mjs
    game1/ game2/ game3/        # mỗi làn tự viết: solver.test.mjs, puzzles.test.mjs, data.test.mjs
    fixtures/ save-v1.json save-v2.json ...
    e2e/ smoke.mjs play-game1.mjs play-game2.mjs play-game3.mjs (Playwright, không nằm trong node --test)
  assets-src/
    manifest.json               # chỉ giữ khoá style + hằng chung
    manifest.d/ game1.json game2.json game3.json shared.json   # mỗi làn một tệp
    raw/ (PNG gốc, gitignore, giữ cục bộ để nén lại khi đổi chất lượng)
  src/generated/assets.json     # sinh tự động: id -> {srcset,w,h,lqip}; commit để build không cần mạng
  lanes/ coord.md rfc/NNN-*.md
  docs/
```

Quy ước đặt tên: id dùng `kebab-case` không dấu (`khoa-dong`, `so-nhat-ky-14`); khoá fact `fact:gio-den-tat`; khoá chuỗi `g2.p07.title`. Tiền tố CSS theo game (`.g1-`, `.g2-`, `.g3-`), CSS dùng `@layer reset, tokens, shared, game` để thứ tự ghi đè xác định.

## 2. Engine dùng chung (src/shared)

### 2.1 store.js và bus.js
```js
// Redux tối giản (khoảng 60 dòng), không phụ thuộc
const store = createStore({ initial, reducer, middleware: [busMiddleware, persistMiddleware] });
store.dispatch({ type: 'TAKE', item: 'khoa-dong' });   // reducer thuần: (state, action) => state mới
store.select((s) => s.inv);  store.subscribe(fn);
bus.on('puzzle:solved', ({ id }) => audio.cue('solve'));
```
- Reducer của từng game nằm ở `src/gameN/logic.js`, **không import DOM, không `Date.now()`, không `Math.random()`** (thời gian và ngẫu nhiên đưa vào qua action hoặc `rng.js` hạt giống `mulberry32(seed)`). Quy tắc này kiểm bằng test tĩnh: đọc `logic.js`, fail nếu có `document`, `window`, `localStorage`, `Date.now`, `Math.random`.
- Bus phát sự kiện đặt tên cố định, chỉ để hiệu ứng/âm thanh/thống kê nghe, không được mang logic: `scene:enter`, `item:get`, `item:use`, `puzzle:attempt`, `puzzle:solved`, `fact:found`, `hint:shown`, `clock:tick`, `save:written`.
- Mỗi action hợp lệ ghi vào `history` (giữ 200 mục cuối, mỗi mục `{t, type, payload}` dưới 80 byte). Dùng để: tái hiện lỗi, bot e2e, và nút "Hoàn tác" 1 bước ở game 1.

### 2.2 save.js và migrate.js (lưu tiến độ có phiên bản)
Một khoá duy nhất `matthat-lam:save` (tiền tố `matthat-lam:` đã dùng trong `storage.js`). Envelope:
```json
{
  "v": 2, "updatedAt": 1763000000000,
  "profile": { "lang": "vi", "audio": { "master": 0.8, "muted": false }, "fx": "full",
               "facts": ["fact:gio-den-tat"], "completed": ["game1"] },
  "games": { "game1": { "v": 3, "playMs": 4120000, "hintsUsed": 4, "state": {}, "history": [] } }
}
```
- `v` của envelope và `v` của từng game tách nhau: game lane tự nâng `v` game mình, engine nâng `v` envelope. Hai bên khai báo `migrations = { 1: (s) => s1, 2: (s) => s2 }`; `migrate(save)` chạy chuỗi từ `save.v` đến `CURRENT`, mỗi bước là hàm thuần.
- Bản lưu có `v` lớn hơn bản mã hiện có: **không ghi đè**, hiện thông báo "Bản lưu từ phiên bản mới hơn", chỉ cho xem hoặc xuất; không bao giờ tự xoá.
- Ghi: debounce 400 ms + ghi ngay khi `visibilitychange` thành hidden và `pagehide` (iOS Safari hay giết tab không báo). Ghi hai khoá: `save` và `save.bak` (bản trước); đọc lỗi `JSON.parse` thì rơi về `.bak`, rồi mới về trạng thái mới.
- Giới hạn 200 KB mỗi envelope (chặn bằng test: bản lưu "chơi xong cả 3 game" từ solver phải dưới 60 KB). Quá hạn mức thì cắt `history` trước.
- Nhiều tab: nghe `storage` event + `BroadcastChannel('matthat-lam')`; tab thứ hai mở cùng game hiện biểu ngữ "Đang mở ở tab khác, tiến độ có thể ghi đè", tab cũ chuyển sang chỉ đọc.
- Xuất/nhập: nút "Sao lưu" tải `matthat-lam-<ngày>.json`; nhập qua `<input type=file>`, kiểm bằng schema `data/shared/schema/save.json` trước khi ghi. Cho phép sang thiết bị khác không cần tài khoản.
- `navigator.storage.persist()` gọi sau lần lưu đầu để trình duyệt không dọn bộ nhớ khi thiếu chỗ.
- Tương thích ngược: `storage.js` hiện tại (`load/save/reset(key)`) giữ nguyên làm lớp thấp; `save.js` dùng nó. Di trú `v0 -> v1` đọc các khoá lẻ cũ nếu tồn tại.

### 2.3 hints.js (hệ thống gợi ý 3 bậc, dựa trên đồ thị)
- Dữ liệu: `data/gameN/hints.json`, mỗi câu đố 3 bậc: bậc 1 chỉ hướng ("Thử nhìn kỹ thứ đang treo trên tường phòng nhật ký"), bậc 2 chỉ phương pháp ("Các con số nằm ở ngày tháng, không phải số trang"), bậc 3 gần như đáp án (cho 3 trên 4 chữ số). Mỗi bậc 8-40 từ; test kiểm đủ 3 bậc, bậc sau dài hơn hoặc bằng bậc trước.
- Chọn câu đố để gợi ý: `graph.frontier(state)` trả danh sách câu đố đã tới được mà chưa giải; ưu tiên cái nằm trong cảnh người chơi đang đứng, sau đó cái có thời gian bế tắc lâu nhất. Nhờ vậy gợi ý không bao giờ nói về thứ chưa mở khoá.
- Nhịp: bậc 1 mở sau 120 giây không có tiến triển (tiến triển = bất kỳ `item:get`, `fact:found`, `puzzle:solved`), bậc 2 sau 240 giây, bậc 3 sau 420 giây; người chơi bấm nút "Gợi ý" sớm hơn vẫn được, nhưng chờ 20 giây đếm ngược để không bấm theo phản xạ. Mỗi gợi ý ghi `hintsUsed`; chỉ ảnh hưởng hạng kết thúc (nhãn "Không gợi ý"), không bao giờ khoá nội dung.
- Bộ phát hiện kẹt (không dùng chữ): sau 90 giây không tiến triển, điểm nóng đúng tiếp theo nhấp nháy nhẹ 1 lần (tắt khi `fx = reduced`); sau 180 giây ngọn đèn góc màn hình chuyển sang xanh sáng hơn. Người chơi giỏi không bị làm phiền vì mọi tín hiệu đều reset khi có tiến triển.

### 2.4 audio.js
- WebAudio, chỉ khởi tạo `AudioContext` sau cử chỉ đầu tiên (`pointerdown`) vì iOS chặn trước đó; gọi `resume()` mỗi lần quay lại tab.
- Lớp âm sinh bằng mã (không tải tệp): sóng gió/mưa (nhiễu trắng qua bộ lọc thông thấp, độ sáng thay đổi chậm), tiếng bíp Morse (dao động sin 600 Hz, bao đường 5 ms), tiếng click UI. Tổng 0 byte tải thêm.
- Lớp âm tệp (tuỳ chọn, tải lười sau cử chỉ): `.m4a`/`.ogg` ngắn cho tiếng khoá, bước chân, sóng vỗ; **tổng tối đa 600 KB** cho cả dự án, mỗi cue dưới 60 KB, mono, 44.1 kHz, nén ~48 kbps.
- API: `audio.cue('solve')`, `audio.ambience('storm', { gain: 0.35 })`, `audio.duck(0.4, 800)` (hạ nền khi có tiếng nhân vật). Cài đặt `master`/`muted` lấy từ `profile.audio`; mặc định nhỏ (0.6), nút tắt luôn thấy ở góc.
- Băng ghi âm đảo ngược (game 3): giữ một `AudioBuffer`, đảo mảng `getChannelData(0)` tại chỗ, không cần tệp thứ hai.
- `visibilitychange` hidden thì `suspend()`; tiết kiệm pin trên điện thoại.

### 2.5 i18n.js (chuỗi nhiều ngôn ngữ)
- Mọi chữ hiển thị nằm trong `data/strings/<lang>/<ns>.json`, phẳng theo khoá: `"g2.p07.title": "Ổ khoá bốn số"`. Gọi `t('g2.p07.title')`, có tham số `t('common.hint.wait', { s: 20 })` thay `{s}`. Tiếng Việt không cần số nhiều; ngôn ngữ khác thêm dạng `{n, one|other}` sau.
- Mỗi làn một tệp chuỗi riêng để không đụng nhau; `common.json` thuộc làn engine.
- Test tĩnh: quét `t('...')` và `data-i18n="..."` trong `src/` và `data/`; fail nếu khoá dùng mà không có (`missing`), cảnh báo nếu khoá có mà không dùng; fail nếu chuỗi `vi` chứa chuỗi tiếng Việt không dấu đáng ngờ ("khong", "duoc", "nguoi") hoặc không chuẩn hoá NFC.
- Phông chữ phải phủ tiếng Việt: dùng bộ chữ `latin` + `vietnamese` của Google Fonts, tự host woff2 trong `public/fonts/`, tối đa 3 họ (UI sans, chữ in cổ/đánh máy, chữ viết tay), tổng dưới 90 KB, `font-display: swap`. Script `check-build` đọc `unicode-range` và thử vẽ chuỗi mẫu `"Ạ ậ ế ỡ Ữ ự Đ đ"` bằng Playwright (so chiều rộng khác 0, không rơi về phông dự phòng).

### 2.6 input.js (cảm ứng và chuột thống nhất)
Một lớp duy nhất trên Pointer Events; không dùng `touchstart/mousedown` riêng.
```js
createGestures(el, {
  onTap, onLongPress /* 450 ms, thay chuột phải */, onDrag, onPinch, onRotate /* núm vặn */,
  slop: { touch: 10, mouse: 4 },     // px trước khi tính là kéo
});
```
- `touch-action: none` chỉ trên "sân khấu" (vùng cảnh); phần còn lại cuộn bình thường. `overscroll-behavior: none` trên body trò chơi để không kéo-làm-mới.
- Điểm nóng (hotspot) render là `<button>` trong suốt đè lên ảnh, không phải vùng canvas: có tab-order, đọc được bằng trình đọc màn hình, Enter/Space kích hoạt. **Vùng chạm tối thiểu 44x44 px thật** tính trên viewport 390 px; hotspot nhỏ hơn được nới bằng `hitSlop` tự động (xem test hình học ở mục 4.5).
- Núm xoay, thanh trượt tần số, bánh xe mật mã dùng chung `createDial(el, { steps, onChange })`: tính góc từ tâm theo con trỏ, bám cạnh, có phím mũi tên và `aria-valuenow`.
- Bàn phím: `Tab` qua hotspot, `I` mở túi đồ, `H` gợi ý, `M` tắt tiếng, `Esc` đóng, `+/-` zoom (đã có trong `panzoom.js`). Rung `navigator.vibrate(12)` khi bắt đồ/giải đúng (có bảo vệ `?.`, tắt khi `fx = reduced`).
- Bố cục: cảnh tác giả theo toạ độ chuẩn hoá 0..1 trên ảnh 16:9 (2048x1152). Máy ngang: vừa khung có viền đen. Máy dọc: ảnh phủ chiều cao, kéo ngang bằng `createPanZoom` có chỉ báo mép; túi đồ thành tấm trượt dưới (3 ô/hàng), máy tính thì thanh bên phải.
- `prefers-reduced-motion` và công tắc "Giảm hiệu ứng" cùng đặt `document.documentElement.dataset.fx = 'reduced'`; CSS và `audio`/`vibrate` đọc đúng một thuộc tính này.

### 2.7 clock.js và rng.js
`clock.js`: bộ đếm nhận thời gian qua `performance.now()`, tạm dừng khi `visibilitychange` hidden và khi mở menu; "bão dâng 90 phút" của game 2 là `pressure(t)` thuần (đầu vào giây chơi, ra mức 0..1), không bao giờ gây thua. `rng.js`: `mulberry32(seed)`, seed cố định theo câu đố để lời giải không đổi giữa các lần chơi.

## 3. Mô hình dữ liệu từng game (JSON schema rút gọn)

Mọi tệp dữ liệu có schema ở `data/<game>/schema.json`, kiểm bằng `scripts/lint-data.mjs` (Ajv, thêm một devDependency). Toạ độ chuẩn hoá `[x, y, w, h]` trong 0..1.

### 3.1 Lõi đồ thị dùng chung cho cả 3 game (`graph.js`)
```jsonc
{ "id": "p07", "type": "puzzle|pickup|door|reveal",
  "needs": ["item:khoa-dong", "fact:gio-den-tat"],     // tất cả phải có
  "needsAny": [],                                          // hoặc: ít nhất một
  "consumes": ["item:khoa-dong"],                          // mất sau khi dùng
  "grants":   ["item:ban-do", "flag:cua-ham-mo"],
  "scene": "g2.ham-may" }                                  // dùng cho gợi ý và bản đồ
```
Mỗi game có `build-graph.js` biến dữ liệu riêng thành danh sách nút trên; solver chỉ biết dạng này.

### 3.2 Game 1 Hồ Sơ Lam Đảo (`data/game1/`)
```jsonc
// documents.json: 14 tài liệu
{ "id": "so-nhat-ky-den", "kind": "journal|report|statement|photo|telegram|invoice",
  "size": [1240, 1754], "img": "g1/doc-so-nhat-ky",
  "layers": [{ "id": "uv", "img": "g1/doc-so-nhat-ky-uv" }],
  "text": [{ "id": "t1", "rect": [0.12,0.31,0.60,0.04], "value": "23:41 mất điện máy phát" }],  // cho tìm kiếm + trình đọc màn hình
  "hotspots": [{ "id": "h-gio", "rect": [0.12,0.31,0.60,0.04], "layer": "base|uv", "fact": "fact:gio-den-tat" }],
  "unlockedBy": "fact:ten-nguoi-do" }
// facts.json
{ "id": "fact:gio-den-tat", "text": "Đèn tắt lúc 23:47", "tags": ["time"], "time": "23:47", "source": ["so-nhat-ky-den","h-gio"] }
// contradictions.json: người chơi phải tự đặt chồng và ghim; không có gợi ý tự động
{ "id": "c3", "a": "fact:gio-den-tat", "b": "fact:loi-khai-hai-gio", "rule": "time-conflict", "explain": "g1.c3.explain" }
// questions.json: 5 câu trọng điểm
{ "id": "q2", "kind": "choice|pick-evidence|timeline|who", "prompt": "g1.q2.prompt",
  "requires": ["fact:gio-den-tat","fact:loi-khai-hai-gio"], "answer": "opt-c", "unlocks": ["bien-ban-3"] }
// endings.json: chấm theo bằng chứng đã nối
{ "rubric": [{ "id": "r1", "needs": ["fact:gio-den-tat"], "weight": 2 }], "grades": [{ "min": 0, "id": "mo-ho" }, { "min": 9, "id": "ro-rang" }] }
```
Trạng thái người chơi: `{ opened: [docId], zoom: {}, pins: [{id, x, y}], strings: [[pinA, pinB]], notes: {}, found: [factId], answers: {qId: opt}, usedTools: ["uv"] }`. Dây nối `[a,b]` chấm đúng nếu cặp có trong `canon.links[]`.

### 3.3 Game 2 Phòng Đèn (`data/game2/`)
```jsonc
// rooms.json: 4 phòng, mỗi phòng nhiều "góc nhìn"
{ "id": "ham-may", "views": [{ "id": "v1", "bg": "g2/ham-may-v1", "hotspots": [
   { "id": "tu-sat", "rect": [0.62,0.40,0.14,0.28],
     "do": { "type": "examine|take|use|open|move", "needs": [], "grants": ["item:kim-chi"], "consumes": [],
             "text": "g2.tu-sat.examine" } } ] }] }
// items.json
{ "id": "item:kim-chi", "name": "g2.item.kim-chi", "img": "g2/item-kim-chi", "combine": [{ "with": "item:day-dong", "result": "item:moc-cau" }] }
// locks.json: 5 kiểu
{ "id": "khoa-4-so", "kind": "code|shape|mechanical|light|sound",
  "spec": { "digits": 4, "radix": 10 }, "solution": "4217", "onSolve": { "grants": ["flag:cua-ham-mo"] }, "maxAttempts": null }
// pressure.json: áp lực mềm, không thua
{ "durationSec": 5400, "beats": [{ "at": 0.50, "fx": "water-rise-1" }, { "at": 0.85, "fx": "lamp-flicker" }] }
```
`maxAttempts` luôn `null` (không phạt sai); sai nhiều chỉ khiến gợi ý hiện sớm hơn 30 giây.

### 3.4 Game 3 Tín Hiệu Cuối (`data/game3/`)
```jsonc
// stations.json: tuner, morse, cipher, circuit, tape, finale
{ "id": "tuner", "kind": "tuner", "spec": { "min": 1500, "max": 30000, "unit": "kHz", "targets": [{ "f": 6215, "tol": 8, "grants": "flag:kenh-cuu-nan" }] } }
{ "id": "morse", "kind": "morse", "spec": { "signal": "-.-. .- - / .-.. .- --", "wpm": 12, "answer": "CAT LAM" } }
{ "id": "cipher", "kind": "wheel", "spec": { "alphabet": "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "rings": 2, "plain": "HAI MUOI BA", "offsets": [7, 19] } }
{ "id": "circuit", "kind": "circuit", "spec": { "grid": [5, 5], "tiles": "...", "source": [0, 2], "sinks": [[4, 1], [4, 3]] } }
{ "id": "tape", "kind": "tape", "spec": { "clip": "g3/tape-01", "reverse": true, "answer": "NAM XUONG" } }
// finale.json: cổng cuối đọc profile.facts (fact thu từ game 1 và 2)
{ "requiresFacts": ["fact:gio-den-tat", "fact:nguoi-cuoi-roi-dao"], "endings": [] }
```

### 3.5 Canon chung (`data/shared/canon.json`)
Danh sách `fact:*` toàn vụ án (id, mô tả một dòng, game nào phát hiện được, `links[]` các cặp liên quan). Làn game **chỉ đọc**; thêm fact qua RFC. Game 3 mở kết thúc dựa trên `profile.facts`, nên game 1 và 2 phải `emit('fact:found')` đúng id của canon; test kiểm mọi `fact:*` xuất hiện trong dữ liệu game đều có trong canon, và mọi fact trong canon ít nhất một game cấp.

## 4. Công cụ kiểm: chứng minh giải được và không bế tắc

Chạy bằng `node --test`. **Lưu ý Node 24**: `node --test tests/` không còn tự duyệt thư mục như bản cũ; đổi script thành `"test": "node --test \"tests/**/*.test.mjs\""` (glob được hỗ trợ từ Node 21) và xác nhận bằng cách chạy thật, rồi đếm số test đã chạy (không để pass vì "0 tests").

### 4.1 Solver trên đồ thị phụ thuộc (`src/shared/graph.js`, dùng cho test và gợi ý)
Hai pha, chạy dưới 2 giây cho 30 nút:
```js
// Pha A: bao đóng đơn điệu (không tiêu thụ). Nếu đích không nằm trong bao đóng thì chắc chắn vô nghiệm.
export function closure(nodes, have = new Set()) {
  const done = new Set(); let grew = true;
  while (grew) { grew = false;
    for (const n of nodes) {
      if (done.has(n.id) || !n.needs.every((k) => have.has(k))) continue;
      if (n.needsAny?.length && !n.needsAny.some((k) => have.has(k))) continue;
      done.add(n.id); n.grants.forEach((g) => have.add(g)); grew = true;
    }
  }
  return { have, done };
}
```
```js
// Pha B: nút có `consumes` làm trạng thái rẽ nhánh. Chỉ rẽ nhánh ở nút tiêu thụ; nút không tiêu thụ áp bằng closure
// (rút gọn bậc thứ tự một phần) nên không gian trạng thái nhỏ. Biểu diễn trạng thái bằng bitmask BigInt, bộ nhớ đệm Set.
export function explore(nodes, goal, { maxStates = 200_000 } = {}) {
  /* BFS: từ mỗi trạng thái, mọi nút tiêu thụ áp được -> trạng thái mới (đã closure).
     Trả { solvable, deadStates, witnessPath, explored }. deadStates = trạng thái tới được nhưng goal không tới được từ nó. */
}
```
Khẳng định (mỗi game một `solver.test.mjs`):
1. `closure` từ rỗng chứa `goal` (đích tới được ở mức đơn điệu).
2. `explore(...).deadStates.length === 0`: **không có đường bế tắc**, kể cả khi người chơi dùng sai thứ tự các vật tiêu thụ.
3. `explored < maxStates`; nếu chạm trần thì test fail với thông báo "đồ thị quá rẽ nhánh, đơn giản hoá thiết kế" (thiết kế tốt thì cũng dễ chơi).
4. Mọi nút `needs` đều có nguồn: không có `item:*`/`fact:*`/`flag:*` nào được yêu cầu mà không nút nào `grants` (bắt lỗi chính tả id).
5. Mọi nút `grants` thứ gì đó đều được dùng bởi nút khác hoặc nằm trong `allowOrphan` (vật trang trí/đoạn truyện): bắt "đồ không dùng làm người chơi bối rối".
6. Không có chu trình cần-lẫn-nhau (A cần B, B cần A) mà không đi qua `closure` (đã được (1) bao hàm, vẫn in rõ nút bị kẹt cho dễ sửa).
7. **Đường tối thiểu**: `witnessPath` là chuỗi nút giải nhanh nhất; test ghi `solutionLength` và so với ngân sách thiết kế: game 2 từ 40 đến 90 nút, game 1 từ 25 đến 60, game 3 từ 18 đến 45. Dưới ngưỡng nghĩa là game quá ngắn so với yêu cầu "chơi lâu và kỹ".
8. **Số nhánh song song**: độ rộng lớn nhất của frontier (số câu đố mở cùng lúc) từ 2 đến 5. Một đường thẳng 1 nhánh thì tẻ nhạt; trên 5 thì choáng.

Quy tắc thiết kế mà solver thực thi:
- R1 không tiêu thụ vật mà vật đó cần cho nơi khác, trừ khi có nguồn thứ hai (solver bắt qua mục 2).
- R2 không có cửa một chiều, trừ nút có `irreversible: true`; nút đó tự động chụp một bản lưu "trước cửa" (`save.snapshot('pre:<id>')`) và solver coi trạng thái trước nó là hợp lệ để quay lại.
- R3 đồng hồ không bao giờ làm mất khả năng thắng (`pressure` không xuất hiện trong đồ thị).
- R4 đáp án sai không đổi trạng thái thế giới, chỉ tăng bộ đếm thử.

### 4.2 Kiểm từng câu đố (`puzzles.test.mjs`)
Mỗi kiểu khoá có `check(spec, input) -> boolean` thuần trong `logic.js` và test riêng:
- `code/shape/mechanical`: duyệt toàn không gian nhập (<= 10^5 trạng thái, ví dụ 4 chữ số = 10 000) và khẳng định **đúng một** đầu vào thoả `check`. Không gian lớn hơn (ví dụ 6 bánh) thì kiểm "lời giải chuẩn thoả" + lấy mẫu 10 000 đầu vào ngẫu nhiên (seed cố định) không thoả.
- `morse`: `decode(encode(answer)) === answer`; mọi ký tự nằm trong bảng; tốc độ 12 wpm cho độ dài dấu chấm 100 ms (1200/wpm), tổng thời lượng tín hiệu dưới 45 giây (không bắt người chơi nghe 3 phút).
- `wheel` (bánh mật mã): áp `offsets` lên `plain` ra bản mã; giải ngược đúng; kiểm có đúng một cặp offset cho ra bản mã chứa từ có nghĩa nằm trong `data/game3/words.json`.
- `circuit`: BFS nối nguồn tới đích qua ô quay được; đếm số cấu hình xoay thoả (quy về đối xứng), phải bằng 1 hoặc ghi rõ `allowMultiple` (khi nhiều cách đều đúng thì `check` tính theo kết nối, không theo cấu hình cụ thể).
- `tuner`: dải dung sai không chồng lên nhau và không phủ quá 3 phần nghìn dải tổng (không dò bừa là trúng).
- `light` (xoay gương/chùm sáng): mô phỏng tia theo ô, cùng kiểu với circuit.
- Mỗi câu đố phải có manh mối trong thế giới: test đồ thị kiểm `needs` của câu đố có ít nhất một nút `reveal`/`examine` trỏ tới dữ liệu chứa đáp án (ví dụ `solution: "4217"` thì chuỗi `4217` hoặc dạng mã hoá của nó phải xuất hiện trong ít nhất một tài liệu/chú thích; tránh đáp án chỉ tồn tại trong đầu tác giả).

### 4.3 Kiểm dữ liệu và chuỗi (`data.test.mjs`)
Schema hợp lệ; id không trùng; mọi `img` tồn tại trong `src/generated/assets.json`; mọi `t(...)` có chuỗi; mọi `fact:*` có trong canon; `contradictions` hai fact đều tới được (nằm trong `done` của closure) và hai tài liệu nguồn khác nhau; toạ độ nằm trong 0..1; hai hotspot cùng cảnh không chồng nhau quá 50% diện tích (trừ khai báo `stack`).

### 4.4 Test engine (`tests/engine/`)
`save`: ghi, đọc, hỏng JSON thì về `.bak`, quá hạn mức thì cắt history. `migrate`: chạy fixture `save-v1.json` qua chuỗi, khẳng định hợp schema bản mới; `migrate(latest)` là đồng nhất; `v` tương lai bị từ chối. `store`: reducer không đột biến state cũ (đóng băng sâu bằng `Object.freeze` đệ quy rồi dispatch; chạm đột biến thì ném lỗi). `hints`: đồng hồ giả, kiểm bậc 1/2/3 mở đúng giây 120/240/420 và reset khi có tiến triển. `i18n`: nội suy, khoá thiếu. `input`: giả lập chuỗi PointerEvent (jsdom không cần; tách phần tính toán `classify(points)` thuần để test tap/kéo/giữ/chụm).

### 4.5 Test hình học hotspot (đo được, không cảm tính)
Với mỗi hotspot: `w * 390 >= 44` và `h * (390 * 9/16 ... )` tính theo kích thước hiển thị của ảnh ở viewport dọc 390x844 (ảnh phủ chiều cao 844 thì chiều rộng ảnh 1500 px, hotspot `w*1500 >= 44` và `h*844 >= 44`). Hotspot nhỏ hơn phải khai báo `hitSlop` (px) sao cho vùng chạm hiệu dụng đạt 44. Khoảng cách tâm giữa hai hotspot cùng cảnh >= 24 px để không bấm nhầm.

### 4.6 Kiểm trình duyệt tự động (Playwright, `scripts/visual.mjs` và `tests/e2e/`)
- Cài `playwright-core` (nhẹ) và dùng Chrome có sẵn qua `channel: 'chrome'`; nếu không có thì `npx playwright install chromium` một lần.
- Hai hồ sơ cố định: **mobile** `390x844, deviceScaleFactor 3, isMobile, hasTouch` và **desktop** `1366x768, deviceScaleFactor 1`. Chạy cả hai chiều dọc/ngang cho mobile (844x390).
- Máy chủ: `vite preview` cổng 4780 (đã có script `preview`), script tự mở/đóng và dùng đúng tiến trình mình bật.
- Cổng gỡ lỗi: trang đọc `?debug=1` thì gắn `window.__game = { state(), dispatch(a), jump(sceneId), give(itemId), solveNext() }`; chỉ có trong bản dev và `vite preview` có cờ (`import.meta.env.VITE_DEBUG`), bị loại bỏ khỏi bản phát hành bằng `define` để dead-code elimination.
- **Smoke** (mọi trang, cả hai hồ sơ): không có `console.error`/`pageerror`; `document.documentElement.scrollWidth <= innerWidth` (không tràn ngang); mọi phần tử tương tác (`button, a, [role=button], input`) có `min(width,height) >= 44` trên mobile; `h1` có mặt; tương phản chữ chính >= 4.5:1 (axe-core qua `@axe-core/playwright`, chỉ luật `color-contrast`, `button-name`, `image-alt`, `aria-*`).
- **Chơi thử bằng bot** (`play-gameN.mjs`): solver xuất `witnessPath`; bot phát lại bằng cách phát action thật vào store qua `__game.dispatch` cho phần lớn đường, nhưng **ít nhất 6 bước đại diện mỗi game đi bằng thao tác chuột/cảm ứng thật** (bấm hotspot, kéo vật vào ô, xoay núm) để bắt lỗi giao diện, vì logic đã được test ở bước 3. Kết thúc phải tới màn kết thúc và `profile.completed` chứa game đó.
- **Ảnh chụp**: tại các điểm mốc (vào game, mỗi cảnh chính, mở túi đồ, mở một câu đố, màn kết) lưu `shots/<làn>/<sha>/<hồ-sơ>-<mốc>.png`; thư mục gitignore. Gate in đường dẫn để người/Astra mở xem; theo lauren-agent mỗi PR đính 2 ảnh 390x844 và 1366x768. Không so pixel tự động ở v1 (ảnh sinh AI không ổn định), chỉ kiểm cơ học ở trên và duyệt bằng mắt.
- **Offline**: sau khi nạp xong, `context.setOffline(true)`, tải lại, khẳng định trang vẫn vào được và tiến độ còn.

## 5. Ngân sách hiệu năng (đo trong `check-budget.mjs` sau build)

| Hạng mục | Ngân sách | Cách đo |
|---|---|---|
| JS gzip, trang chủ | <= 25 KB | gzip từng chunk trong `dist/assets/*.js` |
| JS gzip, vào game (engine + game) | <= 90 KB (engine <= 30, game <= 60) | chunk entry + chunk đồng bộ |
| JS gzip, toàn dự án | <= 220 KB | tổng |
| CSS gzip mỗi trang | <= 20 KB | |
| Phông chữ | <= 90 KB tổng, <= 40 KB mỗi họ | |
| Ảnh màn hình đầu (hình LCP) | <= 150 KB, rộng thực 960 px trên mobile | |
| Ảnh nền cảnh 1600 px | <= 220 KB (webp q80) | |
| Ảnh vật/ảnh tài liệu | <= 60 KB mỗi vật, <= 120 KB mỗi tài liệu 1240 px | |
| Âm thanh tệp | <= 600 KB tổng | |
| Precache một game | <= 6 MB; cả dự án <= 20 MB | `dist/precache.json` |
| LCP | <= 2.5 s | Playwright + CDP: CPU x4 chậm, 1.6 Mbps/150 ms RTT |
| CLS | <= 0.05 | `PerformanceObserver('layout-shift')` |
| Phản hồi chạm | <= 100 ms từ `pointerdown` tới thay đổi hình | đo qua `performance.now()` trong bot |
| Bộ nhớ ảnh giải mã | <= 60 MB một cảnh (mỗi ảnh 1600x900 = 5.8 MB RGBA; tối đa 8-10 ảnh sống cùng lúc) | tính từ manifest; test cảnh nào vượt thì fail |

Vượt ngân sách là gate đỏ, in đúng tệp vượt và mức vượt. Ngân sách ghi trong `scripts/budget.json` để sửa có chủ đích bằng một commit riêng (có giải trình), không lén nới.

## 6. Chiến lược ảnh

- **Gen**: `scripts/gen-image.mjs` giữ nguyên cách gọi 9router (`cx/gpt-6-sol-image`, khoá từ biến `IMG_KEY`, không bao giờ vào repo hay manifest). Mở rộng manifest cho mỗi ảnh: `{ id, game, kind: "bg|item|doc|ui|portrait", out, size, widths:[480,960,1600], alpha:false, seed?, prompt, promptHash }`. Chia manifest thành `manifest.d/<làn>.json` rồi gộp lúc chạy để không đè nhau; `style` chung vẫn một chỗ.
- **Không sinh lại thừa**: bỏ qua ảnh nếu `promptHash` + `style` không đổi và tệp đã có; cờ `--force id` để sinh lại. PNG gốc lưu `assets-src/raw/<id>.png` (gitignore) để nén lại không cần gọi lại model. Ghi log `assets-src/gen.log` theo dòng JSON (id, hash, thời gian, số lần thử). Hạn chế đồng thời `IMG_CONC=2` như hiện tại; lỗi 3 lần thì ghi lại và chạy tiếp, báo cuối.
- **Quy tắc prompt để bộ ảnh nhất quán**: cấm chữ trong ảnh (mọi chữ là HTML để dịch và đọc được; chữ viết tay là lớp phông trên nền giấy trống), giữ chuỗi `style` làm hậu tố, mỗi cảnh có "ảnh neo" (khung hình đầu) và các góc nhìn sau dùng cùng mô tả bố cục cố định ("cùng căn phòng, cùng đèn, góc nhìn từ bàn máy"). Vật cắt rời (item) sinh trên nền một màu xanh lục sạch rồi tách alpha bằng `sharp` (chroma key), xem kết quả bằng mắt trước khi nhận.
- **Nén** (sharp, trong `build-assets.mjs`, chạy được độc lập với gen): nền/ảnh/tài liệu -> **WebP** q80 (effort 5); vật có alpha -> WebP alpha q85; không giữ JPG dự phòng (WebP có từ Safari 14, 2020). Sinh `srcset` 480/960/1600 w. Ảnh tài liệu game 1 cần đọc chữ khi zoom: giữ 1240 px q84, và một **ảnh zoom 2480 px** chỉ tải khi người chơi phóng đến >= 1.8x (lazy qua `panzoom.onChange`).
- **LQIP**: mỗi ảnh có placeholder mờ 24x16 px nhúng base64 (<= 400 B) trong `assets.json`, hiện ngay làm `background-image` rồi mờ dần sang ảnh thật: CLS bằng 0 vì `aspect-ratio` biết trước.
- **Tải lười và nạp trước**: ảnh ngoài màn hình đầu `loading="lazy" decoding="async"`; khi vào cảnh N thì nạp trước cảnh kề (`Image.decode()` ưu tiên thấp, huỷ khi rời); ảnh nền cảnh đầu `fetchpriority="high"` và `<link rel="preload" as="image" imagesrcset=...>` do một plugin Vite nhỏ chèn vào `game*.html`. Trên mạng yếu (`navigator.connection.saveData` hoặc `effectiveType` 2g/3g) chọn bậc 480/960.
- **`src/generated/assets.json`** là hợp đồng: dữ liệu game chỉ viết id (`g2/ham-may-v1`), `dom.picture(id)` tạo `<img srcset sizes>`; id không có trong tệp này thì test dữ liệu đỏ, nên không thể trỏ tới ảnh chưa sinh. Lúc chưa có ảnh thật, `build-assets` sinh **ảnh giữ chỗ SVG** cùng kích thước để các làn không phải chờ gen (không chặn tiến độ, nhưng gate cảnh báo "còn N ảnh giữ chỗ", và `release` fail nếu N > 0).

## 7. PWA ngoại tuyến

- `public/manifest.webmanifest`: `name: "Mật Thất Lam"`, `short_name: "Mật Thất Lam"`, `display: "standalone"`, `orientation: "any"`, `theme_color` và `background_color: "#040a16"`, `lang: "vi"`, icon 192/512 + maskable 512 (gen bằng pipeline ảnh). Thêm `apple-touch-icon` và `apple-mobile-web-app-capable` vào mọi trang.
- `scripts/build-sw.mjs` chạy sau `vite build`: quét `dist/`, nhóm tệp theo `core` (hub, engine, phông, manifest, icon), `game1`, `game2`, `game3` (ảnh theo tiền tố `assets/gN/`), ghi `dist/precache.json` (đường dẫn + băm + kích thước) và `dist/sw.js` với `CACHE = 'mtl-' + buildHash`. Không dùng thư viện Workbox.
- Chiến lược trong `sw.js`: HTML và `precache.json` **network-first** (timeout 3 s rồi rơi về cache) để cập nhật nhanh; tệp có băm trong tên và ảnh **cache-first**; yêu cầu khác đi thẳng. Cài đặt chỉ precache nhóm `core`; mỗi game có nút "Tải để chơi ngoại tuyến (4.2 MB)" gửi `postMessage({type:'precache', group:'game2'})`, hiện tiến độ và cho chạy nền. Như vậy lần đầu mở không tải 20 MB.
- Cập nhật an toàn: bản SW mới ở trạng thái `waiting`; hiện thanh "Có bản mới, áp dụng khi quay lại trang chủ" và chỉ `skipWaiting` khi người chơi ở hub hoặc bấm nút, **không bao giờ giữa lúc đang giải câu đố**. Xoá cache cũ ở `activate`. `localStorage` không bị SW động tới.
- `base: './'` làm SW phải đặt ở gốc `dist/` và đăng ký bằng `./sw.js` (scope tính từ vị trí tệp). Chỉ chạy trên HTTPS hoặc `localhost`; `file://` không có SW (ghi vào README rằng bản mở tệp trực tiếp là không ngoại tuyến).
- Kiểm: `tests/build/precache.test.mjs` (chạy sau build) khẳng định mọi tệp mà `dist/*.html` tham chiếu nằm trong `precache.json`, kích thước nhóm trong ngân sách, và không có tệp nào trong precache mà không tồn tại; e2e offline ở mục 4.6.

## 8. Chia việc cho 3 làn code song song không đè tệp

Lane đã có trong `lanes/coord.md` (main/engine, astra-egg, astra-egg-2); đề xuất chuyển sang **4 vai, 3 làn code + 1 tích hợp**, mỗi vai một worktree và nhánh riêng:

| Vai | Nhánh | Chỉ được ghi (glob) |
|---|---|---|
| E, engine và tích hợp (Claude chính) | `main` | `src/shared/**`, `src/hub/**`, `index.html`, `vite.config.js`, `package.json`, `jsconfig.json`, `eslint.config.js`, `scripts/**`, `public/manifest.webmanifest`, `public/icons/**`, `public/fonts/**`, `data/shared/**`, `data/strings/vi/common.json`, `tests/engine/**`, `tests/fixtures/**`, `tests/build/**`, `.githooks/**`, `docs/**`, `lanes/**` |
| G1, Hồ Sơ Lam Đảo | `lane/g1` | `game1.html`, `src/game1/**`, `data/game1/**`, `data/strings/vi/game1.json`, `tests/game1/**`, `tests/e2e/play-game1.mjs`, `assets-src/manifest.d/game1.json`, `public/assets/game1/**` |
| G2, Phòng Đèn | `lane/g2` | tương tự với `game2` |
| G3, Tín Hiệu Cuối | `lane/g3` | tương tự với `game3` |

Cơ chế chống đè:
- **Điểm chung đã được tách theo tệp**: `vite.config.js` tự quét `game*.html` (không còn sửa tay khi thêm game); manifest ảnh, chuỗi, test, e2e và dữ liệu đều theo từng làn; CSS có tiền tố `.gN-`; `package.json` và script chỉ làn E sửa. Không có tệp nào mà hai làn cùng cần ghi.
- **`scripts/check-ownership.mjs`**: chạy trong gate; lấy `git diff --name-only main...HEAD` (làn gọi chỉ đọc), so với glob của làn (`--lane=g2`), tệp ngoài glob thì gate đỏ và in tệp lấn. (Chỉ đọc diff, không đổi trạng thái git.)
- **Hợp đồng engine đóng băng**: làn E công bố `src/shared/types.d.ts` + `lanes/engine-api-v1.md` trước khi 3 làn bắt đầu đường chính (Bước 0 dưới đây). Game lane cần engine đổi gì thì viết `lanes/rfc/NNN-<làn>-<ý>.md` (vấn đề, đề xuất, ví dụ gọi); làn E duyệt trong cùng phiên và giữ tương thích ngược (thêm, không đổi nghĩa). Trong lúc chờ, game lane được tạo `src/gameN/local-*.js` thay thế tạm, không đụng `shared/`.
- **Canon chung**: `data/shared/canon.json` do làn E giữ, nhận đề xuất từ hội đồng cốt truyện; làn game chỉ đọc. Khi làn game thấy cần fact mới, RFC.
- **Mốc tích hợp**: mỗi làn rebase lên `main` ít nhất mỗi 2 giờ làm việc hoặc trước khi mở yêu cầu hợp nhất; hợp nhất vào `main` chỉ khi `npm run gate -- --lane=gN` xanh và có ảnh chụp đính kèm. Hợp nhất theo thứ tự làn xong trước; vì glob tách rời nên không có xung đột nội dung, chỉ có thể xung đột `package-lock.json` (chỉ làn E đụng).
- Đường dẫn worktree ngắn (ví dụ `C:\w\g1`) vì Windows giới hạn 260 ký tự khi `node_modules` lồng sâu; dùng `npm ci` ở mỗi worktree hoặc liên kết `node_modules` của main.

**Bước 0 (làn E, làm trước, ước 1 ngày công, chặn 3 làn kia)**: `graph.js` + solver, `store/bus/save/migrate`, `input.js`, `i18n`, schema 3 game (bản v1, được phép nở thêm trường tuỳ chọn), `gate.mjs`, `check-ownership`, vite quét `game*.html`, `build-assets` với ảnh giữ chỗ, bộ dữ liệu mẫu "game0" (2 phòng, 4 câu đố) chạy được trong solver để các làn bắt chước. Đến khi Bước 0 gate xanh, các làn mới dựng nội dung thật; trước đó họ chỉ viết dữ liệu và kịch bản.
**Bước 1 (song song)**: G1/G2/G3 dựng logic + dữ liệu + solver test trước, rồi giao diện, rồi ảnh thật, rồi cân bằng độ khó. **Bước 2 (làn E)**: hub, PWA, âm thanh chung, cổng cuối nối 3 game, ngân sách, hoàn thiện, kiểm chéo thiết bị.

## 9. Quy trình cổng cục bộ (gate)

`npm run gate` chạy `scripts/gate.mjs`, tuần tự, dừng ở bước đỏ đầu tiên (trừ `--all`), ghi `gate-report.json` (bước, thời gian, kết quả, đường dẫn bằng chứng), in bảng tóm tắt:

| # | Bước | Lệnh | Ngưỡng/ý nghĩa |
|---|---|---|---|
| 1 | Quyền sở hữu | `node scripts/check-ownership.mjs --lane=gN` | tệp đổi nằm trong glob của làn |
| 2 | Dữ liệu | `node scripts/lint-data.mjs` | schema + id + canon hợp lệ |
| 3 | Lint | `eslint src scripts tests data` | `no-undef`, `no-unused-vars`, `eqeqeq`, cấm `Date.now/Math.random` trong `logic.js` bằng luật `no-restricted-properties` |
| 4 | Kiểu | `tsc -p jsconfig.json --noEmit` | `checkJs: true`, `strict: false` ban đầu nhưng `noImplicitAny` bật cho `src/shared/**` và `logic.js`; kiểu viết bằng JSDoc + `types.d.ts`, **không** chuyển mã sang TS |
| 5 | Test | `node --test "tests/**/*.test.mjs"` | solver, câu đố, dữ liệu, engine; in số test và số lỗi |
| 6 | Build | `vite build && node scripts/build-sw.mjs` | không cảnh báo chunk quá lớn |
| 7 | Build-check | `node scripts/check-build.mjs` + `check-budget.mjs` | link vỡ, ảnh thiếu, ngân sách mục 5, precache |
| 8 | Trình duyệt | `node scripts/visual.mjs --profiles=mobile,desktop` | smoke + bot + ảnh chụp mục 4.6 |
| 9 | Báo cáo | in tóm tắt, mở `shots/` | đính vào mô tả hợp nhất |

Cờ: `--fast` chạy bước 1-5 (mục tiêu < 20 giây, dùng trong lúc code), `--lane=g1|g2|g3|e` thu hẹp phạm vi (test, e2e, ngân sách chỉ trong phần của làn), `--all` không dừng ở lỗi đầu. Toàn bộ gate mục tiêu < 3 phút trên máy hiện tại. `package.json` bổ sung: `"check": "node scripts/gate.mjs --fast"`, `"gate": "node scripts/gate.mjs"`, `"check:visual": "node scripts/visual.mjs"` (khớp tên lệnh mà lauren-agent nhắc), `"test"` theo glob.

Phụ thuộc cần thêm (đều devDependency, không vào bản phát hành): `typescript`, `eslint` (+ cấu hình phẳng tối thiểu), `ajv`, `playwright-core`, `@axe-core/playwright`. Không thêm khung giao diện.
Móc git (làn E bật bằng `.githooks/pre-push` chạy `gate --fast`; việc bật `core.hooksPath` là thao tác của người/làn E, tài liệu này không chạy git).

Bằng chứng cho mỗi nhiệm vụ (theo lauren-agent): lệnh đã chạy, kết quả `gate-report.json`, hai ảnh 390x844 và 1366x768, số bước `witnessPath`, `deadStates = 0`. Thiếu một trong các thứ đó thì không nghiệm thu.

## 10. Rủi ro và cách chặn

- **Solver "xanh giả"** vì dữ liệu mô tả khác với mã thật: khoá được `build-graph.js` sinh từ chính dữ liệu mà giao diện dùng, bot e2e phát lại `witnessPath` qua giao diện thật, và test đòi mỗi `needs` trong đồ thị phải khớp một hotspot/hành động có thật trong `rooms.json`.
- **Ảnh AI không nhất quán / lệch dữ liệu hotspot**: toạ độ hotspot phải đo trên ảnh đã gen, nên có công cụ `?debug=1&hot=1` vẽ khung hotspot lên cảnh, xuất lại `rect` khi kéo; ảnh thay mới sau khi đã đo thì phải đo lại (manifest ghi `promptHash`, test cảnh báo khi hash ảnh đổi mà `rect` không đổi trong cùng commit).
- **Trình duyệt iOS**: âm thanh (đã xử lý), 100vh (dùng `100dvh` và `env(safe-area-inset-*)`), `localStorage` bị xoá sau 7 ngày không dùng trên Safari khi không cài PWA (xuất sao lưu + nhắc "Thêm vào màn hình chính").
- **Tệp lưu phình**: cắt `history`, giới hạn 200 KB và test kích thước.
- **Làn lấn nhau**: `check-ownership` và RFC; vi phạm là gate đỏ, không thương lượng.
- **Node 24 `--test`**: glob bắt buộc; gate in số test, đòi >= số tối thiểu (150 sau Bước 1) để không "xanh vì không chạy".
