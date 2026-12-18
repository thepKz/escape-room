# Vòng 15 · astra-egg · 18/12/2026

**Gate xanh.** Chrome đi từ trang chủ đến F1 và hết M1, M2, M3, không kẹt ở 390×844 và 1366×768. E2E hoàn thành 6/6 lượt, 0 cảnh báo. Đây là kết quả mô phỏng, chưa phải thử nghiệm có người ngoài nhóm.

Bước 0: `git merge main` trả `Already up to date.` trên `lane/astra-egg` (mốc `55797b1`). Không sửa mã/dữ liệu Game 2, 3, 5. Các phần dùng lại của mission và bench nhận tùy chọn mới; phần hướng dẫn/định vị của cuộn hai chỉ bật khi Game 4 truyền hàm chẩn đoán. Không cần ảnh mới hay ảnh tạm: 11 cảnh dùng ảnh g1-photo có sẵn, có test kiểm file.

## Máy chơi và những chỗ kẹt

`scripts/naive-player.mjs` chạy Chrome qua Playwright trên bản Vite preview, 4 ngữ cảnh riêng từ trang chủ. Máy chọn trò bằng tên hiển thị, chọn yên tĩnh, đi qua truyện. Không lấy selector riêng của trò, không import dữ liệu/route hay xem storage. Chỉ xét chữ và điều khiển trong vùng nhìn, có kiểm điểm bấm không bị che. Xếp hạng theo viền sáng, nền nút, độ rộng và lời hướng dẫn. Chọn mục trong danh sách sau khi mở nó. Tự đọc số cạnh theo chiều mũi tên, tính chênh lệch hai giờ đang hiện, so mô tả ô kính với yêu cầu. Chỉ công nhận khi nhìn thấy chữ ký hoặc trạng thái xong từng màn.

Máy tính 5 giây mô phỏng cho lần nhìn không có việc mới hoặc lặp màn, cuộn tìm tiếp, 3 giây khi hỏi hướng dẫn. Đến 20 giây thì ghi màn kẹt, lịch sử thao tác, thoát khác 0. Có chặn 160 thao tác và 89 giây thực. Chạy `npx vite build` rồi `node scripts/naive-player.mjs`; đặt `TRACE=1` để in từng lượt nhìn. Gate gọi sau build. Cần Chrome thật (hoặc `CHROME_PATH`) và Playwright như e2e. Script chụp ảnh và e2e dùng selector để kiểm định, tách khỏi máy này.

| Giai đoạn | Màn và biểu hiện | Sửa và xác nhận |
|---|---|---|
| Trước | Điện thoại: đọc D06.a nhưng chạm nhầm nút Đọc ở thanh dưới, lặp danh mục. | Tách nhãn Hồ sơ khỏi Đọc, ưu tiên nền nút hành động thay cho viền điều hướng. |
| Trước | Cả hai cỡ: Vết giấy than dừng ở Mặt đặt lên trên / Lỗ trái / Lỗ phải. Kiểm hai lớp chỉ báo sai chung. | Nhắc răng sứt, đọc từ trái sang phải, chỉ ô cần chỉnh. Mẫu tùy chọn ghi theo đúng thứ tự điều khiển. |
| Trước | Cả hai cỡ: khay 0/5 hoặc 1/5; sau “Đọc thêm” vẫn chỉ thấy “Chạm ảnh chụp trước tiên”. Nhãn cạnh 01 và 1 dễ lẫn, vào khay lại đổi thành mã PA… | Dùng cùng số và mũi tên trong hai vùng, chỉ cả nhóm thay vì tô sẵn đáp án. Đọc ngược mảnh quay trái. |
| Chạy lại | Máy tính: sau cặp đầu, nút Nối hai dòng ra ngoài phần bảng đang thấy. | Giữ nút ở đáy bảng khi cuộn. Nêu cặp thiếu, chỉ cách gỡ khi đảo chiều. |
| Kiểm hướng dẫn | Phép giờ mở nhầm ô thử nằm trong Cách so, kéo cả bảng nguồn ra (đỉnh 838 ký tự). | Bỏ ô thử khỏi đích chính. E2E bấm thật qua hướng dẫn; đỉnh sau sửa 220 ký tự và 14 điều khiển. |

**Giới hạn:** máy chọn mở “Xem mẫu” ở bài đầu nếu có; đây là đường chơi có trợ giúp công khai, không chứng minh người mới tự suy luận được đáp án. Mẫu không tự điền, không tự ký. Số bước có thể chênh nhẹ do cuộn và thời điểm Chrome hiện hộp thoại. Mốc 20 giây là quy ước mô phỏng, không chờ thật.

## Các thay đổi khác

- Trên thanh “Bạn đang tìm”, chọn **Làm gì tiếp?** để đọc **Việc của bạn**, rồi **Nhìn vào đâu?** để mở vùng cần xem và đặt viền sáng. E2E kiểm tiêu đề, một nút chính của hướng dẫn, focus và vị trí đích trên cả 11 phiếu, 11 bảng nối, 16 phép so, 22 màn phòng ảnh và ba ngăn chung.
- Game 1: chỉ hành động tiếp theo thay nút kiểm quá sớm. Phản hồi theo trường sai, cặp chứng cứ, mặt lật, cột và giờ. Sau mỗi lần ký có một ảnh và 1–2 câu kể. Cuối mỗi hồ sơ hỏi “Bạn sẽ làm gì với sự thật này?”. Gửi riêng cho Yên hoặc phát cho cả bến thay một dòng kết, lưu riêng từng hồ sơ, mở lại bằng Lời kết, không đổi điểm. Không ép người chơi chờ.
- Game 4: cho thấy giờ máy và giờ chuông cùng lúc. Soi 3× để phân biệt ô kính và vũng nước ngay cả khi khó đọc ảnh. Sửa lỗi theo từng phép, giữ lý do bác mốc/vệt. Chuẩn hóa thứ tự Bờ, Mộc, Tháp theo ô nhập, tập trung vào ô sai trên cuộn hai.
- Hồ sơ chung: viền chỉ trò nên mở hoặc ngăn sẵn sàng, phân biệt lỗi đồng hồ, hàng, cột, tín hiệu, vật trùng, giờ trùng, lời khai và người ký. Trang chủ chỉ việc đầu tiên thay vì hỏi bắt đầu ở đâu.

### Nhịp Game 1

`tests/game1-turns.test.mjs` đi qua engine thật từ trạng thái trống đến mỗi lần ký. Mô hình: tìm và đọc một vị trí mới 15 giây, mỗi thao tác 4 giây, mỗi phép đối chiếu 35 giây, mỗi cặp 35 giây, mỗi trường kết luận 12 giây. Không cộng lại vị trí cũ. Test yêu cầu 300–480 giây giữa hai cảnh, kiểm ảnh, câu kể, lưu lại cả hai lựa chọn và 100 điểm. Đây là ước lượng theo khối lượng thao tác, không phải số đo thời gian của người thật.

```text
F1:368s F2:325s F3:306s F4:326s F5:391s
B1:445s B2:422s B3:368s B4:430s B5:465s B6:384s
```

## Tám cặp ảnh

Chụp từ cùng kịch bản `tests/r15-evidence.mjs before` (mốc `6942b64`) và `after` (mốc `85f35da`), sau build. Đã ghép bằng `node scripts/contact.mjs dist/phone.jpg 320 ...` và `node scripts/contact.mjs dist/desktop.jpg 540 ...`, tự xem cả trước, bản thử và bản chốt. Ảnh gốc ở `docs/evidence/`.

| Điểm | Trước | Sau | Điều thấy và đã sửa |
|---|---|---|---|
| 01 · Trang chủ 390 | [trước](../evidence/r15-before-01-home.png) | [sau](../evidence/r15-after-01-home.png) | Bản thử để riêng chữ “tích” ở dòng hai. Rút tiêu đề còn “Minh mất tích”. |
| 02 · Bàn 390 | [trước](../evidence/r15-before-02-desk.png) | [sau](../evidence/r15-after-02-desk.png) | Nút cũ trông như lời chú thích. Đổi thành Đọc lời Mộc, cùng màu tờ được chỉ. |
| 03 · Tờ 390 | [trước](../evidence/r15-before-03-reader.png) | [sau](../evidence/r15-after-03-reader.png) | Hai nút Đọc đã tách chức năng. Khi bấm trợ giúp trên máy tính, sửa cuộn giữa thành gần nhất để khe từ −2,8 thành 8 px. |
| 04 · Phiếu 1366 | [trước](../evidence/r15-before-04-focus.png) | [sau](../evidence/r15-after-04-focus.png) | Đọc D06.a trước khi có chứng cứ. |
| 05 · Nối 1366 | [trước](../evidence/r15-before-05-thread.png) | [sau](../evidence/r15-after-05-thread.png) | Khi chưa có hai dòng, ưu tiên Mở hồ sơ thay vì Về phiếu. |
| 06 · Phim 390 | [trước](../evidence/r15-before-06-film.png) | [sau](../evidence/r15-after-06-film.png) | Bản thử cắt hàng hai. Thu vùng xem và ghép công cụ cùng hàng lời dẫn, thấy cả năm mảnh, khay và nút kiểm. |
| 07 · Phim 1366 | [trước](../evidence/r15-before-07-film.png) | [sau](../evidence/r15-after-07-film.png) | Viền quanh nhóm và mũi tên cạnh số, không tô riêng mảnh đúng. |
| 08 · Hồ sơ chung 390 | [trước](../evidence/r15-before-08-meta.png) | [sau](../evidence/r15-after-08-meta.png) | Bảng trống có viền và chữ Chơi ở lối vào đầu tiên. |

Bộ dò tĩnh báo 6 mục: hai màu đen giả định trên trang chủ (Chrome đo tương phản tối thiểu 7,76 và 11,67 trên nền đặc), ảnh mở đầu gán `src` khi chạy, ảnh nền sát mép theo thiết kế và hai viền toast có từ trước. Không thấy ảnh hỏng khi kiểm Chrome. Không thay ngưỡng kiểm.

## Đầu ra kiểm cuối

### npm test

```text
> escape-room@0.1.0 test
> node scripts/gate.mjs

DAT  hygiene 10244ms
DAT  unit tests 2518ms
DAT  data/game1/scripts/validate-board.mjs 70ms
DAT  data/game1/scripts/validate-case2.mjs 238ms
DAT  data/game1/scripts/validate-game1.mjs 124ms
DAT  data/game2/scripts/validate-game2.mjs 3167ms
DAT  data/game3/scripts/validate-game3.mjs 177ms
DAT  data/game4/scripts/validate-game4.mjs 76ms
DAT  data/game4/scripts/validate-shore.mjs 89ms
DAT  data/game5/scripts/validate-game5.mjs 137ms
DAT  data/game5/scripts/validate-offshore.mjs 73ms
DAT  data/meta/scripts/validate-meta.mjs 86ms
DAT  data/shared/scripts/validate-onboarding.mjs 56ms
DAT  data/shared/scripts/validate-scares.mjs 81ms
DAT  build 2044ms
DAT  readability + onboarding 5965ms
DAT  naive-player 15238ms
GATE XANH
```

### Unit, chạy riêng cùng tập tệp

```text
ℹ tests 207
ℹ suites 0
ℹ pass 207
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2096.595
```

### npx vite build (trích, bỏ mã màu)

```text
vite v6.4.6 building for production...
✓ 162 modules transformed.
dist/assets/meta-DdVNhjKb.css                                     18.05 kB │ gzip:  5.21 kB
dist/assets/game4-Du0XkAIz.css                                    19.97 kB │ gzip:  5.33 kB
dist/assets/game1-q7bTuDj2.css                                    33.70 kB │ gzip:  8.99 kB
dist/assets/meta-BPzPng4P.js                                      42.52 kB │ gzip: 16.89 kB
dist/assets/game4-BlJqsjt1.js                                     77.63 kB │ gzip: 28.78 kB
dist/assets/game1-BRx34E2t.js                                    132.73 kB │ gzip: 48.07 kB
✓ built in 1.17s
```

### npm run e2e -- game1 game4 meta

```text
> escape-room@0.1.0 e2e
> node scripts/e2e.mjs game1 game4 meta

Chrome 159.0.8154.107 · http://127.0.0.1:4818/
game1-1366x768 · Bậc Tây 542 bước · 10 phép · 100/100 · 11/11
game1-1366x768 · 867 bước · 1:196/13 200:184/13 325:209/6 · đỉnh 220/14 · 0 cảnh báo
game1-390x844 · Bậc Tây 542 bước · 10 phép · 100/100 · 11/11
game1-390x844 · 867 bước · 1:189/13 200:177/13 325:209/6 · đỉnh 220/14 · 0 cảnh báo
game4-1366x768 · phần hai 91 bước · 22/22
game4-1366x768 · 235 bước · 1:206/14 63:174/12 144:153/6 · đỉnh 219/14 · 0 cảnh báo
Hồ sơ chung · dùng bản lưu mẫu cho trò ngoài lượt kiểm: 2, 3, 5
meta-1366x768 · 37 bước · 0:190/14 16:167/9 37:140/12 · đỉnh 205/14 · 0 cảnh báo
game4-390x844 · phần hai 91 bước · 22/22
game4-390x844 · 235 bước · 1:200/14 63:166/12 144:153/6 · đỉnh 211/14 · 0 cảnh báo
Hồ sơ chung · dùng bản lưu mẫu cho trò ngoài lượt kiểm: 2, 3, 5
meta-390x844 · 37 bước · 0:169/12 16:167/9 37:142/12 · đỉnh 197/14 · 0 cảnh báo
6/6 lượt tới kết · 0 cảnh báo · 2838888 byte · 58.862 s
```

### node scripts/naive-player.mjs

```text
Chrome 159.0.8154.107
1366x768 Khung Hình Cuối: M1, M2, M3 / 24 bước / 0 kẹt
390x844 Khung Hình Cuối: M1, M2, M3 / 24 bước / 0 kẹt
1366x768 Lam Đảo: F1 / 71 bước / 0 kẹt
390x844 Lam Đảo: F1 / 70 bước / 0 kẹt
12.816 s
```

### Commit theo chặng

```text
6942b64 Vòng 15: chốt tám mốc Chrome trước sửa
1bbcad3 Thử từ trang chủ trên Chrome bằng chữ, màu và vùng bấm trong khung nhìn
9f1205b Dẫn qua phiếu và phép so, kể 11 phát hiện, lưu người nhận lời kết
5bf23df Phòng ảnh: đọc cạnh, so chuông, soi ô kính và sửa sai theo từng phép
b4f3819 Đưa người mới vào Lam Đảo, đánh dấu lối đi và chỉ sai lệch trong ba ngăn
bcfc60f Chặn gate nếu người mới kẹt sau build Chrome
85f35da Tách mẫu tùy chọn, gọn khay phim và kiểm vùng sáng qua hai hồ sơ, hai cuộn, ba ngăn
06df207 Ghi lại tám mốc sau chỉnh trên Chrome điện thoại và máy tính
```
