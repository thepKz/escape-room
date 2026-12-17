# Vòng 5 · Hồ sơ chung · lane/astra-egg

Ngày 17/12/2026. `git merge main` trước khi làm: `Already up to date.`

## Bàn giao

- Chạy `npm run dev`, mở `/meta.html` trên cùng máy chủ và cổng với năm trò chơi để đọc được các bản lưu. Đã thêm đầu vào `meta` trong `vite.config.js`. Không sửa trang chủ hay mã của trò 1–5. Nếu muốn dẫn từ trang chủ, làn phụ trách trang chủ có thể trỏ tới `./meta.html`.
- `data/meta/links.json`: 18 mối nối. Mỗi `from` và `to` chỉ rõ số trò và ID. `title` nhận diện dấu vết, `opens` mô tả phép đối chiếu mới. Cần đủ cả hai đầu. Các liên kết chỉ mở lời đối chiếu trên bảng chung, không cấp vật phẩm hoặc ghi ngược về trò khác.
- `src/shared/crossref.js`: `readGames()` đọc đúng hai khoá `matthat-lam:gameN:state`, `matthat-lam:gameN:progress` cho mỗi N qua `shared/storage.js`. `crossref(saves)` là hàm thuần. `progress` riêng lẻ chỉ phục vụ hiển thị, không chứng minh hoàn tất hay mở dấu vết. Bản lưu sai phiên bản không cấp chứng cứ. Đổi thẻ, tải lại hay xoá một nguồn sẽ đánh giá lại điều kiện.
- `data/meta/sources.json` chỉ có cấu trúc, không sao chép đáp án của năm trò vào gói trang. Trình kiểm so danh mục với dữ liệu và phiên bản các bộ máy, kiểm thứ tự phụ thuộc, phát hiện chu trình, ID sai, cặp trùng, trường lạ và các mẫu lộ đáp án. Kiểm văn bản là chặn theo mẫu, không thay cho đọc duyệt lời mới.
- `src/meta/`: bảng tiến độ, trình giải A/B/C, nhật ký, kết và báo cáo. `matthat-lam:meta:session` tách khỏi `matthat-lam:meta:journal`. JSON sao lưu duy nhất phần ghi chép riêng, không nhập tiến độ. Nhập gộp, bỏ trùng, kiểm trước khi ghi; không diễn giải HTML từ ghi chép. Cảnh báo khi không lưu được. Dùng `prefs.js`, `safety.js`, không thêm âm thanh hoặc cảnh giật mình.
- Chọn gửi bản đối chiếu về bến hoặc để bên sổ trực. Kết và báo cáo tải khi đủ điều kiện. Chia sẻ chỉ dùng các dòng cho phép, không chứa tên nhánh, lời giải, ghi chép hay ảnh cảnh kết. Thời gian là thời gian mở ngăn chưa giải khi trang hiện, làm tròn theo mười phút. Có chia sẻ hệ thống khi hỗ trợ, sao chép và PNG 1200 × 720 dựng tại máy.
- Tái dùng ảnh, phông và màu của bộ game. Prompt ảnh bình minh mới nằm ở `assets-src/manifest.d/meta-extra.json` cho Claude. Bản hiện tại dùng `shared-credits-bg.webp` nên không phụ thuộc việc sinh ảnh.

## Điều kiện đọc

| Trò | Chứng cứ | Hoàn tất để mở ngăn cuối |
|---|---|---|
| Hồ Sơ Lam Đảo | `opened` chứa ID điểm, không suy từ số tờ | 5 mục đã ký |
| Phòng Đèn | `flags['done:' + id] === true` | 14 chốt và `flags.won` |
| Tín Hiệu Cuối | `solved` theo điều kiện trước; `seenEndings` cho dấu vết riêng của một nhánh | 9 trạm và đã xem ít nhất một kết |
| Khung Hình Cuối | `answers[id].ok === true` và đủ màn trước | 12 màn |
| Hải Đồ Đêm Bão | `done[id] === true` và đủ màn trước | 12 màn |

## Quyết định nội dung và chứng minh

Dùng `docs/astra/bible.md`, dữ liệu chạy thật và thiết kế 4–5 khi khác ví dụ của hội đồng. Không đổi giờ tháp, không dựng thêm người lên đảo, không coi tàu đã chìm. Các mẩu ghi bổ sung là phép phục dựng của Hồ sơ chung, không sửa tình tiết trong từng trò.

- A cần 2 mối nối và một nguồn đồng bộ: `chuong-thu`, `tiep-diem` hoặc `ban-sao`. Bốn phút là độ lệch của giờ đỏ; mười một phút là khoảng 23:47–23:58 dùng cho Caesar, không phải sai số đồng hồ. Đồng thời kiểm giờ, độ lệch và độ dịch. Duyệt 93.600 tổ hợp, một nghiệm.
- B cần A, 6 mối nối và đủ ba nguồn: `hai-cham` hoặc `thang-ngoai`; `cuon-phu` hoặc `nut-noi`; `nhip` hoặc `lien-giay`. Vĩ tuyến, kinh tuyến và hiệu đèn dùng trên lưới phụ 8 × 8. Đủ ba mảnh có một ô, bỏ bất kỳ mảnh nào còn bốn ô.
- C cần B, 10 mối nối và cả năm trò đã khép. Đối chiếu sáu người, sáu vật và sáu phút 20:01–20:06 với phiếu in lại. Duyệt 518.400 lưới. Đủ năm nguồn chỉ một nghiệm; bỏ lần lượt từng nguồn còn 4, 2, 4, 4, 6 lưới. Không bắt buộc tìm dấu vết chỉ có ở một nhánh kết.
- Bot dựng trạng thái năm trò, thử 120 thứ tự với hai cấu hình (đọc đủ hoặc chỉ đi đường cần thiết, hai cặp nhánh kết khác nhau). Trò 2 được dựng đến ngay trước cửa rồi dùng bộ máy thật để chọn kết. Thử nhập sai, nhảy ngăn, thiếu từng đầu mối, mất dữ liệu sau khi giải và các nguồn dự phòng.

## Kết quả chạy

Ký hiệu trạng thái đầu dòng của Node và Vite được đổi thành chữ. Các thời lượng và tên gói giữ nguyên.

```text
> node data/meta/scripts/validate-meta.mjs
Đạt: 18 mối nối, 5 nguồn đúng ID, không vòng, không lộ đáp án.

> node --test tests/meta-crossref.test.mjs tests/meta-puzzles.test.mjs
ĐẠT Danh mục: đối chiếu từng nguồn, từ chối sai ID, vòng, trường thừa và lời giải (9.2836ms)
ĐẠT Chỉ đọc mười khoá; tiến độ tổng hợp, phiên cũ và dữ liệu hỏng không cấp chứng cứ (17.1897ms)
ĐẠT Cả hai đầu là bắt buộc, không sửa đầu vào, không mở bằng lần thử sai hoặc màn chưa tới (17.0006ms)
ĐẠT Nhật ký nhập gộp nguyên tử, chống trùng, từ chối dữ liệu tiến độ (0.6245ms)
ĐẠT Thẻ chia sẻ chỉ dùng danh sách cho phép, không có tên, nhánh, giờ, đáp án hoặc nội dung riêng (0.6061ms)
ĐẠT A: 93.600 bộ giờ và độ dịch, đúng một nghiệm, khớp đồng hồ và mốc trong dữ liệu gốc (1.2777ms)
ĐẠT B: một ô trong 64; bỏ bất kỳ mảnh nào còn ít nhất bốn ô (0.386ms)
ĐẠT C: duyệt 720 × 720 lưới, một nghiệm, thiếu bất kỳ trò nào đều đa nghiệm (0.338ms)
i Số lưới khi bỏ lần lượt từng nguồn: 4, 2, 4, 4, 6
ĐẠT Bot: cả 120 thứ tự, hai cặp kết khác nhau, phục hồi sau từng ngăn, không ngõ cụt (80.9438ms)
ĐẠT Đường dự phòng từng ngăn, chặn đoán tắt và thu hồi khi mất nguồn (4.6523ms)
i tests 10
i suites 0
i pass 10
i fail 0
i cancelled 0
i skipped 0
i todo 0
i duration_ms 791.6612
```

Trình duyệt dùng Playwright có sẵn trên máy, `CHROME_PATH` trỏ tới Chromium 1254. Không thêm phụ thuộc dự án. Hai kích thước đều chạy từ lần vào đầu tới báo cáo, kiểm không tràn ngang và bảo toàn mười khoá gốc. Giả lập API chia sẻ và bộ nhớ tạm để kiểm nội dung mà không gửi ra ngoài. Tệp JSON và PNG được tải thực. Tự rà soát ảnh chụp trong phiên, không dùng tác nhân phụ. Đã chuyển nút an toàn lên thanh đầu để không che bảng. Bộ dò tĩnh cảnh báo màu nút yên tĩnh trên nền giả định `#81878f`; thanh đầu thực tế có nền xanh đậm `#040a16ec` phía dưới nút.

```text
> node tests/meta-browser.mjs
390x844: bảng, an toàn, JSON, A/B/C, kết, tải lại, chia sẻ PNG, thu hồi và bảo toàn dữ liệu: đạt.
1366x768: bảng, an toàn, JSON, A/B/C, kết, tải lại, chia sẻ PNG, thu hồi và bảo toàn dữ liệu: đạt.

> node scripts/gate.mjs
DAT  hygiene 9930ms
DAT  unit tests 733ms
DAT  data/game1/scripts/validate-board.mjs 83ms
DAT  data/game1/scripts/validate-game1.mjs 84ms
DAT  data/game2/scripts/validate-game2.mjs 260ms
DAT  data/game3/scripts/validate-game3.mjs 86ms
DAT  data/game4/scripts/validate-game4.mjs 222ms
DAT  data/game5/scripts/validate-game5.mjs 293ms
DAT  data/meta/scripts/validate-meta.mjs 727ms
DAT  data/shared/scripts/validate-onboarding.mjs 346ms
DAT  data/shared/scripts/validate-scares.mjs 234ms
DAT  build 8968ms
GATE XANH

> npx vite build
vite v6.4.6 building for production...
transforming...
ĐẠT 120 modules transformed.
rendering chunks...
computing gzip size...
dist/game3.html                                                   0.85 kB │ gzip:  0.44 kB
dist/game5.html                                                   0.89 kB │ gzip:  0.45 kB
dist/game4.html                                                   0.90 kB │ gzip:  0.44 kB
dist/game2.html                                                   0.95 kB │ gzip:  0.45 kB
dist/meta.html                                                    1.27 kB │ gzip:  0.69 kB
dist/index.html                                                   2.16 kB │ gzip:  0.98 kB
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
dist/assets/game4-Ds7enDOQ.css                                   12.62 kB │ gzip:  3.58 kB
dist/assets/meta-B9opCwHN.css                                    15.45 kB │ gzip:  4.57 kB
dist/assets/game1-B5IvkVe3.css                                   18.95 kB │ gzip:  5.60 kB
dist/assets/game3-BJLGVH2N.css                                   22.89 kB │ gzip:  6.77 kB
dist/assets/game2-Cp3kAss2.css                                   24.60 kB │ gzip:  7.28 kB
dist/assets/pwa-H6w4JdXd.js                                       0.14 kB │ gzip:  0.13 kB
dist/assets/icons-4lhsy1Gt.js                                     1.22 kB │ gzip:  0.61 kB
dist/assets/index-DVZuqjna.js                                     2.27 kB │ gzip:  1.30 kB
dist/assets/safety-DhFhSwa0.js                                    3.44 kB │ gzip:  1.64 kB
dist/assets/finale-DWGxCfT-.js                                    3.64 kB │ gzip:  1.99 kB
dist/assets/audio-Bf2dTh0c.js                                     4.36 kB │ gzip:  1.87 kB
dist/assets/assets-AWSVvNcr.js                                   10.74 kB │ gzip:  4.91 kB
dist/assets/meta-5I5uYClM.js                                     27.80 kB │ gzip: 11.62 kB
dist/assets/game5-CL_a24IR.js                                    52.44 kB │ gzip: 21.36 kB
dist/assets/game4-CW81yn-V.js                                    56.76 kB │ gzip: 20.68 kB
dist/assets/game2-z1ZHp00i.js                                    68.14 kB │ gzip: 26.69 kB
dist/assets/game1-B_Zu5tKq.js                                    73.88 kB │ gzip: 28.48 kB
dist/assets/game3-CDljpOB-.js                                    81.50 kB │ gzip: 40.16 kB
ĐẠT built in 1.41s
```
