# Vòng 8 · Chơi đầu cuối trên Chrome

`lane/astra-egg-2` · `git merge main` trước khi làm: `Already up to date.` (nền `32ca456`). Không đẩy nhánh, không cài thêm trình duyệt. Chỉ thêm lệnh `e2e` trong `package.json`.

**12/12 lượt tới màn kết và tiếp tục đúng chỗ sau khi tải lại.** Chạy 1.596 bước trong 67,206 giây trên hai ngữ cảnh riêng. Gate 12/12 xanh; build riêng đạt. **`npm run e2e` trả mã 1**: 113 lần phát hiện, tính cả lần đo lại và các lần lặp cùng lỗi. Không giảm ngưỡng, không miễn lỗi đã biết. Game 1, 4, 5 không còn cảnh báo trên lộ trình này. [Lỗi ngoài phạm vi, mức độ và cách tái hiện](bugs-other-games.md).

## Kết quả theo mốc

Ô ảnh ghi **ký tự/điều khiển**, liên kết thẳng đến PNG. “Đỉnh” lấy cực đại hai chỉ số độc lập trên toàn lượt, kể cả giữa các mốc. Ngưỡng 220/14. Thời gian và số bước chụp trong [hướng dẫn chạy](../evidence/README.md). Tổng 36 PNG, 5.145.547 byte, dưới 15 MB.

| Trò | Khung | Mở đầu | Giữa | Kết | Đỉnh | Bước | Cảnh báo |
|---|---|---:|---:|---:|---:|---:|---:|
| game1 | 390x844 | [155/12](../evidence/game1-390x844-mo-dau.png) | [137/14](../evidence/game1-390x844-giua.png) | [181/7](../evidence/game1-390x844-ket.png) | 181/14 | 288 | 0 |
| game1 | 1366x768 | [204/12](../evidence/game1-1366x768-mo-dau.png) | [186/14](../evidence/game1-1366x768-giua.png) | [181/7](../evidence/game1-1366x768-ket.png) | 204/14 | 288 | 0 |
| game2 | 390x844 | [116/12](../evidence/game2-390x844-mo-dau.png) | [109/14](../evidence/game2-390x844-giua.png) | [144/6](../evidence/game2-390x844-ket.png) | 209/14 | 98 | 4 |
| game2 | 1366x768 | [123/11](../evidence/game2-1366x768-mo-dau.png) | [134/13](../evidence/game2-1366x768-giua.png) | [143/6](../evidence/game2-1366x768-ket.png) | 224/14 | 106 | 6 |
| game3 | 390x844 | [173/12](../evidence/game3-390x844-mo-dau.png) | [145/14](../evidence/game3-390x844-giua.png) | [144/10](../evidence/game3-390x844-ket.png) | 266/14 | 126 | 36 |
| game3 | 1366x768 | [193/12](../evidence/game3-1366x768-mo-dau.png) | [165/14](../evidence/game3-1366x768-giua.png) | [146/10](../evidence/game3-1366x768-ket.png) | 254/14 | 126 | 1 |
| game4 | 390x844 | [128/12](../evidence/game4-390x844-mo-dau.png) | [150/12](../evidence/game4-390x844-giua.png) | [167/5](../evidence/game4-390x844-ket.png) | 191/14 | 124 | 0 |
| game4 | 1366x768 | [178/14](../evidence/game4-1366x768-mo-dau.png) | [175/12](../evidence/game4-1366x768-giua.png) | [167/5](../evidence/game4-1366x768-ket.png) | 209/14 | 124 | 0 |
| game5 | 390x844 | [142/13](../evidence/game5-390x844-mo-dau.png) | [145/14](../evidence/game5-390x844-giua.png) | [179/4](../evidence/game5-390x844-ket.png) | 203/14 | 130 | 0 |
| game5 | 1366x768 | [140/13](../evidence/game5-1366x768-mo-dau.png) | [162/14](../evidence/game5-1366x768-giua.png) | [209/4](../evidence/game5-1366x768-ket.png) | 215/14 | 130 | 0 |
| meta | 390x844 | [324/12](../evidence/meta-390x844-mo-dau.png) | [270/72](../evidence/meta-390x844-giua.png) | [557/6](../evidence/meta-390x844-ket.png) | 591/72 | 28 | 31 |
| meta | 1366x768 | [1117/31](../evidence/meta-1366x768-mo-dau.png) | [575/75](../evidence/meta-1366x768-giua.png) | [584/9](../evidence/meta-1366x768-ket.png) | 1117/75 | 28 | 31 |

Mỗi lượt dùng trang mới, không ghi trạng thái giả, không gọi bộ máy trò chơi thay thao tác người chơi. Các trò của cùng một khung nhìn chia sẻ hồ sơ. Vite preview chỉ nghe trên máy cục bộ, ở cổng 4818 trong lần đo. Chạy sau `npx vite build` bằng `npm run e2e`; không ghép vào gate vì thời gian và vì Playwright dùng bản sẵn trên máy.

## Lộ trình và phép thử hồi quy

- **Game 1:** lần theo `board.json`, `points`, `tests/game1-route.mjs`. Chạm/nhấp để mở 38 vị trí, kiểm 6 lớp, nối 20 dây, ký 5 phiếu. Kiểm 3 thông báo yên tĩnh, so cả tập phiếu ở F2 khi tải lại và đối chiếu lời kết. Tách danh sách theo nhóm, gấp phần đọc dài, nguồn và chi tiết báo cáo; bớt chữ nền ở bảng đang khóa. `tests/game1-browser.mjs` qua ba lượt gợi ý, 100/95/70 điểm.
- **Game 2:** 14 khóa theo `data/game2/game2.js`, dùng đĩa kéo trên máy tính, chạm trên điện thoại. Tua đồng hồ trình duyệt mười phút trước H3 để thực sự kích hoạt M06, kiểm tra có bản `gentle`. So phòng và cờ sau S3. Hai kết `khan-xo` và `got-khuyet`.
- **Game 3:** T1–T9 theo `data/game3/puzzles.json`, ghép băng theo thứ tự và chiều từ đáp án. Tải lại giữa T5, kiểm thứ tự bản nháp. Xác nhận `seal` trên điện thoại, `air` trên máy tính.
- **Game 4:** 12 màn theo `derive` và `frames.json`, đo, căn chỉnh, thử dải 16 giây và kiểm đủ ba sự kiện. So bản nháp và màn M6. Khi nộp, chuyển tiêu điểm sang màn kế; tách lựa chọn, chế độ đo và báo cáo để không chồng điều khiển. Hai kết A/B. `tests/game4-browser.mjs` qua cả hai khổ và đặt lại.
- **Game 5:** `reconstruct` trong `data/game5/scripts/pilot.mjs`, 12 màn, 48 ô, dùng dụng cụ thật để lấy tọa độ. So ô và giá trị đang điền ở G5-06, kiểm ba cảnh tĩnh, báo cáo theo lựa chọn Game 3. Thu gọn lúc chỉnh dụng cụ; đặt tiêu điểm vào nút tiếp và tiêu đề màn mới. `tests/game5-browser.mjs` qua cả hai khổ và đặt lại. Game 4 và 5 dùng biểu tượng sẵn có để Chrome không yêu cầu `/favicon.ico` bị thiếu.
- **Hồ sơ chung:** lấy tiến độ năm lượt trước đó. Tính A từ `tape`, tìm B bằng `checkChart`, kiểm ma trận C bằng `checkRoster` trước khi nhập. Tải lại ngay trong B sau khi giải A. Tới báo cáo sau lựa chọn `send`/`keep`.

`node tests/game1-4-5-density.mjs` đạt. Các mô-đun trong `tests/e2e` là kiểm thử hồi quy bổ sung cho chính các chuyển trạng thái trên. Trước sửa, đỉnh ở máy tính trong lượt thăm dò Game 1 là 940/23, Game 4 là 416/28, Game 5 là 487/21. Tiêu điểm rơi ở 11 lần nộp của Game 4 và 22 lượt nộp/đổi màn Game 5 trên mỗi khổ. Sau sửa, các trường hợp đó đều đạt.

## Kiểm tra chung

- Theo dõi ngoại lệ trang, console lỗi, phản hồi HTTP từ 400, tràn ngang, tiêu điểm sau thao tác, mật độ gốc và kích thước đích chạm. Ngoài nút và trường chuẩn còn đo vai trò ARIA và vùng `data-key`. Không thấy HTTP 404, lỗi console hoặc tràn ngang trong lượt cuối. Sau thao tác mở cảnh kết bất đồng bộ của Hồ sơ chung, chờ cảnh thực sự có mặt mới đo. Trang này thiếu `window.__density`: ghi lỗi rồi dùng đúng mô-đun của kho, không sửa mã ứng dụng.
- Chọn “Vào chế độ yên tĩnh” ở trang chủ, giữ tùy chọn qua từng trò và sau tải lại. Không ép hệ điều hành giảm chuyển động. Theo dõi cờ yên tĩnh, lớp hiệu ứng, sự kiện hoạt ảnh, Web Audio và phát media, không chặn lời gọi. Không ghi nhận hiệu ứng rợn khi chơi. Không kiểm tiếng bằng micro.
- Ngắt mạng bằng Playwright ngay sau lần tải đầu Game 1, mở URL trong thẻ mới. Kiểm `navigator.onLine`, phản hồi từ worker và giao diện đích, không chỉ mã 200. Game 1 đạt ở cả hai khổ. Trang chủ không có bản lưu ở lượt đầu và lỗi điều hướng; sau khi tải lại trực tuyến dưới quyền worker thì mở được ngoại tuyến. Đây là lỗi thực, lần thử lại không xóa lỗi.
- 113 lần phát hiện gồm 10 ở Game 2, 37 ở Game 3, 62 ở Hồ sơ chung và 4 trong thử nghiệm ngoại tuyến (hai phép kiểm trên mỗi khổ). Không sửa các phần này. Số đo áp dụng cho lộ trình đã chạy, không phải mọi ngăn phụ hay mọi tỉ lệ chữ.

## Đầu ra lệnh

Bỏ màu terminal, thay dấu kiểm của Vite bằng `[đạt]`.

### `node scripts/gate.mjs` · mã 0

```text
DAT  hygiene 10774ms
DAT  unit tests 2718ms
DAT  data/game1/scripts/validate-board.mjs 94ms
DAT  data/game1/scripts/validate-game1.mjs 127ms
DAT  data/game2/scripts/validate-game2.mjs 285ms
DAT  data/game3/scripts/validate-game3.mjs 95ms
DAT  data/game4/scripts/validate-game4.mjs 211ms
DAT  data/game5/scripts/validate-game5.mjs 151ms
DAT  data/meta/scripts/validate-meta.mjs 183ms
DAT  data/shared/scripts/validate-onboarding.mjs 131ms
DAT  data/shared/scripts/validate-scares.mjs 140ms
DAT  build 5465ms
GATE XANH
```

### `npx vite build` · mã 0

```text
vite v6.4.6 building for production...
transforming...
[đạt] 126 modules transformed.
rendering chunks...
computing gzip size...
dist/game5.html                                                   1.05 kB │ gzip:  0.49 kB
dist/game4.html                                                   1.14 kB │ gzip:  0.49 kB
dist/game3.html                                                   1.16 kB │ gzip:  0.50 kB
dist/game2.html                                                   1.18 kB │ gzip:  0.50 kB
dist/meta.html                                                    1.38 kB │ gzip:  0.72 kB
dist/index.html                                                   2.21 kB │ gzip:  0.99 kB
dist/game1.html                                                   3.19 kB │ gzip:  1.29 kB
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
dist/assets/safety-gOXu08uJ.css                                   3.33 kB │ gzip:  1.23 kB
dist/assets/theme-lU0-QbUD.css                                    5.21 kB │ gzip:  1.47 kB
dist/assets/index-C16zCv0U.css                                    8.38 kB │ gzip:  2.45 kB
dist/assets/game5-BXmRMFA6.css                                   11.08 kB │ gzip:  3.66 kB
dist/assets/meta-Cn9vzMPO.css                                    16.16 kB │ gzip:  4.77 kB
dist/assets/game4-y18mVrfP.css                                   16.77 kB │ gzip:  4.56 kB
dist/assets/game3-BIQdEMId.css                                   19.20 kB │ gzip:  5.92 kB
dist/assets/game1-D-Agl2GD.css                                   23.19 kB │ gzip:  6.62 kB
dist/assets/game2-DIACttQ1.css                                   25.50 kB │ gzip:  7.48 kB
dist/assets/assets-BIZWViQn.js                                    0.06 kB │ gzip:  0.08 kB
dist/assets/pwa-DvxYh8LQ.js                                       0.23 kB │ gzip:  0.20 kB
dist/assets/game5-QCf7A15C.js                                     0.67 kB │ gzip:  0.43 kB
dist/assets/preload-helper-Ct5FWWRu.js                            1.23 kB │ gzip:  0.72 kB
dist/assets/index-CJQ9rnlW.js                                     2.27 kB │ gzip:  1.31 kB
dist/assets/finale-BxGx8A1F.js                                    3.65 kB │ gzip:  2.00 kB
dist/assets/safety-Dk2zUE17.js                                    4.78 kB │ gzip:  2.14 kB
dist/assets/scare-fx-DVP4qXe5.js                                  7.08 kB │ gzip:  3.20 kB
dist/assets/scare-TPgUZAb5.js                                     9.91 kB │ gzip:  4.42 kB
dist/assets/onboarding-CSeHyzxv.js                               13.63 kB │ gzip:  4.83 kB
dist/assets/meta-DQ46TKfT.js                                     26.62 kB │ gzip: 11.05 kB
dist/assets/ui-e0b4QRFr.js                                       58.69 kB │ gzip: 23.46 kB
dist/assets/game4-BrwAqZN_.js                                    62.51 kB │ gzip: 22.63 kB
dist/assets/game2-BosDCJha.js                                    70.78 kB │ gzip: 27.73 kB
dist/assets/game1-Dw-u0_n4.js                                    81.06 kB │ gzip: 31.18 kB
dist/assets/game3-5T8adh1q.js                                    86.22 kB │ gzip: 41.82 kB
[đạt] built in 1.31s
```

### `npm run e2e` · mã 1

```text
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs

Chrome 159.0.8154.107 · http://127.0.0.1:4818/
Ngoại tuyến 1366: cache trang chủ=false, trang chủ=false, game1=true, thử lại=true
  index.html: page.goto: net::ERR_FAILED at http://127.0.0.1:4818/index.html
  Trang chủ chưa được lưu sau lượt đầu
Ngoại tuyến 390: cache trang chủ=false, trang chủ=false, game1=true, thử lại=true
  index.html: page.goto: net::ERR_FAILED at http://127.0.0.1:4818/index.html
  Trang chủ chưa được lưu sau lượt đầu
game1-1366x768 · 288 bước · 1:204/12 188:186/14 288:181/7 · đỉnh 204/14 · 0 cảnh báo
game1-390x844 · 288 bước · 1:155/12 188:137/14 288:181/7 · đỉnh 181/14 · 0 cảnh báo
game2-1366x768 · 106 bước · 1:123/11 47:134/13 106:143/6 · đỉnh 224/14 · 6 cảnh báo
  21 [data-act="submit"]: mật độ 224/11
  21 [data-act="submit"]: mất focus
  27 .g2-spot[data-id="len-thang-xoan"]: mất focus
  46 .g2-spot[data-id="len-phong-nhat-ky"]: mất focus
  68 [data-act="submit"]: mật độ 224/13
  82 .g2-spot[data-id="len-buong-den"]: mất focus
game2-390x844 · 98 bước · 1:116/12 46:109/14 98:144/6 · đỉnh 209/14 · 4 cảnh báo
  20 [data-act="submit"]: mất focus
  26 .g2-spot[data-id="len-thang-xoan"]: mất focus
  45 .g2-spot[data-id="len-phong-nhat-ky"]: mất focus
  75 .g2-spot[data-id="len-buong-den"]: mất focus
game3-1366x768 · 126 bước · 1:193/12 83:165/14 126:146/10 · đỉnh 254/14 · 1 cảnh báo
  125 [data-choice=air]: mật độ 254/13
game3-390x844 · 126 bước · 1:173/12 83:145/14 126:144/10 · đỉnh 266/14 · 36 cảnh báo
  1 bỏ qua hướng dẫn: nhỏ: rect 31.8x75.2
  1 mo-dau: nhỏ: rect 31.8x75.2
  2 [data-key="peak:616"]: nhỏ: cursor 31.8x75.2, rect 31.8x75.2
  3 [data-key="peak:628"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  4 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  5 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  6 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  7 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  8 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  9 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  10 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  11 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  12 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  13 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  14 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  15 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  16 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  17 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  18 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  19 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  20 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  21 [data-key="dial:1"]: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  22 [data-field="channel"]=618: nhỏ: rect 31.8x75.2, cursor 31.8x75.2
  24 main [data-id="T2"]: nhỏ: quiet here  6.8x70.0,    4.8x70.0, quiet   16.5x70.0, quiet   6.8x70.0,    14.5x70.0,    33.9x70.0
  25 [data-key="side"]: nhỏ: quiet here  6.8x70.0,    4.8x70.0, quiet   16.5x70.0, quiet   6.8x70.0,    14.5x70.0,    33.9x70.0
  26 [data-field=cursor]=7: nhỏ: quiet   6.8x70.0,    4.8x70.0, quiet   16.5x70.0,  here  14.5x70.0,    33.9x70.0,    14.5x70.0
  27 [data-field="cut"]=|: nhỏ: quiet   6.8x70.0,    4.8x70.0, quiet   16.5x70.0,  here  14.5x70.0,    33.9x70.0,    14.5x70.0
  28 [data-field=cursor]=17: nhỏ: quiet   6.8x70.0,    4.8x70.0, quiet   16.5x70.0,    14.5x70.0,  here  33.9x70.0
  29 [data-field="cut"]=/: nhỏ: quiet   6.8x70.0,    4.8x70.0, quiet   16.5x70.0,    14.5x70.0,  here  33.9x70.0
  30 [data-field=cursor]=27: nhỏ: quiet   6.8x70.0,    4.8x70.0, quiet   16.5x70.0,    14.5x70.0,    33.9x70.0,  here  14.5x70.0
  31 [data-field="cut"]=|: nhỏ: quiet   6.8x70.0,    4.8x70.0, quiet   16.5x70.0,    14.5x70.0,    33.9x70.0,  here  14.5x70.0
  32 [data-field="type"]=P: nhỏ: quiet   6.8x70.0,    4.8x70.0, quiet   16.5x70.0,    14.5x70.0,    33.9x70.0,  here  14.5x70.0
  33 [data-field="type"]=6: nhỏ: quiet   6.8x70.0,    4.8x70.0, quiet   16.5x70.0,    14.5x70.0,    33.9x70.0,  here  14.5x70.0
  34 [data-field="type"]=3: nhỏ: quiet   6.8x70.0,    4.8x70.0, quiet   16.5x70.0,    14.5x70.0,    33.9x70.0,  here  14.5x70.0
  35 [data-field="type"]=2: nhỏ: quiet   6.8x70.0,    4.8x70.0, quiet   16.5x70.0,    14.5x70.0,    33.9x70.0,  here  14.5x70.0
  125 [data-choice=seal]: mật độ 266/13
game4-1366x768 · 124 bước · 1:178/14 53:175/12 124:167/5 · đỉnh 209/14 · 0 cảnh báo
game4-390x844 · 124 bước · 1:128/12 53:150/12 124:167/5 · đỉnh 191/14 · 0 cảnh báo
game5-1366x768 · 130 bước · 1:140/13 54:162/14 130:209/4 · đỉnh 215/14 · 0 cảnh báo
meta-1366x768 · 28 bước · 0:1117/31 9:575/75 28:584/9 · đỉnh 1117/75 · 31 cảnh báo
  0 mở trang: thiếu window.__density, dùng bản gốc src/shared/density.js
  0 mở trang: mật độ 1117/31
  0 mo-dau: mật độ 1117/31
  1 [href="#A"]: mật độ 518/12
  2 [name=fast]=4: mật độ 518/12
  3 [name=minute]=58: mật độ 518/12
  4 #shift=11: mật độ 519/12
  6 #desk .action[href="#bang"]: mật độ 1097/31
  7 [href="#B"]: mật độ 575/75
  8 tải lại: thiếu window.__density, dùng bản gốc src/shared/density.js
  8 tải lại: mật độ 575/75
  9 [value=E6]: mật độ 575/75
  9 giua: mật độ 575/75
  11 #desk .action[href="#bang"]: mật độ 1062/31
  12 [href="#C"]: mật độ 733/18
  13 select[aria-label="Vật của Kha"]=Ổ khoá hầm: mật độ 733/18
  14 select[aria-label="Giờ của Kha"]=5: mật độ 733/18
  15 select[aria-label="Vật của Minh"]=Chìa tháp: mật độ 733/18
  16 select[aria-label="Giờ của Minh"]=4: mật độ 733/18
  17 select[aria-label="Vật của Mộc"]=Máy ảnh: mật độ 733/18
  18 select[aria-label="Giờ của Mộc"]=2: mật độ 733/18
  19 select[aria-label="Vật của Sương"]=Thước triều: mật độ 733/18
  20 select[aria-label="Giờ của Sương"]=3: mật độ 733/18
  21 select[aria-label="Vật của Viễn"]=Ống thiếc: mật độ 733/18
  22 select[aria-label="Giờ của Viễn"]=6: mật độ 733/18
  23 select[aria-label="Vật của Yên"]=Bát: mật độ 733/18
  24 select[aria-label="Giờ của Yên"]=1: mật độ 733/18
  25 [name=duplicate]=Minh: mật độ 733/18
  27 [href="#ket"]: mật độ 436/7
  28 [data-choice=keep]: mật độ 584/9
  28 ket: mật độ 584/9
game5-390x844 · 130 bước · 1:142/13 54:145/14 130:179/4 · đỉnh 203/14 · 0 cảnh báo
meta-390x844 · 28 bước · 0:324/12 9:270/72 28:557/6 · đỉnh 591/72 · 31 cảnh báo
  0 mở trang: thiếu window.__density, dùng bản gốc src/shared/density.js
  0 mở trang: mật độ 324/12
  0 mo-dau: mật độ 324/12
  1 [href="#A"]: mật độ 436/7
  2 [name=fast]=4: mật độ 464/8
  3 [name=minute]=58: mật độ 483/9
  4 #shift=11: mật độ 413/9
  6 #desk .action[href="#bang"]: mật độ 304/12
  7 [href="#B"]: mật độ 497/11
  8 tải lại: thiếu window.__density, dùng bản gốc src/shared/density.js
  8 tải lại: mật độ 497/11
  9 [value=E6]: mật độ 270/72
  9 giua: mật độ 270/72
  11 #desk .action[href="#bang"]: mật độ 287/12
  12 [href="#C"]: mật độ 591/5
  13 select[aria-label="Vật của Kha"]=Ổ khoá hầm: mật độ 478/17
  14 select[aria-label="Giờ của Kha"]=5: mật độ 478/17
  15 select[aria-label="Vật của Minh"]=Chìa tháp: mật độ 478/17
  16 select[aria-label="Giờ của Minh"]=4: mật độ 478/17
  17 select[aria-label="Vật của Mộc"]=Máy ảnh: mật độ 478/17
  18 select[aria-label="Giờ của Mộc"]=2: mật độ 478/17
  19 select[aria-label="Vật của Sương"]=Thước triều: mật độ 478/17
  20 select[aria-label="Giờ của Sương"]=3: mật độ 478/17
  21 select[aria-label="Vật của Viễn"]=Ống thiếc: mật độ 478/17
  22 select[aria-label="Giờ của Viễn"]=6: mật độ 478/17
  23 select[aria-label="Vật của Yên"]=Bát: mật độ 478/17
  24 select[aria-label="Giờ của Yên"]=1: mật độ 478/17
  25 [name=duplicate]=Minh: mật độ 344/19
  27 [href="#ket"]: mật độ 436/7
  28 [data-choice=send]: mật độ 557/6
  28 ket: mật độ 557/6
12/12 lượt tới kết · 113 cảnh báo · 5145547 byte · 67.206 s
```
