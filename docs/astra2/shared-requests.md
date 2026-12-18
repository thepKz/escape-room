# Đề xuất tích hợp Game 1 · vòng 9

- Hồ sơ chung có thể dẫn thẳng tới `./game1.html` khi đủ năm chữ ký Lam Đảo. Đổi tên liên kết thành “Xem Bậc Tây” nếu bổ sung đường dẫn chọn hồ sơ trong lượt tích hợp sau. Không mở khoá bằng tham số URL: để Game 1 kiểm lại bằng chứng và chữ ký khi khôi phục.
- `game1:state.version` là 3, có `active` và `cases` theo khoá `lam-dao`, `bac-tay`. Hiện vẫn xuất Lam Đảo tại gốc với `v: 2` cho `src/shared/crossref.js` và `data/meta/sources.json`. Khi meta đọc được cả hai định dạng, ưu tiên `state.cases?.['lam-dao'] ?? state` cho các dây cũ. Không lấy dòng `B` thay cho `D` và không buộc người đã mở kết chung phải giải lại.
- Trang chủ đọc `game1:progress` trên 11 trọng điểm. Đề nghị cập nhật dòng giới thiệu và thời lượng của Game 1 trên trang chủ khi tích hợp. Không thay đơn vị “trọng điểm” bằng số tài liệu.

## Vòng 14, game 2, 3, 5

Xin thêm `prefs.softenBlood`, nút Làm dịu hình ảnh máu và bỏ câu “Không có máu me” trong cảnh báo chung, kể cả trang chủ. Bản cục bộ `src/game2/mission.js` ưu tiên cờ boolean ấy, tạm lưu `matthat:soften-blood` nếu chưa có. Khi có thanh chung, nối `{goal, nextHint}`. Giữ truyện thay bài tập thao tác riêng.
