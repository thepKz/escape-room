# Brief vòng 18 · làn astra-egg-2 (gpt-6.3-astra ultra) · TÔNG CỔ ĐIỂN và soát toàn bộ sau khi đổi màu
Không hỏi chờ người, làm rồi báo trong docs/astra2/result-18.md. Chỉ sửa: src/game2, src/game3, src/game5 (nhu cầu sửa shared ghi vào docs/astra2/shared-requests.md).
## Bối cảnh
Người dùng yêu cầu "đổi màu sắc sang dạng cổ điển". Main (4b0eaaa) đã đổi: nền nâu óc chó (#120d09..#413021), chữ giấy da (#f1e6d0), nhấn đồng thau (#d1a95a), nút chính rượu vang (#8a2f3a), --action vàng (#ffd58a), ảnh đã nhuộm sepia (scripts/retone-img.mjs), icon cũng vậy. Script scripts/retone.mjs đổi mọi màu xanh/cyan còn sót sang đồng thau/nâu (chạy lại được).
## Việc phải làm (theo thứ tự)
1. Merge main vào nhánh làn. Mở từng màn trò của bạn ở 390x844 và 1366x768 (Playwright Chrome), tìm chỗ còn "ánh xanh" lẻ loi: SVG nội tuyến, canvas, bộ lọc CSS, gradient, bóng đổ, màu viết trong JS, ảnh sinh mới chưa sepia. Sửa gốc (token trong theme hoặc dữ liệu), không vá từng chỗ.
2. Đo tương phản chữ/nền toàn bộ màn (WCAG AA 4.5:1 chữ thường, 3:1 chữ lớn và icon) bằng script chạy được, đưa vào gate nếu chưa có. Màu trạng thái không chỉ bằng màu (luật cũ vẫn giữ).
3. Cảm giác cổ điển: tiêu đề dùng chữ có chân (Lora đã có), đường kẻ đôi mảnh, khung giấy, tem, góc bo nhỏ hơn cho thẻ giấy. Không thêm ánh tím, không emoji, không dựng lại bố cục.
4. Điều chỉnh các hiệu ứng rợn (ánh nhiễu, chớp, vết) cho hợp tông ấm: đèn cồn vàng, bóng đỏ rượu vang, không dùng xanh lạnh.
5. Chạy lại máy chơi người mới (scripts/naive-player*.mjs). Chú ý: bộ nhận dạng nút chính của máy chơi dựa vào màu action vàng (đỏ>240, lục>195, lam<170); đừng dùng màu vàng này cho chữ trang trí để khỏi gây nhầm.
## Ép buộc
Không in khoá API. Ảnh mới: ghi prompt vào assets-src/manifest.d/lane-extra.json, tôi sẽ sinh và nhuộm. Commit từng chặng; gate xanh (node scripts/gate.mjs), e2e 12/12 trước khi báo xong.
