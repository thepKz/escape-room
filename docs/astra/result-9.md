# Vòng 9 · Game 2, Game 3 và Hồ sơ chung

**12/12 lượt tới kết trên Chrome, 1.596 bước.** Cả sáu lượt thuộc làn này không còn cảnh báo. `node scripts/gate.mjs` xanh 12/12, `npx vite build` đạt. **`npm run e2e` trả mã 1** vì còn bốn dòng lỗi ngoại tuyến trang chủ (MIME và chờ giao diện trên mỗi khổ). [Phiếu gửi làn chung](shared-requests.md).

Nhánh `lane/astra-egg`. Bước đầu `git merge main` tiến thẳng `380c31e` → `ce2132a`. Không đẩy nhánh, không sửa `src/shared`, `public/sw.js`, trò 1, 4, 5 hoặc kịch bản `tests/e2e`. Chạy trên Chrome 159.0.8154.107, 390×844 cảm ứng và 1366×768 chuột, phím. Ngưỡng giữ nguyên: 220 ký tự, 14 điều khiển, đích chạm 44 px.

## Trước và sau

Số cũ lấy từ [phiếu lỗi](../astra2/bugs-other-games.md) và [lượt vòng 8](../astra2/result-8.md). Phân biệt với lượt **sau khi gộp, trước khi sửa**: `main` đã có `import '../shared/density.js'` trong `src/meta/main.js` và đã thu gọn một số phần. Tuy nhiên `.thread` nằm trong ngăn đóng, nên cả hai lượt Hồ sơ hết hạn ở bước 0. Số 0 cảnh báo khi chưa có bước đo không phải kết quả đạt. Vòng 9 giữ import sẵn có, kiểm tra hàm gốc cả khi tải lại B, không cần kịch bản chèn bộ đo.

| Phần | Cảnh báo vòng 8 | Sau gộp, trước sửa | Cuối vòng 9 |
|---|---:|---:|---:|
| Game 2 | 10 | 10 | 0 |
| Game 3 | 37 | 37 | 0 |
| Hồ sơ chung | 62 | Hai lượt dừng trước khi đo | 0 |
| Ngoại tuyến | 4 | 4 | 4 |
| Lượt tới kết | 12/12 | 10/12 | 12/12 |

Mật độ ghi theo ký tự/điều khiển; từng cột là trước → sau. Mốc A và C sau sửa đo thêm qua `tests/meta-browser.mjs`; các mốc mở bảng, E6 và báo cáo dùng lượt e2e thật.

| Mốc | 390×844 | 1366×768 |
|---|---:|---:|
| Bảng Hồ sơ | 324/12 → 154/12 | 1117/31 → 174/13 |
| Mở A | 436/7 → 182/11 | 518/12 → 182/11 |
| B, chọn E6 | 270/72 → 145/8 | 575/75 → 154/10 |
| Mở C | 591/5 → 117/12 | 733/18 → 117/12 |
| Báo cáo | 557/6 → 159/12 | 584/9 → 146/11 |
| Game 3, xác nhận | 266/13 → 123/4 (niêm) | 254/13 → 108/4 (phát) |
| Game 2, đỉnh hai chỉ số toàn lượt | 209/14 → 200/14 | 224/14 → 218/14 |

## Sửa và kiểm hồi quy

- **Hồ sơ:** bìa, biểu tượng và số lớn trên bảng. Mỗi lần đọc một mối nối, tối đa sáu nút chọn nhanh, có hai liên kết nguồn. Điều kiện khóa, chỉ dẫn, gợi ý, biên bản, thẻ và nhật ký đều dùng ngăn đọc có phân trang, đóng bằng phím Escape hoặc nút. Nền sau hộp thoại không còn hiện. B dùng một lưới 64 ô, có tiêu điểm, mũi tên, Home/End, chọn bằng chạm hoặc cột/hàng. C nhập từng người, chuyển tới dòng tiếp, vẫn chọn lại được người cũ. Giữ nguyên đáp án, định dạng phiên và JSON.
- **Kiểm Hồ sơ:** `node --test tests/meta-*.test.mjs` đạt 17/17. `node tests/meta-browser.mjs` kiểm hai thẻ cùng kho, thêm/xóa/nhập, ghi chép dài, các trang mối nối và manh mối, lỗi nhập, cả hai kết, thẻ PNG và quyền riêng tư. Đã thấy phép thử xóa đồng thời có lúc đọc dữ liệu cũ giữa hai thẻ; đóng ngăn ngay sau khi xác nhận xóa, chờ kiểm đủ trạng thái cuối. Lượt cuối đạt. Chưa kết luận Web Locks bảo đảm đồng bộ `localStorage` trên mọi trình duyệt. Các trạng thái Hồ sơ đã đo kể cả bảng sau kết không vượt 200 ký tự và 14 điều khiển. Ngoại lệ ngoài làn: thông báo S02 từ kho trống, xem phiếu chung.
- **Game 3:** T1 tăng vùng trong suốt tại tám đỉnh từ tối thiểu 31,8×75,2 lên 57,2×75,2 px trên điện thoại. Chỗ giao nhau chọn tâm gần nhất khi chạm và thả. T2 thay 37 đích nhỏ (từ 4,8×70) bằng một dải 342,8×70 px nhận chạm và kéo, tính vị trí theo bề rộng thật của xung; còn thanh trượt cho phím. Hộp xác nhận che hẳn nội dung phía sau, giữ nút quay lại và lựa chọn. `node tests/game3-browser.mjs` đo đích, thử vùng giao, các xung kề nhau, kéo ngược, phím, Escape trả tiêu điểm và cả hai quyết định ở hai khổ.
- **Game 2:** khi đi cửa, đặt tiêu điểm vào tiêu đề phòng mới. Trước khi phụ đề làm ẩn vật đang được chọn, chuyển tiêu điểm khỏi túi về tiêu đề. Rút gọn lời giải H3, N3, giữ các mốc giờ và manh mối. `node tests/game2-game3-density.mjs` đi ba cửa bằng chạm hoặc Enter, tua mười phút khi đồng hồ đã chạy, xác nhận `.gentle[data-moment=M06]`, kiểm tiêu điểm và mật độ sau H3 và N3. Máy tính giảm 224/11 → 201/11 và 224/13 → 200/13; cả hai khổ hết bốn lần mất tiêu điểm mỗi khổ.
- **Ngoại tuyến:** `npm run e2e` gọi `tests/e2e/offline.mjs` ở cả hai khổ. Trang chủ có trong bộ nhớ đệm, nhưng worker trả HTML cho tệp mô-đun; Game 1 và lần thử lại đều đạt. Không bỏ qua lỗi hay đổi mã thoát.

## Ảnh tại ba mốc

Giữ 18 PNG (2.165.145 byte) của sáu lượt thuộc làn này trong `docs/evidence`. Đã kiểm kích thước từng ảnh theo khung nhìn. Tổng byte trong log là tổng 36 ảnh do lệnh đầy đủ sinh ra. Không đưa thay đổi ảnh của ba trò khác vào commit.

| Lượt | Mở | Giữa | Kết |
|---|---|---|---|
| game2-390x844 | [Mở](../evidence/game2-390x844-mo-dau.png) | [Giữa](../evidence/game2-390x844-giua.png) | [Kết](../evidence/game2-390x844-ket.png) |
| game2-1366x768 | [Mở](../evidence/game2-1366x768-mo-dau.png) | [Giữa](../evidence/game2-1366x768-giua.png) | [Kết](../evidence/game2-1366x768-ket.png) |
| game3-390x844 | [Mở](../evidence/game3-390x844-mo-dau.png) | [Giữa](../evidence/game3-390x844-giua.png) | [Kết](../evidence/game3-390x844-ket.png) |
| game3-1366x768 | [Mở](../evidence/game3-1366x768-mo-dau.png) | [Giữa](../evidence/game3-1366x768-giua.png) | [Kết](../evidence/game3-1366x768-ket.png) |
| meta-390x844 | [Mở](../evidence/meta-390x844-mo-dau.png) | [Giữa](../evidence/meta-390x844-giua.png) | [Kết](../evidence/meta-390x844-ket.png) |
| meta-1366x768 | [Mở](../evidence/meta-1366x768-mo-dau.png) | [Giữa](../evidence/meta-1366x768-giua.png) | [Kết](../evidence/meta-1366x768-ket.png) |

## Đầu ra

Chạy ở gốc kho, biến `CHROME` và `CHROME_PATH` cùng trỏ đến Chrome đã cài. Đầu ra kiểm thử giao diện dưới đây trích các mốc liên quan; lệnh e2e cuối, gate và build ghi đầy đủ.

```text
$ npm run e2e (sau gộp, trước sửa; trích)
game2-1366x768 · 106 bước · 1:123/11 47:134/13 106:142/6 · đỉnh 224/14 · 6 cảnh báo
game2-390x844 · 98 bước · 1:116/12 46:109/14 98:144/6 · đỉnh 209/14 · 4 cảnh báo
game3-1366x768 · 126 bước · 1:193/12 83:165/14 126:169/10 · đỉnh 254/14 · 1 cảnh báo
game3-390x844 · 126 bước · 1:173/12 83:145/14 126:168/10 · đỉnh 266/14 · 36 cảnh báo
meta-1366x768 · 0 bước ·  · đỉnh 0/0 · 0 cảnh báo
meta-390x844 · 0 bước ·  · đỉnh 0/0 · 0 cảnh báo
10/12 lượt tới kết · 51 cảnh báo · 4698508 byte · 98.256 s
meta-1366x768 locator.waitFor: Timeout 6500ms exceeded.
meta-390x844 locator.waitFor: Timeout 6500ms exceeded.

$ node tests/game2-game3-density.mjs
1366x768 H3-đã-giải 201/11 0
390x844 H3-đã-giải 180/12 0
1366x768 len-thang-xoan 136/12 0
390x844 len-thang-xoan 123/13 0
1366x768 len-phong-nhat-ky 142/13 0
390x844 len-phong-nhat-ky 117/14 0
1366x768 N3-đã-giải 200/13 0
390x844 N3-đã-giải 185/14 0
1366x768 len-buong-den 147/10 0
390x844 len-buong-den 125/11 0

$ node tests/game3-browser.mjs
1366 rect[data-key^="peak:"] [ 120.73947143554688, 158.75 ]
390 rect[data-key^="peak:"] [ 57.16108703613281, 75.15625 ]
390 .pulses[data-pick] [ 342.796875, 70 ]
1366 .pulses[data-pick] [ 723.53125, 70 ]
1366 air 108/4
1366 seal 123/4
ĐẠT 1366 · 135246789 · air và bản sao
390 seal 123/4
390 air 108/4
ĐẠT 390 · 124375689 · seal và bản sao

$ node tests/meta-browser.mjs
Hai thẻ: gộp tiến độ, giữ bản nháp, thêm/xoá/nhập đồng thời và xoá kho: đạt.
1366x768 ghi chép dài 179/5 0
390x844 ghi chép dài 179/5 0
1366x768 mối nối-1 161/12 0
390x844 mối nối-1 161/12 0
1366x768 A 182/11 0
390x844 A 182/11 0
1366x768 A-sai 200/11 0
390x844 A-sai 182/11 0
1366x768 C 117/12 0
390x844 C 117/12 0
1366x768 C-filled 166/12 0
390x844 C-filled 166/12 0
1366x768 full 167/14 0
1366x768: bảng, an toàn, JSON, A/B/C, kết, tải lại, chia sẻ PNG, thu hồi và bảo toàn dữ liệu: đạt.
390x844 full 154/12 0
390x844: bảng, an toàn, JSON, A/B/C, kết, tải lại, chia sẻ PNG, thu hồi và bảo toàn dữ liệu: đạt.

$ node scripts/gate.mjs
DAT  hygiene 11163ms
DAT  unit tests 3826ms
DAT  data/game1/scripts/validate-board.mjs 90ms
DAT  data/game1/scripts/validate-game1.mjs 94ms
DAT  data/game2/scripts/validate-game2.mjs 214ms
DAT  data/game3/scripts/validate-game3.mjs 82ms
DAT  data/game4/scripts/validate-game4.mjs 93ms
DAT  data/game5/scripts/validate-game5.mjs 94ms
DAT  data/meta/scripts/validate-meta.mjs 102ms
DAT  data/shared/scripts/validate-onboarding.mjs 114ms
DAT  data/shared/scripts/validate-scares.mjs 162ms
DAT  build 2924ms
GATE XANH

$ npx vite build
vite v6.4.6 building for production...
transforming...
✓ 128 modules transformed.
rendering chunks...
computing gzip size...
dist/game5.html                                                   1.06 kB │ gzip:  0.49 kB
dist/game4.html                                                   1.14 kB │ gzip:  0.48 kB
dist/game3.html                                                   1.16 kB │ gzip:  0.50 kB
dist/game2.html                                                   1.18 kB │ gzip:  0.50 kB
dist/meta.html                                                    1.49 kB │ gzip:  0.77 kB
dist/index.html                                                   2.53 kB │ gzip:  1.10 kB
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
dist/assets/index-BOGTaMGW.css                                    9.09 kB │ gzip:  2.63 kB
dist/assets/game5-BXmRMFA6.css                                   11.08 kB │ gzip:  3.66 kB
dist/assets/game4-y18mVrfP.css                                   16.77 kB │ gzip:  4.56 kB
dist/assets/meta-BHwjUiVn.css                                    17.46 kB │ gzip:  5.06 kB
dist/assets/game3-C94F6Lkt.css                                   20.28 kB │ gzip:  6.25 kB
dist/assets/game1-D-Agl2GD.css                                   23.19 kB │ gzip:  6.62 kB
dist/assets/game2-B6YNlCcd.css                                   25.50 kB │ gzip:  7.47 kB
dist/assets/assets-BIZWViQn.js                                    0.06 kB │ gzip:  0.08 kB
dist/assets/pwa-DvxYh8LQ.js                                       0.23 kB │ gzip:  0.20 kB
dist/assets/game5-B-2NQpVy.js                                     0.67 kB │ gzip:  0.43 kB
dist/assets/preload-helper-Ct5FWWRu.js                            1.23 kB │ gzip:  0.72 kB
dist/assets/index-BB8g_j2A.js                                     2.83 kB │ gzip:  1.56 kB
dist/assets/finale-CUQzDA3a.js                                    3.85 kB │ gzip:  2.10 kB
dist/assets/safety-B9GpAHNr.js                                    5.86 kB │ gzip:  2.61 kB
dist/assets/scare-fx-DVP4qXe5.js                                  7.08 kB │ gzip:  3.20 kB
dist/assets/scare-TPgUZAb5.js                                     9.91 kB │ gzip:  4.42 kB
dist/assets/onboarding-D0d0T5uN.js                               12.67 kB │ gzip:  4.35 kB
dist/assets/meta-CgDriydG.js                                     34.55 kB │ gzip: 13.99 kB
dist/assets/ui-e0b4QRFr.js                                       58.69 kB │ gzip: 23.46 kB
dist/assets/game4-Dnr3TqRz.js                                    62.51 kB │ gzip: 22.63 kB
dist/assets/game2-3AgV0-yY.js                                    71.83 kB │ gzip: 28.06 kB
dist/assets/game1-CALfml4w.js                                    81.06 kB │ gzip: 31.18 kB
dist/assets/game3-CLXGpeMX.js                                    87.83 kB │ gzip: 42.38 kB
✓ built in 1.68s

$ npm run e2e
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs

Chrome 159.0.8154.107 · http://127.0.0.1:4819/
Ngoại tuyến 1366: cache trang chủ=true, trang chủ=false, game1=true, thử lại=true
  Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html". Strict MIME type checking is enforced for module scripts per HTML spec.
  index.html: locator.waitFor: Timeout 6000ms exceeded.
Ngoại tuyến 390: cache trang chủ=true, trang chủ=false, game1=true, thử lại=true
  Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html". Strict MIME type checking is enforced for module scripts per HTML spec.
  index.html: locator.waitFor: Timeout 6000ms exceeded.
game1-1366x768 · 288 bước · 1:204/12 188:186/14 288:181/7 · đỉnh 204/14 · 0 cảnh báo
game1-390x844 · 288 bước · 1:155/12 188:137/14 288:181/7 · đỉnh 181/14 · 0 cảnh báo
game2-1366x768 · 106 bước · 1:123/11 47:134/13 106:143/6 · đỉnh 218/14 · 0 cảnh báo
game3-1366x768 · 126 bước · 1:193/12 83:165/14 126:169/10 · đỉnh 215/14 · 0 cảnh báo
game2-390x844 · 98 bước · 1:116/12 46:109/14 98:144/6 · đỉnh 200/14 · 0 cảnh báo
game3-390x844 · 126 bước · 1:173/12 83:145/14 126:168/10 · đỉnh 195/14 · 0 cảnh báo
game4-1366x768 · 124 bước · 1:178/14 53:175/12 124:167/5 · đỉnh 209/14 · 0 cảnh báo
game5-1366x768 · 130 bước · 1:140/13 54:162/14 130:209/4 · đỉnh 215/14 · 0 cảnh báo
game4-390x844 · 124 bước · 1:128/12 53:150/12 124:167/5 · đỉnh 191/14 · 0 cảnh báo
meta-1366x768 · 28 bước · 0:174/13 9:154/10 28:146/11 · đỉnh 183/13 · 0 cảnh báo
game5-390x844 · 130 bước · 1:142/13 54:145/14 130:179/4 · đỉnh 203/14 · 0 cảnh báo
meta-390x844 · 28 bước · 0:154/12 9:145/8 28:159/12 · đỉnh 183/12 · 0 cảnh báo
12/12 lượt tới kết · 4 cảnh báo · 5369674 byte · 121.86 s
```
