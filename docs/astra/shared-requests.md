# Đề xuất cho phần dùng chung · vòng 7

`src/shared/safety.js` dựng cảnh báo S02 bằng `dialog.sf-dlg.sf-notice`. Đề nghị làn phụ trách `src/shared/safety.css` đặt nền riêng cho `dialog.sf-dlg.sf-notice`, không áp dụng sang hộp tạm dừng S22 hoặc hướng dẫn.

```css
dialog.sf-dlg.sf-notice {
  background: linear-gradient(90deg, #040d1bf2, #061729b8),
    url('/img/shared-warning-bg.webp') 78% center / cover, var(--bg-1);
}
```

Giữ `shared-warning-bg.webp` trong `public/img` cho tới lúc tích hợp. Không thay lời cảnh báo, thứ tự tiêu điểm, lựa chọn yên tĩnh hoặc `seenNotice`. Kiểm tra tương phản, cuộn ở cỡ chữ 150% và hai nút ở 390×844, 1366×768. Làn này không sửa hoặc ghi đè CSS của cảnh báo.
