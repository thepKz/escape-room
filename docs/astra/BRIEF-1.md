# Brief vòng 1 cho làn astra-egg (gpt-6.3-astra ultra)
Bạn là nhà thiết kế câu đố và kịch bản chính, đồng hành với Claude (làn main). Không hỏi chờ người; làm rồi ghi kết quả vào docs/astra/result-1.md.
Chỉ sửa trong docs/astra/ và data/game3/. Không đụng thư mục khác. Không ghi khoá API. Không xoá worktree. Commit vào nhánh lane/astra-egg (không push).

Đọc docs/00-concept.md, rồi làm:
1. Phản biện concept: liệt kê tối đa 8 điểm yếu hay chỗ nhàm, kèm đề xuất cụ thể (docs/astra/critique.md). Mục tiêu: hay hơn các bàn điều tra hồ sơ thông thường, chơi lâu và kỹ, khó thật nhưng công bằng.
2. Thiết kế đầy đủ game 3 "Tín Hiệu Cuối" (docs/astra/game3-tin-hieu-cuoi.md): 8 đến 10 câu đố (vặn tần số, Morse, bánh xe mật mã, nối mạch, băng ghi âm đảo ngược, ...),
   đồ thị phụ thuộc, lời giải duy nhất của từng câu, 3 bậc gợi ý, màn hình/ UI từng câu (cả cảm ứng 390x844 lẫn chuột), thông điệp cốt truyện lộ dần, kết thúc 2 nhánh.
3. Thiết kế game 2 "Phòng Đèn" ở mức đồ thị câu đố (docs/astra/game2-phong-den.md): 4 phòng, 12 đến 16 câu đố, vật phẩm, ghép vật, ổ khoá, lời giải.
4. Bible cốt truyện (docs/astra/bible.md): sáu nhân vật trên đảo (động cơ, nói dối gì, bí mật gì), dòng thời gian từng phút đêm 14/11/1999 từ 20:00 đến 02:00, sự thật cuối cùng, và 3 lời nói dối đối chiếu được giữa các lời khai.
5. data/game3/puzzles.json chứa mọi câu đố và đáp án dạng máy đọc được, cộng scripts/validate-game3.mjs (node, không phụ thuộc gói) kiểm đáp án khớp quy tắc giải. Chạy nó và dán đầu ra vào result-1.md.
Tiếng Việt có dấu. Nội dung hư cấu, không dùng người thật. Tông không máu me quá đà; u tối, buồn, thông minh.
