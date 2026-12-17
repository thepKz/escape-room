# Vòng 4 · lane/astra-egg-2

`git merge main` trước khi sửa: `Already up to date.` Không sửa `src/shared` hay ba game đầu. Các lệnh dưới đây chạy từ gốc worktree, bỏ mã màu terminal.

## A. Khung Hình Cuối

- 24 khung, 12 màn có ba gợi ý, bẫy, nhiệm vụ, nhận xét và dụng cụ. Bộ giải đọc chứng cứ, không lấy `answer.value` làm đường đi. Duyệt hoán vị, mọi tập con, 1.440 độ lệch một đồng hồ chung và tích các lựa chọn. Tách dung sai thao tác liên tục khỏi nghiệm rời rạc. M8 không suy số người từ số dấu. M12 phải ghim bốn chứng cứ, không suy ai che hay vì sao.
- F10/F11 gốc khác góc chụp. Dùng nền I01 với lớp mưa, chuông, tháp và độ lệch định lượng; M8 dùng bản can chung trên I02. Ảnh thô vẫn có trên cuộn. Đã ghi ba prompt thay thế trong `assets-src/manifest.d/g4-extra.json`, chưa sinh ảnh mới. Bấm điểm hoặc dùng nút để đo; hai lần in có mốc riêng. Năm liên kết tới tờ 08, 11, 14, hầm máy và mặt đỏ, không bắt buộc chơi trước.
- Ba sự kiện qua `scare.js` và `scare-fx.js`, đồng hồ theo số phút thiết kế của các màn đã xong, mở hiệu ứng từ sau màn 1 (4 phút). Yên tĩnh hoặc giảm chuyển động chỉ giữ chú thích. Hai cách gửi ảnh, lưu kết và sổ đo kèm điểm, lần sai, gợi ý.
- `node tests/game4-browser.mjs` với Playwright ngoài repo (`NODE_PATH`, `CHROME_PATH`, tùy chọn `SHOTS` để chụp): Chromium 1366×768 qua 12/12 và kết A, 390×844 chạm qua 12/12 và kết B. Kiểm điểm chạm nút >= 44 px, tràn ngang, tải lại gợi ý/kết, ba sự kiện, chơi lại. Ảnh chụp thử chỉ nằm ở thư mục tạm. Chưa đo thời lượng với ba người, chưa kiểm OCR hay axe.

```text
$ node data/game4/scripts/validate-game4.mjs
Game 4: bot 12/12, hai kết, mỗi màn một nghiệm. {"M1":120,"M2":1440,"M3":32,"M4":5,"M5":160,"M6":4,"M7":512,"M8":9,"M9":4,"M10":4,"M11":4,"M12":256}
$ node scripts/gate.mjs
DAT  unit tests 389ms
DAT  data/game1/scripts/validate-board.mjs 72ms
DAT  data/game1/scripts/validate-game1.mjs 70ms
DAT  data/game2/scripts/validate-game2.mjs 179ms
DAT  data/game3/scripts/validate-game3.mjs 80ms
DAT  data/game4/scripts/validate-game4.mjs 95ms
DAT  data/shared/scripts/validate-onboarding.mjs 79ms
DAT  data/shared/scripts/validate-scares.mjs 125ms
DAT  build 2501ms
GATE XANH
$ npx vite build
vite v6.4.6 building for production...
transforming...
✓ 78 modules transformed.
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
dist/assets/game2-BrA0dJiK.css                                    9.28 kB │ gzip:  2.48 kB
dist/assets/game4-BUu6aiDj.css                                   12.77 kB │ gzip:  3.62 kB
dist/assets/game1-B5IvkVe3.css                                   18.95 kB │ gzip:  5.60 kB
dist/assets/game3-BJLGVH2N.css                                   22.89 kB │ gzip:  6.77 kB
dist/assets/assets-BIZWViQn.js                                    0.06 kB │ gzip:  0.08 kB
dist/assets/pwa-H6w4JdXd.js                                       0.14 kB │ gzip:  0.13 kB
dist/assets/storage-NKZ_ktNV.js                                   0.99 kB │ gzip:  0.52 kB
dist/assets/index--Ty1YldV.js                                     2.23 kB │ gzip:  1.28 kB
dist/assets/icons-B5MhxpHD.js                                     4.64 kB │ gzip:  2.07 kB
dist/assets/game2-3YmeQ5iy.js                                    21.36 kB │ gzip:  8.56 kB
dist/assets/game2-CWIc-jda.js                                    21.58 kB │ gzip:  8.65 kB
dist/assets/game4-DnS9h7X_.js                                    58.75 kB │ gzip: 21.62 kB
dist/assets/game1-B8tS2ySZ.js                                    73.89 kB │ gzip: 28.48 kB
dist/assets/game3-CaowiLQi.js                                    81.50 kB │ gzip: 40.16 kB
✓ built in 1.76s
```

## B. Hải Đồ Đêm Bão

- Đầu phần B chỉ có `geo.js`, `logic.js`, `logic.test.mjs`, chưa có UI. Thay trang chờ `game5.html` bằng hải đồ CL-1. Kéo bản đồ, chụm hoặc dùng nút và phím, nối hai mốc, đổi phương vị, đo tầm, tra bảng triều và giờ qua nửa đêm. Kính ngắm dùng hiệu phương vị thật. Đặt vị trí bằng chạm, dựng chặng, giao hai đường ngắm hoặc nhập tọa độ. Lưới 100 m, độ sâu và tọa độ theo thiết kế hư cấu.
- Đủ 12 màn, mỗi màn ba gợi ý và bẫy. `data/game5/scripts/pilot.mjs` dựng lại sáu điểm từ đầu vào, không sao chép bảng `expect`. Validator đối chiếu sáu điểm, kiểm 48 trường độc lập, đồ thị mở màn, ba sự kiện và bot đến kết. Với số đo liên tục, một nghiệm là một vùng dung sai theo thiết kế, không phải một chuỗi ký tự duy nhất. Validator thử từng miền ứng viên hữu hạn, không tuyên bố duyệt hết số thực. Khoảng hở 108,6 m trên hải đồ làm tròn thành 109 m. Chạm R5 chỉ là giả định nếu giữ đà.
- Hiệu ứng tại vị trí 23:47, đèn nhóm 3–1–2, điểm thu 00:12:56 qua bộ quản lý và hiệu ứng chung; có chế độ tĩnh. Kết mặc định công khai, đọc `mtl.g3.ending` hoặc phiên thực tế `game3:state` qua kho chung (air/seal). Sổ tổng kết có cả hải đồ, điểm gặp, đoạn chèo và số lần thử. Ghi chú Game 4 chỉ hiện nếu đã có tiến độ; liên kết đối chiếu không khoá màn.
- Giữ khóa lưu tích hợp repo `game4:state`, `game4:progress`, `game5:state`, `game5:progress` qua `src/shared/storage.js`. Không đổi hub, cờ beta, cấu hình hay phụ thuộc. Để chạy lại bài thử trình duyệt, trỏ `NODE_PATH` tới thư mục module chứa Playwright và `CHROME_PATH` tới Chromium nếu không dùng bản mặc định. Kiểm thử trên Chromium giả lập, không phải máy thật. 29/29 bài unit thuộc hai game đạt. Kết quả cuối sau khi chỉnh CSS Game 4 cũng nằm dưới đây.

```text
$ node tests/game4-browser.mjs
1366x768: 12/12, kết A, tải lại và đặt lại thành công
390x844: 12/12, kết B, tải lại và đặt lại thành công
$ node tests/game5-browser.mjs
1366x768: 12/12, kết A, ba sự kiện, tải lại và đặt lại thành công
390x844: 12/12, kết B, ba sự kiện, tải lại và đặt lại thành công
$ node data/game5/scripts/validate-game5.mjs
Game 5: bot 12/12, 48 trường độc lập, mỗi miền ứng viên có một nghiệm; sáu điểm và ba sự kiện khớp.
$ node scripts/gate.mjs
DAT  unit tests 853ms
DAT  data/game1/scripts/validate-board.mjs 115ms
DAT  data/game1/scripts/validate-game1.mjs 68ms
DAT  data/game2/scripts/validate-game2.mjs 182ms
DAT  data/game3/scripts/validate-game3.mjs 93ms
DAT  data/game4/scripts/validate-game4.mjs 100ms
DAT  data/game5/scripts/validate-game5.mjs 96ms
DAT  data/shared/scripts/validate-onboarding.mjs 79ms
DAT  data/shared/scripts/validate-scares.mjs 112ms
DAT  build 2251ms
GATE XANH
$ npx vite build
vite v6.4.6 building for production...
transforming...
✓ 85 modules transformed.
rendering chunks...
computing gzip size...
dist/game3.html                                                   0.85 kB │ gzip:  0.45 kB
dist/game2.html                                                   0.95 kB │ gzip:  0.46 kB
dist/game5.html                                                   0.96 kB │ gzip:  0.47 kB
dist/game4.html                                                   0.98 kB │ gzip:  0.45 kB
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
dist/assets/game5-Ctg79RqA.css                                    8.73 kB │ gzip:  3.02 kB
dist/assets/game2-BrA0dJiK.css                                    9.28 kB │ gzip:  2.48 kB
dist/assets/game4-Ds7enDOQ.css                                   12.62 kB │ gzip:  3.58 kB
dist/assets/game1-B5IvkVe3.css                                   18.95 kB │ gzip:  5.60 kB
dist/assets/game3-BJLGVH2N.css                                   22.89 kB │ gzip:  6.77 kB
dist/assets/assets-BIZWViQn.js                                    0.06 kB │ gzip:  0.08 kB
dist/assets/pwa-H6w4JdXd.js                                       0.14 kB │ gzip:  0.13 kB
dist/assets/storage-NKZ_ktNV.js                                   0.99 kB │ gzip:  0.52 kB
dist/assets/scares-BZxsLK7t.js                                    2.12 kB │ gzip:  1.18 kB
dist/assets/index--Ty1YldV.js                                     2.23 kB │ gzip:  1.28 kB
dist/assets/icons-B5MhxpHD.js                                     4.64 kB │ gzip:  2.07 kB
dist/assets/game2-3YmeQ5iy.js                                    21.36 kB │ gzip:  8.56 kB
dist/assets/game2-CWIc-jda.js                                    21.58 kB │ gzip:  8.65 kB
dist/assets/game5-D0Eor8Dk.js                                    52.48 kB │ gzip: 21.38 kB
dist/assets/game4-DR-8pW0s.js                                    56.80 kB │ gzip: 20.70 kB
dist/assets/game1-B8tS2ySZ.js                                    73.89 kB │ gzip: 28.48 kB
dist/assets/game3-CaowiLQi.js                                    81.50 kB │ gzip: 40.16 kB
✓ built in 1.13s
```
