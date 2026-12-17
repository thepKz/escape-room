# Mật Thất Lam

Bộ trò chơi phá án và thoát hiểm chạy trên web, tông xanh, dùng được trên điện thoại (390x844) và máy tính (1366x768). Cùng một đêm bão 14/11/1999 trên Lam Đảo: ngọn đèn hải đăng tắt lúc 23:47. Hư cấu hoàn toàn.

| Game | Kiểu chơi | Trạng thái |
|---|---|---|
| 01 Hồ Sơ Lam Đảo | Bàn điều tra: 14 tài liệu, đèn UV, đặt chồng, sổ bằng chứng, nối chỉ, 5 trọng điểm | chơi trọn (bot test) |
| 02 Phòng Đèn | Thoát phòng point-and-click, 4 phòng, 14 nút, 26 vật | chơi được, đang làm cơ chế riêng từng nút |
| 03 Tín Hiệu Cuối | Đài vô tuyến, 9 câu giải mã, hai kết | chơi trọn (bot test) |
| 04 Khung Hình Cuối | Phòng tối: rà cuộn phim, 12 màn | thử nghiệm |
| 05 Hải Đồ Đêm Bão | Hải đồ: phương vị, độ sâu, thủy triều | đang dựng |

## Chạy

```sh
npm install
npm run dev          # phát triển, http://localhost:5173
npm run build        # ra dist/
npm run preview      # xem bản build ở cổng 4780
npm test             # gate: test, trình kiểm dữ liệu, build (ghi gate-report.json)
```

Chơi ngoại tuyến sau lần tải đầu (service worker). Tiến độ lưu tự động trên thiết bị (localStorage), có nút xoá ở trang chủ.

## Cấu trúc

- `src/hub`, `index.html`: trang chủ.
- `src/game1..game5`, `game1..5.html`: từng game; logic là hàm thuần có test (`*.test.mjs`).
- `src/shared`: theme xanh, font tiếng Việt (`@fontsource`), âm thanh tổng hợp bằng WebAudio, lưu trữ, kéo/zoom, ScareManager (khoảnh khắc rợn có nhịp), PWA.
- `data/gameN/`, `data/shared/`: dữ liệu vụ án, câu đố, lịch rợn, hướng dẫn đầu; mỗi bộ có trình kiểm `scripts/validate-*.mjs`.
- `docs/`: concept, kế hoạch tổng (`01-master-plan.md`), luồng người dùng, thiết kế từng game, sổ cốt truyện `astra/bible.md`.
- `public/img`: ảnh sinh bằng `scripts/gen-image.mjs` (manifest ở `assets-src/`), không chữ trong ảnh; chữ trong game là HTML.
- `lanes/`: brief và prompt giao việc cho các làn (người và AI) theo quy trình bằng chứng.

## Quy trình

Mốc chỉ đóng khi `node scripts/gate.mjs` xanh và đã xem bằng trình duyệt ở hai cỡ màn hình. Nội dung hư cấu, không dùng người thật, không máu me; có Chế độ yên tĩnh tắt hiệu ứng rợn.

## Hỗ trợ và giới hạn đã biết

- Trình duyệt: Chrome/Edge/Firefox bản hiện hành, Safari iOS và macOS >= 15.5 (cần `<dialog>`, `structuredClone`, `findLast`). Bản cũ hơn không được hỗ trợ.
- Đây là trang tĩnh: đáp án nằm trong gói tải về, người chủ động mở DevTools có thể xem được. Đây là spoiler có chủ ý; không có máy chủ chấm điểm.
- Tiến độ lưu trong localStorage của từng thiết bị; xoá dữ liệu trình duyệt sẽ mất tiến độ (Hồ sơ chung có xuất/nhập nhật ký JSON).
- Service worker chỉ hoạt động trên HTTPS hoặc localhost.
