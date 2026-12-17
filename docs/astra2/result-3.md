# Vòng 3 · Hồ Sơ Lam Đảo

Nhánh `lane/astra-egg-2`. Bước đầu `git merge main`: `Already up to date.` Chỉ thay Game 1, dữ liệu vụ án, kiểm thử và tài liệu của làn. Không cần thay đổi mã dùng chung.

## Chơi và tiếp tục

Chạy `npm ci`, `npm run dev`, mở `game1.html` hoặc vào từ màn chính. Để xem bản đóng gói, chạy `npx vite build` rồi `npm run preview`. Không cần sao chép JSON vào thư mục public.

- Mở ảnh cửa kho hoặc tự xem bàn. Dùng **Hồ sơ** thay cho kéo/chụm. Chọn mặt giấy rồi chạm từng vị trí theo thứ tự thao tác. 14 tài liệu, 38 vị trí, 9 thao tác. **Xếp giấy** cho phép thả hai tờ lên nhau; **Đặt chồng** là đường thay thế không cần kéo.
- **Sổ bằng chứng** lưu nội dung và dữ kiện đã mở; `Ctrl+K` tìm không dấu trong toàn hồ sơ, không trích chữ ẩn của một kết quả chưa mở. Chạm mục về đúng tờ, mặt, vị trí. Có gạch dòng, ghi chú riêng từng tờ, nhật ký và bản chữ các khoảnh khắc đã gặp.
- Sáu phép chồng dùng dữ liệu vụ án. Thước đỏ dùng chung, ghim mốc tùy ý, không tự hút, tính cả đổi ngày. Kết quả kiểm lưu riêng với bản nháp nên dịch thử lại không phá phiếu đã ký.
- **Trọng điểm** mở phiếu đang xét. Chọn hai đầu trong **Nối chỉ** hoặc ghim từ tờ/sổ. Bốn nhóm cần bốn dây khác nhau. Chỉ “xác nhận” (`khớp`) đối xứng. Ý kiến thợ máy trong biên bản dùng chung nguồn với lời khai của Kha. Không chỉ đích danh dây đúng khi thử sai. Sau ba lượt nộp sai đủ dữ liệu, chờ 20 giây; vẫn đọc và sửa được.
- Ưu tiên brief vòng 3 so với bản thiết kế cũ: ký F1–F5 tuần tự, mỗi phiếu tối đa 20 điểm (4 × 4 + 4). Ba bậc gợi ý trừ thêm 1, 2, 3 điểm khi xác nhận mở. Phí chỉ tính một lần, không cản ký. `H` mở phần gợi ý, sau 120/240/420 giây không tiến triển hoặc xin sớm và chờ 20 giây. Có hướng dựng dây ở bậc cuối. Không tự nộp hộ.
- Ba lần rợn theo `whenAll`, mỗi lần một lượt. Âm thanh cần bật. Cài đặt có yên tĩnh và tạm dừng (`Shift+H`); vẫn đọc được nội dung khi tắt hiệu ứng. Sau phiếu cuối có kết nguyên văn và báo cáo năm phần. Có thể xem lại bàn và báo cáo.
- `game1:state` v2 lưu cả thao tác dở, cách căn, phiếu, ghim, ghi chú, bàn và chế độ yên tĩnh. `game1:progress` lưu `{done,total}` qua bộ lưu chung. Bản thử v1 không đủ bước/phiếu để chứng thực nên không tự nâng thành phiếu đã ký. Xoá tiến độ có xác nhận và chỉ đặt lại ván này, giữ tuỳ chọn yên tĩnh.

## Bằng chứng kiểm thử

`tests/game1-play.test.mjs` dùng lộ trình viết riêng trong `tests/game1-route.mjs`, không lấy đáp án từ hàm chấm. Có đường tối ưu không cần mở mọi vị trí, 1.000 lượt ghim ngẫu nhiên kiểm trần dưới 20, thử sai và khôi phục ở mọi tiền tố của 38 chuỗi, sai dây/đảo hướng/trùng nguồn, thử đủ 21 nấc, đồng hồ giả, ký lại sau chờ và lưu/khôi phục. Đây là kiểm tra các đường và điều kiện nêu trên, không phải vét cạn mọi tổ hợp toàn bàn.

```text
$ node --test tests/game1-*.test.mjs
✔ 14 tờ, point id duy nhất, action hợp lệ (1.6046ms)
✔ validateCase không lỗi; 5 trọng điểm có bằng chứng trỏ point tồn tại (1.458ms)
✔ scoreFocus: đáp án đúng đạt tối đa, tổng bằng scoring.max (1.0438ms)
✔ scoreFocus: bộ trống chấm 0, thiếu đủ nhóm và đáp án (1.1047ms)
✔ scoreFocus: dây đúng nhưng sai đáp án không có thưởng; đối xứng chỉ cho khớp (0.3932ms)
✔ ToolState: sai công cụ bị từ chối, đúng thì mở và phát chill (0.6921ms)
✔ shiftRange và clamp theo case.clocks (2.2702ms)
✔ mốc của vụ án: lệch -4 (0.6618ms)
✔ qua nửa đêm đổi ngày (0.2193ms)
✔ hai chiều nghịch đảo; giờ sai bị từ chối (0.8512ms)
✔ Bot tối ưu: chỉ mở chứng cứ cần thiết, ký tuần tự, 100/100 (9.5237ms)
✔ Bot ghim bừa: 1000 ván, ngay cả khi biết câu trả lời, dưới 20 điểm (75.0843ms)
✔ Không ngõ cụt: mọi tiền tố thao tác, kể cả thử sai, đều nối tiếp được sau reload (14.1624ms)
✔ Không được ký bằng bản chép, điểm đóng, dây đảo chiều, thiếu phép chồng hoặc phiếu trước (1.3149ms)
✔ Thước dùng chung không tự hút, dấu ghim giữ nguyên khi dịch lại; ba rợn chỉ phát khi đủ cặp (0.8761ms)
✔ Gợi ý có chờ, có phí; ba bậc mỗi phiếu vẫn tới báo cáo 70/100 (1.2056ms)
✔ Lưu/khôi phục qua storage thật với bộ nhớ giả: lớp dở, ghim, chữ, phiếu, xoá riêng game (2.4786ms)
ℹ tests 17
ℹ suites 0
ℹ pass 17
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 299.8151
```

`tests/game1-browser.mjs` chạy thêm trên bản `dist` qua Vite preview. Dùng Playwright Chromium có sẵn ngoài repo, không thay phụ thuộc dự án. Đặt `GAME1_PLAYWRIGHT` tới thư mục gói `playwright` nếu Node không tìm được gói tương ứng với trình duyệt đã cài. `GAME1_SHOTS` là đường dẫn ảnh ghép tuỳ chọn, `GAME1_AXE` là đường dẫn tuỳ chọn tới `axe.min.js`. Ba lượt thực hiện qua giao diện, gồm đóng/mở thẻ ở giữa chuỗi UV, tìm và nhảy về đúng mặt, nộp bằng dây, tải lại phiếu và báo cáo, xoá tiến độ. Đồng hồ giả cho các lượt dùng gợi ý. Đã thử bằng chuột, cảm ứng mô phỏng và kích hoạt nút bằng Enter; chưa thử trên điện thoại vật lý hoặc đo thời lượng chơi của người thật.

```text
$ node tests/game1-browser.mjs http://127.0.0.1:5194/
1366x768 · 1 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 95/100 · tải lại và xoá đạt
1366x768 · 0 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 100/100 · tải lại và xoá đạt
390x844 · 3 bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · 70/100 · tải lại và xoá đạt
```

[Ảnh đối chiếu 1366×768 và 390×844: mở bàn, đọc, UV, đồng hồ, kết](game1-play.webp) (có tiết lộ nội dung).

Kiểm thêm MIME ảnh trên bản đóng gói (không chỉ HTTP 200) và axe-core cho bàn mở đầu, tờ D02 và lớp UV trên cả hai kích thước: không gặp ảnh trả về HTML hay vi phạm serious/critical.

## Đầu ra cổng kiểm và đóng gói

```text
$ node scripts/gate.mjs
DAT  unit tests 415ms
DAT  data/game1/scripts/validate-board.mjs 69ms
DAT  data/game1/scripts/validate-game1.mjs 69ms
DAT  data/game2/scripts/validate-game2.mjs 185ms
DAT  data/game3/scripts/validate-game3.mjs 74ms
DAT  data/shared/scripts/validate-onboarding.mjs 74ms
DAT  data/shared/scripts/validate-scares.mjs 116ms
DAT  build 2290ms
GATE XANH
```

```text
$ npx vite build
vite v6.4.6 building for production...
transforming...
✓ 41 modules transformed.
rendering chunks...
computing gzip size...
dist/game3.html                                                   0.68 kB │ gzip:  0.37 kB
dist/game2.html                                                   0.70 kB │ gzip:  0.39 kB
dist/index.html                                                   1.58 kB │ gzip:  0.85 kB
dist/game1.html                                                   2.82 kB │ gzip:  1.18 kB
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
dist/assets/theme-BXwzHvhf.css                                    4.50 kB │ gzip:  1.22 kB
dist/assets/game3-Bp8umi1Q.css                                    6.66 kB │ gzip:  2.05 kB
dist/assets/index-DFnHOXGV.css                                    7.34 kB │ gzip:  2.13 kB
dist/assets/game2-Dx7kSpwo.css                                    8.55 kB │ gzip:  2.27 kB
dist/assets/game1-B5IvkVe3.css                                   18.95 kB │ gzip:  5.60 kB
dist/assets/storage-NKZ_ktNV.js                                   0.99 kB │ gzip:  0.52 kB
dist/assets/index-fFK_KrqU.js                                     1.60 kB │ gzip:  0.99 kB
dist/assets/icons-B5MhxpHD.js                                     4.64 kB │ gzip:  2.07 kB
dist/assets/game3-BvWB3eWI.js                                    16.66 kB │ gzip:  6.70 kB
dist/assets/game2-CsKEMx2C.js                                    19.30 kB │ gzip:  7.63 kB
dist/assets/game2-3YmeQ5iy.js                                    21.36 kB │ gzip:  8.56 kB
dist/assets/game1-B8tS2ySZ.js                                    73.89 kB │ gzip: 28.48 kB
✓ built in 691ms
```
