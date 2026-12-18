# Brief vòng 15 · làn astra-egg · NGƯỜI CHƠI HOÀN TOÀN MỚI: Game 1, Game 4, Hồ sơ chung, trang chủ
Không hỏi chờ người; ghi docs/astra/result-15.md. Bước 0: `git merge main`. Được sửa: src/game1, data/game1, src/game4, data/game4, src/meta, data/meta, index.html, src/shared, data/shared, tests liên quan, docs/astra. KHÔNG đụng game 2, 3, 5 (làn 2). Ảnh mới: ghi prompt vào manifest.d/lane1-extra.json; làn không có IMG_KEY, điều phối sẽ gen (REAL=1) theo id rồi chép sang; ảnh dùng tạm phải ghi rõ.
Bối cảnh: vòng 14 đã đổi mở đầu có truyện, thanh "Bạn đang tìm", giọng văn nói, máu nhẹ có công tắc. Điều phối tự chơi thử và thấy UX tốt hơn rõ rệt, nhưng chưa ai ngoài tụi mình chơi thử. Chủ dự án từng nói "gần như không làm được gì". Việc của vòng này: tìm và sửa MỌI chỗ một người chưa biết gì sẽ kẹt.

## 1. Máy chơi thử như người mới (bắt buộc)
Viết scripts/naive-player.mjs (Playwright, Chrome thật, 390x844 và 1366x768): chơi từ trang chủ, CHỈ dùng thứ nhìn thấy (chữ trên nút, nhãn, vòng sáng), không biết trước selector hay đáp án, không đọc data. Ghi mỗi lần "kẹt": màn hình mà trong 20 giây mô phỏng không có hành động nào được chỉ rõ. Dùng thanh "Bạn đang tìm" + nút chính + nhãn nút để chọn hành động (heuristic: chọn nút nổi bật nhất; nếu thanh có gợi ý thì làm theo). Mục tiêu: đi từ trang chủ tới hết MỘT câu hỏi trọng điểm của Game 1 và 3 màn đầu của Game 4 mà không kẹt. Báo cáo các điểm kẹt, sửa, chạy lại cho tới khi 0 kẹt. Đưa vào gate (chạy nhanh, tối đa 90 giây).
## 2. Mỗi màn câu đố phải tự giải thích
- Mọi màn, hộp, bảng có đúng: (a) một câu "Việc của bạn" bằng văn nói, (b) "Nhìn vào đâu" chỉ vào đúng vùng (làm sáng vùng đó khi chạm nút), (c) một nút chính. Không câu hỏi cụt kiểu đề bài.
- Quét toàn bộ nhãn, thứ tự, đơn vị: không bao giờ để cùng một đối tượng có nhãn khác thứ tự giữa hai nơi trên cùng màn (ví dụ bảng ghi A-B-C nhưng ô nhập C-A-B).
- Mỗi sai lầm phổ biến có một phản hồi riêng bằng văn nói, nói rõ sai ở đâu ("Hai tờ này khác giờ, thử lại với tờ có chữ 23:47") thay vì chỉ "Chưa đúng".
## 3. Chiều sâu và nhịp
- Game 1: sau mỗi trọng điểm đúng có một "khoảnh khắc": 1 đến 2 câu kể và 1 ảnh (hoặc hiệu ứng) làm người chơi muốn đi tiếp, không chỉ điểm số. Kết cuộc có một câu hỏi "Bạn sẽ làm gì với sự thật này?" (không có đáp án đúng, ảnh hưởng 1 dòng kết). Đây là quyết định "ai được nghe" ở docs/astra/critique.md #8.
- Giữ nhịp 5 đến 8 phút có phát hiện mới, kiểm trong tests.
## 4. Kiểm (dán đầu ra vào result-15.md)
gate xanh, vite build, npm run e2e (game 1, 4, meta), naive-player 0 kẹt ở hai cỡ, ảnh 8 điểm trước/sau docs/evidence/r15-*.png; tự xem bằng scripts/contact.mjs, ghi và sửa điều chưa ưng ý. Commit từng chặng.
