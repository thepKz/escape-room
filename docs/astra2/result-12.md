# Vòng 12 · Đối chiếu mạch truyện Game 1, 4 và 5

Nhánh `lane/astra-egg-2`. Bước 0: `git merge main` báo đã cập nhật tại `eb9f74f`. Đối chiếu `docs/continuity-report.md` với `docs/astra/bible.md`, chứng cứ trong từng game và cách chấm thực tế. Đã sửa đủ **19/19 mục** được giao, không đổi đáp án. Không push.

## Các mục đã sửa

| Mục | Vị trí | Thay đổi và lý do |
| --- | --- | --- |
| 1 | G5-10 | Lúc 00:12:56 tàu đang chạy về phía Vũng Khuất. Đến 00:14 tàu mới khuất sau mũi đá. |
| 2 | Game 5, kết B | Chỉ niêm lời riêng sau tiếng gõ, không niêm cả phần xác nhận công khai. |
| 3 | G5-09 | Giữ 23:58 và số người, không gọi tên người được kéo lên trước khi giải B6 hoặc T9. |
| 4 | Game 5, kết A | Việc giữ phiếu và che đèn nằm trong báo cáo phục dựng, không gán cho biên bản 02:00. |
| 5 | M12.C | Phương án nhiễu chỉ nói đến việc giấu sai phạm, không tiết lộ chuyện ký khống. |
| 8 | Bậc Tây, câu mở | Hỏi tàu có đón thêm người không, không mặc định đã có người lên tàu. |
| 9 | D06.a | Mộc giao tập trắng cho Viễn lúc 21:22. Người đặt vào khay lúc 21:23 là Viễn. Liên có chữ Sương được giao lúc 22:16. |
| 10 | B12.b, B3 | Dùng Bãi Cạn ở cột 4 trong lời, dữ kiện và cả hai danh sách tuyến cũ, tuyến mới, khớp D13.b. |
| 11 | B13.b, `overlays.pulse` | Đổi hiệu 1–2–3 thành Đèn thử trong lời, dữ kiện và lựa chọn. Đèn kho sáng liên tục theo CL-1 và G5-08. |
| 12 | CL-1, đèn S | Nghỉ 3 giây giữa nhóm và 6 giây cuối vòng để chỉ có một điểm bắt đầu. Giữ nhịp 3–1–2 và chu kỳ 21 giây. |
| 13 | B15.c | Chỉ kể tàu chạy ra xa sau khi kéo người lên. A4 tới M lúc 23:57, A5 rời M lúc 23:58. Giữ 00:14 trong lời và dữ kiện để người chơi tính được 17 phút từ lúc áp mạn, ít hơn 24 phút cần để quay về. |
| 14 | M5 | Thêm lời ghi của Mộc về việc kê cao và chằng chặt thùng giấy lúc 21:05. Sửa nhãn mốc và gợi ý đầu. Giữ nguyên mốc, tọa độ và mã trong bản lưu, khớp vật đổ bóng ở M10. |
| 16 | M6 | Thẻ hướng dẫn đối bản dập ở sổ trực với ảnh số 14, không nêu sẵn chân và mép khuyết. Liên kết phân biệt bìa sau sổ D01.d với ảnh D14.a. Trong bốn lựa chọn chỉ P3 khớp. |
| 17 | D06.b | Dấu Y hai gạch có sẵn trên dải máy. Mộc chỉ ghi giờ nhả nút, nên dải máy vẫn là chứng cứ độc lập. |
| 21 | Lam Đảo, R1 | Ghi rõ vết tì từ phiên trực ngày 13 theo D02.c, tránh hiểu là ngày 14 khi lập biên bản ngày 15. |
| 24 | Lam Đảo, kết | Sửa mốc khai của Viễn thành 22:16 và mất điện thành che đèn. Ghi Yên gọi cha xuống bậc, giữ câu cuối về Minh mất tích. |
| 25 | B05.c | Người mặc áo vá tìm thấy máy dự phòng, không phải chiếc áo. |
| 26 | B13.a, `overlays.rail` | Làm rõ điều kiện phá cặp trắng và thao tác đưa kim về số 0 đúng lúc hai mạn chạm nhau. |
| 27 | Game 4, hai kết | Cùng ghi “Đèn cao bị che, không mất điện. Chưa rõ vì sao.” để không suy diễn động cơ. |

Đã đồng bộ Lam Đảo với bản tương thích `data/game1/case.json`. Không sửa các mục 6, 7, 15, 18, 19, 20, 22, 23 và phía Game 2 của mục 10 vì thuộc làn 1.

## Kiểm tra nhịp và hình học

- **Đèn S:** 6 giây sáng, 3 khoảng tối trong nhóm mỗi khoảng 1 giây và 2 khoảng nghỉ giữa nhóm mỗi khoảng 3 giây. Chớp cuối tắt ở giây 15, còn 6 giây trước vòng mới. B04.b đếm 2–3–1 từ giữa vòng, nghỉ dài sau nhóm hai nên đọc lại theo B13.b được 3–1–2. Validator kiểm cả thời gian nghỉ cuối vòng. Kiểm thử đưa khoảng nghỉ giữa nhóm về 4 giây bị bác vì ba khoảng đều dài 4 giây.
- **Chrome bật hiệu ứng:** kiểm tra lịch hẹn giờ của G5-08 ngoài lượt E2E yên tĩnh. Hai vòng bắt đầu chớp ở các giây 0, 2, 4, 8, 12, 14 và 21, 23, 25, 29, 33, 35. Mỗi chớp dài 1 giây, kết thúc cảnh ở giây 42.
- **M5:** hai ảnh chụp lúc 23:30 và 23:47, đều sau 21:05. Cột cửa, thùng đã chằng và bóng đèn kho cùng dịch `(+0.012, -0.008)` từ F10 sang F11. Validator kiểm từng mốc theo độ dịch khung; kiểm thử dùng `alignInfo` với phép dịch ngược. Khi dời riêng thùng thêm `0.005` theo trục dọc, vượt dung sai `0.004`, validator bác. Chỉ một trong 160 tổ hợp mốc và vệt đạt, vệt thật ở đỉnh tháp.

## Kết quả chạy

- Chạy từng `validate-*.mjs` trong `data/game1/scripts`, `data/game4/scripts`, `data/game5/scripts`: **7/7 đạt**. Lam Đảo 5/5 phiếu; Bậc Tây 6/6 phiếu, 510 cách căn cho 10 phép, mỗi phép một nghiệm. Game 4 và 5 đều qua 12 màn đầu và 10 màn mở rộng. Hải đồ đầu kiểm 48 trường, 6 điểm tàu và 3 sự kiện.
- `node --test src/game4/logic.test.mjs src/game5/logic.test.mjs tests/game1-*.test.mjs tests/game4-*.test.mjs tests/game5-*.test.mjs`: **66/66 đạt**, gồm bot và kiểm thử hồi quy.
- `node scripts/gate.mjs`: **15/15 bước đạt**, gồm vệ sinh repo, kiểm thử toàn bộ, các validator và bản dựng Vite.
- `node scripts/e2e.mjs game1 game4 game5`: **6/6 lượt tới kết, 0 cảnh báo**. Trên cả 1366×768 và 390×844, Game 1 đạt 11/11 trong 785 bước, Game 4 đạt 22/22 trong 195 bước, Game 5 đạt 22/22 trong 232 bước.
