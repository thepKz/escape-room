# Đề xuất cho phần dùng chung

## Vòng 11 · Kiểm lại trang chủ ngoại tuyến

Trên nền `ce09820` với Chrome 159, `npm run e2e` vẫn tái hiện ở 390×844 và 1366×768: worker trả HTML cho mô-đun khi mở lại `index.html` ngoại tuyến lần đầu. Game 1 mở được; tải lại trang chủ khi có mạng rồi thử lại thì đạt. Cả 12 lượt chơi tới kết nhưng lệnh trả mã 1. Đề nghị làn chung kiểm tra `Vary: Origin` và giới hạn dự phòng HTML cho điều hướng như phiếu vòng 9. [Đầu ra vòng 11](result-11.md).

## Vòng 9

## Trang chủ ngoại tuyến sau lần cài đầu

**Còn lỗi trên nền `ce2132a`**, đã có bản nạp trước của `public/sw.js` từ `8f1303f`. `npx vite build` rồi `npm run e2e` chạy `tests/e2e/offline.mjs` trong hai ngữ cảnh Chrome mới. Mở `index.html`, bật yên tĩnh, chờ worker kiểm soát trang, vào Game 1 và bỏ qua tập. Ngắt mạng, mở lại trang chủ trong thẻ mới. Cả 390×844 và 1366×768 đều có `cache trang chủ=true, trang chủ=false, game1=true, thử lại=true`. Sau một lần tải lại có mạng, trang chủ hoạt động ngoại tuyến.

Quan sát trong Vite preview: biểu thức nạp trước khớp cả sáu tệp JS/CSS của trang chủ. Trước khi ngắt mạng, `cache.keys()` có `/assets/index-BB8g_j2A.js`, bản lưu có MIME `text/javascript`, `Vary: Origin`. Khi ngoại tuyến, Chrome nhận **`text/html;charset=utf-8` từ worker cho chính URL JS đó**. Mô-đun không chạy, `#games [href="game1.html"]` hết hạn sau 6 giây. Khóa lưu lúc cài không có `Origin`, khóa sau khi tải lại trực tuyến có `Origin` của trang.

Đề nghị làn chung đối chiếu `cache.match(event.request)` với phép tìm bỏ qua `Vary` cho riêng tài nguyên băm tĩnh cùng nguồn. Kiểm tra giả thuyết lệch `Origin` trước khi sửa. Không dùng `index.html` làm dự phòng cho JS/CSS. Chạy lại từ ngữ cảnh mới và kiểm tra giao diện thực thay vì chỉ kiểm tra có khóa. [Đầu ra](result-9.md).

## Cảnh báo dùng chung S02

Khi mở thẳng `meta.html` với kho trống, `dialog.sf-notice` của `src/shared/safety.js` riêng nó đo **260/2** trên cả hai khổ, dù bảng phía sau đã ẩn. Hộp cài đặt S22 là 160/5. Đề nghị rút gọn hai đoạn cảnh báo S02 về dưới 220 ký tự tính cả tiêu đề và nút, vẫn giữ đủ nội dung an toàn. E2E đã xác nhận thông báo trên trang chủ trước khi vào các trò nên không đi qua S02 ở Hồ sơ. Không sửa tệp dùng chung trong làn này.

## Vòng 7

`src/shared/safety.js` dựng cảnh báo S02 bằng `dialog.sf-dlg.sf-notice`. Đề nghị làn phụ trách `src/shared/safety.css` đặt nền riêng cho `dialog.sf-dlg.sf-notice`, không áp dụng sang hộp tạm dừng S22 hoặc hướng dẫn.

```css
dialog.sf-dlg.sf-notice {
  background: linear-gradient(90deg, #040d1bf2, #061729b8),
    url('/img/shared-warning-bg.webp') 78% center / cover, var(--bg-1);
}
```

Giữ `shared-warning-bg.webp` trong `public/img` cho tới lúc tích hợp. Không thay lời cảnh báo, thứ tự tiêu điểm, lựa chọn yên tĩnh hoặc `seenNotice`. Kiểm tra tương phản, cuộn ở cỡ chữ 150% và hai nút ở 390×844, 1366×768. Làn này không sửa hoặc ghi đè CSS của cảnh báo.

## Vòng 13 · Nhiễu CRT có thể ngắt

Đề xuất `audio.noise({ duration, gain, signal })` dùng lại bộ đệm nhiễu và đường âm lượng chung của `src/shared/audio.js`. Hiện `noise()` chỉ dùng nội bộ. Cho phép huỷ tiếng xì, `creak` và `tone` đang phát bằng `AbortSignal` khi đổi phòng, mở bảng hoặc bật yên tĩnh. Trong lúc chờ, CRT dùng `player().staticBurst` sẵn có của Game 3, huỷ bằng `dispose()`; `creak` và `tone` dùng API hiện hành, không có tay cầm để ngắt riêng phần đuôi đã phát.
