# Vòng 5 · An toàn, hướng dẫn và trợ năng của Mật Thất Lam

Ngày 17/12/2026 · Nhánh `lane/astra-egg-2`. Bước 0: `git merge main` trả `Already up to date.` Không sửa meta, crossref, worker công khai hay cấu hình dự án. Không đẩy nhánh lên máy chủ.

**Kết quả:** 115/115 test Node đạt. Bot đi tới màn kết của cả năm game. Gate xanh, Vite dựng thành công. Cả năm trang game đã vào lại được khi tắt mạng sau khi tải trang với worker hoạt động. Ngân sách lớn nhất 50.045 B gzip, so với trần 90.000 B.

## Trải nghiệm chung

- `src/shared/safety.js`: S02 chỉ hiện lần đầu, kể cả mở thẳng URL game. Sau cảnh báo mới chạy bài tập; sau bài tập mới khởi động engine. Game 5 giờ dùng `main.js` thay vì đi thẳng tới `ui.js` và không còn gọi hàm dựng UI không tồn tại. Game 1 và 3 cũng đăng ký PWA.
- Một nút bàn tay “Tôi thấy không ổn” trên từng trang, di chuyển vào hộp thoại đang mở thay vì nhân bản. Trên màn hẹp, nút giữ tên truy cập và biểu tượng. Shift+H mở S22. Tắt tiếng tức thì bằng phương thức bổ sung `audio.hush()`, ngắt băng riêng ở G3, dừng đồng hồ ở G1/G2, xoá hiệu ứng đang chạy. Âm thanh nhớ lựa chọn qua `matthat-lam:audio`, độc lập với chế độ yên tĩnh. M ở bàn điều tra bật/tắt tiếng; Alt+L mở danh sách.
- `matthat-lam:prefs` dùng chung cho yên tĩnh, chữ 100/125/150%, giảm chuyển động và đã đọc cảnh báo. Đọc lại lựa chọn cũ khi chưa có giá trị chung. Ưu tiên giảm chuyển động khi hệ điều hành hoặc người chơi yêu cầu; cập nhật ngay cả lúc trang đang mở. Hiệu ứng hù và trình quản lý đọc lựa chọn lúc phát. Giữ chữ thay cho hiệu ứng mạnh, không bỏ manh mối. Test 1.000 lượt L3 kiểm không chạy hàm phát hiệu ứng, không phải phép đo mức âm bằng thiết bị.
- `data/shared/onboarding.json`, `src/shared/onboarding.js` và `practice.js`: chuỗi 6/5/4/4/4 bước, dự kiến 60 giây mỗi game, không cưỡng ép hết giờ. Kiểm `trigger` và `successEvent`, chỉ đúng vùng theo `highlightSelector`, đổi lời theo chuột/cảm ứng, giới thiệu cách dùng nút khi dùng phím hoặc sau 8 giây. Nút “Bỏ qua” ở phần đầu không cuộn; Esc cũng bỏ qua. Ghi riêng kết quả hoàn thành/bỏ qua theo game, không ghi đáp án tập vào ván thật. G1 nhắc một lần khi lần đầu dùng Đặt chồng hoặc Nối chỉ sau khi bỏ qua. G4 thử đọc dấu in; G5 đo giữa hai mốc rồi lưu phương vị.

## Trợ năng và hai chiều màn hình

Đối chiếu mục 7 của `docs/council/05-ux-audio.md` và các luồng liên quan trong `docs/user-flow.md`. Dùng phần tử tương tác gốc, Tab theo DOM, vòng tiêu điểm vàng viền tối, `dialog.showModal()`, chặn Tab/Shift+Tab ra ngoài và trả tiêu điểm khi đóng. Các thông báo và số đo dùng `role="status"` hoặc `aria-live="polite"`. Nút chọn có gạch chân hoặc viền kép; nhãn và hình dạng bổ sung cho màu.

| Trang | Điều chỉnh đã kiểm ở 390×844 và 844×390 | Đường thay cử chỉ |
|---|---|---|
| Trang chủ | Chữ và thông tin thẻ co dòng; chừa khoảng cuối trang cho nút bàn tay. | Liên kết và nút gốc. |
| G1 | Thu gọn nhãn Trọng điểm, thanh dưới và tiêu đề khi thấp; giới hạn cột, chừa vùng khuyết. Tên giấy đọc số điểm còn lại; chỉ bác bỏ nét đứt. | Alt+L, danh sách, chọn hai tờ, chọn dòng và nút phóng/thu. |
| G2 | Giữ tâm điểm chạm khi nâng tối thiểu lên 44×44; chỉnh hàng thuỷ triều, túi đồ ngang và vùng an toàn. Trạng thái khoá có viền đứt và nhãn. | Túi đồ: chọn vật rồi chọn đích; tìm vật bằng danh sách. |
| G3 | Khung theo chiều cao động, chừa mép, tiêu đề co được, vòng tiêu điểm không bị xoá. | Phím điều chỉnh, nút Chấm/Gạch, tín hiệu chữ và chọn hai đầu mạch có nhãn. |
| G4 | Sửa vùng an toàn bị ghi đè, tránh cột tiêu đề ép thanh hành động, dải phim cuộn riêng, màn đã xong có viền kép. | Chọn khung, nút phóng/thu, nút dịch lớp hoặc phím mũi tên. |
| G5 | Bỏ đổi thứ tự hiển thị ngược Tab, co ô nhập, tăng vùng chọn radio, vùng an toàn và `dvh`. Phân biệt luồng cũ/mới bằng nét đứt/liền cả chú giải lẫn bản đồ. | Chọn mốc từ ô chọn, nhập số, dịch bằng phím, nút phóng/thu và đặt lại. |

### Tương phản AA

`node --test tests/a11y-static.test.mjs` tính độ chói tương đối sRGB, so `(L sáng + 0,05)/(L tối + 0,05)` với ngưỡng 4,5:1 cho chữ thường. 17/17 cặp đạt. Bảng là mẫu nền đặc; không suy rộng sang mọi điểm trên ảnh hay lớp bán trong suốt.

| Khu vực | Chữ | Nền | Tương phản |
|---|---|---|---:|
| Chung | #e8f0ff | #071327 | 16.21:1 |
| Chung | #9fb3d6 | #122a50 | 6.72:1 |
| Chung | #5ad1ff | #0b1d3a | 9.59:1 |
| Chung | #ff7a8a | #0b1d3a | 6.72:1 |
| Chung | #6ee7b7 | #122a50 | 9.35:1 |
| Nút chính | #ffffff | #265fc9 | 5.89:1 |
| G1 | #f2ce88 | #071327 | 12.34:1 |
| G1 | #23252b | #f2e2c2 | 11.99:1 |
| G1 | #813824 | #f2e2c2 | 6.51:1 |
| G2 | #afc1d9 | #07111f | 10.33:1 |
| G2 | #081626 | #f6d59c | 12.94:1 |
| G3 | #bed1dc | #0c2136 | 10.37:1 |
| G3 | #f7edd4 | #071423 | 15.90:1 |
| G4 | #e8f0ff | #050d1c | 16.97:1 |
| G4 | #5ad1ff | #0d1830 | 10.08:1 |
| G5 | #ffd27a | #040a16 | 13.91:1 |
| G5 | #040a16 | #5ad1ff | 11.32:1 |

## Tải tài nguyên và cập nhật

- Ảnh nền chính cần ngay vẫn tải sớm. G1 trì hoãn mặt giấy ngoài vùng nhìn; G4 chỉ nạp ảnh dải phim sát khung cuộn. G2 chỉ lấy cảnh đang chơi; các ảnh phụ dùng `loading="lazy"` và giải mã không đồng bộ. Kiểm yêu cầu mạng ở trang chủ: nền chung và năm bìa, không tải ảnh trong màn chơi. G4 dọc giảm từ 18 xuống 9 yêu cầu ảnh ở lần quét này.
- `node scripts/budget.mjs` dựng bằng Vite trong bộ nhớ, không phụ thuộc `dist` cũ. Cộng gzip từng chunk một lần cho mỗi trang, gồm cả nhập tĩnh, động và phần chung. Tổng ảnh đo theo họ tên tệp trong `public/img` gồm bìa, ảnh vật phẩm, biến thể và nền riêng; đây không phải số byte tải ban đầu. G2 có nguồn cảnh tới 2.400 px để soi gần, chỉ tải một ảnh cảnh ban đầu. Không thêm ảnh mới. `tests/budget.test.mjs` được `scripts/gate.mjs` tự tìm trong bước unit tests; không sửa gate.
- `tests/sw.test.mjs` chạy chính `public/sw.js` với mạng và kho lưu mô phỏng: HTML/JSON ưu tiên mạng, khi mất mạng đọc bản mới nhất đã lưu; chunk đổi tên băm không bị bản cũ chặn. Đăng ký với `updateViaCache: 'none'` cho mã worker. Bản production đã thử điều hướng liên game với cùng lựa chọn và tải lại ngoại tuyến từng game. Giới hạn: worker hiện dùng cache-first cho ảnh tĩnh không băm. Khi thay nội dung cùng URL cần đổi tên ảnh hoặc phiên bản cache ở lần phát hành; không kiểm chứng tải ngoại tuyến tài nguyên chưa từng mở.

```text
game1: JS gzip 38471 / 90000 B · 40 ảnh, 4602281 B · cạnh dài nhất 1600 px
game2: JS gzip 40782 / 90000 B · 89 ảnh, 10955727 B · cạnh dài nhất 2400 px
game3: JS gzip 50045 / 90000 B · 21 ảnh, 2874606 B · cạnh dài nhất 1600 px
game4: JS gzip 35022 / 90000 B · 33 ảnh, 3536480 B · cạnh dài nhất 1240 px
game5: JS gzip 36420 / 90000 B · 30 ảnh, 3425414 B · cạnh dài nhất 1549 px
```

## Phạm vi chạy thực tế

`node tests/accessibility-browser.mjs` dùng Chromium, Playwright và axe-core ngoài phụ thuộc dự án (`NODE_PATH`, `CHROME_PATH` khi cần). G0 là trang chủ. Quét DOM các nút, liên kết, input, select, textarea, summary và role button đang hiển thị; kiểm tràn trang, S02, bước tập, bỏ qua, S22, cỡ chữ 150%, tải lại và tiêu điểm, kể cả hộp lồng ở G1/G2/G3/G5. axe chạy các luật WCAG 2 A/AA và 2.1 A/AA ở trang đầu sau hướng dẫn. Kiểm riêng các màn sau bằng bộ browser hiện có. Đây là mô phỏng Chromium, không phải chứng nhận mọi màn với thiết bị thật, VoiceOver/TalkBack hay toàn bộ 40 tiêu chí của tài liệu luồng.

Đã sửa bước UV bị chạm qua khi đổi bước trên cảm ứng, lệch tuỳ chọn cũ khi khôi phục G1 và thời gian chờ điều hướng quá ngắn khi chạy song song. Bộ G2 dùng `python tests/game2-browser.py <URL-game2>` với Playwright và Chromium headless; G1 dùng `node tests/game1-browser.mjs <URL-gốc>` và `GAME1_AXE`. G3/G4/G5 dùng `node tests/gameN-browser.mjs`. Kiểm tra thiết kế tĩnh có cảnh báo ảnh G4 do `data-src` được gán lúc khung đi vào vùng nhìn; đã kiểm lại dải phim trong trình duyệt.

```text
G0 844×390: 6 ảnh, 0 lỗi
G0 1366×768: 6 ảnh, 0 lỗi
G0 390×844: 6 ảnh, 0 lỗi
G1 844×390: 8 ảnh, 0 lỗi
G1 1366×768: 8 ảnh, 0 lỗi
G1 390×844: 8 ảnh, 0 lỗi
G2 844×390: 1 ảnh, 0 lỗi
G2 390×844: 1 ảnh, 0 lỗi
G2 1366×768: 1 ảnh, 0 lỗi
G3 844×390: 2 ảnh, 0 lỗi
G3 1366×768: 2 ảnh, 0 lỗi
G3 390×844: 2 ảnh, 0 lỗi
G4 844×390: 12 ảnh, 0 lỗi
G4 1366×768: 12 ảnh, 0 lỗi
G4 390×844: 9 ảnh, 0 lỗi
G5 844×390: 2 ảnh, 0 lỗi
G5 390×844: 2 ảnh, 0 lỗi
G5 1366×768: 2 ảnh, 0 lỗi
1366x768 · 1 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 95/100 · tải lại và xoá đạt
1366x768 · 0 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 100/100 · tải lại và xoá đạt
390x844 · 3 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 70/100 · tải lại và xoá đạt
PASS 1440x900 got-khuyet: 14/14, M06-M11, 91 min, reload, report, reset
PASS 390x844 khan-xo: 14/14, M06-M11, 91 min, reload, report, reset
ĐẠT 1366 · 135246789 · air và bản sao
ĐẠT 390 · 124375689 · seal và bản sao
1366x768: 12/12, kết A, tải lại và đặt lại thành công
390x844: 12/12, kết B, tải lại và đặt lại thành công
1366x768: 12/12, kết A, ba sự kiện, tải lại và đặt lại thành công
390x844: 12/12, kết B, ba sự kiện, tải lại và đặt lại thành công
G1 production: prefs + offline OK
G2 production: prefs + offline OK
G3 production: prefs + offline OK
G4 production: prefs + offline OK
G5 production: prefs + offline OK
Page errors []
```

### Bot thuần và kiểm thử tự động

`node --test tests/e2e-logic.test.mjs` dùng dữ liệu chơi thật, không đặt thẳng cờ thắng. Tổng bộ test Node bên dưới gồm test ngân sách, hướng dẫn, hiệu ứng, worker, trợ năng và test sẵn có.

```text
✔ G1 · mở chứng cứ, kiểm lớp, nối chỉ và ký đủ năm trọng điểm (5.8778ms)
✔ G2 · bốn tầng, mười bốn chốt, thoát bằng cửa thật (3.9819ms)
✔ G3 · đủ chín trạm, quyết định phát tin, phục hồi màn kết (2.6015ms)
✔ G4 · theo thứ tự mở khoá cuộn phim, hiện hai lựa chọn kết (8.6118ms)
✔ G5 · dựng các chặng, nộp mười hai phiếu và xem kết (3.6608ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 919.0379

ℹ tests 115
ℹ suites 0
ℹ pass 115
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2797.2949
```

### node scripts/gate.mjs

```text
DAT  hygiene 9798ms
DAT  unit tests 2473ms
DAT  data/game1/scripts/validate-board.mjs 108ms
DAT  data/game1/scripts/validate-game1.mjs 97ms
DAT  data/game2/scripts/validate-game2.mjs 250ms
DAT  data/game3/scripts/validate-game3.mjs 103ms
DAT  data/game4/scripts/validate-game4.mjs 251ms
DAT  data/game5/scripts/validate-game5.mjs 100ms
DAT  data/shared/scripts/validate-onboarding.mjs 87ms
DAT  data/shared/scripts/validate-scares.mjs 119ms
DAT  build 2772ms
GATE XANH
```

### npx vite build

```text
vite v6.4.6 building for production...
transforming...
✓ 113 modules transformed.
rendering chunks...
computing gzip size...
dist/game5.html                                                   0.89 kB │ gzip:  0.45 kB
dist/game4.html                                                   1.06 kB │ gzip:  0.47 kB
dist/game3.html                                                   1.08 kB │ gzip:  0.49 kB
dist/game2.html                                                   1.10 kB │ gzip:  0.48 kB
dist/index.html                                                   2.13 kB │ gzip:  0.97 kB
dist/game1.html                                                   3.12 kB │ gzip:  1.26 kB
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
dist/assets/pwa-gOXu08uJ.css                                      3.33 kB │ gzip:  1.23 kB
dist/assets/theme-lU0-QbUD.css                                    5.21 kB │ gzip:  1.47 kB
dist/assets/index-C16zCv0U.css                                    8.38 kB │ gzip:  2.45 kB
dist/assets/game5-Bl4Jnixc.css                                    9.02 kB │ gzip:  3.10 kB
dist/assets/game4-DrVGq-0g.css                                   12.76 kB │ gzip:  3.64 kB
dist/assets/game1-BiV7qkQ5.css                                   19.96 kB │ gzip:  5.85 kB
dist/assets/game3-BfCr7L6O.css                                   22.99 kB │ gzip:  6.78 kB
dist/assets/game2-BClwuGfy.css                                   24.91 kB │ gzip:  7.33 kB
dist/assets/assets-BIZWViQn.js                                    0.06 kB │ gzip:  0.08 kB
dist/assets/game5-D-tpIveX.js                                     1.69 kB │ gzip:  0.96 kB
dist/assets/index-kY_oQXnN.js                                     2.24 kB │ gzip:  1.29 kB
dist/assets/pwa-D7sUKHO_.js                                       4.96 kB │ gzip:  2.23 kB
dist/assets/scare-fx-B0lvIVch.js                                  6.70 kB │ gzip:  3.06 kB
dist/assets/scare-B6be_YF0.js                                     9.92 kB │ gzip:  4.42 kB
dist/assets/onboarding-B94cOWdF.js                               12.55 kB │ gzip:  4.30 kB
dist/assets/ui-BCYyJpEH.js                                       52.53 kB │ gzip: 21.37 kB
dist/assets/game4-DxCno3AZ.js                                    57.26 kB │ gzip: 20.93 kB
dist/assets/game2-BcS08pIe.js                                    68.01 kB │ gzip: 26.69 kB
dist/assets/game1-rJGEMIYG.js                                    74.83 kB │ gzip: 28.88 kB
dist/assets/game3-DpmAubBk.js                                    82.05 kB │ gzip: 40.37 kB
✓ built in 1.68s
```
