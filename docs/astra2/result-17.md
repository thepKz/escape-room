# Vòng 17: lời chỉ việc trong Phòng Đèn, Tín Hiệu Cuối và Hải Đồ Đêm Bão

**Kết quả:** gate xanh, 216 kiểm thử đạt, 6 lượt E2E đến kết không cảnh báo. Lượt chơi chỉ dùng giao diện qua ít nhất 8 màn đầu của cả ba game, trên hai kích thước. Không kẹt sau khi sửa.

`git merge main` báo đã đồng bộ ở `aabe85f`. Không thay đổi Game 1, Game 4, meta, shared, script gate hay đáp án. Chạy Chrome 159.0.8154.107 qua Playwright; điện thoại là mô phỏng cảm ứng 390 × 844, không phải thiết bị thật.

## Lời trên 54 bảng

- **Game 3:** 15 máy, gồm lời chính, từng bước và lời đổi theo thao tác. T1 bắt đầu bằng “Đếm mũi nhọn, chạm hai nhóm.” Điều kiện số nằm ở dòng phụ. Danh sách giải thích kênh là số máy thu. Khi cần xoay, máy nhắc cộng hai số rồi chia đôi. Ví dụ lấy 600 và 612, không phải cặp của câu đố.
- **Game 5:** 12 màn chính và 10 màn ngoài khơi. Ghi tên ngay trên bản đồ, gồm S là Bậc Tây và T là Tháp. Câu chỉ việc thay đổi theo ô cần ghi. Ví dụ đo 90 độ và 80 mét để minh họa thứ tự ghi. Bản đồ giữ nguyên tâm khi đổi chiều cao.
- **Game 2:** 14 cơ chế và 3 bảng W3, W4, W6 của Hầm nước. Chỉ rõ thao tác, đổi nhãn dụng cụ và giải thích các từ như phao, van ngay trên bảng. Có ví dụ riêng, chẳng hạn Nước 8 và Muối 2 thì chỉnh về 6.
- **Kiểm tự động:** `tests/ux-voice-g235.test.mjs` kiểm lời chính, lời từng bước và các câu thay đổi theo trạng thái. Tối đa 18 từ; không dùng ký hiệu thay chữ; đối chiếu các thuật ngữ và mã điểm với lời giải thích tại bảng. Có ca âm tính cho câu cũ, ký hiệu, thuật ngữ đứng riêng và câu 19 từ. `scripts/gate.mjs` tự gom các tệp `.test.mjs` nên không cần sửa ngoài làn. `tests/label-consistency.test.mjs` đối chiếu điều kiện đo và nhãn giờ với dữ liệu gốc.

## Chơi lại và sửa chỗ kẹt

`node scripts/naive-player-g235.mjs`: chơi từ bến, chọn yên tĩnh, đọc mục tiêu, bấm, kéo và nhập qua giao diện. Tám màn đầu không đọc tệp đáp án, không nạp tiến độ, không dùng gợi ý tiết lộ lời giải. Lượt này tách biệt với E2E có dữ liệu kiểm chuẩn. Sau T8, kịch bản tiếp tục dùng các tầng gợi ý để kiểm phần còn lại.

| Chỗ kẹt | Cách nhận biết và sửa |
| --- | --- |
| Game 2, cân và bình nước | Lời mẫu dài cạnh phản hồi khi bấm sai. Đổi chữ trên quả cân, nói rõ bình cho và bình nhận, rút lời báo thừa thiếu. Chơi lại đủ 17 chốt tới cửa cuối. |
| Game 3, bánh chữ | Đọc thẻ P6 nhưng không có lựa chọn “Tờ 6”, chỉ có 06. Hiện cùng một cách viết, vẫn giữ mã nội bộ. Tách vòng chữ đang xoay để dễ đọc. |
| Game 3, băng và ảnh | Đường chơi cũ dựa vào gợi ý cuối. Nay đọc số ở mép, chiều không được đảo, giờ chuông và lỗ hai đĩa. Ghép ảnh bằng giờ và lỗ vào ra. Đóng đúng hộp quy tắc thay vì tìm nút của hộp gợi ý. Qua T1 đến T15. |
| Game 5, bậc và tháp | Kịch bản cũ nhận chữ B đầu tên Bậc Tây thành mã điểm. Đưa mã sát nghĩa, giữ tên thật trên hình kể cả khi đã đo. Tách nhãn phao khỏi chữ tháp. |
| Game 5, ô nhập và Chỉnh | Co cả khi bấm “Nhìn vào đâu” làm nút chạy khỏi ngón tay. Sau đó phát hiện bộ chọn CSS lồng sai, rồi bản đồ đổi cỡ giữa lúc chuyển ô. Chỉ thu khi nhập hoặc mở dụng cụ có ô nhập, giữ bố cục khi chuyển tới Chỉnh. |
| Game 5, đá trên đường ngắm | Mốc biến mất khi đổi tỉ lệ, phép đo có lúc trộn hai khung hình. Giữ các đá cần so ở màn 4, đo tâm tháp, phao và đá cùng một khung. Dùng khoảng cách tới đường ngắm, không mở gợi ý đáp án. Chơi lại đến nút Màn 9. |

## Kiểm tra cuối

| Lệnh | Kết quả |
| --- | --- |
| `npm test` | GATE XANH, 18 bước; cả hai trình chơi, kiểm đọc và giới thiệu đều đạt. |
| `node --test` với các tệp `.test.mjs` trong `tests` và `src` | 216 đạt, 0 lỗi. |
| `npm run build` | Vite 6.4.6, 165 mô-đun, 1,15 giây. |
| `node scripts/naive-player-g235.mjs` | 0 kẹt, 31,412 giây khi chạy riêng. Kết quả giống nhau ở 1366 × 768 và 390 × 844. |
| `npm run e2e -- game2 game3 game5` | 6 trên 6 lượt tới kết, 0 cảnh báo, 32,83 giây. Game 2: 190 và 182 bước; Game 3: 218 mỗi lượt; Game 5: 234 mỗi lượt, đủ 22 màn. Đỉnh 220 ký tự và 14 điều khiển, không nới ngưỡng. |
| `node tests/g235-mobile.mjs --r17` | 17, 15 và 22 bảng; 0 lỗi. Đo chiều cao SVG thực tế so với khung nhìn: 55,8% trước nhập, 30,8% khi nhập, trở về kích thước ban đầu khi rời ô. |

## Tám ảnh đã xem

- Phòng Đèn: [ống nước và núm](r17-g2-ong.png), [tên bờ và hai phao](r17-g2-phao.png).
- Tín Hiệu Cuối: [chọn sóng](r17-g3-song.png), [tờ và bánh chữ](r17-g3-banh.png), [hai đĩa](r17-g3-dia.png).
- Hải Đồ Đêm Bão: [đo từ bậc đến tháp](r17-g5-do.png), [mở ô nhập](r17-g5-nhap.png), [đường ngắm qua phao](r17-g5-phao.png).

Các chặng: `f70ee1f` Game 3, `5e337e5` Game 5, `7e2753d` Game 2, `37eb11c` luật lời, `62cf7ff` thao tác chạm, `f988e88` chơi bằng dữ kiện, `d8a130f` sửa giao diện và kiểm tỉ lệ, `7b7f5ec` ổn định chuyển ô và phép đo. Ảnh và báo cáo được commit riêng.
