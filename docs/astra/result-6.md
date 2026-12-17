# Vòng 6 · Phòng Đèn và Tín Hiệu Cuối

17/12/2026 · `lane/astra-egg` · Mốc trước: `ff5f811`. Bước đầu `git merge main`: `Already up to date.`

**Đạt 62/62 phép đo sau sửa** ở 390×844 và 1366×768. Mỗi khung có tối đa 210 ký tự và 14 điều khiển, không có mục `smallTargets` hoặc tràn ngang. Không sửa bộ đo, mã dùng chung, trò 1, 4, 5 hay phần hồ sơ chung.

## Mật độ trước và sau

Mỗi ô là **ký tự / điều khiển** do `window.__density()` trả về. Chrome, cỡ chữ 100%, URL `?debug=density`, qua cảnh báo và màn tập, đợi phông chữ và hai khung hình. Đo ở trạng thái chơi mặc định, không tính nội dung người chơi chủ động mở như gợi ý, quy ước và nhật ký. Với ổ khóa, mở chính cơ chế đó rồi đo cả cửa sổ, không khoanh vùng hộp thoại.

`docs/ux-density-report.md` ghi mốc tham khảo 1366×768 là 140/15 cho Game 2 và 628/33 cho T1. Bảng dùng số đo lại cả hai phía với cùng kịch bản, không lấy hai mốc đó thay cho số đo thực. Trước sửa, phép đo nạp trực tiếp `/src/shared/density.js` vì hai điểm vào chưa nạp mô-đun. T1 bắt đầu ở lượt chưa đọc dẫn truyện. Game 2 dùng hành trang theo thứ tự giải của bộ máy; đo mỗi cảnh ở chốt đầu tiên của cảnh đó.

| Cảnh / cơ chế | 390×844 trước | 390×844 sau | 1366×768 trước | 1366×768 sau |
|---|---:|---:|---:|---:|
| Hầm máy | 116/14 | 116/12 | 123/13 | 123/11 |
| Thang xoắn | 111/17 | 115/13 | 142/16 | 128/12 |
| Phòng nhật ký | 105/19 | 109/14 | 153/18 | 134/13 |
| Buồng đèn | 112/19 | 117/11 | 212/20 | 139/10 |
| H1 | 278/27 | 87/14 | 268/26 | 87/14 |
| H2 | 349/23 | 111/8 | 356/22 | 111/8 |
| H3 | 344/22 | 108/6 | 357/21 | 108/6 |
| H4 | 371/26 | 170/11 | 379/25 | 170/11 |
| S1 | 390/47 | 123/8 | 404/46 | 123/8 |
| S2 | 357/35 | 109/10 | 392/34 | 109/10 |
| S3 | 294/25 | 84/6 | 357/24 | 84/6 |
| N1 | 396/27 | 192/9 | 427/26 | 192/9 |
| N2 | 296/27 | 72/7 | 348/26 | 72/7 |
| N3 | 446/32 | 122/10 | 515/32 | 122/10 |
| N4 | 361/37 | 117/12 | 444/38 | 117/12 |
| D1 | 411/25 | 106/6 | 494/26 | 106/6 |
| D2 | 462/31 | 139/12 | 539/33 | 139/12 |
| D3 | 412/33 | 151/14 | 489/35 | 151/14 |
| T1 | 407/25 | 173/12 | 745/34 | 193/12 |
| T2 | 460/38 | 143/14 | 743/50 | 163/14 |
| T3 | 529/23 | 123/12 | 599/27 | 143/12 |
| T4 | 381/18 | 177/14 | 700/28 | 197/14 |
| T5 | 474/24 | 145/14 | 765/33 | 165/14 |
| T6 | 314/12 | 173/14 | 788/26 | 193/14 |
| T7 | 622/18 | 185/12 | 724/22 | 205/12 |
| T8 | 404/20 | 155/13 | 863/38 | 175/13 |
| T9 | 262/30 | 159/11 | 630/42 | 179/11 |

Ngoài 54 phép đo đối chiếu, đo thêm 8 trạng thái sau sửa:

| Trạng thái | 390×844 | 1366×768 |
|---|---:|---:|
| S2 gạch tiếng dội | 90/14 | 90/14 |
| T7 tách lớp | 190/12 | 210/12 |
| Chọn bản phát | 143/10 | 163/10 |
| Kết phát trọn | 126/10 | 146/10 |

## Thay đổi chính

- **Phòng Đèn:** giữ ảnh cảnh làm trọng tâm. Thanh dưới có vật dùng nhanh; mở Túi đồ để xem mô tả, chọn hoặc kéo ghép. Âm thanh và lối về nằm trong Tạm dừng. Nút thông tin trên từng ổ chứa đề đầy đủ, ảnh cận cảnh nếu có và Đặt lại. S1 dùng sơ đồ 24 bậc cùng thanh trượt, S2 tách đánh dấu và gõ, N4 chỉ hiện nút ở nơi đang có dấu. Khi mở ổ, lớp điều khiển phía sau nhường chỗ cho hộp thoại.
- **Bản lưu và tương tác:** kiểm phiên bản, cảnh, ID vật và các bảng trạng thái; thay bản hỏng bằng ván mới, ghi lại tiến độ và bỏ nháp cũ. Xử lý điểm thiếu `useWith`. Ghép tại ổ dùng luôn vật tạo ra; ghép trong túi đưa tiêu điểm đến vật mới. Chỉ tạo một đồng hồ, chống chạm lặp 300 ms, trả tiêu điểm khi ẩn nút gợi ý, đặt `role="group"` cho túi. Mốc Safari trên iOS >= 15.5 ở `src/game2/README.md`.
- **Tín Hiệu Cuối:** một máy mỗi trạm. Bản đồ thay dãy chín nút. Nút thông tin mở đề, quy ước, phiếu và hướng dẫn; lời kể vẫn đọc được ở nhật ký, phiếu hoặc phần mở rộng. T1 ghim trực tiếp lên sóng bằng chạm, kéo hoặc mũi tên và Enter; danh bạ thu vào một danh sách chọn. T2–T9 dùng dải xung, cột ổ theo lượt, bánh mã, băng, trục giờ, đĩa, khung lọc theo giờ và ba thanh trộn. Giữ cách giải không cần âm thanh.
- **Âm thanh và dữ liệu:** chờ `resume()` và xác nhận `running`, hủy lượt phát muộn, ngắt nguồn và gain lúc dừng hoặc phát xong. Khi trang ẩn hoặc rời trang, dừng âm thanh; hủy bộ phát khi rời hẳn. Bàn phát và kết chỉ nghe tự động nếu người dùng vừa tương tác. Bắt con trỏ từ lúc nhấn, chuẩn hóa góc qua ±π, khôi phục trạm đã giải đến khi không còn thay đổi, mã hóa chuỗi dữ liệu trước khi dựng HTML.

## Kiểm chứng

- `node --test tests/game2-*.test.mjs tests/game3-*.test.mjs`: 39/39 đạt. Có kiểm bản lưu, khởi động hai lần, ghép, thiếu `useWith`, thứ tự khôi phục, góc kéo, ký tự HTML, khôi phục kết và vòng đời âm thanh.
- `node tests/game2-game3-density.mjs`: 62/62 đạt. Tự khởi chạy Vite. Đặt `CHROME` trỏ tới Chrome nếu không có Chromium đi kèm Playwright. Có thể đặt `SHOTS` làm thư mục ảnh ngoài kho.
- `uv run --no-project --with playwright python tests/game2-browser.py <URL-game2>` với Vite đang chạy: cả hai kích thước qua 14/14 chốt, hai kết khác nhau, M06–M11, 91 phút giả lập, tải lại, báo cáo, chơi lại. Kiểm thêm túi, tiêu điểm, chạm lặp, ghép tại ổ, các cảnh cận, bát úp và chọn kết.
- `node tests/game3-browser.mjs`: cả hai tuyến 124375689 và 135246789 qua T1–T9, hai kết và bản sao. Kiểm nội dung thông tin, kéo, bàn phím, dừng khi ẩn, không tự phát sau tải lại và mật độ trước lúc chốt. Thử thêm T5 ngang 844×390.
- `node scripts/gate.mjs`: GATE XANH, 12/12 bước. `npx vite build` chạy riêng thành công. `git diff --check` sạch.

Phạm vi trình duyệt: Chrome trên máy phát triển, mô phỏng cảm ứng cho 390×844. Chưa kiểm trên iPhone thật hoặc với trình đọc màn hình thật. Các bài trình duyệt dùng Playwright có sẵn bên ngoài kho; không thay đổi phụ thuộc dự án.
