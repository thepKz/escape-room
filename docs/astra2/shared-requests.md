# Đề xuất tích hợp Game 1 · vòng 9

- Hồ sơ chung có thể dẫn thẳng tới `./game1.html` khi đủ năm chữ ký Lam Đảo. Đổi tên liên kết thành “Xem Bậc Tây” nếu bổ sung đường dẫn chọn hồ sơ trong lượt tích hợp sau. Không mở khoá bằng tham số URL: để Game 1 kiểm lại bằng chứng và chữ ký khi khôi phục.
- `game1:state.version` là 3, có `active` và `cases` theo khoá `lam-dao`, `bac-tay`. Hiện vẫn xuất Lam Đảo tại gốc với `v: 2` cho `src/shared/crossref.js` và `data/meta/sources.json`. Khi meta đọc được cả hai định dạng, ưu tiên `state.cases?.['lam-dao'] ?? state` cho các dây cũ. Không lấy dòng `B` thay cho `D` và không buộc người đã mở kết chung phải giải lại.
- Trang chủ đọc `game1:progress` trên 11 trọng điểm. Đề nghị cập nhật dòng giới thiệu và thời lượng của Game 1 trên trang chủ khi tích hợp. Không thay đơn vị “trọng điểm” bằng số tài liệu.

## Vòng 14, game 2, 3, 5

Đã nhận `prefs.softenBlood`, công tắc chung và `src/shared/mission.js` từ `0500ca3`. `src/game2/mission.js` nối `{goal, nextHint}` vào `{goal, hint}` và không dùng khoá tạm nữa. Giữ truyện riêng có lưu từng ảnh.

## Vòng 18, game 2, 3, 5

- `src/shared/mission.css`: đề nghị tách màu chữ gợi ý khỏi `--action` cho `.task-hint`, `.guide-line` và `.scene h2`. Ba trò đã dùng `--lamp` riêng cho phần tương ứng, không đổi nút hành động chung.
- `tests/game2-furniture-browser.mjs` (bài phụ ngoài gate): cập nhật khởi tạo tùy chọn với `softenBlood`, đi qua truyện bằng `[data-skip]` thay vì chỉ đặt `gameN:onboarding`. Ở 390×844 cần cuộn từng chốt vào tầm nhìn và chọn điểm chạm đồ đạc không trùng nút; tọa độ cũ không còn kiểm tra đúng cửa sổ và tủ. Chưa sửa tệp ngoài làn.
