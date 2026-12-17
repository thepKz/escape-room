# Vòng 12 · Đối chiếu Game 2, Game 3 và Hồ sơ chung

Nhánh `lane/astra-egg`. Bước 0: `git merge main` báo đã đồng bộ tại `eb9f74f`. Đối chiếu [báo cáo](../continuity-report.md) với [cốt truyện](bible.md), dữ liệu và cách chấm thực tế. Đã sửa nội dung 7 mục. Hai mục 10 và 22 đã đúng ở phần được giao nên giữ nguyên dữ liệu và thêm kiểm thử.

| Mục | Kết quả và căn cứ |
| --- | --- |
| 6 | **Sửa T6.** Khi màn khép, tàu đã im bốn phút. Kim chỉ 8 cho thấy bóng cao vẫn ăn dòng. Hai dải giờ không cho biết ai kéo màn. Lời xác nhận của Minh vẫn ở T9. |
| 7 | **Sửa `tam-tay`.** Đối chiếu hình bàn tay ở W6 với lời nhắn T9 để hỏi người cha dùng gì làm tay vịn. Mộc đã dìu Yên vào gian nhật ký lúc 00:04, trước khi tàu phát lúc 00:12:56. |
| 10 | **Giữ N3.** Lời dẫn và bàn hải đồ đều gọi C (4,4) là Bãi Cạn, khớp D13.b. Hai tia qua phao cũ và mới đến cột 2 và 6, mã `BR`. B12.b và B3 thuộc làn 2. |
| 15 | **Sửa `thuoc` và liên kết ngược.** D07.a là lời Sương đọc mực nước dưới đèn cửa kho. M8 dùng thước gỗ cạnh dấu giày. Đổi nguồn từ M8 sang D07.a, giữ đích G5-05. Trong `charts.json` chỉ đổi `G5-05.link` về Tờ 07 · Vạch nước cuối cùng. Liên kết cần cả D07.a và G5-05, không cần ảnh M8. |
| 18 | **Sửa T5.** Lượt báo hai chấm trắng lúc 23:40 cách câu “Giàn phát gãy” lúc 23:43 ba phút. Thêm `[...]` vào mẩu E để khi đảo mẩu, dấu ngắt nằm trước “Giàn”. Đồng bộ bản chép và lời giải thích. Bộ chấm và validator đều ghép từ các mẩu nên không cần đổi thuật toán. Chỉ có một thứ tự đúng: `D- B+ A- C+ E-`. |
| 19 | **Sửa T10.** Chỉ bản thu của bờ mất phần cuối chữ. Băng chính T5 và phiếu B09.c vẫn giữ đủ chữ “gãy”. |
| 20 | **Sửa kết `khan-xo`.** Từ cửa nhìn xuống thấy khăn bay trên tay vịn cuối thang. Minh mở cửa lúc 23:49, xuống bậc vôi lúc 23:50 rồi mới bám xích lúc 23:51. |
| 22 | **Giữ cả năm liên kết.** Các đích thuộc phần hai, không nằm trong danh sách màn của phần đầu. Đã kiểm tra cả mã lẫn phép đo bên dưới, không ẩn đích nào. |
| 23 | **Sửa `got` và `giay-sap`.** Xoay bản dập cho mũi giày cùng chiều với dấu trong ảnh rồi so phần gót khuyết. M6 không xét đinh; `overlays.sole` yêu cầu xoay 180 độ, không lật gương. |

## Mục 22 · Các đích đã xác nhận

Đối chiếu [kết quả vòng 10](../astra2/result-10.md), `data/game4/shore.json`, `data/game5/offshore.json` và `data/meta/sources.json`. Kiểm thử dùng loại phép đo trong từng tệp gốc để phát hiện cả trường hợp trỏ nhầm sang một mã có thật.

| Liên kết | Nguồn → đích | Nội dung đích |
| --- | --- | --- |
| `quang-toi` | B13.b → C6 | Quãng đen dài: đếm chớp sau khoảng tối dài nhất. |
| `hai-ngon` | T14 → C7 | Đèn rời cọc: căn cọc và đèn đứng để đo đèn di chuyển. |
| `muc-khia` | W3 → H6 | Cửa nước R1: tìm phút vừa đủ nước và độ sâu một phút trước. |
| `khac-dem` | B18.a → H9 | Hai sổ qua ngày: Cò Biển có trong lời mở và phiếu H9, đến ngày 16/11, sau bản gửi của Sáo Nâu ngày 15/11. |
| `ghe-bac` | B12.c → H10 | Đường về bị gạch: thử giả định ghé bậc, không thêm chuyến về đảo. |

## Kết quả kiểm tra

- `node data/game2/scripts/validate-game2.mjs`: 4.503 trạng thái, không ngõ cụt. Cả hai kết đều tới được từ mọi trạng thái chưa thắng.
- `node data/game3/scripts/validate-game3.mjs`: T1–T15 mỗi câu đúng một nghiệm. Kiểm thử T5 bác bản chép thiếu dấu ngắt.
- `node data/meta/scripts/validate-meta.mjs data`: 32 mối nối, 5 nguồn, đúng mã, không vòng, không lộ đáp án.
- `node --test src/game2/engine.test.mjs src/game3/puzzles/logic.test.mjs tests/game2-*.test.mjs tests/game3-*.test.mjs tests/meta-*.test.mjs`: 96/96 đạt, gồm bot hai kết, băng bờ và 120 thứ tự chơi của Hồ sơ chung. Ba ngăn A, B, C đều có nghiệm duy nhất khi đủ chứng cứ.
- `node scripts/gate.mjs`: 15/15 bước đạt, gồm kiểm tra mã, kiểm thử toàn kho, các validator và bản dựng Vite.
- `node scripts/e2e.mjs`: Chrome 159, 390×844 và 1366×768, 12/12 lượt tới kết, 0 cảnh báo. Chạy từ thư mục tạm trỏ đến `dist` của nhánh để không ghi đè ảnh trong kho.
