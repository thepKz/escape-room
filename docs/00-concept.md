# Mật Thất Lam - concept chung (v0, Claude viết, Astra-egg phản biện)

Sản phẩm web gồm 3 game cùng một vũ trụ, tông xanh (lam hải đăng, đêm bão), chạy tốt trên điện thoại và máy tính.
Cốt truyện hư cấu hoàn toàn, không dùng người thật hay vụ án thật. Tham chiếu về thể loại: bàn điều tra hồ sơ trên unsolvedcasevietnam.com
(tài liệu quét, kéo/zoom, câu hỏi trọng điểm). Mình làm lại theo ý riêng và đi xa hơn: tài liệu tương tác, vật chứng thao tác được, nhiều kiểu chơi.

## Vũ trụ
Đảo Lam Đảo, hải đăng Cát Lam, đêm bão 14/11/1999. Người gác đèn Tạ Quang Minh biến mất, đèn tắt đúng 23:47, một tàu cá mất tín hiệu.
Sáu người có mặt trên đảo. Ba game là ba góc nhìn của cùng một đêm.

## Ba game
1. **Hồ Sơ Lam Đảo** (bàn điều tra). 14 tài liệu trên bàn kéo/zoom được: sổ nhật ký đèn, biên bản, lời khai x5, ảnh, điện báo, hoá đơn.
   Công cụ: kính lúp, đèn UV (lộ chữ ẩn), bút gạch, ghim và sợi chỉ nối, ghi chú. 5 trọng điểm có câu hỏi, gợi ý 3 bậc, kết luận chấm theo bằng chứng đã nối.
   Thời lượng 60-90 phút. Điểm khác biệt: mâu thuẫn giữa lời khai phải tự phát hiện bằng cách đặt chồng tài liệu (so khớp giờ).
2. **Phòng Đèn** (point-and-click, thoát phòng). 4 phòng liên tiếp: hầm máy, thang xoắn, phòng nhật ký, buồng đèn. Túi đồ, ghép vật, ổ khoá nhiều kiểu
   (số, hình, cơ khí, ánh sáng, âm thanh). Có đồng hồ bão dâng 90 phút nhưng chỉ là áp lực mềm, không thua cứng. 12-16 câu đố, đồ thị phụ thuộc rõ.
   Thời lượng 60-80 phút.
3. **Tín Hiệu Cuối** (đài vô tuyến và mã). Đứng ở đài vô tuyến: vặn tần số, giải mã Morse, bánh xe mật mã, nối mạch, đọc băng ghi âm đảo ngược.
   Là game giải mã thuần trí óc, kết thúc lộ sự thật và nối hai game kia. Thời lượng 45-70 phút.

## Nguyên tắc chất lượng
- Mỗi câu đố có lời giải duy nhất, kiểm bằng test tự động (không chỉ chơi tay).
- Lưu tiến độ tự động (localStorage), tiếp tục chơi được, có reset.
- Cảm ứng là hạng nhất: kéo, chụm zoom, nút >= 44 px, dọc và ngang đều dùng được. Máy tính: chuột, bàn phím, phím tắt.
- Tiếng Việt có dấu, chữ viết tay nhìn như thật, độ tương phản đạt WCAG AA, có giảm chuyển động.
- Hình ảnh gen bằng cx/gpt-6-sol-image qua 9router cục bộ, lưu vào assets/ có manifest prompt; không gắn khoá vào repo.
- Mọi thứ chạy tĩnh được (Vite, không cần server), build ra dist/.

## Vòng làm (theo lauren-agent)
Mỗi nhiệm vụ có tiêu chí đo được, bằng chứng (lệnh đã chạy, ảnh 390x844 và 1366x768), không gộp khi thiếu. Làn Astra-egg chỉ sửa thư mục được giao.
