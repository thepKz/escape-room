# Vòng 3 · Tín Hiệu Cuối

Nhánh `lane/astra-egg`. Bước đầu `git merge main`: `Already up to date.` Không đổi `src/shared`, `src/game1`, dữ liệu gốc hay cấu hình phụ thuộc. Không cần yêu cầu thay đổi phần dùng chung.

## Đường chơi

- `game3.html` mở thẳng máy thu. `src/game3/shell.js` dùng `data/game3/puzzles.json` làm nguồn. Có bản đồ, dải dấu trạm, ghim chứng cứ, xem lại trên bản sao, nhật ký và 27 gợi ý mở từng bậc. Trạm khóa chỉ tên nguồn còn thiếu. Có thể làm T7 trước T5 và T6.
- `src/game3/puzzles/rules.js` chấm cấu hình chứ không chỉ so chữ. T1 dò hai bờ, hiệu chỉnh kim và kênh thật. T2 chia dải im/rè, đặt ngắt và chép Morse. T3 đếm cặp dây đổi thứ tự. T4 chọn liên, lùi hai bánh và in bản gốc. T5 ghép băng, soi gương mép và tiếng. T6 khớp hai mốc, đóng dấu và đo khoảng. T7 giao lỗ hai đĩa và đọc nhịp theo cung. T8 cộng thời gian rồi kiểm cả lỗ biên và mối nối. T9 cộng bốn mẫu có dấu qua ba cần.
- `src/game3/session.js` lưu `game3:state` có phiên bản theo dữ liệu, khay hiện tại, nháp, dấu ghim, gợi ý, thứ tự chốt, kết đầu và các kết đã xem. Chỉ dựng lại chứng cứ và lời lộ của trạm đã giải. Đồng bộ `game3:progress` dạng `{done,total}`. Khi không ghi được thì báo lưu tạm. Chơi lại có xác nhận.
- `src/game3/finale.js` tách hai phía tiếng gõ, xác nhận người nhận và luôn phát bản công vụ. Nhánh niêm không ghép lời riêng từ nhật ký vào bản phát. Từ màn kết xem lại bản sao không đổi kết đầu.
- Dùng âm nền, phản hồi và âm đơn từ `src/shared/audio.js`. `src/game3/audio-extra.js` giữ đoạn im đúng độ dài, phát nhiễu và đảo mẫu PCM khi lật mẩu. Tám tệp `src/game3/tape/*.mp3` là giọng Việt tổng hợp cục bộ bằng eSpeak NG và lọc dải tần bằng FFmpeg, dùng lời trong dữ liệu, không phải giọng diễn viên. Không cần cài công cụ tạo giọng để chơi. Có bản chữ, số đo và chế độ giảm chuyển động; không tự bật tiếng khi nghe thử.

## Kiểm chứng

- `node --test tests/game3-*.test.mjs`: 23/23 đạt. Kiểm nghiệm đúng và sai từng trạm, tất cả 144 cặp góc, vượt phút và nửa đêm, khung đúng giây sai lỗ, mọi thứ tự mở trạm, khóa, hai kết, bản lưu cũ, khôi phục nháp và lỗi ghi.
- `node tests/game3-browser.mjs`: bot Playwright chạy riêng với Chromium cục bộ. Cần môi trường có `playwright` và Chromium; có thể đặt `CHROME` trỏ đến tệp thực thi và `CAPTURES` trỏ thư mục lưu ảnh. Không thêm phụ thuộc cho gate.
- 390×844, cảm ứng giả lập, tắt âm và giảm chuyển động: T1 T2 T4 T3 T7 T5 T6 T8 T9, chọn niêm rồi xem bản sao công khai. Xoay ngang 844×390 ở T5. Màn nhỏ cho cuộn dọc, không tràn ngang.
- 1366×768, bật âm, dùng phím mũi tên và nút bấm: T1 T3 T5 T2 T4 T6 T7 T8 T9, chọn phát trọn rồi xem bản sao niêm. Thử thêm kéo cờ, kéo dây và nối ổ bận. Cả chín trạm vừa chiều cao 768 ở kích thước chữ mặc định.
- Cả hai lượt đều thử sai, mở đủ ba gợi ý mỗi câu, ghim và gỡ chứng cứ, tải lại sau T4, khi đang ghép T5, giữa và sau T8, rồi ở từng kết. Kiểm tra văn bản công khai, kết đầu còn nguyên, 9 mục nhật ký và xác nhận chơi lại. Không thấy lỗi trang hay tràn ngang. Đây là kiểm tra trình duyệt tự động, không phải thử trên điện thoại thật.
- Lượt đầu phát hiện T4 làm mất dấu `/` khi in. Đã sửa và chơi lại thành công. Cũng đã căn lại đường nối T3 và vùng điều khiển T9.
- `node data/game2/scripts/validate-game2.mjs`: 287 trạng thái, 0 ngõ cụt, dùng đủ 26/26 vật; không sửa Game 2.

```text
ĐẠT 1366 · 135246789 · air và bản sao
ĐẠT 390 · 124375689 · seal và bản sao
```

## Đầu ra `node scripts/gate.mjs`

```text
DAT  unit tests 1057ms
DAT  data/game1/scripts/validate-board.mjs 140ms
DAT  data/game1/scripts/validate-game1.mjs 237ms
DAT  data/game2/scripts/validate-game2.mjs 255ms
DAT  data/game3/scripts/validate-game3.mjs 115ms
DAT  data/shared/scripts/validate-onboarding.mjs 130ms
DAT  data/shared/scripts/validate-scares.mjs 236ms
DAT  build 2493ms
GATE XANH
```

## Đầu ra `npx vite build`

Build trả mã 0. Vite cảnh báo `src/game1/main.js:27` nhập `play` mà `src/shared/audio.js` không xuất. Cả hai tệp ngoài phạm vi vòng này và được giữ nguyên.

```text
vite v6.4.6 building for production...
transforming...
src/game1/main.js (27:33): "play" is not exported by "src/shared/audio.js", imported by "src/game1/main.js".
✓ 61 modules transformed.
rendering chunks...
computing gzip size...
dist/game2.html                                                   0.70 kB │ gzip:  0.39 kB
dist/game3.html                                                   0.74 kB │ gzip:  0.41 kB
dist/index.html                                                   1.58 kB │ gzip:  0.85 kB
dist/game1.html                                                   2.68 kB │ gzip:  1.11 kB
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
dist/assets/index-DFnHOXGV.css                                    7.34 kB │ gzip:  2.13 kB
dist/assets/game2-Dx7kSpwo.css                                    8.55 kB │ gzip:  2.27 kB
dist/assets/game1-BAyIZBuH.css                                   14.43 kB │ gzip:  3.88 kB
dist/assets/game3-BJLGVH2N.css                                   22.89 kB │ gzip:  6.77 kB
dist/assets/storage-NKZ_ktNV.js                                   0.99 kB │ gzip:  0.52 kB
dist/assets/index-fFK_KrqU.js                                     1.60 kB │ gzip:  0.99 kB
dist/assets/audio-B-hpmus8.js                                     4.65 kB │ gzip:  2.08 kB
dist/assets/game2-BOb2DK_e.js                                    19.30 kB │ gzip:  7.63 kB
dist/assets/game2-3YmeQ5iy.js                                    21.36 kB │ gzip:  8.56 kB
dist/assets/game1-BSyYjv2o.js                                    36.04 kB │ gzip: 14.09 kB
dist/assets/game3-BfL4Ia5T.js                                    81.50 kB │ gzip: 40.17 kB
✓ built in 1.95s
```
