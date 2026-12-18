# Brief vòng 15 · làn astra-egg-2 · MỖI CÂU ĐỐ PHẢI TỰ GIẢI THÍCH: Game 2, Game 3, Game 5
Không hỏi chờ người; ghi docs/astra2/result-15.md. Bước 0: `git merge main`. Được sửa: src/game2, data/game2, src/game3, data/game3, src/game5, data/game5, tests liên quan, docs/astra2. KHÔNG đụng game 1, 4, meta, src/shared, data/shared (làn 1); cần gì ghi docs/astra2/shared-requests.md. Ảnh mới: prompt vào manifest.d/lane2-extra.json; điều phối gen (REAL=1) theo id rồi chép sang.
Bối cảnh: vòng 14 đã có mở đầu truyện, thanh "Bạn đang tìm", hotspot lớn, giọng nói. Điều phối vừa tự chơi thử Game 2 trên điện thoại: chạm tủ sắt mở ra bảng "Nước dâng bao nhiêu ở neo, cá, giọt?" với ba ống nhãn Giọt, Neo, Cá nhưng ba núm quay nhãn Neo, Cá, Giọt (khác thứ tự), và người mới không biết phải đọc mực nước ở đâu rồi đổi thành số nào. Đây là kiểu kẹt phải xoá sạch.
## 1. Máy chơi thử như người mới (bắt buộc)
Viết scripts/naive-player-g235.mjs (Playwright, Chrome thật, 390x844 và 1366x768): chơi từ trang chủ vào Game 2 (4 phòng đầu), Game 3 (T1 đến T3), Game 5 (3 màn đầu) CHỈ bằng thứ nhìn thấy (chữ nút, thanh "Bạn đang tìm", gợi ý bậc 1, vòng sáng); không đọc data hay selector theo đáp án. Ghi mọi chỗ kẹt: màn mà sau 20 giây mô phỏng không có hành động nào được chỉ rõ, hoặc người chơi phải đoán nghĩa nhãn. Sửa mọi điểm kẹt, chạy lại tới 0 kẹt; đưa vào gate (<= 90 giây).
## 2. Mỗi câu đố tự giải thích
- Cho từng câu đố (14 cơ chế Game 2 + Hầm nước, T1..T15, 22 màn Game 5): (a) "Việc của bạn" một câu văn nói; (b) "Nhìn vào đâu": nút làm sáng đúng vùng cần đọc 2 giây (ví dụ mực nước ba ống); (c) một nút chính nổi bật; (d) ví dụ mẫu một dòng khi cần ("Ví dụ: mực nước ở vạch 3 thì chọn 3").
- Quét nhãn: cùng một đối tượng không được có thứ tự hay tên khác nhau giữa hai phần của một màn (lỗi Giọt/Neo/Cá). Viết test tests/label-consistency.test.mjs bắt kiểu lỗi này trên data.
- Mỗi sai lầm phổ biến có phản hồi riêng bằng văn nói, nói rõ sai ở đâu.
## 3. Điện thoại
Cho từng cơ chế chạy thử ở 390x844: chạm trúng không cần phóng, không cần cuộn ngang trong bảng câu đố; núm và ống không đè nhau; chữ không bị cắt (ví dụ nút "Trái ...").
## 4. Hù dọa có nhịp (đã có nền, giữ)
Giữ nguyên các hiệu ứng hù dọa theo đồ nội thất và máu nhẹ; chỉ sửa nếu che hotspot hoặc làm người mới hoảng vì tưởng lỗi.
## 5. Kiểm (dán đầu ra vào result-15.md)
gate xanh, vite build, npm run e2e (game 2, 3, 5), naive-player-g235 0 kẹt ở hai cỡ, ảnh 8 điểm trước/sau docs/evidence/r15-g*.png; tự xem bằng scripts/contact.mjs, sửa điều chưa ưng ý. Commit từng chặng.
