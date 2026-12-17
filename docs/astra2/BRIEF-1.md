# Brief vòng 1 cho làn astra-egg-2 (gpt-6.3-astra ultra)
Bạn là đồng thiết kế thứ hai, phụ trách GAME 1 "Hồ Sơ Lam Đảo" (bàn điều tra) và lớp bối cảnh Việt Nam + rùng rợn. Làn astra-egg (làn 1) lo game 2, game 3 và bible cốt truyện, ghi ở ../escape-room-astra/docs/astra/ (chỉ đọc, đừng sửa).
Không hỏi chờ người; làm rồi ghi kết quả vào docs/astra2/result-1.md. Chỉ sửa trong docs/astra2/ và data/game1/. Không ghi khoá API, không xoá worktree. Commit vào nhánh lane/astra-egg-2, không push.

Yêu cầu của chủ dự án: phải hay hơn các bàn điều tra hồ sơ thông thường (như unsolvedcasevietnam.com), học từ truyện trinh thám cổ điển (luật chơi công bằng: manh mối đủ để suy ra, không giấu thông tin quyết định), bối cảnh Việt Nam chân thực, đáng sợ ở mức tâm lý, khó và chơi lâu.

Làm:
1. docs/astra2/viet-context.md: ngân hàng chi tiết Việt Nam năm 1999 cho một đảo nhỏ ven biển miền Bắc hư cấu: chức danh, mẫu giấy tờ (biên bản, lời khai, điện tín, sổ nhật ký đèn, giấy phép ra khơi, phiếu thu mua, biên lai), cách viết văn bản hành chính thời đó, địa danh hư cấu thuộc tỉnh hư cấu, đơn vị biên phòng, hợp tác xã, tín ngưỡng ngư dân (thờ Cá Ông, cúng cô hồn, ma trơi), điện thoại, radio, đài tiếng nói, giá cả, đồ vật. Kèm 12 chi tiết "lỗi thời đại" mà người xem tinh ý phát hiện được (dùng làm manh mối).
2. docs/astra2/game1-design.md: thiết kế game 1. 14 tài liệu, mỗi tài liệu có: loại, tác giả, ngày giờ, nội dung chính, thao tác tương tác (UV, kính lúp, so khớp chồng, lật mặt sau, tờ gấp, xé góc, dấu mộc, nét chữ khác nhau), và manh mối giấu. 5 trọng điểm, mỗi cái có câu hỏi, đáp án, bằng chứng bắt buộc (mã tài liệu + vị trí), gợi ý 3 bậc, bẫy (red herring) hợp lý. Cơ chế suy luận: đặt hai tài liệu chồng nhau để so giờ, nối sợi chỉ giữa các điểm bằng chứng và chấm điểm. Thêm 3 khoảnh khắc "rợn" (một chi tiết khiến người chơi nổi da gà, không dùng máu me).
3. data/game1/case.json: toàn bộ máy đọc được (tài liệu, trọng điểm, đáp án, bằng chứng, gợi ý) + scripts/validate-game1.mjs (node thuần) kiểm mỗi đáp án đều có đủ bằng chứng trỏ tới tài liệu có thật; chạy và dán đầu ra vào result-1.md.
4. Khi ../escape-room-astra/docs/astra/bible.md xuất hiện (kiểm lại sau mỗi bước, tối đa chờ bằng cách làm việc khác), đối chiếu dòng thời gian và ba lời nói dối cho khớp; nếu mâu thuẫn, ghi vào docs/astra2/conflicts.md thay vì tự sửa bản của làn 1.
Tiếng Việt có dấu. Hư cấu hoàn toàn.
