# Brief vòng 8 · làn astra-egg · Hồ sơ chung: sửa lỗi review lần 2 (làm SAU vòng 7)
Không hỏi chờ người; ghi docs/astra/result-8.md. Bước 0: `git merge main`. Được sửa: src/meta/**, meta.html, data/meta/**, src/shared/crossref.js, tests/meta-*. Commit vào lane/astra-egg, không push.
Lỗi thật từ review độc lập (đối chiếu mã trước khi sửa):
1. src/meta/main.js:103-107 hai tab ghi đè tiến độ meta (last-write-wins): lắng nghe storage cho khoá meta:session, hợp nhất trường đơn điệu (solved = max, hints hợp, seconds = max, ending chọn xác định).
2. src/meta/journal.js:61-65 nhật ký mất ghi chép khi hai tab cùng ghi, và localStorage.clear() không làm mới tab nhật ký: tính mutation bên trong navigator.locks.request (có dự phòng khi thiếu Web Locks), làm mới giao diện khi key nhật ký đổi hoặc event.key === null.
3. src/shared/crossref.js:27-30 + src/meta/puzzles.js:36-38 trạng thái game 1 đúng phiên bản nhưng done/opened không nhất quán vẫn bị coi là hoàn tất: suy ra done từ opened đối chiếu danh sách mục chuẩn trong data/meta/sources.json, không tin bộ đếm lưu sẵn (áp dụng tương tự cho game 2-5 nếu cùng lỗ hổng).
4. src/meta/journal.js:9-14 và finale.js:43-45 tải Blob không ổn định trên iOS Safari: gắn anchor vào DOM trước click, thu hồi URL sau 30 giây, thêm nút Chia sẻ tệp bằng navigator.canShare/share khi có.
5. src/shared/onboarding.js:90-100 tipAfterSkip rò listener: nhận AbortSignal hoặc trả hàm dọn, nối vào vòng đời màn chơi.
Kiểm: thêm test cho từng lỗi, `node scripts/gate.mjs` xanh, `npx vite build`.
