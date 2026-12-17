# Brief vòng 3 · làn astra-egg (gpt-6.3-astra ultra) · VIỆC KHÓ NHẤT: Game 3 chơi trọn
Không hỏi chờ người; làm rồi ghi docs/astra/result-3.md. Bước 0: `git merge main`. Được sửa: src/game3/**, game3.html, data/game3/**, data/game2/**, docs/astra/**, tests/game3-*, tests/game2-*. Không đụng src/game1, src/shared (cần đổi thì ghi đề xuất vào docs/astra/shared-requests.md). Không ghi khoá API, không xoá worktree, commit vào lane/astra-egg (không push).

Mục tiêu: Tín Hiệu Cuối CHƠI TRỌN T1..T9 và hai kết, mobile 390x844 và desktop 1366x768, đúng docs/astra/game3-tin-hieu-cuoi.md, data/game3/puzzles.json và docs/astra/game3-integration.md (bạn viết ở vòng 2).
Hiện có: src/game3/shell.js, main.js, game3.css và puzzles/{dial,morse,cipher,circuit,reverse,logic}.js do Sonnet viết nhanh, có thể có lỗi hoặc không khớp thiết kế. Được viết lại. Ảnh nền trong public/img (g3-*), theme/icons/audio/storage ở src/shared.
Phải làm:
1. Mỗi câu T1..T9 có giao diện RIÊNG đúng cơ chế thiết kế (dò tần số có tĩnh điện, đọc cực/ngắt, nối khung, phiếu 06 giữ, soi gương, lệch giờ, đồng hồ, đầu ghi, bánh xe...), không dùng một khuôn chung; module mới nếu thiếu. Tất cả có phương án cảm ứng một chạm, bàn phím, chế độ nhìn thay nghe (phụ đề, xung nhấp nháy), tôn trọng prefers-reduced-motion.
2. Shell: bản đồ trạm theo phụ thuộc trong puzzles.json, khoá/mở đúng, nhật ký tín hiệu, gợi ý 3 bậc (27 gợi ý), lời lộ sau chốt, hai nhánh kết (công khai/niêm riêng cho Yên) và màn kết; lưu 'game3:state' có version, save('game3:progress',{done,total}).
3. Âm thanh: dùng src/shared/audio.js (đã có tone/morse/ambience); nếu cần hiệu ứng mới ghi đề xuất vào shared-requests.md hoặc tự đặt trong src/game3/audio-extra.js.
4. Kiểm: tests/game3-*.test.mjs: logic từng câu là hàm thuần, bot giải T1..T9 theo đáp án trong puzzles.json tới màn kết cả hai nhánh, không ngõ cụt, lưu/khôi phục. Chạy `node scripts/gate.mjs` (xanh) và `npx vite build`; dán đầu ra vào result-3.md.
5. Game 2: đã có data/game2/game2.js (vòng 2). Nếu validator game 2 báo ngõ cụt hoặc item không dùng thì sửa data.
KHÔNG emoji, tiếng Việt có dấu, dark-luxe xanh, không glow tím.
