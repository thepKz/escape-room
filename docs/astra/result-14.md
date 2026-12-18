# Bàn giao vòng 14: làn astra-egg

Ngày 18/12/2026, nhánh `lane/astra-egg`. Đã chạy `git merge main` trước khi sửa (Already up to date). Khi điều phối đưa ảnh REAL lên main, đã hợp nhất `f2bb78a` vào nhánh ở `545e079`. So với mốc đó không có thay đổi nào trong src/data của trò 2, 3, 5 hoặc ảnh của làn 2.

## Điều phối cần biết

- Trên Chrome 1366x768 và 390x844, đi từ cảnh báo ở trang chủ tới dòng D06.a trong **45 giây mô phỏng, 5 lần bấm**, tính cả mở gợi ý. Đường trực tiếp: Giữ nguyên hoặc Làm dịu, Chơi Lam Đảo, chờ truyện hoặc Bỏ qua, chọn Mộc, Đọc. Không còn cửa tập trong trò 1, 4.
- Truyện có ba cảnh, mỗi cảnh tự chuyển sau 15 giây. Có Bỏ qua, Tạm dừng và Tiếp theo. Khi giảm chuyển động, người chơi chủ động chuyển cảnh. Trò 1 mở toàn cảnh, kiểm cả 14 tâm tờ giấy chạm được. Bàn là một danh sách chọn bằng phím, không phải 14 nút điều hướng riêng. Xếp giấy vẫn đưa về chế độ kéo, phóng và nối cũ.
- Dùng `mission()` từ `src/shared/mission.js`, gắn `strip` rồi gọi `update({goal, hint, label, act})` theo trạng thái. Không truyền goal thì ẩn. Nút Làm gì tiếp? không trừ điểm. Làn 2 tự nối các trò còn lại. Lựa chọn làm dịu dùng `prefs.get().softenBlood`, mặc định bật; ảnh có `data-blood="true"`. Người đã đọc cảnh báo cũ được hỏi lại.
- Đã sửa trang chủ, các câu hỏi và ba mức gợi ý của hai hồ sơ trò 1, thao tác đọc, so và nối, lối vào cả hai cuộn phim, ngăn chung và phản hồi. Màu chính dùng biến --action. Đã giữ đường lưu và chạy lại cả hai vụ, cả hai cuộn, ba ngăn.
- Không có IMG_KEY trong shell. Lệnh `REAL=1 node scripts/gen-image.mjs '^g1-photo-trace-'` không thể tự tạo ảnh tại đây. Sáu prompt của làn 1 nằm trong `assets-src/manifest.d/lane1-extra.json`. **Bản giao dùng đúng sáu WebP REAL do điều phối tạo từ các prompt này**, không phải ảnh ghép tạm. Đã đối chiếu bằng `git diff f2bb78a HEAD -- public/img assets-src` (rỗng).
- Đã gọi `node scripts/llm-files.mjs ... --model cc/claude-sonnet-5-5 --effort medium --ctx ...` hai lần, kể cả sau khi đồng bộ. Đầu ra: `Thiếu IMG_KEY`. **Chưa có lượt duyệt Sonnet**. Thay bằng biên tập trực tiếp và kiểm tự động. Không có buổi thử với người thật. Không có kênh nhắn ngoài repo; tài liệu này là lời bàn giao.

## Ảnh và tự kiểm

[Trước: trang chủ](../evidence/r14-before-index-1366.png), [bài tập](../evidence/r14-before-practice-390.png), [bàn ba tờ](../evidence/r14-before-game1-1366.png). Các bản trước đều có cả hai cỡ. Sau: [contact sheet desktop](../evidence/r14-contact-1366.jpg), [điện thoại](../evidence/r14-contact-390.jpg), [sáu vật chứng REAL](../evidence/r14-traces.jpg).

| Điểm chụp | 1366x768 | 390x844 |
|---|---|---|
| Trang chủ | [Ảnh](../evidence/r14-home-1366.png) | [Ảnh](../evidence/r14-home-390.png) |
| Truyện | [Ảnh](../evidence/r14-story-1366.png) | [Ảnh](../evidence/r14-story-390.png) |
| Bàn | [Ảnh](../evidence/r14-desk-1366.png) | [Ảnh](../evidence/r14-desk-390.png) |
| Tờ Mộc | [Ảnh](../evidence/r14-paper-1366.png) | [Ảnh](../evidence/r14-paper-390.png) |
| Gợi ý | [Ảnh](../evidence/r14-hint-1366.png) | [Ảnh](../evidence/r14-hint-390.png) |
| Vật chứng | [Ảnh](../evidence/r14-blood-1366.png) | [Ảnh](../evidence/r14-blood-390.png) |
| Làm dịu | [Ảnh](../evidence/r14-soft-1366.png) | [Ảnh](../evidence/r14-soft-390.png) |
| Kết Lam Đảo | [Ảnh](../evidence/r14-end-1366.png) | [Ảnh](../evidence/r14-end-390.png) |
| Cuộn phim | [Ảnh](../evidence/r14-game4-1366.png) | [Ảnh](../evidence/r14-game4-390.png) |
| Hồ sơ chung | [Ảnh](../evidence/r14-meta-1366.png) | [Ảnh](../evidence/r14-meta-390.png) |

Tự xem bằng `scripts/contact.mjs`: lượt đầu vài ô phim trắng vì chụp trước khi ảnh tải, chữ mép phim nhỏ, nút trước/sau dính nhau, Ghi chú sát thanh dưới và các ngăn sát nhau. Đã đổi cách tải/chờ ảnh, nâng cỡ chữ, tách nút, chừa chỗ cho thanh dưới rồi chụp lại. Khi đo, nền giấy có lớp ảnh nên đã đặt thêm màu nền đọc được. Cần chạy e2e trước `node scripts/check-readability.mjs --capture` để lấy đúng ảnh kết từ ván thật. Ảnh chuẩn các vòng trước không bị ghi đè trong commit.

Ở Gót giày (D14), Theo vết máu mở lần lượt xích kéo màn, tay vịn, ngưỡng cửa, bậc đá, xích bến và mảnh vải. Vết rất nhẹ trên xích, rõ nhất cạnh gót và trên vải. Ảnh kèm chữ cho phép so lộ trình ngay cả khi mất màu. Câu hỏi cuối phân biệt xuống đến Bậc Tây với lên tàu: không suy ra danh tính hoặc số phận chỉ từ máu. Minh vẫn sống. Đã thử đáp án sai và đúng sau khi bật làm dịu; kiểm cả sáu ảnh và lưu qua tải lại. Các khoảnh khắc dùng viền đỏ sẫm theo mức, không chạy khi yên tĩnh, giảm chuyển động hoặc làm dịu.

## Kiểm định

- Gate xanh, build xong. Chrome thật 6/6 lượt tới kết, 0 cảnh báo. Trần theo các bước E2E: 220 ký tự, 14 điều khiển. Hồ sơ chung dùng save mẫu của các trò ngoài lượt kiểm. Không chạy toàn bộ làn 2.
- Các mốc đo bên dưới: chữ nội dung tối thiểu 16 px desktop, 15,04 px điện thoại; chữ phụ tối thiểu 13 px; dòng dài nhất 54; giãn dòng tối thiểu 1,55. Tương phản thấp nhất 6,51:1 trên nền đặc, đích bấm từ 44 px, khoảng cách từ 8 px. Đây là đo DOM ở các mốc ghi trong bảng, không phải kiểm từng điểm ảnh của ảnh nền, mọi tỉ lệ chữ hay mọi ngăn mở. Kiểm chữ quét dữ liệu, mẫu câu và nhãn tĩnh; nhãn ghép động, nội dung người chơi nhập và mọi trạng thái ngoài đường kiểm không được chứng nhận toàn bộ.

### node --test tests/ux-voice.test.mjs tests/prefs.test.mjs

```text
✔ mặc định và lưu (0.6481ms)
✔ state hỏng hoặc null quay về mặc định (1.8528ms)
✔ Người đã đọc cảnh báo cũ vẫn nhận lựa chọn mới và mặc định làm dịu (0.9571ms)
4980 đoạn và nhãn
✔ Chữ trong dữ liệu, câu thoại và nhãn không dùng biệt ngữ (24.5252ms)
✔ Sáu ảnh có lời giải bằng chữ kể cả khi mất màu (0.988ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 114.7819
```

### node scripts/gate.mjs

```text
DAT  hygiene 8250ms
DAT  unit tests 1755ms
DAT  data/game1/scripts/validate-board.mjs 70ms
DAT  data/game1/scripts/validate-case2.mjs 159ms
DAT  data/game1/scripts/validate-game1.mjs 63ms
DAT  data/game2/scripts/validate-game2.mjs 2449ms
DAT  data/game3/scripts/validate-game3.mjs 146ms
DAT  data/game4/scripts/validate-game4.mjs 76ms
DAT  data/game4/scripts/validate-shore.mjs 75ms
DAT  data/game5/scripts/validate-game5.mjs 67ms
DAT  data/game5/scripts/validate-offshore.mjs 66ms
DAT  data/meta/scripts/validate-meta.mjs 75ms
DAT  data/shared/scripts/validate-onboarding.mjs 54ms
DAT  data/shared/scripts/validate-scares.mjs 74ms
DAT  build 1789ms
DAT  readability + onboarding 5070ms
GATE XANH
```

### npx vite build (đầu và cuối, bỏ danh sách tài sản)

```text
vite v6.4.6 building for production...
transforming...
✓ 158 modules transformed.
rendering chunks...
...
dist/assets/game1-Bvxjtjmr.js                                    125.28 kB │ gzip: 45.39 kB
✓ built in 1.13s
```

### npm run e2e -- game1 game4 meta

```text
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs game1 game4 meta

Chrome 159.0.8154.107 · http://127.0.0.1:4818/
game1-1366x768 · Bậc Tây 495 bước · 10 phép · 100/100 · 11/11
game1-1366x768 · 785 bước · 1:206/13 190:182/13 290:210/7 · đỉnh 220/14 · 0 cảnh báo
game1-390x844 · Bậc Tây 495 bước · 10 phép · 100/100 · 11/11
game1-390x844 · 785 bước · 1:199/13 190:175/13 290:210/7 · đỉnh 214/14 · 0 cảnh báo
game4-1366x768 · phần hai 71 bước · 22/22
game4-1366x768 · 195 bước · 1:185/14 53:174/12 124:153/6 · đỉnh 214/14 · 0 cảnh báo
Hồ sơ chung · dùng bản lưu mẫu cho trò ngoài lượt kiểm: 2, 3, 5
meta-1366x768 · 31 bước · 0:190/14 12:167/9 31:140/12 · đỉnh 202/14 · 0 cảnh báo
game4-390x844 · phần hai 71 bước · 22/22
game4-390x844 · 195 bước · 1:141/12 53:166/12 124:153/6 · đỉnh 199/14 · 0 cảnh báo
Hồ sơ chung · dùng bản lưu mẫu cho trò ngoài lượt kiểm: 2, 3, 5
meta-390x844 · 31 bước · 0:169/12 12:166/9 31:142/12 · đỉnh 195/14 · 0 cảnh báo
6/6 lượt tới kết · 0 cảnh báo · 2841387 byte · 49.668 s
```

### node scripts/check-readability.mjs --capture

```text
Chrome 159.0.8154.107 chữ/nút, nội dung, phụ, tương phản nền đặc, dòng dài nhất, giãn dòng, đích, khe
1366x768 home 164/4 20 13.12 7.76 31 1.60 44 16.0
1366x768 story 131/4 18 15.04 11.67 54 1.60 44 8.0
1366x768 desk 206/13 16 14 8.74 26 1.55 44 8.8
1366x768 hint 86/2 16 15.04 11.67 50 1.68 44 8.0
1366x768 paper 160/12 16 14 6.51 26 1.55 44 8.0
1366x768 finding 80/4 16 14 11.67 45 1.58 44 8.8
1366: 45s giả lập, 5 lần bấm tính cả trang chủ và gợi ý, 14/14 tờ, D06.a
1366x768 blood 99/3 16 14 11.67 44 1.58 44 8.8
1366x768 soft 99/3 16 14 11.67 44 1.58 44 8.8
1366x768 game4 185/14 16 13.008 7.91 25 1.55 44 8.0
1366x768 meta 197/14 16 13.6 10.10 13 1.55 44 8.0
390x844 home 147/4 16 13.76 11.67 31 1.60 44 8.0
390x844 story 131/4 18 15.04 11.67 40 1.60 44 8.0
390x844 desk 199/13 15.04 13.008 8.74 26 1.55 44 8.0
390x844 hint 86/2 16 15.04 11.67 42 1.68 44 8.0
390x844 paper 153/12 15.04 13.008 6.51 26 1.55 44 8.0
390x844 finding 80/4 16 14 11.67 41 1.58 44 8.8
390: 45s giả lập, 5 lần bấm tính cả trang chủ và gợi ý, 14/14 tờ, D06.a
390x844 blood 99/3 16 14 11.67 39 1.58 44 8.8
390x844 soft 99/3 16 14 11.67 39 1.58 44 8.8
390x844 game4 141/12 15.04 13.008 7.91 25 1.55 44 8.0
390x844 meta 167/12 15.04 13.12 10.10 13 1.55 44 8.0
```

## Tệp đã đổi ngoài bộ ảnh chụp và chính báo cáo này

```text
data/game1/board.json
data/game1/case.json
data/game1/cases/bac-tay/case.json
data/game1/cases/lam-dao/board.json
data/game1/cases/lam-dao/case.json
data/game1/traces.json
data/game4/frames.json
data/meta/links.json
data/shared/onboarding.json
data/shared/scares.json
data/shared/stories.json
docs/council/01-detective-craft.md
docs/council/02-horror-viet.md
index.html
meta.html
scripts/check-readability.mjs
scripts/gate.mjs
src/game1/focus.js
src/game1/game.js
src/game1/main.js
src/game1/next.js
src/game1/ui-focus.js
src/game1/ui-notebook.js
src/game1/ui-overlay.js
src/game1/ui-reader.js
src/game1/walk.css
src/game4/bench.js
src/game4/game4.css
src/game4/light-table.js
src/game4/main.js
src/game4/negative.js
src/game4/ui-tools.js
src/game4/ui.js
src/home/home.css
src/home/home.js
src/meta/archive.js
src/meta/board.js
src/meta/journal.js
src/meta/main.js
src/meta/meta.css
src/meta/puzzles.js
src/meta/workbench.js
src/shared/audio.js
src/shared/density.js
src/shared/mission.css
src/shared/mission.js
src/shared/onboarding.js
src/shared/practice.js
src/shared/prefs.js
src/shared/safety.css
src/shared/safety.js
src/shared/scare-fx.js
tests/a11y-static.test.mjs
tests/e2e/game1.mjs
tests/meta-crossref.test.mjs
tests/meta-images.test.mjs
tests/prefs.test.mjs
tests/ux-onboarding.mjs
tests/ux-voice.test.mjs
```

## Các chặng trước commit báo cáo

```text
7f15d9b Đối chiếu trên Chrome hai khổ, bản màu và bản làm dịu
12b04cc Cho thử suy luận từ chứng cứ thật và hỏi lại khi đổi cảnh báo
545e079 Đồng bộ bộ ảnh REAL vòng 14 từ điều phối, thay các ảnh dựng tạm
11cbfad Đo độ dễ đọc và xác minh đường vào manh mối trong gate Chrome
f9c9dd4 Viết lại câu hỏi, gợi ý và lời nhắc; bỏ ký hiệu, từ khó
3332738 Đưa bước kế vào cả hai cuộn phim và ba ngăn chung, gọn thanh điều hướng
a965244 Đề nghị Lam Đảo cho người mới và nêu độ khó, thời lượng, ván dở
b432f57 Mở thẳng 14 tờ, chỉ bước kế, lần theo sáu ảnh ở Bậc Tây
b1ba346 Kể chuyện bằng ảnh trong 45 giây và chia sẻ thanh nhiệm vụ, trợ giúp
7bab1b8 Báo trước dấu máu, lưu lựa chọn làm dịu và chụp mốc UX cũ
```
