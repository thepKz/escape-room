# Vòng 10 · Băng thứ hai và Hầm nước

Nhánh `lane/astra-egg`, `git merge main` fast-forward từ `51c95c5` tới `bda4117`. Không push.

## A · Tín Hiệu Cuối

Sau khi chọn **Phát trọn băng** hoặc **Niêm đoạn riêng cho Yên**, chọn **Băng thứ hai** trên màn kết. Cuộn của biên phòng và phim tàu Mực được gửi về sau bão. Không phải lần truyền thứ hai của Sáo Nâu. Đèn tay đã rời Bậc Tây; việc bẻ lái lúc 23:54 không cho người trên đảo biết trước số phận Minh.

`data/game3/puzzles2.json` có ba mức gợi ý mỗi trạm. Validator duyệt tích các miền điều khiển thật, không tra đáp án khi thử. Mỗi trạm đúng một nghiệm; sau đó mới so với dữ liệu. Có lời giải dưới đây.

| Trạm | Số cấu hình | Lời giải |
| --- | ---: | --- |
| T10 D3 | 1.296 | Vệt phổ đi 2 3 4 5 4 3, một lần ngoặt, tổng 21. |
| T11 D4 | 729 | Lọc theo phần dư T10. Cuộn A đến F: 1 2 0 1 2 1. |
| T12 D4 | 200 | 173 xung trùng ba dấu cuối, kim thứ ba quay ngược. |
| T13 D4 | 140 | Đầu dưới ô 11, lùi 3, đọc xen hàng ra VVMOC7K. |
| T14 D5 | 1.215 | Xoay phải một nấc, đảo B, giao ở cột 5 hàng 6. |
| T15 D5 | 11.648 | Khớp hai lớp phim. Bắt đầu ô 8, trễ 5. Ba nhóm 3–1–2 cho DEN. |

Giữ phiên bản bản phát `cat-lam:1:1` cho meta, di trú bản cũ bằng cách khởi tạo `coast.version = 1`, `coast.solved = []`. Giữ nháp, gợi ý và thứ tự kết. Chỉ mở băng bờ khi có bản phát hợp lệ. Nhật ký, bản đồ và tiến độ 6 trạm phụ tách khỏi chỉ số 9/9 trang chủ. Từ bản đồ bờ có thể về bàn phát rồi mở lại cuộn đang làm.

Bot `tests/game3-coast.test.mjs` đi từ bản lưu cũ, thử sai, tải lại, đổi bản phát và kiểm tra dữ liệu hỏng. Đường đi trên trình duyệt gồm mở quy ước, ba gợi ý, thử sai ở mỗi trạm, tải lại, về bàn phát giữa chừng và kiểm hai nửa phim T15 thẳng hàng.

## B · Phòng Đèn

Sau H4, chọn lối trên trái ở Hầm máy, hoặc “Tìm vật” rồi **Hầm nước · tùy chọn**. Cầu thang trái luôn đưa về máy. Sáu nút có ba gợi ý mỗi nút. Bảy vật dùng riêng trong hầm. Cất đồ ở đây khi đi lên, không làm lẫn túi chính.

- W1, W2: nhặt ống cong, vòng da theo thứ tự bất kỳ. Ghép thành ống kín.
- W3: rút giữa các bình 8, 5, 3. Từ 800 qua 350, 323, 620, 602, 152, 143 tới 440. Lấy bầu nổi.
- W4: đặt bầu, vặn 2 1 3 2. Mỗi van góp một phần vào cột mình, hai phần sang phải, cho 6 5 5 8. Lấy sáp ong.
- W5, W6: lấy giấy dầu, ghép tờ sáp, dịch bốn thanh 1 2 4 2 nấc. Cột 1 1 4 1 3. Đáy hòm có hình bàn tay trái của Yên và ba nét chì thử độ cao tay vịn của Minh. Không thay đổi hai kết.

Đã ghi bốn prompt `g2s-ham-nuoc-a` đến `-d` trong `assets-src/manifest.d/lane1-extra.json`. Đồng bộ ảnh và chính manifest đó từ `main` tại `162d028`. Chọn A vì cầu thang đi vào trong, không thêm cửa ra biển hay một hải đăng khác. Đo theo ảnh 1600×1067, `rect` phần trăm từ trái, trên, rộng, cao: W1 (6,13,21,25), W2 (30,12,11,23), W3 (24,49,28,33), W4 (53,19,28,23), W5 (55,61,15,18), W6 (73,62,24,27), cầu thang (4,41,18,47). Đèn dầu (88,18). Dùng trực tiếp các vùng trong `data/game2/game2.js`.

`withWater` dùng trong game và validator; bản mặc định vẫn là danh mục bốn phòng cho meta. Giữ `v: 1` và tiến độ 14 chốt; thêm `extensionVersion: 1`. Khi lưu ở hầm, `scene` vẫn chỉ cửa bên Hầm máy, `subscene` đưa người chơi về đúng hầm khi tải lại. Bot kiểm bản cũ dở và đã thắng, ghép ngược, quay lại, chống phát lại vật đã tiêu.

`node data/game2/scripts/validate-game2.mjs`: BFS 4.503 trạng thái, 0 ngõ cụt, 33/33 vật hữu dụng. Từ mọi trạng thái trong 4.477 trạng thái chưa thắng đều tới được từng kết và vẫn có thể đi đủ hầm. Đường ngắn nhất 43 bước nếu bỏ qua, 56 nếu đi đủ, tính theo sự kiện engine. Ba ổ có một mã đích mỗi ổ trên 53, 256, 625 trạng thái máy; không đòi duy nhất đường rót nước.

## Kiểm tra cuối

`node scripts/gate.mjs` xanh cả 13 bước, gồm unit test, validator hai game, đối chiếu meta và build. `npx vite build` đạt. `npm run e2e -- game2 game3` trên Chrome 159, chế độ yên tĩnh: 4/4 lượt tới kết, 0 cảnh báo. Chạy từ thư mục tạm trỏ tới `scripts` và `dist` của nhánh để không ghi đè ảnh trong `docs/evidence`.

| Game | Khổ | Bước | Đỉnh ký tự | Đỉnh điều khiển |
| --- | --- | ---: | ---: | ---: |
| Phòng Đèn | 390×844 | 179 | 200 | 14 |
| Phòng Đèn | 1366×768 | 187 | 218 | 14 |
| Tín Hiệu Cuối | 390×844 | 215 | 207 | 14 |
| Tín Hiệu Cuối | 1366×768 | 215 | 217 | 14 |

Không ghi nhận đích chạm dưới 44 px trên tuyến cảm ứng. Đã thử tải lại khi đang thao tác từng ổ nước, cả hai lối kết tháp, hai lựa chọn công bố, giữ tiến độ trang chủ 14 chốt và 9 trạm. Đây là số thao tác kiểm thử, không phải số phút chơi của người thật.
