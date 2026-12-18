# Vòng 18 · astra-egg-2 · Phòng Đèn, Tín Hiệu Cuối và Hải Đồ Đêm Bão

**Gate xanh 18/18, E2E 12/12 tới kết, 0 cảnh báo.** Ngày 18/12/2026, `git merge --no-edit main` báo đã đồng bộ ở `efe3d02` (có `4b0eaaa`). Không đổi bố cục, nội dung câu đố, dữ liệu lưu hay mã dùng chung. Không cần sinh ảnh mới.

## Các chặng đã commit

- `80fa39c` · Rà ảnh và màu tính toán trong Chrome: dây nối `#76deaf` và vành băng `#93a6a3` lọt qua phép đổi màu tự động. Đổi nguồn màu thành đồng, son, giấy; thêm lớp sepia nhẹ cho ảnh còn sắc lạnh. Dùng `--action` của ứng dụng cho nút chính, `--lamp` riêng của ba trò cho chữ và dụng cụ. Không sửa bộ nhận dạng nút.
- `fc9aa0d` · Đưa phép đo AA vào gate. Sửa dấu trống N4 trên giấy (từng chỉ 1,21:1), số tọa độ trên ảnh kết (3,68:1) và mốc đá trên đường ngắm (1,60:1). Thêm nét đứt cho dây, phân biệt hình ô đĩa sáng, gạch chân bậc đã chọn và viền vạch tiến độ hiện tại.
- `ad0231b` · Tiêu đề Lora, tem son trên mở đầu, kẻ đôi ở thanh nhiệm vụ và đầu sổ, khung giấy góc nhỏ cho phiếu, dấu và hải đồ.
- `761d528` · Dùng cùng tông đèn cồn cho nhiễu canvas, tia quét, đèn báo và phản chiếu. Bóng qua phòng và mép ảnh chuyển sang rượu vang. Không tăng tần suất chớp; giữ các điều kiện yên tĩnh, giảm chuyển động và làm dịu ảnh máu.

## Đo tương phản

Chạy `node --test src/game2/g235-contrast.test.mjs` từ gốc repo. `scripts/gate.mjs` đã tự quét `src/**/*.test.mjs`, nên không cần sửa gate ngoài làn. Dùng Playwright với Chrome 159.0.8154.107, Vite đọc mã nguồn thay vì bản `dist` cũ. Mở đủ 54 bảng ở từng cỡ, tổng 108 lượt, cùng truyện mở đầu, trợ giúp và kết trên đường chơi E2E.

| Trò | Khung nhìn | Bảng | Mẫu phân biệt | Chữ thường | Chữ lớn | Icon |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Phòng Đèn | 390×844 | 17/17 | 372 | 5,38 | 6,08 | 7,22 |
| Phòng Đèn | 1366×768 | 17/17 | 396 | 5,38 | 6,08 | 7,84 |
| Tín Hiệu Cuối | 390×844 | 15/15 | 440 | 5,34 | 8,10 | 9,54 |
| Tín Hiệu Cuối | 1366×768 | 15/15 | 511 | 5,34 | 8,45 | 9,54 |
| Hải Đồ Đêm Bão | 390×844 | 22/22 | 531 | 7,93 | 7,46 | 8,17 |
| Hải Đồ Đêm Bão | 1366×768 | 22/22 | 561 | 7,93 | 7,46 | 8,17 |

Ba cột cuối là tỷ lệ thấp nhất đo được so với 1. Ngưỡng: 4,5 cho chữ thường, 3 cho icon và chữ từ 24 px hoặc đậm từ 18,67 px. Đo màu tính toán của chữ, ô nhập, nhãn SVG và biểu tượng; chụp nền khi ẩn mực, lấy trung vị tại 5 điểm trên dòng hoặc dùng màu viền ngay sát nét. Gộp các mẫu trùng kiểu và bề mặt trong cùng màn. Bỏ qua phần khuất và điều khiển bị vô hiệu. Đây là phép đo lấy mẫu trên đường chơi, không phải chứng nhận mọi điểm ảnh hay mọi trạng thái hiệu ứng. Bài thử cũng chặn màu vàng nhận diện hành động khi dùng làm mực.

## Kiểm chứng

- `node scripts/retone.mjs --dry`: không còn mã màu nào cần đổi. Kiểm tra lại tiêu đề Lora, màu hành động `#ffd58a`, màu đèn `#edc37d` và không tràn ngang ở cả sáu tổ hợp trò/kích thước.
- `node scripts/gate.mjs`: lần cuối đạt 18/18, gồm build, bộ kiểm dữ liệu, readability và cả hai máy chơi. Lần đầu có lỗi ở bước unit, phần đuôi log không đủ xác định nguyên nhân. Chạy lại riêng phép đo, toàn bộ 221/221 bài thử và gate đều đạt, không hạ ngưỡng.
- `scripts/naive-player-g235.mjs` và `scripts/naive-player.mjs` trong gate: không kẹt, lần lượt 33,259 giây và 15,597 giây. Không dùng kết quả máy chơi thay cho kiểm đủ 54 bảng.
- `node scripts/e2e.mjs`: 12/12 tới kết, 0 cảnh báo. Game 2: 182/190 bước (điện thoại/máy tính); Game 3: 218/218; Game 5: 234/234, gồm 98 bước phần hai.
- `node tests/g235-mobile.mjs`: 17 + 15 + 22 bảng, 0 lỗi. Hải đồ chiếm 55,8% chiều cao khi đo và 30,8% khi nhập.
- Kiểm hiệu ứng riêng trong Chrome ở hai cỡ: mỗi canvas CRT có 27.648/27.648 điểm R > G > B, cả 7 chốt nhận được thao tác sau khi cuộn; vệt sáng Game 3, giảm chuyển động và yên tĩnh đạt. Bài phụ `tests/game2-furniture-browser.mjs` nguyên bản ngoài gate chưa chạy trọn vì thiết lập đầu trò và tọa độ cũ. Dùng phần kiểm hiệu ứng với thiết lập hiện tại trong bộ nhớ, không tính phần nhận xét theo tọa độ là đạt. Ghi đề nghị ở `docs/astra2/shared-requests.md`.
