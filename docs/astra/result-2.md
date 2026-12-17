# Vòng 2 · Phòng Đèn và bàn giao Tín Hiệu Cuối

Nhánh `lane/astra-egg`, nền `8abc787`. Bước đầu `git merge main` trả `Already up to date.` Không sửa `src/`, ảnh hay dữ liệu Game 3. Các địa danh, nhân vật và thiết bị trong truyện đều hư cấu.

## Phòng Đèn

- [Dữ liệu mặc định](../../data/game2/game2.js) chạy trực tiếp với `Game2Engine`: 4 phòng, 14 nút, 14 ổ, 26 vật và 4 công thức ghép. Hai kiểu nhập là số và vòng chữ/số, phục vụ năm cơ chế: số, hình, cơ khí, âm thanh và ánh sáng. Chuông có bản ghi từng ô; trống đèn có dải tĩnh. Cửa qua lại giữ nguyên sau H4, S3 và N4.
- Theo [thiết kế](game2-phong-den.md) và [bible](bible.md), tháp chỉ có một sự kiện kết thúc. Để đáp ứng hai kết trong brief, sau khi chạy đúng ba ảnh D3 người chơi **xoay chìa và chọn góc nhìn**: `got-khuyet` lần theo vết chân hoặc `khan-xo` nhìn dọc tay vịn. Cả hai dừng ở Bậc Tây, không tiết lộ chuyện ngoài ghềnh. Hai quyết định phát hay niêm lời riêng vẫn thuộc Game 3.
- Cả 25 vùng chạm dùng `rectStatus:'provisional'`, cần đo lại khi chốt ảnh. Bốn ảnh phòng và năm ảnh cận đều có trong `public/img`. Bảy pha bão chỉ là dữ liệu trình bày. Thời gian không tham gia bất kỳ điều kiện giải hay thắng nào, kể cả sau phút 90.
- [Đề xuất cho engine](engine-requests.md): chặn nộp ngoài ổ, giới hạn đi tắt, giữ bánh quay dở, nối đồng hồ và đọc cờ kết. Chưa chạy giao diện hoặc đồng hồ thực; kiểm chứng dưới đây là ở mức dữ liệu và engine.

## Đầu ra kiểm chứng

Node v24.18.0, chạy `node data/game2/scripts/validate-game2.mjs` từ gốc kho:

```text
Dữ liệu: 4 phòng, 25 điểm chạm, 14 nút, 42 gợi ý không chứa nguyên đáp án.
Chơi thử got-khuyet: 43 bước chính, tải lại sau mỗi lần ghép, win đúng một lần.
Chơi thử khan-xo: 43 bước chính + 14 lần nhập sai, tải lại sau mỗi lần ghép, win đúng một lần.
BFS → got-khuyet: ngắn nhất 43 bước, tới được từ cả 285 trạng thái chưa thắng.
BFS → khan-xo: ngắn nhất 43 bước, tới được từ cả 285 trạng thái chưa thắng.
BFS: 287 trạng thái, 0 ngõ cụt, dùng được 26/26 vật, tìm thấy 9 ảnh.
Song song: 4 chạc (H1 | H2; S1 | S2; N1 | N2; D1 | D2), 8 nhánh, tối đa 2 nút cùng lúc.
```

[Trình kiểm](../../data/game2/scripts/validate-game2.mjs) chạy hai lượt độc lập qua `dispatch` với bộ nhớ giả. Lượt thứ hai đổi thứ tự ở từng chạc, đảo thứ tự hai vật ghép và nhập sai từng ổ trước khi sửa, gồm lấy giờ đỏ làm giờ tàu, lắp cam từ đầu dải và cắt nguồn thay vì kéo màn.

**Cách đếm.** Một bước là một lần `tap`, `use`, `combine` hoặc `submitLock` trên ổ vừa mở. Đi qua cửa tính một lần chạm, không cho dịch chuyển thẳng bằng `goto`. Có thể bỏ hộp thoại rồi chọn thao tác khác. Khoá trạng thái gồm phòng, tập cờ, tập vật và ổ đang mở. Thứ tự túi, lịch sử cảnh, gợi ý và số lần sai không đổi điều kiện chơi nên không nhân thêm trạng thái. Phép ghép đối xứng chỉ cần duyệt một chiều.

**Không có ngõ cụt.** Sau BFS, lần ngược các cạnh từ từng kết riêng biệt; mọi trạng thái chưa thắng phải về được **cả hai** kết. Cách này bắt được cả chu trình chỉ đi qua lại giữa các phòng. Vật chỉ được tính khi `use` làm đổi trạng thái chơi hoặc ghép thật sự tạo vật. So tập nút chốt tiếp được với tiền đề của từng nút, kể cả trường hợp N3 và N2 cùng làm được sau N1.

**Kiểm thêm.** `node --test src/game2/engine.test.mjs tests/game1-case.test.mjs tests/game1-clocks.test.mjs` đạt 18/18, trong đó 8 kiểm thử engine. Bốn thử nghiệm làm hỏng dữ liệu riêng trong bộ nhớ đều bị bác: lộ mã có dấu cách, vật thừa, công thức làm mất dải đo, hai cửa cùng ghi một cờ kết.

## Tín Hiệu Cuối

[Bản đồ tích hợp T1–T9](game3-integration.md) ghi điều kiện mở, tham số, kết quả truyền giữa các câu, ảnh và hợp đồng mô-đun mới. `node data/game3/scripts/validate-game3.mjs` xác nhận 9 nghiệm duy nhất, 58 phút dự kiến, 3 gợi ý mỗi câu, 2 nhánh kết. Đã đối chiếu tên, loại, điều kiện và ảnh của cả 9 hàng với JSON và tệp ảnh.

Kiểm tra import cho thấy `main.js` chưa nạp được vì thiếu `dial.js`; `cipher.js` và `circuit.js` thiếu `logic.js`; `morse.js` cũng chưa có. `shell.js` và `reverse.js` nạp được, nhưng bàn đài hiện chỉ khai báo hai trạm mẫu và chưa có lựa chọn cuối. Kết quả kiểm JSON không đồng nghĩa với chín màn đã chạy trên trình duyệt.
