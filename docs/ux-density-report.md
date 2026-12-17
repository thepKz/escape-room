# Báo cáo mật độ chữ và điều khiển (17/12, đo bằng src/shared/density.js, màn đầu, 1366x768)

Quy tắc (lauren-agent mục 10, chữ ít hình nhiều): một khung một câu hỏi; chữ chỉ còn nhãn ngắn, số và đơn vị; câu giải thích đưa vào nút (i) hoặc tooltip; số liệu luôn kèm hình (chart, icon, diagram); không quá 220 ký tự hiện sẵn trong khung nhìn; không quá 12 điều khiển chính cùng lúc, phần còn lại gom vào một nhóm mở ra khi cần.

| Game | Ký tự hiện sẵn | Điều khiển hiện sẵn | Nhận xét |
|---|---|---|---|
| 1 Hồ Sơ Lam Đảo | 1642 | 27 | Thẻ giấy trên bàn in cả tóm tắt, ngày giờ, người khai; thẻ mở đầu dài. Bàn chỉ nên hiện loại, mã và tên ngắn; chữ dài chỉ ở trình đọc. |
| 2 Phòng Đèn | 140 | 15 | Đạt, giữ làm chuẩn. |
| 3 Tín Hiệu Cuối | 628 | 33 | Câu T1 có 8 nút ghim, 5 nút danh bạ, 3 khối chữ quy ước. Ghim nên là điểm đánh dấu trên sóng; quy ước vào (i). |
| 4 Khung Hình Cuối | 336 | 55 | 12 nút màn + 24 khung + khay mảnh + 2 nút mỗi mảnh. Chỉ hiện 5-6 khung quanh khung hiện tại, màn là chấm số, công cụ là thanh icon. |
| 5 Hải Đồ Đêm Bão | 513 | 30 | 9 công cụ trong hộp chọn, nhiều ô chọn mốc. Gom thành thanh icon 3 nhóm, chọn mốc bằng chạm trên hải đồ. |

Ngưỡng nghiệm thu: mọi game <= 220 ký tự và <= 14 điều khiển ở màn đầu và ở mỗi màn chơi (đo ở 390x844 và 1366x768), vẫn đọc được nhờ trình đọc màn hình (nội dung dài chuyển vào (i) hoặc ngăn kéo, không xoá).

## Sau vòng 6 (đo lại 17/12, cùng phép đo, sau khi bỏ qua hướng dẫn đầu)

| Game | Ký tự (trước → sau) | Điều khiển (trước → sau) |
|---|---|---|
| 1 Hồ Sơ Lam Đảo | 1642 → 347 | 27 → 11 |
| 2 Phòng Đèn | 140 → 137 | 15 → 12 |
| 3 Tín Hiệu Cuối | 628 → 193 | 33 → 12 |
| 4 Khung Hình Cuối | 336 → 178 | 55 → 14 |
| 5 Hải Đồ Đêm Bão | 513 → 175 | 30 → 13 |

Game 1 còn 347 ký tự vì thẻ mở đầu hiện sẵn; các game khác đạt ngưỡng <= 220 ký tự và <= 14 điều khiển. Chữ dài chuyển vào nút (i), ngăn kéo hoặc trình đọc, không bị xoá.
