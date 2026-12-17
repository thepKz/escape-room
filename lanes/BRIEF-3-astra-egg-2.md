# Brief vòng 3 · làn astra-egg-2 (gpt-6.3-astra ultra) · VIỆC KHÓ NHẤT: Game 1 chơi trọn
Không hỏi chờ người; làm rồi ghi docs/astra2/result-3.md. Bước 0: `git merge main`. Được sửa: src/game1/**, game1.html, tests/game1-*, data/game1/**, docs/astra2/**. Không đụng src/game2, src/game3, src/shared (cần đổi thì ghi đề xuất vào docs/astra2/shared-requests.md). Không ghi khoá API, không xoá worktree, commit vào lane/astra-egg-2 (không push).

Mục tiêu: Hồ Sơ Lam Đảo CHƠI TRỌN được từ đầu đến màn kết, mobile 390x844 và desktop 1366x768, đúng tinh thần docs/01-master-plan.md (mục M1..M3) và docs/user-flow.md (luồng game 1) và critique.md.
Hiện có: bàn kéo/zoom (src/game1/main.js, board.css, panzoom ở src/shared), các module do Sonnet viết nhanh có thể có lỗi: case-loader.js, doc-render.js, tools.js, focus.js, clocks.js; dữ liệu data/game1/case.json (14 tài liệu, 38 vị trí, 6 phép chồng, 5 trọng điểm, scoring), data/game1/board.json (bố cục), ảnh trong public/img (g1-*), CSS theme ở src/shared/theme.css, icon ở src/shared/icons.js, âm thanh src/shared/audio.js, lưu ở src/shared/storage.js. Được viết lại hoặc bỏ module nếu tệ.
Phải làm (khó, đừng làm nửa vời):
1. Tài liệu dựng bằng chữ thật (không ảnh quét): mỗi tờ có mặt trước/sau/tờ gấp/trang, giấy ố, chữ đánh máy/viết tay/dấu mộc, mỗi vị trí (point) là vùng chạm thật; hành động read/flip/unfold/tear/uv/lens/stamp/hands/overlay mở khoá đúng theo case.json; thao tác có phương án chạm một lần (không bắt buộc kéo/chụm).
2. Sổ bằng chứng: mọi thứ đã mở tự vào sổ (facts), tìm kiếm chữ toàn hồ sơ, chạm một mục nhảy về đúng tờ và vị trí.
3. Phép đặt chồng và đồng hồ lệch giờ (clocks, shift, hai nhãn 23:47) đúng như case.json mô tả; người chơi tự phát hiện mâu thuẫn, không được dẫn thẳng.
4. Sợi chỉ: nối giữa các point với động từ quan hệ (bác, xác nhận, xảy ra trước); focus.js chấm theo scoring (relations, symmetric, threadsPerFocus, completeBonus); 5 trọng điểm tuần tự, gợi ý 3 bậc kèm trừ điểm, ghim bừa không được điểm, lời khai và bản chép lại của nó chỉ tính một nguồn.
5. Ba khoảnh khắc rợn (chills) kích hoạt đúng điều kiện, nhẹ (mờ đèn, âm thấp, chữ run), có Chế độ yên tĩnh lưu lại.
6. Màn kết đúng case.ending, báo cáo cuối ván (đúng/sai từng điểm, chuỗi bằng chứng, ba lời nói dối, thứ bỏ sót).
7. Lưu tự động có phiên bản 'game1:state', save('game1:progress',{done,total}); tiếp tục được sau khi đóng tab; nút xoá tiến độ.
8. Kiểm: viết tests/game1-*.test.mjs chứng minh (a) bot giải đường tối ưu đạt 100 điểm, (b) bot ghim bừa < 20 điểm, (c) không có ngõ cụt, (d) lưu/khôi phục. Logic chấm và trạng thái phải là hàm thuần không DOM. Chạy `node scripts/gate.mjs` (xanh) và `npx vite build`. Dán đầu ra vào result-3.md.
Giữ phong cách dark-luxe xanh của dự án, tiếng Việt có dấu, KHÔNG emoji, không glow tím.
