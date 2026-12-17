# Vòng 8 · Phiếu lỗi cho làn 1

Tái hiện bằng `npx vite build` rồi `npm run e2e` từ gốc kho. Chrome, không yêu cầu giảm chuyển động của hệ điều hành. Ở trang chủ chọn “Vào chế độ yên tĩnh”; bỏ qua màn tập ở mỗi trò. Hai cỡ bên dưới lần lượt là 390x844 cảm ứng và 1366x768 chuột, phím. Số đo mật độ là ký tự/điều khiển theo `window.__density()` trong khung nhìn, không lọc lớp nền. Mỗi dòng log là một lần phát hiện, không nhất thiết là lỗi riêng.

## Ngoại tuyến

- **Cao · Trang chủ không mở được sau lượt đầu.** `public/sw.js:5`, `public/sw.js:12`, `src/shared/pwa.js:4`. Ngữ cảnh mới, tải `index.html` một lần, chờ worker kiểm soát trang, mở `game1.html` lần đầu. Ngắt mạng, mở từng URL trong thẻ mới. Cả hai cỡ: không có `caches.match('index.html')`, điều hướng trang chủ lỗi `net::ERR_FAILED`, còn Game 1 hiện đúng phần mở đầu qua worker. Bật mạng, tải lại trang chủ đúng một lần rồi ngắt mạng: trang chủ hoạt động. Worker không nhận được yêu cầu điều hướng ban đầu trước lúc cài và không nạp trước trang chủ lúc cài. Cần tính cả các tài nguyên để dựng danh sách trò, không chỉ HTML.

## Game 2

- **Trung bình · Mất tiêu điểm khi đổi phòng.** `src/game2/ui.js:303`, `src/game2/scene.js:69`, `src/game2/scene.js:91`. Sau H4, S3, N4, lần lượt chọn `len-thang-xoan`, `len-phong-nhat-ky`, `len-buong-den`. `document.activeElement` trở về `body` ở cả ba cửa, trên cả hai cỡ. Nút có mã cũ không có trong danh sách vừa dựng. Nên đặt tiêu điểm dự phòng vào tên phòng hoặc điểm tương tác đầu tiên.
- **Trung bình · H3 mất tiêu điểm, chữ vượt ngưỡng ở H3 và N3.** `src/game2/ui.js:320`, `src/game2/scares.js:41`, `src/game2/scares.js:125`. Qua H1, H2, để đồng hồ chơi chạy mười phút, dịch trống H3 hai nấc rồi nộp. Khi M06 hiện bản nhẹ (`.gentle`), tiêu điểm rơi về `body` ở cả hai cỡ, máy tính đo 224/11. Ở N3 chọn B, R rồi nộp: 224/13 trên máy tính. Mốc tương ứng là bước 21 và 68 trên máy tính. Không có âm thanh rợn hay màn tối ở M06.

## Game 3

- **Cao · Đích cảm ứng nhỏ hơn 44 px.** `src/game3/puzzles/dial.js:42`, `src/game3/puzzles/morse.js:15`, `src/game3/controls.js:67`. Ở 390x844, mở T1, đo `rect[data-key^="peak:"]` (31,8 × 75,2 px); chuyển T2, đo `[data-key^="run:"]` (rộng từ 4,8 px, cao 70 px). Đây là các vùng nhận thao tác riêng dù nằm trong dụng cụ lớn. Bộ đo chung không liệt kê các vùng SVG và vạch này; phép đo bổ sung dùng `getBoundingClientRect()`. Có thể chạm nhầm vạch cạnh bên.
- **Trung bình · Xác nhận cuối vượt mật độ.** `src/game3/finale.js:56`, `src/game3/shell.js:254`. Hoàn tất T1–T9, chọn niêm trên điện thoại hoặc phát trên máy tính, dừng trước khi xác nhận. Đo được 266/13 và 254/13. Bộ đo thấy cả chữ phía sau hộp thoại; cần đối chiếu lớp nền khi xử lý.

## Hồ sơ chung

- **Trung bình · Thiếu bộ đo.** `src/meta/main.js:1`, `src/shared/density.js:22`. Mở `meta.html` hoặc tải lại `meta.html#B`, `typeof window.__density` trả `undefined`. Sau khi báo lỗi, E2E nạp nguyên mô-đun đo từ `src/shared/density.js` vào thẻ này để tiếp tục kiểm tra. Không ghi vào dữ liệu chơi.
- **Cao · Dồn quá nhiều chữ và lựa chọn.** `src/meta/board.js:15`, `src/meta/workbench.js:30`, `src/meta/workbench.js:44`, `src/meta/main.js:42`, `src/meta/finale.js:46`. Dùng cùng hồ sơ đã qua năm trò, mở bảng: 324/12 và 1117/31. Ngăn A: 436/7 và 518/12. Giải A, mở B, chọn E6: 270/72 và 575/75 (lưới 64 ô). Mở C sau B: 591/5 và 733/18. Chọn gửi hoặc giữ rồi xem báo cáo: 557/6 và 584/9. Cần chia bước hoặc thu gọn phần đọc, đồng thời bảo toàn điều hướng bàn phím của lưới.

Các tệp nguồn của Game 2, Game 3, Hồ sơ chung, trang chủ và worker không thay đổi trong làn này. Xem [bằng chứng](../evidence/README.md) và [đầu ra](result-8.md).
