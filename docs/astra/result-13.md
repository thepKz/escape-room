# Vòng 13 · Gió lùa trong tháp và đài vô tuyến

Nhánh `lane/astra-egg`. Bước đầu `git merge main` đưa nhánh từ `ad6ea37` đến `4c70d79` bằng fast-forward. Không thêm ảnh, không sửa đáp án, dữ liệu chốt hay `src/shared`.

## Game 2 · Phòng Đèn

- Hầm máy: khe tủ sắt và nắp gỗ. Thang xoắn: cánh tủ dưới cầu thang và nắp hầm. Phòng nhật ký: cánh tủ quần áo, tuyết xám trên màn CRT, ngăn kéo trượt và bóng mờ sau rèm. Buồng đèn: cửa nhỏ, vệt phản chiếu trên kính. Hầm nước: ánh nước gợn ở cống và bóng tối trong vòm.
- Hiệu ứng lấy `layout.furniture` theo % của chính ảnh. Cánh cửa và ngăn kéo dùng phần ảnh cắt tại chỗ, không vẽ đồ vật mới. Một mảng hạt canvas nhỏ chỉ tồn tại trong lúc CRT nhiễu. Đã căn đèn và mưa theo ảnh `g2h-*`. Góc ảnh tối dần theo pha bão, giữ tối trong mắt bão.
- Lớp ảnh nằm dưới nút, không nhận con trỏ. Chạm phần trống của tủ, TV hoặc cửa sổ để đọc một trong ba câu ngắn trong nhật ký, không lặp ngay. Ngăn kéo trùng toàn bộ N1: chạm luôn vào chốt, không có nút mới đè lên nó. Câu nhận xét cho ngăn kéo chỉ dùng nếu vùng này không còn là chốt.
- `audio.creak` và `audio.tone` dùng cho gỗ, kim loại và kính. TV dùng `staticBurst` của Game 3 vì `noise` trong `src/shared/audio.js` là hàm nội bộ. Đề xuất API trong `shared-requests.md`.

## Game 3 · Tín Hiệu Cuối

- Khung nền bám cách cắt ảnh `center / cover` của đài. Bốn biến thể: ánh quét qua kính, bóng sau cửa, núm máy tự xoay nhẹ và đèn báo chớp lệch nhịp. Không xoay núm điều khiển thật, không sửa bản nháp. Cảnh sổ tay không có thiết bị phù hợp nên chỉ giữ góc tối.
- Đã nối ScareManager với M12 khi đảo mẩu T5 sang chiều ngược, M13 khi chốt đúng T2, M14 khi chốt bộ trộn T9 và M15 khi xác nhận kết. Tín hiệu 4.620 kHz là sự kiện theo kịch bản sau lọc, không thay số trên máy thu. Dùng các biến thể ánh sáng trên ảnh và ba tiếng vọng M13; không thu âm thoại mới hay thêm cú giật. Bản sao không kích lại sự kiện giải đố.

## Nhịp và khả năng tiếp cận

- Đếm giây chơi, không lấy phút bão. Im 8 phút đầu. Nhịp 90–150 giây là khoảng giữa các lần thử ở cảnh phù hợp, không phải tần suất L1. Các chuyển động vật lý và ánh sáng nền là L0. Bóng và đèn lệch nhịp là L1, CRT kèm tiếng xì là L2. Dành chỗ cho sự kiện truyện, bỏ nhịp bị giữ quá 90 giây, không phát dồn khi hết bận.
- L1 cách ít nhất 4 phút, không trong 90 giây trước L3; L2 cách ít nhất 6 phút, nhường 10 phút trước và 8 phút sau L3. Không thêm L3 ngoài M10 và M13. Lưu lịch riêng theo game và xoá khi chơi lại. Hoãn khi kéo, zoom, mở bảng hoặc nghe băng; chờ thả tay hơn 400 ms. Yên tĩnh và giảm chuyển động chặn lớp mới, kể cả khi đang chạy. Không thay nội dung tĩnh của câu đố.
- Mô phỏng 1.000 ván mỗi game. Kiểm trình duyệt riêng ở chế độ thường với đồng hồ tăng tốc, gồm bật giảm chuyển động giữa hiệu ứng, chạm sau zoom, vùng bấm N1 và mật độ. E2E của dự án chạy ở chế độ yên tĩnh. Đã trả ảnh tự sinh trong `docs/evidence` về trạng thái ban đầu.

## Đầu ra kiểm thử

Bỏ ký hiệu trạng thái đồ hoạ của Node và Vite, giữ nguyên các số đo. Tất cả lệnh trả mã 0.

```text
$ node --test tests/game2-furniture.test.mjs
Khung ảnh chứa trọn các vùng đồ vật; chỉ đọc đúng rect của phòng (0.6645ms)
Nhận xét chỉ trên phần trống, không chặn chốt, kể cả N1 trùng ngăn kéo (1.9372ms)
Đủ 8 phút mới phát; cách 90–150 giây, bỏ nhịp quá hạn, không xả dồn (3.4578ms)
Yên tĩnh và giảm chuyển động đều chặn cả hai game, kể cả lúc chuyển chế độ (6.4537ms)
Đài: M12–M15 đúng thao tác, một lần, chờ thả tay và bỏ sau 90 giây (1.2733ms)
1.000 ván mỗi game: nền không chen lịch truyện, L1/L2/L3 giữ khoảng cách (1965.7466ms)
tests 6
suites 0
pass 6
fail 0
cancelled 0
skipped 0
todo 0
duration_ms 2067.7265
```

```text
$ node tests/game2-furniture-browser.mjs
1366 · Game 2 · CRT, 7 chốt và nhận xét · đỉnh 113/13
1366 · Game 3 · vệt sáng, giảm chuyển động và yên tĩnh đạt
390 · Game 2 · CRT, 7 chốt và nhận xét · đỉnh 98/14
390 · Game 3 · vệt sáng, giảm chuyển động và yên tĩnh đạt
```

```text
$ node scripts/gate.mjs
DAT  hygiene 10271ms
DAT  unit tests 3531ms
DAT  data/game1/scripts/validate-board.mjs 76ms
DAT  data/game1/scripts/validate-case2.mjs 190ms
DAT  data/game1/scripts/validate-game1.mjs 71ms
DAT  data/game2/scripts/validate-game2.mjs 3749ms
DAT  data/game3/scripts/validate-game3.mjs 217ms
DAT  data/game4/scripts/validate-game4.mjs 87ms
DAT  data/game4/scripts/validate-shore.mjs 88ms
DAT  data/game5/scripts/validate-game5.mjs 87ms
DAT  data/game5/scripts/validate-offshore.mjs 93ms
DAT  data/meta/scripts/validate-meta.mjs 95ms
DAT  data/shared/scripts/validate-onboarding.mjs 72ms
DAT  data/shared/scripts/validate-scares.mjs 106ms
DAT  build 2628ms
GATE XANH
```

```text
$ npx vite build
vite v6.4.6 building for production...
transforming...
151 modules transformed.
rendering chunks...
computing gzip size...
dist/game5.html                                                    1.06 kB │ gzip:  0.49 kB
dist/game2.html                                                    1.18 kB │ gzip:  0.50 kB
dist/game4.html                                                    1.21 kB │ gzip:  0.49 kB
dist/game3.html                                                    1.31 kB │ gzip:  0.53 kB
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
dist/assets/ui-pEIVy3EJ.css                                        1.28 kB │ gzip:  0.50 kB
dist/assets/bench-D-hhV8M0.css                                     3.20 kB │ gzip:  1.16 kB
dist/assets/safety-gOXu08uJ.css                                    3.33 kB │ gzip:  1.23 kB
dist/assets/theme-lU0-QbUD.css                                     5.21 kB │ gzip:  1.47 kB
dist/assets/index-BOGTaMGW.css                                     9.09 kB │ gzip:  2.63 kB
dist/assets/game5-ChUNmCMP.css                                    11.20 kB │ gzip:  3.70 kB
dist/assets/game4-BFu5zljZ.css                                    17.03 kB │ gzip:  4.62 kB
dist/assets/meta-BHwjUiVn.css                                     17.46 kB │ gzip:  5.06 kB
dist/assets/game3-DtczDM7a.css                                    26.03 kB │ gzip:  7.66 kB
dist/assets/game1-76mQTdHK.css                                    27.12 kB │ gzip:  7.40 kB
dist/assets/game2-vKHi2wvZ.css                                    30.64 kB │ gzip:  8.84 kB
dist/assets/pwa-DvxYh8LQ.js                                        0.23 kB │ gzip:  0.20 kB
dist/assets/save-DIuNRxuR.js                                       0.25 kB │ gzip:  0.19 kB
dist/assets/game5-5MiETrJi.js                                      0.76 kB │ gzip:  0.49 kB
dist/assets/preload-helper-Ct5FWWRu.js                             1.23 kB │ gzip:  0.72 kB
dist/assets/density-CR4RAN2F.js                                    1.79 kB │ gzip:  0.93 kB
dist/assets/index-DiH8pFI2.js                                      2.81 kB │ gzip:  1.55 kB
dist/assets/finale-DNaFklT_.js                                     3.88 kB │ gzip:  2.11 kB
dist/assets/bench-CNYAn-k5.js                                      9.03 kB │ gzip:  4.07 kB
dist/assets/assets-CFx0Gii6.js                                     9.96 kB │ gzip:  4.46 kB
dist/assets/safety-CApgPN3a.js                                    11.20 kB │ gzip:  4.93 kB
dist/assets/onboarding-VFbWDG5c.js                                12.66 kB │ gzip:  4.34 kB
dist/assets/room-fx-DJb-7NuD.js                                   23.93 kB │ gzip: 15.11 kB
dist/assets/meta-BcnQgjFf.js                                      40.28 kB │ gzip: 16.04 kB
dist/assets/game4-KOtylG5r.js                                     74.49 kB │ gzip: 27.58 kB
dist/assets/ui-C-8ZFq2L.js                                        79.12 kB │ gzip: 31.68 kB
dist/assets/game2-MEy8Wyz_.js                                     85.32 kB │ gzip: 33.17 kB
dist/assets/game3-C2yA15yt.js                                     86.21 kB │ gzip: 34.47 kB
dist/assets/game1-Cf7L8NtA.js                                    118.98 kB │ gzip: 43.39 kB
built in 1.51s
```

```text
$ npm run e2e -- game2 game3
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs game2 game3

Chrome 159.0.8154.107 · http://127.0.0.1:4818/
game2-390x844 · 179 bước · 1:116/12 127:109/14 179:143/6 · đỉnh 200/14 · 0 cảnh báo
game2-1366x768 · 187 bước · 1:123/11 128:134/13 187:142/6 · đỉnh 218/14 · 0 cảnh báo
game3-1366x768 · 215 bước · 1:193/12 83:171/14 126:181/11 · đỉnh 217/14 · 0 cảnh báo
game3-390x844 · 215 bước · 1:173/12 83:151/14 126:180/11 · đỉnh 207/14 · 0 cảnh báo
4/4 lượt tới kết · 0 cảnh báo · 1468711 byte · 26.9 s
```
