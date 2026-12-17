# Vòng 4 · Phòng Đèn

Đã chơi từ Hầm máy đến thang ngoài ở cả hai kết, kể cả sau mốc triều 90 phút. Nhánh `lane/astra-egg`, bước đầu `git merge main` trả `Already up to date.` Không đổi engine, thư mục dùng chung hay game khác. Dùng ảnh hiện có, không cần sinh ảnh mới.

## Cách chơi và những gì đã nối

- `src/game2/mech/` có 14 mô-đun. Mỗi mô-đun có phép chuyển trạng thái `move`, dựng hình `view` và mã hoá `encode` thuần; khi gắn vào giao diện trả `{ el, destroy }`. Chỉ engine chấm `submitLock`. Chọn sai không mất vật. Bàn đang thử, vật đã đặt, câu đã chốt và gợi ý giữ được qua tải lại.
- Hầm máy: xoay bánh theo vệt muối, thử độ sâu rồi ghép và hạ cần hút, trượt phôi sao, đặt quả lên hai đĩa. Thang xoắn: chồng hai loại dấu, gạch tiếng dội và gõ ống, lật răng rồi ghép và xoay chìa. Bản ghi có cả ô im và hai tiếng chồng, không cần nghe hay gõ đúng tốc độ.
- Phòng nhật ký: soi tờ than, chỉnh hai mặt đồng hồ, dóng hai tia trên hải đồ, xếp dấu và điền khoảng phút. Buồng đèn: thử tia qua màn, gài chốt bản dập và đặt cam, ghép cặp lẫy rồi chạy ba ảnh từ tàu. D3 chưa thắng cho đến khi xoay chìa chọn hướng nhìn.
- Chạm vật rồi chạm đích, kéo thả hoặc dùng Tab, Enter, phím mũi tên. “Tìm vật” liệt kê điểm chạm theo cảnh. Có thể phóng cảnh trên màn dọc. `openZoom` nhận đường dẫn ảnh thật, không nối đuôi ảnh lần hai. Cảnh có mưa, gió, sóng, đèn dầu theo pha, chuyển ảnh và nền `audio.ambience` theo phòng. Âm thanh chỉ chạy sau tương tác.
- H mở gợi ý theo mục tiêu, chọn từng bậc trong ba bậc; M bật tắt âm. Esc đóng bảng hoặc mở tạm dừng ở cảnh. Shift + H hoặc “Tôi thấy không ổn” tắt tiếng, dừng giờ và cho nghỉ hoặc tiếp tục yên tĩnh. Chế độ yên tĩnh và “Không thời gian” được lưu riêng. Giờ chơi bắt đầu ở tương tác đầu, dừng khi ẩn trang, trợ giúp, nghỉ hoặc đã thắng.
- Hai kết `got-khuyet` và `khan-xo` mở đúng văn bản khác nhau từ dữ liệu. Báo cáo có thời lượng, lần sai, gợi ý từng chốt và dòng thời gian. Tải lại sau khi thắng vẫn thấy kết. Chơi lại cần xác nhận và chỉ đặt lại ván tháp.

## Mốc rợn

`src/game2/scares.js` kiểm tra ngữ cảnh trước khi gọi `createScareManager` và `playScareFx`. Quản lý nhịp và cờ đã phát theo giờ chơi, không ép người chơi nhanh phải chờ. Ánh xạ kịch bản lên đồ thị hiện hành, không thêm cửa bắt buộc:

| Mốc | Sự kiện | Thao tác và điều kiện |
| --- | --- | --- |
| M06 | `generator:started` | Bật máy phụ khi sao thành công ở H3. |
| M07 | `stairs:ascended` | Đến chiếu nghỉ 60/117 khi cả S1 và S2 xong. Dải đo S1 vẫn chỉ có 24 bậc. |
| M08 | `item:taken` | Nhấc chìa cơ trên giá khi khớp liên N1; chìa hộc không phải vật thứ 27 trong túi. |
| M09 | `offering:arranged` | Chạm bát úp rồi bày đúng thứ tự. Lễ là tuỳ chọn. |
| M10 | `lamp:sweep` | Sau D1 và D2, đủ mốc thời gian và khoảng nghỉ, chờ ba vòng 10 giây; không chen vào bảng đang mở. |
| M11 | `storm:surge` | Từ phút bão 62 ở thang hoặc buồng đèn, có thể thưa qua loa. |

Giọng loa phụ thuộc giọng Việt cục bộ của trình duyệt. Nếu thiếu giọng, có tín hiệu và chữ; bản yên tĩnh chỉ hiện một lần bằng chữ. Kiểm thử tự động xác nhận sự kiện, phụ đề và nút trả lời, không đo âm lượng hay đánh giá chất giọng.

## Kiểm chứng

`tests/game2-browser.py` là phép thử bổ sung, không phải phụ thuộc lúc chạy game. Dùng Python có Playwright và Chrome, chạy Vite ở cổng 5276 rồi `python tests/game2-browser.py http://127.0.0.1:5276/game2.html`. Tham số thứ hai tuỳ chọn là thư mục ảnh chụp. Hai lượt dùng chuột/kéo và cảm ứng mô phỏng, phím, thử sai, ba bậc gợi ý, dừng khẩn, tải lại, tăng giờ mô phỏng để kiểm M06–M11, báo cáo và đặt lại. Không phải phép đo 91 phút thực hay thiết bị vật lý.

```text
PASS 1440x900 got-khuyet: 14/14, M06-M11, 91 min, reload, report, reset
PASS 390x844 khan-xo: 14/14, M06-M11, 91 min, reload, report, reset
```

### `node --test tests/game2-*.test.mjs`

```text
✔ Mỗi chốt có một cơ chế riêng; chuyển trạng thái và dựng hình thuần, không cần DOM (25.4847ms)
✔ Chạm và kéo cùng tác dụng; không dùng lặp quả cân hoặc cam (5.5179ms)
✔ Bot dùng thao tác thật qua engine, ghép và tải lại: got-khuyet (22.0979ms)
✔ Bot dùng thao tác thật qua engine, ghép và tải lại: khan-xo (12.2048ms)
✔ Thời gian chỉ chạy khi hoạt động, không đếm thời gian ẩn hoặc tạm dừng (1.4925ms)
✔ M06–M11 đúng cảnh, thứ tự lễ, thời gian, một lần; không giật khi đang mở bảng (2.0327ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 243.3163
```

### `node scripts/gate.mjs`

```text
DAT  unit tests 633ms
DAT  data/game1/scripts/validate-board.mjs 134ms
DAT  data/game1/scripts/validate-game1.mjs 109ms
DAT  data/game2/scripts/validate-game2.mjs 616ms
DAT  data/game3/scripts/validate-game3.mjs 105ms
DAT  data/shared/scripts/validate-onboarding.mjs 79ms
DAT  data/shared/scripts/validate-scares.mjs 109ms
DAT  build 1950ms
GATE XANH
```

Đuôi validator Game 2 từ `gate-report.json`:

```text
BFS → got-khuyet: ngắn nhất 43 bước, tới được từ cả 285 trạng thái chưa thắng.
BFS → khan-xo: ngắn nhất 43 bước, tới được từ cả 285 trạng thái chưa thắng.
BFS: 287 trạng thái, 0 ngõ cụt, dùng được 26/26 vật, tìm thấy 9 ảnh.
Song song: 4 chạc (H1 | H2; S1 | S2; N1 | N2; D1 | D2), 8 nhánh, tối đa 2 nút cùng lúc.
```

### `npx vite build`

```text
vite v6.4.6 building for production...
transforming...
✓ 97 modules transformed.
rendering chunks...
computing gzip size...
dist/game5.html                                                   0.34 kB │ gzip:  0.28 kB
dist/game3.html                                                   0.85 kB │ gzip:  0.45 kB
dist/game4.html                                                   0.91 kB │ gzip:  0.44 kB
dist/game2.html                                                   0.95 kB │ gzip:  0.46 kB
dist/index.html                                                   1.78 kB │ gzip:  0.91 kB
dist/game1.html                                                   2.97 kB │ gzip:  1.22 kB
dist/assets/E-DAwV74Tt.mp3                                        4.54 kB
dist/assets/xanh-mono-vietnamese-400-normal-C8t0IOXh.woff         5.10 kB
dist/assets/lora-vietnamese-700-normal-BHDzxyiD.woff2             5.29 kB
dist/assets/lora-vietnamese-400-normal-BxA6xcFr.woff2             5.29 kB
dist/assets/patrick-hand-vietnamese-400-normal-CZjY324Y.woff      6.50 kB
dist/assets/be-vietnam-pro-vietnamese-400-normal-BuGn0gnm.woff    6.57 kB
dist/assets/be-vietnam-pro-vietnamese-600-normal-DkpCIyan.woff    6.88 kB
dist/assets/be-vietnam-pro-vietnamese-700-normal-By_5yT39.woff    6.89 kB
dist/assets/xanh-mono-vietnamese-400-normal-Cf87Pg1j.woff2        6.90 kB
dist/assets/lora-vietnamese-700-normal-DyKKCAD2.woff              7.28 kB
dist/assets/lora-vietnamese-400-normal-DlgyXXxo.woff              7.43 kB
dist/assets/be-vietnam-pro-vietnamese-400-normal-CRcqvyg1.woff2  11.53 kB
dist/assets/patrick-hand-vietnamese-400-normal-65jA92mZ.woff2    11.57 kB
dist/assets/be-vietnam-pro-vietnamese-600-normal-nyU-ZL2p.woff2  12.18 kB
dist/assets/be-vietnam-pro-vietnamese-700-normal-Csr0PCuG.woff2  12.47 kB
dist/assets/xanh-mono-latin-400-normal-BpUX4fOE.woff             14.02 kB
dist/assets/be-vietnam-pro-latin-400-normal-bXgqVju9.woff        16.43 kB
dist/assets/be-vietnam-pro-latin-700-normal-C2EtzaOi.woff        16.91 kB
dist/assets/be-vietnam-pro-latin-600-normal-5IO4e7bK.woff        17.02 kB
dist/assets/patrick-hand-latin-400-normal-Df9_VoRQ.woff          17.65 kB
dist/assets/xanh-mono-latin-400-normal-Dsg19vWS.woff2            18.05 kB
dist/assets/lora-latin-700-normal-BHK4Pzk4.woff2                 21.04 kB
dist/assets/lora-latin-400-normal-DnxXpLNu.woff2                 21.15 kB
dist/assets/be-vietnam-pro-latin-400-normal-PpnXBOrz.woff2       21.17 kB
dist/assets/be-vietnam-pro-latin-600-normal-BZDkUTrt.woff2       22.03 kB
dist/assets/be-vietnam-pro-latin-700-normal-DlW1Zbsh.woff2       22.15 kB
dist/assets/patrick-hand-latin-400-normal-B7HHA2Vw.woff2         23.94 kB
dist/assets/lora-latin-700-normal-Yfa97ytg.woff                  25.94 kB
dist/assets/lora-latin-400-normal-DBJS-Hc6.woff                  25.96 kB
dist/assets/before-Bu1-oBHN.mp3                                  31.05 kB
dist/assets/after-Cd8RLq_X.mp3                                   37.06 kB
dist/assets/report-BpTm90TN.mp3                                  39.41 kB
dist/assets/theme-BXwzHvhf.css                                    4.50 kB │ gzip:  1.22 kB
dist/assets/index-C9rHWHBt.css                                    7.47 kB │ gzip:  2.17 kB
dist/assets/game4-B4tLlha-.css                                    9.57 kB │ gzip:  2.76 kB
dist/assets/game1-B5IvkVe3.css                                   18.95 kB │ gzip:  5.60 kB
dist/assets/game3-BJLGVH2N.css                                   22.89 kB │ gzip:  6.77 kB
dist/assets/game2-Cp3kAss2.css                                   24.60 kB │ gzip:  7.28 kB
dist/assets/pwa-H6w4JdXd.js                                       0.14 kB │ gzip:  0.13 kB
dist/assets/assets-CSwBt3IE.js                                    0.90 kB │ gzip:  0.60 kB
dist/assets/storage-NKZ_ktNV.js                                   0.99 kB │ gzip:  0.52 kB
dist/assets/index--Ty1YldV.js                                     2.23 kB │ gzip:  1.28 kB
dist/assets/icons-B5MhxpHD.js                                     4.64 kB │ gzip:  2.07 kB
dist/assets/game4-Ro5WQ_LE.js                                    39.14 kB │ gzip: 14.64 kB
dist/assets/game1-B8tS2ySZ.js                                    73.89 kB │ gzip: 28.48 kB
dist/assets/game2-BdzGwMFB.js                                    77.94 kB │ gzip: 30.28 kB
dist/assets/game3-CaowiLQi.js                                    81.50 kB │ gzip: 40.16 kB
✓ built in 1.28s
```
