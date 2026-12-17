# Vòng 11 · Giữ tiến độ sau cập nhật và nối hồ sơ mới

Nhánh `lane/astra-egg`, nền `ce09820`. Bước 0: `git merge main` trả `Already up to date.` Không push.

**Gate 13/13, 174/174 test, build đạt. Game 2, Game 3 và Hồ sơ chung: 6/6 lượt tới kết, không cảnh báo.** Chạy thêm cả bộ, không dùng bản lưu mẫu: 12/12 lượt tới kết nhưng mã thoát 1 do lỗi ngoại tuyến trang chủ trên hai khổ. Đã cập nhật [phiếu cho làn chung](shared-requests.md). Không sửa trang chủ, worker, Game 1, 4 hoặc 5.

## Khôi phục sau cập nhật

Hai tệp `tests/game2-save.test.mjs` và `tests/game3-save.test.mjs` dùng bản lưu v1 viết tay, có cả trường hợp hỏng. Tám test ban đầu đều thất bại trên mã trước sửa. Đã thêm một test nữa cho tình huống kẹt phòng. Cả chín đều đạt.

| Mục | Thay đổi và cách kiểm |
| --- | --- |
| 1 | Game 3 nhận `cat-lam:1:` của bản cũ hoặc `saveSchema: 1`. `contentVersion` theo dữ liệu, không quyết định có xoá save hay không. Kiểm cả nháp, ghim, gợi ý, hai kết, lược đồ lạ và tải lại. |
| 2 | `coast.revisions` lưu `revision` từng trạm. Bản thiếu số sửa đổi bắt đầu ở 1. Chỉ tăng số của trạm đổi nghĩa trong `puzzles2.json`. Lọc theo ID, điều kiện mở và miền nháp; giữ trạm đang xem nếu vẫn mở, kể cả khi phải giải lại. Đổi riêng `coast.version` không xoá băng. |
| 3 | Game 2 chỉ khởi tạo lại nếu sai lược đồ hoặc hỏng cấu trúc lõi. `pruneReferences` lọc riêng ID, cờ, vật trùng, bộ đếm, gợi ý, cảnh và nháp. Thử tải hai lần, giữ chốt và nháp chính. |
| 4 | `validExtension` chỉ nhận `subscene` từ cửa vào, đúng phiên bản, đủ chuỗi H4 và chưa thắng. Không tin `scene: 'ham-nuoc'` ghi thẳng. BFS dùng chính bản engine đã ghi thay vì nạp cảnh đang chạy như bản lưu, so lại từng trạng thái sau khi tải. |
| 5 | `validProgress` xét đủ `goal.after`, gỡ cờ phụ thuộc, chặn kết thiếu `data.win` hoặc có nhiều lựa chọn. Nếu không thể về từ phòng đang khoá thì quay về đầu, không mất vật đang ghép. Kiểm cả H2 đang chờ lắp, D3 chờ chọn và hai kết thật. |
| 6 | Đổi `extensionVersion` bỏ vật, dấu đặt vật, chốt, cảnh đã thấy, lượt sai, gợi ý và nháp phụ. Trở về cửa vào, giữ kết thắng hợp lệ. Bản trước khi có hầm vẫn ở phòng chính đang mở. |
| 7 | T11 đọc được cả dãy tín hiệu và mẫu sạch. T15 đọc số ô, phim, ảnh chồng và ô đầu. Kiểm HTML và DOM sau tải lại trong E2E, không thêm điều khiển. |

## Hồ sơ chung

Giữ 18 mối nối cũ, thêm 14, tổng 32. Bảng vẫn tính theo 5 phiếu Lam Đảo, 14 chốt, 9 trạm và hai tuyến 12 màn. Các phần phụ không phải điều kiện mới để mở kết. Test gỡ lần lượt từng đầu của 32 dây; không dùng bộ đếm tổng hợp thay chứng cứ. Không thay luật hay đáp án ba ngăn. A duyệt 93.600 bộ, B duyệt 64 ô, C duyệt 720 × 720 lưới, mỗi ngăn đúng một nghiệm. Bot thử cả 120 thứ tự với hai cặp kết.

| Nguồn | Đối chiếu |
| --- | --- |
| B09.c → T10, B04.a → T11, B10.b → T12 | Chỗ đứt câu trên hai thang giờ, cặp trắng từ hai boong, điều trạm bờ thấy so với kim dòng. |
| B14.b → T13, B08.c → T14, B15.a → T15 | Điện hỏi hướng, vị trí ngoài ghềnh, lần bẻ lái và tiếng trên phim. |
| W4 → T11, W5 → M6, W6 → T9 | Một nấc tác động nhiều cột, mặt giấy lấy dấu và tay vịn trong lời cuối. W3–W6 chỉ có hiệu lực sau khi xét cả W1 và W2. |
| B13.b → C6, T14 → C7 | Khoảng nghỉ đầu chu kỳ và vị trí đèn tay so với cọc cố định. |
| W3 → H6, B18.a → H9, B12.c → H10 | Ngưỡng nước, phân biệt hai đêm và kiểm tra khả năng ghé bậc. |

Đã đọc `docs/astra2/result-9.md` và `docs/astra2/result-10.md` ở cây làm việc làn 2. Dữ liệu cuộn và hải đồ thứ hai chưa nằm trên `main` tại bước gộp. `sources.json` giữ danh mục ID và tên trường của từng phiếu, không chứa đáp án. `validate-meta` tự so với `shore.json` và `offshore.json` khi có; trước khi gộp, đã chạy thêm với thư mục dữ liệu làn 2. Đã kiểm 20 phiếu mẫu bằng chính `checkShore` và `checkOffshore` ở cây đó. Lúc đọc, meta xét đủ tuyến chính và các phiếu liên tiếp đúng cấu trúc trong `campaign.solved` phiên bản 2; trò gốc vẫn chịu trách nhiệm chấm đáp án. Năm dây cần C/H chỉ hiện khi có chứng cứ của các bản mới đó.

`node tests/meta-browser.mjs` chạy hai khổ với bộ lưu đủ năm tuyến phụ, gồm đọc hết 32 trang mối nối trên mỗi khổ. Đỉnh riêng mối nối 208 ký tự / 12 điều khiển; toàn lượt 208/13 ở 390×844 và 208/14 ở 1366×768. Không có đích chạm nhỏ. Bộ dò giao diện trên ba tệp UI trả `[]`.

## Đầu ra kiểm tra

```text
$ node scripts/gate.mjs
DAT  hygiene 11503ms
DAT  unit tests 2149ms
DAT  data/game1/scripts/validate-board.mjs 86ms
DAT  data/game1/scripts/validate-case2.mjs 323ms
DAT  data/game1/scripts/validate-game1.mjs 79ms
DAT  data/game2/scripts/validate-game2.mjs 4475ms
DAT  data/game3/scripts/validate-game3.mjs 189ms
DAT  data/game4/scripts/validate-game4.mjs 85ms
DAT  data/game5/scripts/validate-game5.mjs 87ms
DAT  data/meta/scripts/validate-meta.mjs 109ms
DAT  data/shared/scripts/validate-onboarding.mjs 73ms
DAT  data/shared/scripts/validate-scares.mjs 102ms
DAT  build 2403ms
GATE XANH

$ node --test --test-reporter=tap (tất cả tệp .test.mjs dưới src và tests, trích cuối)
1..174
# tests 174
# suites 0
# pass 174
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1890.6622

$ node data/game2/scripts/validate-game2.mjs
Dữ liệu: 5 phòng, 33 điểm chạm, 20 nút, 60 gợi ý không chứa nguyên đáp án.
W3 · 53 trạng thái máy, một mã khớp.
W4 · 256 trạng thái máy, một mã khớp.
W6 · 625 trạng thái máy, một mã khớp.
Chơi thử got-khuyet: 43 bước chính, tải lại sau mỗi lần ghép, win đúng một lần.
Chơi thử khan-xo: 43 bước chính + 14 lần nhập sai, tải lại sau mỗi lần ghép, win đúng một lần.
BFS → got-khuyet: ngắn nhất 43 bước, đủ hầm 56 bước, tới được từ cả 4477 trạng thái chưa thắng.
BFS → khan-xo: ngắn nhất 43 bước, đủ hầm 56 bước, tới được từ cả 4477 trạng thái chưa thắng.
BFS: 4503 trạng thái, 0 ngõ cụt, dùng được 33/33 vật, tìm thấy 10 ảnh.
Song song: 4 chạc (H1 | H2; S1 | S2 | W1 | W2; N1 | N2; D1 | D2), 10 nhánh, tối đa 4 nút cùng lúc.

$ node data/meta/scripts/validate-meta.mjs ../escape-room-astra2/data
Đạt: 32 mối nối, 5 nguồn đúng ID, không vòng, không lộ đáp án.
Cuộn thứ hai: 10/10 phiếu đạt checkShore.
Hải đồ thứ hai: 10/10 phiếu đạt checkOffshore.

$ npx vite build
vite v6.4.6 building for production...
transforming...
✓ 136 modules transformed.
rendering chunks...
computing gzip size...
dist/game5.html                                                    1.06 kB │ gzip:  0.49 kB
dist/game4.html                                                    1.14 kB │ gzip:  0.48 kB
dist/game2.html                                                    1.18 kB │ gzip:  0.50 kB
dist/game3.html                                                    1.23 kB │ gzip:  0.52 kB
dist/assets/water-items-CTYLCZBJ.svg                               1.41 kB │ gzip:  0.60 kB
dist/meta.html                                                     1.57 kB │ gzip:  0.79 kB
dist/index.html                                                    2.53 kB │ gzip:  1.10 kB
dist/game1.html                                                    3.27 kB │ gzip:  1.32 kB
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
dist/assets/meta-BHwjUiVn.css                                     17.46 kB │ gzip:  5.06 kB
dist/assets/game3-B23HY6-H.css                                    23.22 kB │ gzip:  6.89 kB
dist/assets/game2-drF6tQOl.css                                    26.41 kB │ gzip:  7.68 kB
dist/assets/game1-76mQTdHK.css                                    27.12 kB │ gzip:  7.40 kB
dist/assets/assets-BIZWViQn.js                                     0.06 kB │ gzip:  0.08 kB
dist/assets/pwa-DvxYh8LQ.js                                        0.23 kB │ gzip:  0.20 kB
dist/assets/save-DIuNRxuR.js                                       0.25 kB │ gzip:  0.19 kB
dist/assets/game5-B7oUFoTm.js                                      0.67 kB │ gzip:  0.43 kB
dist/assets/preload-helper-Ct5FWWRu.js                             1.23 kB │ gzip:  0.72 kB
dist/assets/index-BaFc3_YE.js                                      2.83 kB │ gzip:  1.56 kB
dist/assets/finale-DJ4fqZvG.js                                     3.88 kB │ gzip:  2.12 kB
dist/assets/safety-y3-znoEE.js                                     5.86 kB │ gzip:  2.61 kB
dist/assets/scare-fx-uLVl0EUi.js                                   7.08 kB │ gzip:  3.20 kB
dist/assets/scare-CVpCitH6.js                                      9.91 kB │ gzip:  4.42 kB
dist/assets/onboarding-AQj4T2-A.js                                12.67 kB │ gzip:  4.35 kB
dist/assets/meta-DqiuIgqT.js                                      40.27 kB │ gzip: 16.06 kB
dist/assets/ui-COdHJMKQ.js                                        58.69 kB │ gzip: 23.46 kB
dist/assets/game4-Dt9N9K_c.js                                     62.51 kB │ gzip: 22.63 kB
dist/assets/game2-OX6fCP3B.js                                     81.06 kB │ gzip: 31.54 kB
dist/assets/game3-P91A8mF4.js                                    104.22 kB │ gzip: 48.59 kB
dist/assets/game1-BiXV4KH9.js                                    118.89 kB │ gzip: 43.37 kB
✓ built in 1.26s
```

## Trình duyệt

Chạy `npm run e2e` từ thư mục tạm có bản sao `package.json` và hai liên kết tới `scripts`, `dist` của nhánh để không ghi đè ảnh ở `docs/evidence`. Khi nêu đích cụ thể, chỉ nạp mẫu cho các trò không nằm trong lệnh, không ghi đè trò đã chơi. Game 2 và 3 đi qua giao diện thật, meta mở sổ dây và giải đủ ba ngăn. Một lượt chạy riêng trước đó hết thời gian chờ thao tác ở T4/T5; chạy lại không sửa mã hay tăng thời hạn.

```text
$ npm run e2e -- game2 game3 meta
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs game2 game3 meta

Chrome 159.0.8154.107 · http://127.0.0.1:4818/
game2-1366x768 · 187 bước · 1:123/11 128:134/13 187:142/6 · đỉnh 218/14 · 0 cảnh báo
game2-390x844 · 179 bước · 1:116/12 127:109/14 179:144/6 · đỉnh 200/14 · 0 cảnh báo
game3-1366x768 · 215 bước · 1:193/12 83:165/14 126:181/11 · đỉnh 217/14 · 0 cảnh báo
Hồ sơ chung · dùng bản lưu mẫu cho trò ngoài lượt kiểm: 1, 4, 5
meta-1366x768 · 31 bước · 0:174/13 12:154/10 31:157/12 · đỉnh 200/13 · 0 cảnh báo
game3-390x844 · 215 bước · 1:173/12 83:145/14 126:180/11 · đỉnh 207/14 · 0 cảnh báo
Hồ sơ chung · dùng bản lưu mẫu cho trò ngoài lượt kiểm: 1, 4, 5
meta-390x844 · 31 bước · 0:154/12 12:145/8 31:159/12 · đỉnh 202/12 · 0 cảnh báo
6/6 lượt tới kết · 0 cảnh báo · 2171238 byte · 33.67 s
```

Lệnh đầy đủ chơi thật cả năm trò, không nạp mẫu. Bốn cảnh báo là hai lỗi MIME và hai lần hết thời gian chờ ở trang chủ khi mất mạng lần đầu, đã ghi từ vòng 9. Game 1 ngoại tuyến và lượt thử lại trang chủ đều đạt. Không thay mã thoát.

```text
$ npm run e2e
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs

Chrome 159.0.8154.107 · http://127.0.0.1:4818/
Ngoại tuyến 390: cache trang chủ=true, trang chủ=false, game1=true, thử lại=true
  Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html". Strict MIME type checking is enforced for module scripts per HTML spec.
  index.html: locator.waitFor: Timeout 6000ms exceeded.
Ngoại tuyến 1366: cache trang chủ=true, trang chủ=false, game1=true, thử lại=true
  Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html". Strict MIME type checking is enforced for module scripts per HTML spec.
  index.html: locator.waitFor: Timeout 6000ms exceeded.
game1-1366x768 · Bậc Tây 495 bước · 10 phép · 100/100 · 11/11
game1-1366x768 · 785 bước · 1:204/13 190:186/14 290:191/8 · đỉnh 218/14 · 0 cảnh báo
game1-390x844 · Bậc Tây 495 bước · 10 phép · 100/100 · 11/11
game1-390x844 · 785 bước · 1:155/13 190:137/14 290:191/8 · đỉnh 218/14 · 0 cảnh báo
game2-1366x768 · 187 bước · 1:123/11 128:134/13 187:143/6 · đỉnh 218/14 · 0 cảnh báo
game2-390x844 · 179 bước · 1:116/12 127:109/14 179:144/6 · đỉnh 200/14 · 0 cảnh báo
game3-1366x768 · 215 bước · 1:193/12 83:165/14 126:181/11 · đỉnh 217/14 · 0 cảnh báo
game3-390x844 · 215 bước · 1:173/12 83:145/14 126:180/11 · đỉnh 207/14 · 0 cảnh báo
game4-1366x768 · 124 bước · 1:178/14 53:175/12 124:167/5 · đỉnh 209/14 · 0 cảnh báo
game5-1366x768 · 130 bước · 1:140/13 54:162/14 130:209/4 · đỉnh 215/14 · 0 cảnh báo
game4-390x844 · 124 bước · 1:128/12 53:150/12 124:167/5 · đỉnh 191/14 · 0 cảnh báo
meta-1366x768 · 31 bước · 0:174/13 12:154/10 31:157/12 · đỉnh 183/13 · 0 cảnh báo
game5-390x844 · 130 bước · 1:142/13 54:145/14 130:179/4 · đỉnh 203/14 · 0 cảnh báo
meta-390x844 · 31 bước · 0:154/12 12:145/8 31:159/12 · đỉnh 183/12 · 0 cảnh báo
12/12 lượt tới kết · 4 cảnh báo · 5372202 byte · 90.582 s
```
