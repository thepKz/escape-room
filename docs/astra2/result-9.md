# Vòng 9 · Hồ Sơ Bậc Tây

Nhánh `lane/astra-egg-2`. Bước đầu `git merge main` trả `Already up to date.` Không push.

## Cách vào và kết quả

Ký đủ năm phiếu Lam Đảo rồi chọn “Mở Bậc Tây” trên báo cáo. Có thể đổi hồ sơ bằng tên ở đầu bàn hoặc “Chọn hồ sơ” trong cài đặt. Hai thẻ có ảnh và tiến độ. Chưa ký đủ thì thẻ thứ hai bị khoá. Không có đường vòng qua URL.

- Bậc Tây có 18 tờ, 48 vị trí, 3 lời khai trên tàu, 6 trọng điểm D3–D5, 24 dây và 10 phép đối chiếu. Tuyến e2e riêng 495 bước, so với khoảng 288 bước cũ. Đây là số thao tác kiểm thử, không phải phép đo thời gian chơi của người thật.
- Cả hai khổ 390×844 và 1366×768 đi hết hai hồ sơ, tải lại và chuyển hồ sơ giữa chừng. Đỉnh đo trên tuyến là 218 ký tự và 14 điều khiển. Điểm Bậc Tây 100/100. Bốn phiếu đầu 16 điểm, hai phiếu cuối 18 điểm. Gợi ý trừ 1, 2, 3 điểm mỗi phiếu.
- `tests/game1-route2.mjs` giữ đường giải riêng, không lấy đáp án từ `focus.answer`. `tests/game1-play2.test.mjs` thử tải lại sau từng thao tác, 1.000 ván ghim bừa dưới 20 điểm, trả lời sai ba lần rồi sửa, dữ liệu v2 dở/đủ, xoá riêng, liên kết meta và bằng chứng hỏng.
- `data/game1/scripts/validate-case2.mjs` kiểm từng vị trí có mặt giấy, đủ nguồn, tập dây độc nhất theo quan hệ có hướng hoặc đối xứng, mọi lựa chọn từng ô (1.440 giá trị cho ô giờ). Duyệt 510 cách căn trên mười phép theo ràng buộc độc lập từ dữ liệu rồi cho bot ký lần lượt với khôi phục. Độc nhất trong mô hình dữ liệu; không coi chương trình là bộ hiểu lời khai tự nhiên.

## Đối chiếu cốt truyện (có lời giải)

| Phiếu | Kiểm tra |
| --- | --- |
| B1 · D3 | Lật liên than, lỗ 2 và 6. 88 kg trừ 8 kg bì, chia 20. Bẫy bốn suất: một suất máy, ba người qua cầu. |
| B2 · D3 | Hai cặp chuông và màn cho độ dời −4 phút. Bẫy 23:47: giờ đỏ mất tiếng là 23:43 tháp, trước màn kín. |
| B3 · D4 | Chiếu tiếp qua phao: đường cũ tới cột 2, mới tới cột 6 trên đá Răng Lược. Màn che ngọn cao, không cắt điện. |
| B4 · D4 | Bẫy 2–3–1: bắt đầu sau quãng tối dài thành 3–1–2. Căn cọc khía, phân biệt đèn đứng từ 23:48 và đèn tay rời bậc 23:52. Tàu bẻ theo lúc 23:54. |
| B5 · D5 | Áp mạn 23:57, vớt xong 23:58, tuột nan 23:59. Dù quay ngay, cần 24 phút thay vì 17 phút tới lúc khuất. Không ai ghé đảo. |
| B6 · D5 | Áo vá, nguồn pin, mã Vảy. Máy dự phòng gửi 00:12:56 ngày 15/11/1999, dấu cuối 00:13:02. Minh sống. Năm người ký lúc 02:00 chưa nghe băng. Không thay đổi sự thật về chữ ký hay lời riêng của Minh. |

## Lưu trữ và tích hợp

- Hai bộ `data/game1/cases/<id>/{case,board}.json` dùng chung `createGame`. Cặp JSON Lam Đảo ở đường dẫn cũ giữ cho trình kiểm meta, bộ kiểm và test cũ; validator so bằng nhau để tránh lệch bản.
- `game1:state` có `version: 3`, `active`, `cases['lam-dao']`, `cases['bac-tay']`. Mỗi hồ sơ có bàn, ghi chú, dở dang, phiếu, thời gian chờ, gợi ý và phép căn riêng. Duy trì `v: 2` và bản chiếu Lam Đảo ở gốc cho trình đọc meta cũ. Chỉ lấy trạng thái đã được engine kiểm khi xét mở khoá. Xoá Lam Đảo khoá lại Bậc Tây, không xoá tiến độ Bậc Tây.
- `game1:progress` cộng cả hai trên 11. Hai test cũ kiểm đúng mẫu số mới của trang chủ; `progress` nội bộ Lam Đảo vẫn trên 5. Đề xuất Hồ sơ chung tại [shared-requests.md](shared-requests.md). Không sửa meta, shared hay Game 2–5.
- Chờ Claude tạo `g1-portrait-luu` và `g1-portrait-ren` theo `assets-src/manifest.d/lane2-extra.json`. Trong `board.json`, `pending` chỉ ghi nhận ID, `portrait` dùng ảnh thật đã có `g1-photo-boat-bow` và `g1-photo-generator` theo vị trí làm việc, không gán mặt người trên đảo. Khi nhận ảnh, đổi `portrait` sang ID tương ứng và bỏ `pending`.

## Đầu ra kiểm tra

E2e chạy ở thư mục tạm nối đúng `scripts`, `tests`, `node_modules`, `dist` vừa build để ảnh tự xuất không ghi đè `docs/evidence` ngoài làn. Ba mốc ảnh của trình chạy chung giữ nguyên trên Lam Đảo. Bộ đếm và kiểm mật độ chạy tiếp qua Bậc Tây. Test trình duyệt cũ chạy trên Vite dev vì bộ đếm theo tên hàm `tick` không nhận diện tên đã rút gọn trong bản build; e2e chính chạy trên bản build.

### `node data/game1/scripts/validate-case2.mjs`

```text
Bậc Tây: 48 vị trí, 510 cách căn / 10 phép, mỗi phép 1 nghiệm. 6 phiếu duy nhất, 100/100.
```

### `node --test tests/game1-play2.test.mjs`

```text
✔ Bậc Tây: khôi phục mọi tiền tố, sáu phiếu, mười phép và 100 điểm (87.5496ms)
✔ Ghim bừa 1.000 ván dù biết kết luận vẫn dưới 20 (101.0149ms)
✔ Bốn suất, giờ đỏ và nhịp đọc sai đầu đều bị bác; sửa lại vẫn ký được (5.0439ms)
✔ Di trú v2 dở và đủ; khoá theo chữ ký thật, lưu riêng, gộp 11, giữ liên kết meta (56.9566ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 445.9397
```

### `node tests/game1-browser.mjs (Vite dev)`

```text
1366x768 · 1 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 95/100 · tải lại và xoá đạt
1366x768 · 0 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 100/100 · tải lại và xoá đạt
390x844 · 3 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 70/100 · tải lại và xoá đạt
```

### `node scripts/gate.mjs`

```text
DAT  hygiene 14953ms
DAT  unit tests 4410ms
DAT  data/game1/scripts/validate-board.mjs 405ms
DAT  data/game1/scripts/validate-case2.mjs 512ms
DAT  data/game1/scripts/validate-game1.mjs 227ms
DAT  data/game2/scripts/validate-game2.mjs 1963ms
DAT  data/game3/scripts/validate-game3.mjs 300ms
DAT  data/game4/scripts/validate-game4.mjs 186ms
DAT  data/game5/scripts/validate-game5.mjs 91ms
DAT  data/meta/scripts/validate-meta.mjs 105ms
DAT  data/shared/scripts/validate-onboarding.mjs 72ms
DAT  data/shared/scripts/validate-scares.mjs 108ms
DAT  build 2336ms
GATE XANH
```

### `npx vite build`

```text
vite v6.4.6 building for production...
transforming...
✓ 130 modules transformed.
rendering chunks...
computing gzip size...
dist/game5.html                                                    1.05 kB │ gzip:  0.48 kB
dist/game4.html                                                    1.14 kB │ gzip:  0.48 kB
dist/game3.html                                                    1.16 kB │ gzip:  0.50 kB
dist/game2.html                                                    1.18 kB │ gzip:  0.50 kB
dist/meta.html                                                     1.52 kB │ gzip:  0.78 kB
dist/index.html                                                    2.55 kB │ gzip:  1.10 kB
dist/game1.html                                                    3.27 kB │ gzip:  1.33 kB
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
dist/assets/safety-gOXu08uJ.css                                    3.33 kB │ gzip:  1.23 kB
dist/assets/theme-lU0-QbUD.css                                     5.21 kB │ gzip:  1.47 kB
dist/assets/index-BOGTaMGW.css                                     9.09 kB │ gzip:  2.63 kB
dist/assets/game5-BXmRMFA6.css                                    11.08 kB │ gzip:  3.66 kB
dist/assets/game4-y18mVrfP.css                                    16.77 kB │ gzip:  4.56 kB
dist/assets/meta-BKitRL2V.css                                     17.39 kB │ gzip:  5.06 kB
dist/assets/game3-B7G9oh4m.css                                    20.23 kB │ gzip:  6.23 kB
dist/assets/game2-B6YNlCcd.css                                    25.50 kB │ gzip:  7.47 kB
dist/assets/game1-76mQTdHK.css                                    27.12 kB │ gzip:  7.40 kB
dist/assets/assets-BIZWViQn.js                                     0.06 kB │ gzip:  0.08 kB
dist/assets/pwa-DvxYh8LQ.js                                        0.23 kB │ gzip:  0.20 kB
dist/assets/game5-B7oUFoTm.js                                      0.67 kB │ gzip:  0.43 kB
dist/assets/preload-helper-Ct5FWWRu.js                             1.23 kB │ gzip:  0.72 kB
dist/assets/index-BaFc3_YE.js                                      2.83 kB │ gzip:  1.56 kB
dist/assets/finale-CjsvRvim.js                                     4.01 kB │ gzip:  2.16 kB
dist/assets/safety-y3-znoEE.js                                     5.86 kB │ gzip:  2.61 kB
dist/assets/scare-fx-uLVl0EUi.js                                   7.08 kB │ gzip:  3.20 kB
dist/assets/scare-CVpCitH6.js                                      9.91 kB │ gzip:  4.42 kB
dist/assets/onboarding-AQj4T2-A.js                                12.67 kB │ gzip:  4.35 kB
dist/assets/meta-BGWL-Znm.js                                      32.12 kB │ gzip: 13.00 kB
dist/assets/ui-COdHJMKQ.js                                        58.69 kB │ gzip: 23.46 kB
dist/assets/game4-Dt9N9K_c.js                                     62.51 kB │ gzip: 22.63 kB
dist/assets/game2-DB3C702v.js                                     71.75 kB │ gzip: 28.04 kB
dist/assets/game3-CfUEhGw6.js                                     87.50 kB │ gzip: 42.22 kB
dist/assets/game1-BiXV4KH9.js                                    118.89 kB │ gzip: 43.37 kB
✓ built in 1.84s
```

### `npm run e2e -- game1`

```text
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs game1

Chrome 159.0.8154.107 · http://127.0.0.1:4818/
game1-1366x768 · Bậc Tây 495 bước · 10 phép · 100/100 · 11/11
game1-1366x768 · 785 bước · 1:204/13 190:186/14 290:191/8 · đỉnh 218/14 · 0 cảnh báo
game1-390x844 · Bậc Tây 495 bước · 10 phép · 100/100 · 11/11
game1-390x844 · 785 bước · 1:155/13 190:137/14 290:191/8 · đỉnh 218/14 · 0 cảnh báo
2/2 lượt tới kết · 0 cảnh báo · 1294688 byte · 79.846 s
```
