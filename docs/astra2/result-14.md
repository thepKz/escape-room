# Vòng 14: Phòng Đèn, Tín Hiệu Cuối, Hải Đồ

Nhánh `lane/astra-egg-2`. Bước 0 `git merge main` trả `Already up to date.` tại `c0a6b9c`. Đã đồng bộ tiếp `0500ca3` ở `7bad9dd` để dùng thanh nhiệm vụ, cảnh báo và công tắc chung. Không sửa mã làn 1. Chạy kiểm cuối với bản tích hợp.

## Bàn giao điều phối

- Ba game vào thẳng câu chuyện 4 ảnh, 11 giây/ảnh, lưu trang, có dừng, xem tiếp và bỏ qua. Chạm hết 5 lần tính luôn thông báo an toàn, hoặc 2 lần nếu bỏ qua. Không thêm bài tập riêng. Thanh dùng `src/shared/mission.js` qua `src/game2/mission.js`. Nút hỏi lại giải nghĩa từ; Game 3 gộp trong Cách chơi. Không đổi đáp án hay kết cục của Minh.
- Game 2: vòng vàng ở tủ, nút Chỉ chỗ chạm hiện các điểm trong 2 giây, lời nhận xét khi chạm nền. Giữ khung kéo ngang 1,5 lần, điều chỉnh khi tủ đầu ở ngoài mép, chạm đúp, chỉ hướng và đưa máy về chỗ cần xem sau 90 giây. Danh sách tìm theo tên trong tạm dừng. Mục tiêu thay theo chốt và cửa từng phòng.
- Game 3: lời dẫn cho 15 câu trên hai băng. Thử từng bước lọc điều khiển và nhớ bước, cho phép lùi hoặc hiện lại toàn bộ. Giữ cả cách nhập Morse cũ. Sửa đường dẫn ảnh nền để bản build không tải nhầm HTML ở thư mục assets.
- Game 5: câu hỏi ở 12 màn chính và 10 màn phụ, một danh sách chọn theo việc cần làm. Mốc S rồi T có vòng hướng dẫn và ghi độ, mét trên đường đo. Tuyến kiểm thật chạm ra 52° / 114 m trước khi nhập số. Bản II giữ câu hỏi và bỏ tiêu đề lặp khi có thanh chung.
- Game 2, 3, 5 có lần lượt 4, 1, 1 ảnh mang `blood: true`. Chọn Xem dấu hoặc Xem băng để đối chiếu. Câu hỏi không bắt buộc và không chặn tiến trình; người chơi được thử lại, đọc lập luận và lưu kết quả. Lớp làm dịu dùng `prefs.softenBlood`, làm mờ và xám riêng ảnh, giữ nguyên mô tả. Đã thử nút bàn tay, bật Làm dịu hình ảnh máu và tải lại trên cả hai khổ.

## Trước và sau

[Trước vòng 14](r14-before.jpg) | [Sáu ảnh REAL](r14-art.jpg)

| Game | 1366 × 768 | 390 × 844 |
| --- | --- | --- |
| Phòng Đèn | [Bảng ảnh](r14-g2-1366.jpg) | [Bảng ảnh](r14-g2-390.jpg) |
| Tín Hiệu Cuối | [Bảng ảnh](r14-g3-1366.jpg) | [Bảng ảnh](r14-g3-390.jpg) |
| Hải Đồ | [Bảng ảnh](r14-g5-1366.jpg) | [Bảng ảnh](r14-g5-390.jpg) |

48 PNG trong `docs/evidence/r14-g{2,3,5}-{1366x768,390x844}-*.png`, thứ tự 01 truyện, 02 việc, 03 chỗ chạm, 04 gợi ý đầu, 05 dấu, 06 làm dịu, 07 giữa, 08 kết. Chạy build, E2E rồi `node tests/game2-r14-evidence.mjs`; hai ảnh cuối mỗi bộ lấy từ lượt E2E thật. Ghép bằng `node scripts/contact.mjs`.

**Đã xem và sửa:** Ở bản đầu tủ máy chỉ ló một phần trên điện thoại, đài bị trống nền, chế độ từng bước mất focus khi sang bước cuối. Đã đưa tủ vào khung, sửa URL ảnh nền, chuyển focus và gộp nút trùng. Lần đo đầu có 505 cảnh báo, sau tích hợp phải sửa thêm tiêu đề lặp ở hải đồ phụ. Lượt cuối 0 cảnh báo. Đỉnh quan sát 219 ký tự, 14 điều khiển. Đây là số đo theo các bước đã chạy, không phải chứng nhận mọi trạng thái.

**QA ảnh:** Gạc nằm ở đầu ngăn kéo đã mở, vệt ở mép gạc; kính ở bệ cửa sổ, vệt ở cạnh sắc; dấu tay nằm trên thanh ngang màn sắt; cầu thang có các vệt nối tiếp nhưng không đủ khẳng định hướng đi. Cassette có dấu ở góc vỏ, chưa kết luận được chất lượng âm. Dấu tay bản đồ nối mặt bàn với mép giấy, không che thước. Đã sửa câu hỏi theo ảnh thật thay vì dùng lời của ảnh tạm.

## Giới hạn còn lại

- Trong shell làn này, `REAL=1 node scripts/gen-image.mjs -trace-` và `node scripts/llm-files.mjs docs/astra2/r14-voice.md --model cc/claude-sonnet-5-5 --effort medium --ctx data/game2/game2.js data/game3/puzzles.json data/game3/puzzles2.json data/game5/charts.json data/game5/offshore.json` cùng trả `Thiếu IMG_KEY`. Sáu prompt trong `assets-src/manifest.d/lane2-extra.json` đã được điều phối chạy REAL ở `f2bb78a`. Nhận đúng sáu tệp ở `242ff63`, không còn dùng ảnh ghép. Không chạy được lượt Sonnet: lời do mình biên tập trực tiếp, prompt lưu ở `r14-voice.md`.
- Chưa có người chơi mới thử độc lập. Không khẳng định mọi chữ động, tỷ lệ tương phản trên nền ảnh, khoảng cách nút ở mọi mức phóng chữ đều đạt. Kiểm giọng dựa trên dữ liệu và nhãn tĩnh, không phải máy hiểu toàn bộ tiếng Việt. Cổng readability của dự án có tuyến riêng của làn 1; số đo ba game này nằm ở hai log Chrome bên dưới. E2E giải đủ game nhưng chỉ trực tiếp thử chế độ từng bước ở câu dò sóng, không chạy lại toàn bộ 15 câu trong cả hai chế độ.
- Không thêm hiệu ứng máu hay cảnh thương tích ngoài sáu ảnh và lập luận. Không sửa HTML, `src/shared`, `data/shared`, Game 1, 4 hoặc meta. Không có kênh nhắn riêng trong môi trường; tài liệu này là lời bàn giao.

## Đầu ra kiểm cuối

```text
node --test tests/ux-voice-g235.test.mjs
✔ Lời kể, câu hỏi, phản hồi và gợi ý: mỗi câu tối đa 28 từ (5.1345ms)
✔ Giải nghĩa từ nghề và bỏ chữ cụt trên nút (1.1181ms)
✔ Game 2: truyện 40-60 giây, không quá 5 lần bấm kể cả cảnh báo (0.4253ms)
✔ Game 3: truyện 40-60 giây, không quá 5 lần bấm kể cả cảnh báo (0.2048ms)
✔ Game 5: truyện 40-60 giây, không quá 5 lần bấm kể cả cảnh báo (0.2435ms)
✔ Mỗi ảnh máu gắn với quan sát, câu hỏi và suy luận kiểm được khi làm dịu (0.6849ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 103.8721

node scripts/gate.mjs
DAT  hygiene 8054ms
DAT  unit tests 2077ms
DAT  data/game1/scripts/validate-board.mjs 65ms
DAT  data/game1/scripts/validate-case2.mjs 149ms
DAT  data/game1/scripts/validate-game1.mjs 59ms
DAT  data/game2/scripts/validate-game2.mjs 2447ms
DAT  data/game3/scripts/validate-game3.mjs 163ms
DAT  data/game4/scripts/validate-game4.mjs 70ms
DAT  data/game4/scripts/validate-shore.mjs 69ms
DAT  data/game5/scripts/validate-game5.mjs 64ms
DAT  data/game5/scripts/validate-offshore.mjs 68ms
DAT  data/meta/scripts/validate-meta.mjs 73ms
DAT  data/shared/scripts/validate-onboarding.mjs 55ms
DAT  data/shared/scripts/validate-scares.mjs 76ms
DAT  build 1763ms
DAT  readability + onboarding 4932ms
GATE XANH

npx vite build (lược bảng kích thước từng tệp)
vite v6.4.6 building for production...
✓ 161 modules transformed.
✓ built in 1.24s

npm run e2e -- game2 game3 game5
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs game2 game3 game5

Chrome 159.0.8154.107 · http://127.0.0.1:4818/
game2-1366x768 · 190 bước · 1:139/13 131:155/14 190:127/6 · đỉnh 211/14 · 0 cảnh báo
game2-390x844 · 182 bước · 1:149/13 130:155/13 182:129/6 · đỉnh 209/14 · 0 cảnh báo
game3-1366x768 · 218 bước · 1:212/12 86:201/14 129:181/11 · đỉnh 218/14 · 0 cảnh báo
game3-390x844 · 218 bước · 1:209/12 86:198/14 129:180/11 · đỉnh 215/14 · 0 cảnh báo
game5-1366x768 · phần hai 98 bước · 22/22
game5-1366x768 · 234 bước · 1:199/14 56:207/14 132:203/5 · đỉnh 219/14 · 0 cảnh báo
game5-390x844 · phần hai 98 bước · 22/22
game5-390x844 · 234 bước · 1:201/14 56:183/14 132:172/5 · đỉnh 219/14 · 0 cảnh báo
6/6 lượt tới kết · 0 cảnh báo · 3052697 byte · 32.862 s

node tests/game2-r14-evidence.mjs
Chrome 159.0.8154.107
G2 1366x768: 44 giây, 01-truyen=151/6, 02-viec=139/13, 03-cham=138/13, 04-goi-y=106/1, 05-dau=114/5, 06-diu=115/5
G2 390x844: 5 lần bấm, 01-truyen=134/6, 02-viec=149/13, 03-cham=148/13, 04-goi-y=106/1, 05-dau=114/5, 06-diu=115/5
G3 1366x768: 44 giây, 01-truyen=159/6, 02-viec=212/12, 03-cham=213/9, 04-goi-y=116/4, 05-dau=102/5, 06-diu=103/5
G3 390x844: 5 lần bấm, 01-truyen=142/6, 02-viec=209/12, 03-cham=210/9, 04-goi-y=116/4, 05-dau=102/5, 06-diu=103/5
G5 1366x768: 44 giây, 01-truyen=149/6, 02-viec=199/14, 03-cham=196/14, 04-goi-y=58/1, 05-dau=119/5, 06-diu=120/5
G5 390x844: 5 lần bấm, 01-truyen=132/6, 02-viec=201/14, 03-cham=198/14, 04-goi-y=58/1, 05-dau=119/5, 06-diu=120/5
```

## Mã, dữ liệu và test thay đổi so với 0500ca3

```text
data/game2/game2.js
data/game2/guide.js
data/game3/listening.js
data/game3/puzzles.json
data/game3/puzzles2.json
data/game5/charts.json
data/game5/offshore.json
data/game5/questions.js
src/game2/furniture-fx.js
src/game2/game2.css
src/game2/main.js
src/game2/mech/D1.js
src/game2/mech/D3.js
src/game2/mech/H4.js
src/game2/mech/N1.js
src/game2/mech/N3.js
src/game2/mech/S3.js
src/game2/mission.css
src/game2/mission.js
src/game2/scene.js
src/game2/ui.js
src/game2/workshop.js
src/game3/coast.js
src/game3/finale.js
src/game3/game3.css
src/game3/main.js
src/game3/puzzles/cipher.js
src/game3/puzzles/circuit.js
src/game3/puzzles/clocks.js
src/game3/puzzles/dial.js
src/game3/puzzles/discs.js
src/game3/puzzles/frames.js
src/game3/puzzles/logic.js
src/game3/puzzles/mix.js
src/game3/puzzles/morse.js
src/game3/puzzles/splice.js
src/game3/shell.js
src/game3/steps.js
src/game5/game5.css
src/game5/instruments.js
src/game5/main.js
src/game5/map.js
src/game5/plotter.css
src/game5/plotter.js
src/game5/ui.js
tests/e2e/game2.mjs
tests/e2e/game3.mjs
tests/e2e/game5.mjs
tests/game2-r14-evidence.mjs
tests/ux-voice-g235.test.mjs
```

## Các chặng trước báo cáo

```text
312c90a Chụp lại E2E với thanh chung và công tắc Làm dịu trong cài đặt
7aeb46f Nối thanh nhiệm vụ và công tắc máu của làn 1, bỏ nhan đề hải đồ lặp
7bad9dd Merge branch 'main' into lane/astra-egg-2
97f6d94 Lưu 48 ảnh Chrome và bảng kiểm ảnh REAL cho ba game
fd0e91a R14: khớp suy luận với ảnh REAL, sửa nền tương đối và lọc điều khiển từng bước
242ff63 Dùng bộ ảnh REAL từ điều phối cho sáu vật chứng làn 2
9b37ba6 R14: giảm chữ và nút trùng, chặn lỗi lời kể, thử trực tiếp từng bước và đo S tới T
30f6580 Hải Đồ: đặt câu hỏi trước khi đo, tô mốc và vẽ số lên đường nối
16517df Nhận cả dấu Morse cũ khi nhập bằng phím
3170682 Tín Hiệu Cuối: dẫn bằng lời, chọn từng bước ở 15 câu và soi vỏ băng
33fa9b1 Gợi ý chọn móc theo chiều dài
3697dc9 Giữ phần logic chạy được trong Node và nhắc phép trừ thay vì đọc mã
43266d2 Phòng Đèn: chỉ tủ đầu tiên, theo mục tiêu từng phòng và soi dấu vết
5625b49 R14: kể chuyện 44 giây, giải nghĩa và đối chiếu sáu vật chứng có thể làm dịu
fbeff28 R14: chuẩn bị prompt và sáu ảnh vật chứng ghép từ ảnh tại chỗ
```
