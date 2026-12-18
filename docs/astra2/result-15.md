# Vòng 15 · astra-egg-2 · 18/12/2026

**Gate xanh. Chrome thật: 0 kẹt ở hai cỡ, 6/6 lượt E2E tới kết, 0 cảnh báo.** Quét điện thoại riêng: 17 + 15 + 22 = 54 bảng, 0 lỗi. Đây là máy chơi theo quy tắc đọc giao diện, chưa phải thử nghiệm với người mới ngoài đời.

## Phạm vi và các chặng

`git merge main` ở mốc `55797b1` trả `Already up to date.` Không sửa Game 1, Game 4, meta, `src/shared` hoặc `data/shared`. Không cần tạo ảnh game mới. Giữ hiệu ứng đồ nội thất, nhịp hù và làm dịu máu. Game 5 dùng lại bàn có sẵn qua phần kết nối của Game 5.

- `f8bce63`: ảnh trước và kịch bản chụp.
- `da3bed9`: 14 chốt Phòng Đèn, 3 chốt Hầm nước; ống và núm cùng lấy từ một danh sách.
- `37c734d`, `fb7e3df`: T1–T15, cách đọc, chọn sóng trên màn hẹp, gọn bàn máy.
- `881a7e8`: hải đồ I (12 màn), hải đồ II (10 màn).
- `551637a`: kiểm nhãn, máy chơi và gate; xử lý trường hợp có hai cặp sóng.
- `bc58324`: kiểm tra điện thoại 54 bảng, phản hồi, khung máy và thời gian soi.
- `a6fc50d`: ảnh sau và hai tấm ghép.

## Chỗ kẹt và cách gỡ

| Điểm | Trước | Sau |
|---|---|---|
| Tủ ba số | Ống Giọt, Neo, Cá khác thứ tự núm. Hai số ở Cá đè nhau, không rõ lấy số nào. | Cùng thứ tự Neo, Cá, Giọt, cùng trục. Ghi Nước trên vạch liền, Muối dưới vạch chấm. Lấy Nước trừ Muối, có ví dụ khác đáp án. Sai thì nêu tên ống. |
| Máng dầu, trống, cân | Nhãn móc dài xuống dòng; dấu giấy vẽ lệch một răng so với số; không rõ A / 2 là gì. | Xếp hình móc trên chữ, chỉ độ hụt. Dấu tròn nằm dưới số thực, cả khi trượt. Giải thích khối lượng và phân biệt sai tổng, sai bên, sai độ chênh. |
| Thang, nhật ký, đèn, hầm | Dễ nhầm tiếng dội, ảnh gương, giờ hai máy, dấu và đích. | Câu việc, vùng soi, ví dụ và phản hồi khác nhau theo chốt. Ba bảng nước chỉ bình còn dư hoặc cột đang thiếu/thừa. |
| T1 | Nhãn Trái/Phải có dấu ba chấm, vạch sóng sát nhau. Lượt máy đầu sau khi sửa nhãn vẫn kẹt **cả hai cỡ**: `Hai cụm sóng: còn 2 khả năng`. | Giữ chạm/kéo, thêm Chọn cụm có tần số và số đỉnh. Nêu cách tra kênh bằng trung điểm trừ 4. Cả 616–628 và 634–646 thoả khoảng cách và số đỉnh, nhưng chỉ một cặp có kênh trong danh bạ. Không sửa đáp án. |
| T2, T3 và phần sau | Không rõ đọc bên nào, đặt ngắt ở đâu hoặc tính cặp chéo thế nào. | Nêu cách đổi bên, độ dài nghỉ, cách chép theo Bảng mã, ví dụ hai dây đảo thứ tự. Có chỉ dẫn riêng và vùng đọc cho cả 15 trạm, giữ chế độ từng bước. |
| Hải đồ | Số đo và phiếu độ/mét khác thứ tự, ký hiệu C chưa giải thích, giờ đỏ dễ lẫn giờ tháp, lỗi chung chung. | Độ trước mét; ghi rõ La bàn → Thật; đối chiếu tên và giờ từng sự kiện. Phản hồi theo ô sai, cả bản II. Chơi lại ở trong menu cài đặt. |

`tests/label-consistency.test.mjs` so tên và thứ tự của dữ liệu, lời dẫn và HTML ống/núm, kiểm hai trường hợp tên sai/đảo vị trí. Kiểm thêm cặp sóng duy nhất, thứ tự ổ dây, các trường phiếu đo, danh sách giờ và độ phủ chỉ dẫn. Không dùng bộ kiểm này thay cho thử chơi.

## Cách kiểm

- Sau khi build, `node scripts/naive-player-g235.mjs` mở trang chủ trong ngữ cảnh mới cho từng game và từng cỡ. Chọn Chơi yên tĩnh, vào theo tên trò và bỏ qua truyện. Không import dữ liệu game, không đọc lưu ván, khoá nội bộ hay dùng bộ chọn theo đáp án. Đọc chữ, nhãn, danh sách chọn, vòng sáng, hình học trên bảng; tính số và kiểm nghiệm duy nhất thay vì thử đáp án. Không cần mở gợi ý bậc 2 hoặc 3. Khi không thể tiếp tục, tua đồng hồ mô phỏng 20 giây, ghi lỗi và chữ trên màn. Chặn toàn lượt ở 90 giây. `scripts/gate.mjs` gọi ngay sau build.
- Máy chơi mới đi hết 4 phòng chính tới cửa ra, T1–T3 tới nút T4, ba phiếu đầu tới nút Màn 4. Không suy rộng kết quả 0 kẹt cho các tuyến khác. E2E riêng có dùng dữ liệu để đi hết trò chơi, kể cả Hầm nước, đài bờ và hải đồ II.
- `node tests/g235-mobile.mjs` dùng tuyến E2E trên Chrome 390×844. Kiểm chiều rộng, khung nút, vùng chạm tối thiểu 44 px của các điều khiển, số ống và núm, một nút chính, câu việc, ví dụ, vùng sáng còn ở 1,5 giây và hết ở 2,1 giây. Đã sửa phần nền vượt khung trạm, kim xoay vượt vỏ và rút gọn những trạng thái vượt mật độ. Không kiểm mọi tổ hợp nhập sai hay mức phóng chữ. Bộ dò kiểu dáng có cảnh báo về viền mô phỏng dụng cụ; không thay cấu tạo đồ vật chỉ để bỏ cảnh báo này.

## Ảnh

32 PNG, 8 điểm × 2 kích thước × trước/sau. Chụp bằng `node tests/g235-evidence.mjs before` trên bản trước và `node tests/g235-evidence.mjs after` trên bản sau. Đã ghép và xem bằng `scripts/contact.mjs`, sửa lại canh bút, khung đài và độ gọn của bàn. Tấm ghép sau: [390](r15-390.jpg), [1366](r15-1366.jpg).

| Điểm | 390×844 | 1366×768 |
|---|---|---|
| Game 2 / H1 | [trước](../evidence/r15-g2-390-H1-before.png) / [sau](../evidence/r15-g2-390-H1-after.png) | [trước](../evidence/r15-g2-1366-H1-before.png) / [sau](../evidence/r15-g2-1366-H1-after.png) |
| Game 2 / H2 | [trước](../evidence/r15-g2-390-H2-before.png) / [sau](../evidence/r15-g2-390-H2-after.png) | [trước](../evidence/r15-g2-1366-H2-before.png) / [sau](../evidence/r15-g2-1366-H2-after.png) |
| Game 2 / H3 | [trước](../evidence/r15-g2-390-H3-before.png) / [sau](../evidence/r15-g2-390-H3-after.png) | [trước](../evidence/r15-g2-1366-H3-before.png) / [sau](../evidence/r15-g2-1366-H3-after.png) |
| Game 3 / T1 | [trước](../evidence/r15-g3-390-T1-before.png) / [sau](../evidence/r15-g3-390-T1-after.png) | [trước](../evidence/r15-g3-1366-T1-before.png) / [sau](../evidence/r15-g3-1366-T1-after.png) |
| Game 3 / T2 | [trước](../evidence/r15-g3-390-T2-before.png) / [sau](../evidence/r15-g3-390-T2-after.png) | [trước](../evidence/r15-g3-1366-T2-before.png) / [sau](../evidence/r15-g3-1366-T2-after.png) |
| Game 3 / T3 | [trước](../evidence/r15-g3-390-T3-before.png) / [sau](../evidence/r15-g3-390-T3-after.png) | [trước](../evidence/r15-g3-1366-T3-before.png) / [sau](../evidence/r15-g3-1366-T3-after.png) |
| Game 5 / M1 | [trước](../evidence/r15-g5-390-M1-before.png) / [sau](../evidence/r15-g5-390-M1-after.png) | [trước](../evidence/r15-g5-1366-M1-before.png) / [sau](../evidence/r15-g5-1366-M1-after.png) |
| Game 5 / M2 | [trước](../evidence/r15-g5-390-M2-before.png) / [sau](../evidence/r15-g5-390-M2-after.png) | [trước](../evidence/r15-g5-1366-M2-before.png) / [sau](../evidence/r15-g5-1366-M2-after.png) |

## Đầu ra cuối

### npm test

```text
> escape-room@0.1.0 test
> node scripts/gate.mjs

DAT  hygiene 9149ms
DAT  unit tests 2780ms
DAT  data/game1/scripts/validate-board.mjs 65ms
DAT  data/game1/scripts/validate-case2.mjs 151ms
DAT  data/game1/scripts/validate-game1.mjs 59ms
DAT  data/game2/scripts/validate-game2.mjs 2547ms
DAT  data/game3/scripts/validate-game3.mjs 158ms
DAT  data/game4/scripts/validate-game4.mjs 74ms
DAT  data/game4/scripts/validate-shore.mjs 81ms
DAT  data/game5/scripts/validate-game5.mjs 73ms
DAT  data/game5/scripts/validate-offshore.mjs 71ms
DAT  data/meta/scripts/validate-meta.mjs 77ms
DAT  data/shared/scripts/validate-onboarding.mjs 59ms
DAT  data/shared/scripts/validate-scares.mjs 90ms
DAT  build 1977ms
DAT  naive-player-g235 10756ms
DAT  readability + onboarding 5441ms
GATE XANH
```

### npm run build (đầu và cuối log Vite)

```text
> escape-room@0.1.0 build
> vite build

vite v6.4.6 building for production...
transforming...
✓ 163 modules transformed.
rendering chunks...
computing gzip size...
...
dist/assets/game3-Byuosn3Z.js                                     92.84 kB │ gzip: 37.14 kB
dist/assets/game1-B89ndvQA.js                                    125.33 kB │ gzip: 45.42 kB
✓ built in 1.17s
```

### npm run e2e -- game2 game3 game5

```text
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs game2 game3 game5

Chrome 159.0.8154.107 · http://127.0.0.1:4818/
game2-1366x768 · 190 bước · 1:139/13 131:155/14 190:127/6 · đỉnh 212/14 · 0 cảnh báo
game2-390x844 · 182 bước · 1:149/13 130:155/13 182:129/6 · đỉnh 212/14 · 0 cảnh báo
game3-1366x768 · 218 bước · 1:212/14 86:215/14 129:181/11 · đỉnh 220/14 · 0 cảnh báo
game3-390x844 · 218 bước · 1:209/14 86:212/14 129:180/11 · đỉnh 217/14 · 0 cảnh báo
game5-1366x768 · phần hai 98 bước · 22/22
game5-1366x768 · 234 bước · 1:212/14 56:201/14 132:203/5 · đỉnh 218/14 · 0 cảnh báo
game5-390x844 · phần hai 98 bước · 22/22
game5-390x844 · 234 bước · 1:214/14 56:177/14 132:172/5 · đỉnh 218/14 · 0 cảnh báo
6/6 lượt tới kết · 0 cảnh báo · 3059712 byte · 33.398 s
```

### node scripts/naive-player-g235.mjs

```text
Chrome 159.0.8154.107
1366x768 / Phòng Đèn: 4 phòng, 14 chốt
390x844 / Phòng Đèn: 4 phòng, 14 chốt
1366x768 / Tín Hiệu Cuối: T1–T3
390x844 / Tín Hiệu Cuối: T1–T3
1366x768 / Hải Đồ Đêm Bão: màn 1–3
390x844 / Hải Đồ Đêm Bão: màn 1–3
0 kẹt / 11.445 s
```

### node tests/g235-mobile.mjs

```text
Game 2: 17/17 bảng, 182 bước
Game 3: 15/15 bảng, 218 bước
game5-390x844 · phần hai 98 bước · 22/22
Game 5: 22/22 bảng, 234 bước
390x844: 0 lỗi
```
