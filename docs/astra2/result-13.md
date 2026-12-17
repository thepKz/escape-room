# Kết quả vòng 13 · astra-egg-2

Nhánh `lane/astra-egg-2`. Bước đầu `git merge main`: chuyển thẳng `ad6ea37` tới `4c70d79`, không xung đột. Không đổi câu đố, đáp án, điểm, tọa độ đo hoặc nội dung `src/shared`. Không đẩy nhánh.

## Ảnh và việc bàn giao

- [Bảng kiểm ảnh](art-qa.md) đối chiếu từng ID với mốc hồ sơ, khung F, cạnh, bản dập, lớp đo và màn. Đã xem chín tờ: 16 ảnh Game 1, 33 ảnh Game 4, 20 ảnh Game 5, thêm móc B dẫn xuất. Tệp B không có trong manifest gốc; theo kế hoạch, chỉ tách áo khỏi A để đối chiếu, không sinh một phòng khác.
- `assets-src/manifest.d/lane2-extra.json`: giữ bảy mục cũ, thêm 69 prompt chốt `force: true` theo ID thật. `scripts/art-qa-sheet.mjs` là công cụ được yêu cầu riêng ở mục 1. Tờ xem giữ nguyên tỉ lệ, nhãn nằm ngoài ảnh. Thử `--stage` với một ID lặp cho ra đúng hai mục phân biệt. Chỉ chọn những ảnh sai: bộ sinh gốc chưa tự ưu tiên `force` khi trùng ID.
- **Cần Claude sinh hoặc sửa và duyệt lại bản gốc.** Boong thấy bốn người và người thứ năm sau cột; bàn ăn chỉ thấy sáu bát. Ưu tiên bàn ăn, dấu D14, phao B11, góc kho và bản dập M6, phim trắng I14–I17, ảnh tín hiệu và nền hải đồ cuối. Chưa gọi dịch vụ sinh ảnh, không ghi vào `public/img`. Kiểm thử xác nhận dữ liệu, không chứng nhận số vật do mô hình vẽ.
- Trong khi chờ ảnh mới, năm khung M11 dùng chung nền trắng I13 ở cả dải thu nhỏ và kính soi. Lớp đèn đỏ dùng hai hạt bụi theo từng khung và đúng một lỗ kim (62%, 38%). C6 cũng không còn ảnh nội thất sai. Không thay chứng cứ bằng một hình hù dọa.

## Hình ảnh và nhịp

- Game 1: góc bàn, giấy và ảnh; chỉ lần mở lại mặt trước D08 mới có bóng đi qua ô sáng. Tay kéo đồng trên nhóm hồ sơ xê dịch khi mở ngăn. Không thêm nút.
- Game 4: đèn an toàn đỏ tại M11 và vệt nhũ ngắn sát biên phải khi soi F12. Vệt tách khỏi chấm đo, không phóng to lỗ kim. Game 5: mép biển tối nằm dưới hải đồ; đèn xa ở ảnh Vũng Khuất chớp hai lần không đều, không phát trên lớp tín hiệu 3–1–2. Bàn phụ có góc tối riêng.
- `src/game4/room-pacing.js` nối ba game với `ScareManager` có sẵn. Tính giây chơi trong trang đang hiện, không lấy số phút ước tính từ màn đã xong. Nghỉ tám phút đầu, L1 cách ít nhất bốn phút, L2 cách ít nhất sáu phút, không lặp cùng ID. Hoãn hiệu ứng vật lúc kéo, lăn phóng hoặc xem gợi ý tối đa 90 giây; bỏ khi rời vật hoặc ngắt phiên. Chế độ yên tĩnh, giảm chuyển động trong game và theo hệ điều hành đều tắt lớp mới. Không phát thêm âm cho bốn chi tiết L1. Lớp trang trí không nhận con trỏ.

## Kiểm tra

- 69/69 kiểm thử theo làn. Gate xanh, Vite build thành công. E2E cả hai phần của cả ba game ở 1366×768 và 390×844: **6/6 tới kết, 0 cảnh báo, đỉnh 218 ký tự và 14 điều khiển**. Ảnh chụp do E2E tạo trong thư mục bằng chứng chung đã được trả về nguyên trạng.
- Bài thử hiệu ứng: 4 vật × 6 điều kiện, gồm dừng khi đổi tùy chọn, kiểm tra chờ thả con trỏ và không lặp vệt phim. Các bộ trình duyệt vẫn kiểm ba sự kiện truyện, đồng thời kiểm rằng không có hiệu ứng khi yên tĩnh hoặc chơi chưa đủ tám phút. Lượt E2E đầu vướng giả định cũ về `fired` của Game 4; lượt cuối kiểm riêng đủ S1/S2/S3 trong `flags.scares` và danh sách hiệu ứng trống.
- Bài `game1-browser.mjs` theo dõi hàm tên `tick` nên không nhận ra tên đã rút gọn ở bản build. Chạy bài này trên Vite dev đạt cả ba lượt; E2E dùng bản build. Kiểm tra giao diện tự động báo viền trên dày ở tay kéo ngăn hồ sơ: đây là gờ kim loại của tay kéo, không phải viền thẻ nội dung.

Đầu ra cuối bên dưới. Các bài trình duyệt dùng Chrome cục bộ qua `CHROME_PATH`. Tệp trung gian của làn nằm trong `docs/astra2/art-qa/`, không đưa vào git.

### node scripts/art-qa-sheet.mjs và thử --stage

```text
g1-dem.jpg: 9 ảnh
g1-dau.jpg: 8 ảnh
g4-kho.jpg: 6 ảnh
g4-got.jpg: 8 ảnh
g4-cuon.jpg: 7 ảnh
g4-hat.jpg: 5 ảnh
g4-phong.jpg: 7 ảnh
g5-den.jpg: 11 ảnh
g5-ban.jpg: 9 ảnh
C:\Users\Admin\Desktop\JOB\escape-room-astra2\docs\astra2\art-qa
2 prompt tại C:\Users\Admin\Desktop\JOB\escape-room-astra2\docs\astra2\art-qa\stage. Chưa gọi dịch vụ tạo ảnh.
```

### node --test --test-reporter=spec tests/game1*.test.mjs tests/game4*.test.mjs tests/game5*.test.mjs src/game4/logic.test.mjs src/game5/logic.test.mjs

```text
✔ đồ thị: không vòng, không màn nào khoá vĩnh viễn (1.5398ms)
✔ có chuỗi event giải toàn bộ màn tới win (4.6766ms)
✔ mỗi màn mở khoá đúng lúc: unlock effect khớp đồ thị (0.3132ms)
✔ đáp án sai không mở khoá và không lộ đáp án (0.851ms)
✔ chuỗi đúng: đúng một ứng viên cho mỗi màn có ứng viên liệt kê được (3.1035ms)
✔ dấu in - 4 phút = giờ tháp ở 5/5 khung key (0.2058ms)
✔ gợi ý chỉ tiến 0..3 (0.4921ms)
✔ lưu và khôi phục (0.9994ms)
✔ khôi phục chịu được dữ liệu hỏng hoặc sai version (0.6928ms)
✔ reset xoá khoá lưu (0.598ms)
✔ khoảnh khắc rợn: chỉ một lần, cần màn mở khoá, có biến thể yên tĩnh (0.7186ms)
✔ stampReader: khung key đọc được, khung nền lem, không lộ giờ tháp (0.254ms)
✔ event không hợp lệ không làm hỏng trạng thái (0.3742ms)
✔ geo: bearing, distance, project (1.4658ms)
✔ geo: angleDiff, polygon, hazard, depth (2.0275ms)
✔ geo: giờ, triều, la bàn, điểm tàu (0.6497ms)
✔ hồi quy: expect của màn design khớp hàm thuần (4.2684ms)
✔ chuỗi event giải mọi màn tới win (3.2083ms)
✔ đáp án sai không mở khoá (0.5985ms)
✔ gợi ý 0..3 (0.4725ms)
✔ công cụ đo và goto/openChart (0.6131ms)
✔ lưu và khôi phục (0.6729ms)
✔ màn thiếu dữ liệu bị bỏ qua (1.4732ms)
✔ Tờ kiểm và prompt chốt khớp ID, tệp và kích thước gốc, không lặp trong làn (10.3686ms)
✔ Không bỏ sót ảnh hồ sơ, bản in, bản dập, cảnh hải đồ và tín hiệu (1.3133ms)
✔ M11 dùng một nền trắng: hai hạt bụi, một điểm cố định, không đổi vùng đo (1.0544ms)
✔ 14 tờ, point id duy nhất, action hợp lệ (1.9346ms)
✔ validateCase không lỗi; 5 trọng điểm có bằng chứng trỏ point tồn tại (1.8795ms)
✔ scoreFocus: đáp án đúng đạt tối đa, tổng bằng scoring.max (1.1879ms)
✔ scoreFocus: bộ trống chấm 0, thiếu đủ nhóm và đáp án (1.4861ms)
✔ scoreFocus: dây đúng nhưng sai đáp án không có thưởng; đối xứng chỉ cho khớp (0.74ms)
✔ ToolState: sai công cụ bị từ chối, đúng thì mở và phát chill (0.9623ms)
✔ shiftRange và clamp theo case.clocks (2.2191ms)
✔ mốc của vụ án: lệch -4 (0.6635ms)
✔ qua nửa đêm đổi ngày (0.3386ms)
✔ hai chiều nghịch đảo; giờ sai bị từ chối (1.0223ms)
✔ Khôi phục kiểm từng bước, dây và phiếu, kể cả khi báo đã ký (6.3022ms)
✔ Không ghi tiếp ở 420 giây, vẫn đếm thời gian chờ; ghim là tập, cột có thứ tự (0.817ms)
✔ Bot tối ưu: chỉ mở chứng cứ cần thiết, ký tuần tự, 100/100 (6.3378ms)
✔ Bot ghim bừa: 1000 ván, ngay cả khi biết câu trả lời, dưới 20 điểm (77.8307ms)
✔ Không ngõ cụt: mọi tiền tố thao tác, kể cả thử sai, đều nối tiếp được sau reload (11.41ms)
✔ Không được ký bằng bản chép, điểm đóng, dây đảo chiều, thiếu phép chồng hoặc phiếu trước (1.229ms)
✔ Thước dùng chung không tự hút, dấu ghim giữ nguyên khi dịch lại; ba rợn chỉ phát khi đủ cặp (0.6636ms)
✔ Gợi ý có chờ, có phí; ba bậc mỗi phiếu vẫn tới báo cáo 70/100 (1.1261ms)
✔ Lưu/khôi phục qua storage thật với bộ nhớ giả: lớp dở, ghim, chữ, phiếu, xoá riêng game (3.7847ms)
✔ Bậc Tây: tên bãi và hiệu đèn khớp giữa chứng cứ và mọi lựa chọn (1.7813ms)
✔ Bậc Tây: khôi phục mọi tiền tố, sáu phiếu, mười phép và 100 điểm (87.9808ms)
✔ Ghim bừa 1.000 ván dù biết kết luận vẫn dưới 20 (88.573ms)
✔ Bốn suất, giờ đỏ và nhịp đọc sai đầu đều bị bác; sửa lại vẫn ký được (5.4965ms)
✔ Di trú v2 dở và đủ; khoá theo chữ ký thật, lưu riêng, gộp 11, giữ liên kết meta (31.4395ms)
✔ Cuộn 24 khung: 12 miền đáp án, đủ hai kết (19.2223ms)
✔ Khôi phục đồng bộ tiến độ kể cả khi bản lưu bị hỏng, chỉ liên kết tới số game hợp lệ (0.8402ms)
✔ Thay chứng cứ phải làm mất nghiệm, không tin đáp án lưu sẵn (1.163ms)
✔ M5: ba mốc đã cố định cho cùng phép dịch ngược từ F11 về F10 (12.3963ms)
✔ Cả hai cặp phải trừ đúng độ lệch, đo trên ảnh 3:2 (0.4369ms)
Cuộn thứ hai: 10 nghiệm duy nhất, 30 gợi ý, đủ ảnh và bẫy.
✔ Cuộn hai: di trú v1 đang chơi, không mở bằng cờ thắng, khoá lại khi xoá (5.9243ms)
✔ Bot cuộn hai: v1 đủ, hai kết, tải từng ô, chặn nhảy màn và cắt từ bản ghi sai (31.2479ms)
✔ Bản in sai, hai mức phơi cùng đạt hoặc phiếu giả thứ hai làm hỏng nghiệm (29.7236ms)
✔ Phương vị 359,5° và 0,2° gần nhau, khoảng cách không quay vòng (3.9377ms)
✔ Đá tính cả điểm trên biên, chạm đỉnh và trùng cạnh, không tính phần kéo dài (0.8569ms)
✔ CL-1: chỉ nghỉ dài sau nhóm hai, đèn kho không chớp (3.9208ms)
✔ CL-1: dựng sáu điểm từ nhật ký và số đo, bot đi hết đồ thị (15.7383ms)
✔ Không chuẩn hóa giờ sai, không nhận dữ liệu rỗng và điểm ngoài dung sai (2.0818ms)
✔ Không mở màn từ lưu hỏng; đọc kết cũ hoặc phiên Game 3 (0.7691ms)
Hải đồ thứ hai: 10 nghiệm duy nhất, 30 gợi ý, đủ ảnh và bẫy.
✔ Di trú hải đồ dở: giữ số đo, gợi ý, không nhận cờ thắng giả; chơi lại xoá cả hai (7.0563ms)
✔ Bot trạm bờ: đủ v1, tải từng ô, giữ bản nháp qua hai hải đồ, kiểm lại sổ hỏng và meta (21.3262ms)
✔ Chỉ nhận số nguyên gần nhất, không coi giờ cùng ngày, bác tuyến sai và mọi ô lân cận (6.4256ms)
✔ Hình học: loại tia ngược và song song; dòng thay đổi phải dời điểm tàu (0.5474ms)
✔ Ngả chạm góc và 99,50 m bị loại; đợi đủ triều đổi ngả; đồng hạng làm hỏng dữ liệu (5.2605ms)
ℹ tests 69
ℹ suites 0
ℹ pass 69
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 368.8226
```

### node tests/game1-browser.mjs (Vite dev)

```text
1366x768 · 1 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 95/100 · tải lại và xoá đạt
1366x768 · 0 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 100/100 · tải lại và xoá đạt
390x844 · 3 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 70/100 · tải lại và xoá đạt
```

### node tests/game4-browser.mjs

```text
1366x768: 12/12, kết A, tải lại và đặt lại thành công
390x844: 12/12, kết B, tải lại và đặt lại thành công
```

### node tests/game5-browser.mjs

```text
1366x768: 12/12, kết A, ba sự kiện, tải lại và đặt lại thành công
390x844: 12/12, kết B, ba sự kiện, tải lại và đặt lại thành công
```

### node tests/game1-4-5-atmosphere.mjs

```text
normal: 4/4 · cửa sổ, ngăn kéo, phim, đèn xa
early: 4/4 · cửa sổ, ngăn kéo, phim, đèn xa
cooldown: 4/4 · cửa sổ, ngăn kéo, phim, đèn xa
quiet: 4/4 · cửa sổ, ngăn kéo, phim, đèn xa
reduce: 4/4 · cửa sổ, ngăn kéo, phim, đèn xa
system: 4/4 · cửa sổ, ngăn kéo, phim, đèn xa
```

### node tests/game1-4-5-density.mjs

```text
1 intro 390 155/13 small=0
1 intro 1366 204/13 small=0
1 desk 390 129/14 small=0
1 desk 1366 138/14 small=0
1 F1 1366 188/14 small=0
1 F1 390 139/14 small=0
1 F2 1366 186/14 small=0
1 F2 390 137/14 small=0
1 F3 1366 188/14 small=0
1 F3 390 139/14 small=0
1 F4 1366 182/14 small=0
1 F4 390 133/14 small=0
1 F5 1366 183/14 small=0
1 F5 390 134/14 small=0
4 M1 1366 178/14 small=0
4 M1 390 128/12 small=0
4 M2 1366 185/13 small=0
4 M2 390 160/13 small=0
4 M3 1366 172/13 small=0
4 M3 390 147/13 small=0
4 M4 390 139/10 small=0
4 M4 1366 164/10 small=0
4 M5 390 149/12 small=0
4 M5 1366 174/12 small=0
4 M6 1366 161/12 small=0
4 M6 390 136/12 small=0
4 M7 390 144/12 small=0
4 M7 1366 169/12 small=0
4 M8 1366 151/12 small=0
4 M8 390 126/12 small=0
4 M9 1366 170/13 small=0
4 M9 390 145/13 small=0
4 M10 1366 170/12 small=0
4 M10 390 145/12 small=0
4 M11 1366 180/13 small=0
4 M11 390 154/13 small=0
4 M12 1366 162/10 small=0
4 M12 390 136/10 small=0
5 G5-01 1366 140/13 small=0 147/14
5 G5-01 390 142/13 small=0 149/14
5 G5-02 1366 142/13 small=0 142/14 148/14
5 G5-02 390 144/13 small=0 144/14 150/14
5 G5-03 1366 163/13 small=0 163/14 164/14 166/14 168/14 175/14
5 G5-03 390 165/13 small=0 165/14 166/14 168/14 170/14 177/14
5 G5-05 1366 158/13 small=0 157/14 158/14 164/14
5 G5-05 390 148/13 small=0 147/14 148/14 154/14
5 G5-04 1366 146/13 small=0 145/14 147/14 154/14
5 G5-04 390 136/13 small=0 135/14 137/14 144/14
5 G5-06 1366 166/13 small=0 162/14 179/14
5 G5-06 390 149/13 small=0 145/14 162/14
5 G5-07 1366 168/13 small=0 154/14 158/14 160/14 161/14
5 G5-07 390 151/13 small=0 137/14 141/14 143/14 144/14
5 G5-08 1366 141/13 small=0 141/14 146/14 146/14 160/14 157/14
5 G5-08 390 143/13 small=0 143/14 148/14 148/14 162/14 159/14
5 G5-09 1366 151/13 small=0 151/14 149/14 157/14
5 G5-09 390 153/13 small=0 153/14 151/14 159/14
5 G5-10 1366 166/13 small=0 152/14 171/14
5 G5-10 390 166/13 small=0 152/14 171/14
5 G5-11 1366 154/13 small=0 154/14 154/14 154/14 154/14 167/14
5 G5-11 390 144/13 small=0 144/14 144/14 144/14 144/14 157/14
5 G5-12 1366 163/13 small=0 165/14
5 G5-12 390 163/13 small=0 165/14
```

### node scripts/gate.mjs

```text
DAT  hygiene 7680ms
DAT  unit tests 1865ms
DAT  data/game1/scripts/validate-board.mjs 84ms
DAT  data/game1/scripts/validate-case2.mjs 181ms
DAT  data/game1/scripts/validate-game1.mjs 67ms
DAT  data/game2/scripts/validate-game2.mjs 2566ms
DAT  data/game3/scripts/validate-game3.mjs 145ms
DAT  data/game4/scripts/validate-game4.mjs 77ms
DAT  data/game4/scripts/validate-shore.mjs 72ms
DAT  data/game5/scripts/validate-game5.mjs 68ms
DAT  data/game5/scripts/validate-offshore.mjs 86ms
DAT  data/meta/scripts/validate-meta.mjs 85ms
DAT  data/shared/scripts/validate-onboarding.mjs 58ms
DAT  data/shared/scripts/validate-scares.mjs 87ms
DAT  build 2111ms
GATE XANH
```

### npx vite build

```text
vite v6.4.6 building for production...
transforming...
✓ 147 modules transformed.
rendering chunks...
computing gzip size...
dist/game5.html                                                    1.05 kB │ gzip:  0.48 kB
dist/game2.html                                                    1.18 kB │ gzip:  0.50 kB
dist/game3.html                                                    1.23 kB │ gzip:  0.51 kB
dist/game4.html                                                    1.37 kB │ gzip:  0.52 kB
dist/assets/water-items-C6UztFwJ.svg                               1.43 kB │ gzip:  0.60 kB
dist/meta.html                                                     1.59 kB │ gzip:  0.80 kB
dist/index.html                                                    2.54 kB │ gzip:  1.10 kB
dist/game1.html                                                    3.43 kB │ gzip:  1.36 kB
dist/assets/E-DAwV74Tt.mp3                                         4.54 kB
dist/assets/xanh-mono-vietnamese-400-normal-C8t0IOXh.woff          5.10 kB
dist/assets/lora-vietnamese-700-normal-BHDzxyiD.woff2              5.29 kB
dist/assets/lora-vietnamese-400-normal-BxA6xcFr.woff2              5.29 kB
dist/assets/patrick-hand-vietnamese-400-normal-CZjY324Y.woff       6.50 kB
dist/assets/be-vietnam-pro-vietnamese-400-normal-BuGn0gnm.woff     6.57 kB
dist/assets/be-vietnam-pro-vietnamese-600-normal-DkpCIyan.woff     6.88 kB
dist/assets/be-vietnam-pro-vietnamese-700-normal-By_5yT39.woff     6.89 kB
dist/assets/xanh-mono-vietnamese-400-normal-Cf87Pg1j.woff2         6.90 kB
dist/assets/lora-vietnamese-700-normal-DyKKCAD2.woff               7.28 kB
dist/assets/lora-vietnamese-400-normal-DlgyXXxo.woff               7.43 kB
dist/assets/be-vietnam-pro-vietnamese-400-normal-CRcqvyg1.woff2   11.53 kB
dist/assets/patrick-hand-vietnamese-400-normal-65jA92mZ.woff2     11.57 kB
dist/assets/be-vietnam-pro-vietnamese-600-normal-nyU-ZL2p.woff2   12.18 kB
dist/assets/be-vietnam-pro-vietnamese-700-normal-Csr0PCuG.woff2   12.47 kB
dist/assets/xanh-mono-latin-400-normal-BpUX4fOE.woff              14.02 kB
dist/assets/be-vietnam-pro-latin-400-normal-bXgqVju9.woff         16.43 kB
dist/assets/be-vietnam-pro-latin-700-normal-C2EtzaOi.woff         16.91 kB
dist/assets/be-vietnam-pro-latin-600-normal-5IO4e7bK.woff         17.02 kB
dist/assets/patrick-hand-latin-400-normal-Df9_VoRQ.woff           17.65 kB
dist/assets/xanh-mono-latin-400-normal-Dsg19vWS.woff2             18.05 kB
dist/assets/lora-latin-700-normal-BHK4Pzk4.woff2                  21.04 kB
dist/assets/lora-latin-400-normal-DnxXpLNu.woff2                  21.15 kB
dist/assets/be-vietnam-pro-latin-400-normal-PpnXBOrz.woff2        21.17 kB
dist/assets/be-vietnam-pro-latin-600-normal-BZDkUTrt.woff2        22.03 kB
dist/assets/be-vietnam-pro-latin-700-normal-DlW1Zbsh.woff2        22.15 kB
dist/assets/patrick-hand-latin-400-normal-B7HHA2Vw.woff2          23.94 kB
dist/assets/lora-latin-700-normal-Yfa97ytg.woff                   25.94 kB
dist/assets/lora-latin-400-normal-DBJS-Hc6.woff                   25.96 kB
dist/assets/before-Bu1-oBHN.mp3                                   31.05 kB
dist/assets/after-Cd8RLq_X.mp3                                    37.06 kB
dist/assets/report-BpTm90TN.mp3                                   39.41 kB
dist/assets/ui-C5LS8QcP.css                                        1.30 kB │ gzip:  0.51 kB
dist/assets/safety-gOXu08uJ.css                                    3.33 kB │ gzip:  1.23 kB
dist/assets/bench-C0jZO-cM.css                                     3.49 kB │ gzip:  1.28 kB
dist/assets/theme-lU0-QbUD.css                                     5.21 kB │ gzip:  1.47 kB
dist/assets/index-BOGTaMGW.css                                     9.09 kB │ gzip:  2.63 kB
dist/assets/game5-BZ5rqetk.css                                    12.06 kB │ gzip:  3.96 kB
dist/assets/meta-BHwjUiVn.css                                     17.46 kB │ gzip:  5.06 kB
dist/assets/game4-D2AZ99Xb.css                                    17.74 kB │ gzip:  4.87 kB
dist/assets/game3-B23HY6-H.css                                    23.22 kB │ gzip:  6.89 kB
dist/assets/game2-drF6tQOl.css                                    26.41 kB │ gzip:  7.68 kB
dist/assets/game1-F0JcYvNM.css                                    28.28 kB │ gzip:  7.77 kB
dist/assets/assets-BIZWViQn.js                                     0.06 kB │ gzip:  0.08 kB
dist/assets/pwa-DvxYh8LQ.js                                        0.23 kB │ gzip:  0.20 kB
dist/assets/save-DIuNRxuR.js                                       0.25 kB │ gzip:  0.19 kB
dist/assets/game5-sGdKQLhr.js                                      0.82 kB │ gzip:  0.52 kB
dist/assets/preload-helper-Ct5FWWRu.js                             1.23 kB │ gzip:  0.72 kB
dist/assets/density-CR4RAN2F.js                                    1.79 kB │ gzip:  0.93 kB
dist/assets/room-pacing-BO2XjLu2.js                                1.90 kB │ gzip:  1.02 kB
dist/assets/index-DiH8pFI2.js                                      2.81 kB │ gzip:  1.55 kB
dist/assets/finale-DNaFklT_.js                                     3.88 kB │ gzip:  2.11 kB
dist/assets/bench-DCw50ulv.js                                      9.03 kB │ gzip:  4.07 kB
dist/assets/scare-DvwXUCn6.js                                      9.90 kB │ gzip:  4.42 kB
dist/assets/safety-CApgPN3a.js                                    11.20 kB │ gzip:  4.93 kB
dist/assets/onboarding-VFbWDG5c.js                                12.66 kB │ gzip:  4.34 kB
dist/assets/meta-BcnQgjFf.js                                      40.28 kB │ gzip: 16.04 kB
dist/assets/game4-jM989cxV.js                                     74.82 kB │ gzip: 27.72 kB
dist/assets/ui-B8OM15WU.js                                        79.26 kB │ gzip: 31.77 kB
dist/assets/game2-Cz11iOEh.js                                     81.36 kB │ gzip: 31.64 kB
dist/assets/game3-BrPmbG4f.js                                    104.23 kB │ gzip: 48.59 kB
dist/assets/game1-B26Y1-PB.js                                    119.73 kB │ gzip: 43.28 kB
✓ built in 1.30s
```

### npm run e2e -- game1 game4 game5

```text
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs game1 game4 game5

Chrome 159.0.8154.107 · http://127.0.0.1:4818/
game1-1366x768 · Bậc Tây 495 bước · 10 phép · 100/100 · 11/11
game1-1366x768 · 785 bước · 1:204/13 190:186/14 290:214/8 · đỉnh 218/14 · 0 cảnh báo
game1-390x844 · Bậc Tây 495 bước · 10 phép · 100/100 · 11/11
game1-390x844 · 785 bước · 1:155/13 190:137/14 290:214/8 · đỉnh 218/14 · 0 cảnh báo
game4-1366x768 · phần hai 71 bước · 22/22
game4-1366x768 · 195 bước · 1:178/14 53:175/12 124:189/6 · đỉnh 218/14 · 0 cảnh báo
game4-390x844 · phần hai 71 bước · 22/22
game4-390x844 · 195 bước · 1:128/12 53:150/12 124:189/6 · đỉnh 196/14 · 0 cảnh báo
game5-1366x768 · phần hai 98 bước · 22/22
game5-1366x768 · 232 bước · 1:140/13 54:162/14 130:203/5 · đỉnh 217/14 · 0 cảnh báo
game5-390x844 · phần hai 98 bước · 22/22
game5-390x844 · 232 bước · 1:142/13 54:145/14 130:194/5 · đỉnh 203/14 · 0 cảnh báo
6/6 lượt tới kết · 0 cảnh báo · 3248557 byte · 51.055 s
```
