# Vòng 6 · Hồ sơ, phòng phim và hải đồ

Ngày 17/12/2026 · `lane/astra-egg-2` · Bước 0: `git merge main` trả `Already up to date.` Mốc trước sửa: `ff5f811`.

**134/134 lượt đo đạt** trên 390×844 và 1366×768. Lớn nhất 214 ký tự (ô cuối G5-06 trên máy tính) và 14 điều khiển. Gate xanh, 131/131 test Node đạt. Vite dựng thành công. Không sửa `src/shared`, Game 2 hay Game 3.

## Mật độ trước và sau

Đơn vị mỗi ô: **ký tự / điều khiển**. Đo với Chrome, `?debug=density` và `window.__density()` sau khi tải phông và ổn định bố cục. Đặt đã đọc cảnh báo, đã qua hướng dẫn; không mở ngăn chi tiết, công cụ phụ, gợi ý hay báo cáo. Dùng bản lưu tạo bằng logic game đến đúng màn, không bỏ khoá bằng CSS hay sửa bộ đo. Game 1 mở đủ 38 điểm trước khi đo các phiếu. Bàn và dải phim là vùng chọn bằng mũi tên, hỗ trợ chạm và kéo.

`docs/ux-density-report.md` nêu các mốc 1366×768 lần lượt 1642/27, 336/55, 513/30. Cột trước dưới đây là **đo lại** trên cùng trình duyệt và cùng kịch bản với cột sau, không lấy số báo cáo thay cho kết quả chạy. Trước sửa, kịch bản nạp `src/shared/density.js` từ máy chủ Vite vì ba trang chưa nạp mô-đun này. Sau sửa, cả ba điểm vào nạp trực tiếp.

| Game · màn | 390 trước | 390 sau | 1366 trước | 1366 sau |
|---|---:|---:|---:|---:|
| 1 · Cùng một phút không? | 1106/24 | 155/12 | 1412/28 | 204/12 |
| 1 · Bàn | 885/22 | 129/13 | 605/25 | 138/13 |
| 1 · F1 | 1219/28 | 139/14 | 1602/32 | 188/14 |
| 1 · F2 | 1270/28 | 137/14 | 1643/32 | 186/14 |
| 1 · F3 | 1288/28 | 139/14 | 1680/32 | 188/14 |
| 1 · F4 | 1242/29 | 133/14 | 1637/32 | 182/14 |
| 1 · F5 | 1322/29 | 134/14 | 1712/32 | 183/14 |
| 4 · M1 | 227/24 | 128/12 | 353/46 | 178/14 |
| 4 · M2 | 289/24 | 160/13 | 391/49 | 185/13 |
| 4 · M3 | 224/27 | 147/13 | 296/44 | 172/13 |
| 4 · M4 | 237/24 | 139/10 | 315/42 | 164/10 |
| 4 · M5 | 326/27 | 149/12 | 534/48 | 174/12 |
| 4 · M6 | 264/25 | 136/12 | 398/42 | 161/12 |
| 4 · M7 | 213/29 | 144/12 | 287/47 | 169/12 |
| 4 · M8 | 299/27 | 126/12 | 387/44 | 151/12 |
| 4 · M9 | 308/26 | 145/13 | 430/43 | 170/13 |
| 4 · M10 | 315/24 | 145/12 | 417/42 | 170/12 |
| 4 · M11 | 275/27 | 154/13 | 354/43 | 180/13 |
| 4 · M12 | 284/28 | 136/10 | 455/46 | 162/10 |
| 5 · 01 | 356/20 | 160/13 | 530/31 | 175/13 |
| 5 · 02 | 362/20 | 162/13 | 592/29 | 177/13 |
| 5 · 03 | 304/19 | 183/13 | 526/30 | 198/13 |
| 5 · 04 | 373/17 | 154/13 | 625/31 | 181/13 |
| 5 · 05 | 314/19 | 166/13 | 626/28 | 193/13 |
| 5 · 06 | 395/17 | 167/13 | 608/28 | 201/13 |
| 5 · 07 | 421/17 | 169/13 | 540/28 | 203/13 |
| 5 · 08 | 439/17 | 161/13 | 624/28 | 176/13 |
| 5 · 09 | 446/17 | 171/13 | 608/29 | 186/13 |
| 5 · 10 | 369/19 | 184/13 | 517/29 | 201/13 |
| 5 · 11 | 362/17 | 162/13 | 679/26 | 189/13 |
| 5 · 12 | 303/20 | 181/13 | 552/29 | 198/13 |

Với Game 5, bảng so sánh cả phiếu cũ với bước đầu của phiếu mới. Kịch bản còn chuyển qua tất cả các ô tiếp theo, kể cả khi tín hiệu đèn xuất hiện. Tổng cộng mỗi kích thước có 7 trạng thái Game 1, 12 màn Game 4 và 48 bước Game 5. Không tràn ngang. Ngưỡng dành cho màn chơi hiện sẵn, không phải phần đọc mở theo yêu cầu.

## Thay đổi và hồi quy

- **Game 1:** Bàn dùng biểu tượng, mã và tên ngắn; trình đọc giữ tác giả, ngày giờ và tóm tắt. Thẻ có ảnh, lời nhắn mở riêng; phiếu tách chứng cứ, kết luận và gợi ý. Khôi phục kiểm số phiếu, bước mở, dây theo `threadError`, điểm, quan hệ, lần sai đầu và chấm lại phiếu đã ký. So ghim không theo thứ tự nhưng cột vẫn có thứ tự. SVG dùng `textContent` và bảng màu cho phép. Gộp lưu khi ẩn/rời trang, dọn kéo mất bắt con trỏ, không ghi lặp khi bộ đếm đứng ở 420 giây, ngừng đếm sau báo cáo. Kiểm tiêu điểm hộp thoại, tìm không dấu và `addListener` dự phòng.
- **Game 4:** Sáu khung quanh ảnh hiện tại, vuốt/cuộn, phím mũi tên, Home/End. Chọn dãy chấm số để mở danh sách màn. Một nút mỗi mảnh; chọn mảnh rồi đọc dấu trên ảnh lớn. Hướng dẫn, manh mối và gợi ý cũ ở nút thông tin. Lưu bài vào `game4:ui:v1`, xoá khi chơi lại. Đồng bộ tiến độ khi khôi phục, bỏ phụ thuộc ngoài màn chơi, giới hạn liên kết theo số game. Kiểm một lần vẽ khi phóng, ảnh tải lười, mất bắt con trỏ, phím tắt theo vùng, màn khoá và phím chọn radio.
- **Game 5:** Chín công cụ trong ba nhóm Đo, Định vị, Thời gian. Chạm mốc trên hải đồ hoặc dùng Shift + mũi tên rồi Enter. Bảng tra và nhiệm vụ ở nút thông tin. Phiếu từng ô lưu cả bước và toạ độ trong `game5:drafts`, xoá khi chơi lại. Nộp sai quay về ô lỗi; gợi ý trả tiêu điểm. Kiểm góc 359,5° so với 0,2°, chạm biên đa giác, mốc gần nhất, chụm quanh trung điểm rồi kéo một ngón, ngắt `ResizeObserver` khi đóng báo cáo bằng nút và Escape.
- `rg` xác nhận hai tệp cũ `src/game5/ui-chart.js` và `src/game5/ui-tools.js` không còn điểm vào, đã xoá. **Giữ `PRE`** vì `data/game5/scripts/validate-game5.mjs` nhập và dùng nó để đối chiếu `level.needs`.

## Chạy lại

Dùng Node 24, Playwright có sẵn và `CHROME_PATH` trỏ tới Chrome hoặc Chromium. Không thêm phụ thuộc vào dự án. Các bài trình duyệt tự mở Vite, trừ Game 1 dùng máy chủ chạy riêng.

| Lệnh | Kết quả |
|---|---|
| `node tests/game1-4-5-density.mjs` | 134/134 đạt 220 ký tự và 14 điều khiển trở xuống |
| `node tests/game1-browser.mjs http://127.0.0.1:5196/` với Vite ở cổng 5196 | Ba lượt, 38 điểm, 6 phép chồng, 5 phiếu; 100, 95 và 70 điểm; tải lại và xoá đạt |
| `node tests/game4-browser.mjs` | Hai kích thước, 12/12, hai kết A và B, tải lại và xoá đạt |
| `node tests/game5-browser.mjs` | Hai kích thước, 12/12, hai kết A và B, đủ ba sự kiện, tải lại và xoá đạt |
| `node scripts/gate.mjs` | `GATE XANH`: kiểm tra kho, test, 9 bộ kiểm dữ liệu và build đạt |
| `npx vite build` | Thành công khi chạy riêng |
