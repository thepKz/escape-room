# Phòng Đèn · các điểm nối với engine

[Dữ liệu](../../data/game2/game2.js) chạy với `Game2Engine` hiện tại. Không cần thêm điều kiện để giải hay thắng. Những thay đổi dưới đây là đề xuất cho người giữ `src/`, chưa sửa mã nguồn.

## 1. Chặn nộp ngoài ổ, đi ngoài cửa

`submitLock` hiện so chuỗi và phát `lockResult.ok:true` **trước** `onOpen`, kể cả khi chưa có `openLock`. Dữ liệu kiểm lại phòng, nút trước, dụng cụ đã đặt và `trying:<id>` trong `onOpen`; nếu không hợp lệ thì xoá `lock:<id>`, không trao vật. Có thể thử bằng `dispatch({type:'submitLock',lock:'D3',value:'1M01K01K1'})` ngay lúc mới vào hầm: trạng thái không đổi nhưng phản hồi đúng vẫn sai ngữ cảnh.

- Đề xuất tuỳ chọn `data.requireOpenLock:true`. Khi chạy `{openLock:id}`, ghi `activeLock:{id,scene}`. Chỉ so đáp án khi đúng ổ đang mở ở đúng cảnh; nếu không trả `[{kind:'locked'}]`, không ghi cờ hay tăng số sai. Đóng bằng `{type:'closeLock'}`, khi giải đúng hoặc chuyển cảnh. Sai thì giữ ổ, không mất dụng cụ. Bật theo dữ liệu để demo vẫn có thể nộp thẳng như kiểm thử cũ.
- `dispatch({type:'goto',scene})` hiện đi thẳng được mọi nơi. Bàn chơi chỉ cần `tap` các cửa `len-*`, `ve-*`. Nếu mở sơ đồ chọn nhanh, thêm `data.restrictGotoToSeen:true` để chặn **sự kiện ngoài** tới cảnh chưa thấy, không chặn hành động `{goto:...}` nội bộ của cửa. Thử đi lên khi chưa mở H4 và quay lại sau khi đã mở S3.

## 2. Lưu thao tác dở, giữ đúng phản hồi

- `locks[id].kind` là `digits` (số ô ở `digits`) hoặc `dial` (mỗi `rings[].chars` là mảng ký tự). `mechanism` mô tả cách suy luận, không phải loại bàn phím. Giữ chuỗi khi gửi `value`, kể cả `0409` và `06`. `say` khi mở ổ cũng nằm ở `locks[id].prompt`, chỉ hiện một lần. `zoom.target` là đường dẫn ảnh, không phải phòng mới.
- Các cờ `placed:<id>:<vật>`, `trying:<id>`, `lock:<id>`, `done:<id>` đã giữ tiến độ. H2/S3 còn phải ghép và dùng sau khi mở ổ. D3 phải xoay chìa. Khi quay lại, `tap` mở lại ổ đã đủ dụng cụ. Từ lịch sử ghép có thể hiện phôi đã lắp; không cấp lại phôi bằng `giveItem`.
- Muốn khôi phục cả bánh quay dở, đề xuất `{type:'draftLock',lock,value}` ghi `drafts[lock]` trong lượt chơi; chỉ nhận giá trị đúng khuôn của ổ đang mở, không chấm. Giữ sau lần sai, xoá khi giải hoặc `reset()`. Hiện `wrong:<id>` chỉ đếm số lần sai. Có thể cho `lock.onWrong` chạy như `onOpen` nhưng chỉ phát `say`: H2 báo móc chưa tới; D3 nếu có nguồn bằng 0 thì hỏi “Kim hầm vừa về 0. Vệt giấy có chỗ nào xuống 0 không?”. Không đưa đáp án vào HTML.

## 3. Bão và hai cách khép cảnh

- `pressure` là dữ liệu cho giao diện. Đề xuất lưu `elapsedMs` theo lượt và cập nhật bằng `{type:'elapsed',deltaMs}` với khoảng thời gian chơi thực, không cộng thời gian rời trang. Bắt đầu ở thao tác đầu; dừng khi tạm nghỉ, ẩn trang, mở túi, xem trợ giúp hay đã thắng. Chọn pha cuối có `minute * 60000 <= elapsedMs`. Không hiển thị đếm ngược. Từ phút 90 chỉ đổi vạch nước và tiếng sóng; thử đi qua mốc này khi đang xếp N4, tải lại và tiếp tục cả hai kết. Không thêm điều kiện giờ vào `requires`, `onOpen` hoặc `win`.
- `win` hiện không mang mã kết. Đọc `state.flags['ending:' + id]` để lấy `data.endings[id].text`, hoặc giữ `say` cùng lượt trước khi phủ màn thắng. Hai lựa chọn `got-khuyet` và `khan-xo` đều dùng chìa sẵn ở cửa. Sau khi thắng, không cho lựa chọn thứ hai ghi đè. Không cần đọc lưu của Game 1 hay Game 3.
