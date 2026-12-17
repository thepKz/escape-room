# Vòng 10 · Máy bờ và trạm bờ

Nhánh `lane/astra-egg-2`. Bước 0: `git merge main` tiến thẳng từ `51c95c5` đến `bda4117`, tiếp đến `ce09820` khi nối lại phiên. Bốn prompt của vòng này đã có trên `main`. Không push.

## A · Khung Hình Cuối

Ký đủ 12 màn, chọn **Cuộn thứ hai** trên phiếu rửa. Có thể chọn kết trước hoặc sau khi soi cuộn bờ. Nút **Cuộn I** trả về báo cáo, giữ bản nháp và các phép đo. **Trước** xem lại kết luận đã ký. Chơi lại ở phòng tối xoá cả hai cuộn. Mỗi màn có bẫy và ba gợi ý mở lần lượt, đọc lại được.

Máy tự chụp bên bờ là nguồn độc lập phục dựng sau bão, không thêm người lên đảo. Dấu máy bờ chậm bốn phút là dữ kiện riêng của máy này. Máy Mộc và đỏ vẫn nhanh bốn phút. Ảnh không xác định mặt người cầm đèn hoặc người đổi phiếu. C9 là giả định về thời gian ngâm, không phải thời điểm ai đó nhận được phim.

| Màn | Phép đối chiếu (có lời giải) |
| --- | --- |
| C1–3 · D3 | Hai cặp F10, F11 cho hiệu 8 phút; 16 và 56 lỗ sau B12 là B14 và B19. Chỉ DACB lật A nối đủ ba mép. |
| C4–7 · D4 | Dịch vòng (−2,+1) dư (7,7). Phơi 12 giây, trừ nền còn 6 và 18. Bắt nhịp từ chớp thứ ba: 3–1–2. Căn cọc (+1,−2), đèn chạy sang phải bốn ô. |
| C8–10 · D5 | B16 vay giờ bờ, sửa giờ Mộc 23:53 và dấu 9. Ảnh bờ 00:02 ngày 15; sau ngâm còn 27 phút đến F17. Im 23:43, màn 23:47, rời bậc 23:52. |

`data/game4/scripts/validate-shore.mjs` kiểm số nghiệm từ hình học, đồng hồ và dấu cạnh; `src/game4/shore.js` không đọc đáp án mẫu. Xét mọi cách xếp và lật một mảnh, mọi phép dịch trong thang, nấc phơi, điểm bắt đầu chu kỳ, phiếu sai. Các ô tính số có giá trị xác định, không phân biệt số 0 đệm. `tests/game4-shore-route.mjs` là tuyến độc lập. Bot thử đổi chứng cứ, sửa đáp án, tải từng ô, di trú v1 dở và đủ, giữ kết và liên kết meta.

`game4:state` giữ dữ liệu cuộn đầu và thêm `campaign.version = 2`. Chỉ phục hồi chuỗi lời giải hợp lệ liên tiếp sau khi đủ 12 màn đầu. `game4:progress` cộng hai cuộn, không đổi kết đã chọn.

Chạy lại trên `ce09820`: `node --test src/game4/logic.test.mjs tests/game4-*.test.mjs` đạt 20/20, `node scripts/gate.mjs` xanh, `npx vite build` đạt. `npm run e2e -- game4`: 2/2 tới 22/22 trong chế độ yên tĩnh, 195 bước mỗi khổ (71 bước mới), 0 cảnh báo. Đỉnh đo được 218 ký tự / 14 điều khiển ở [1366×768](game4-1366x768-second.png), 196 / 14 ở [390×844](game4-390x844-second.png). Số bước là thao tác tự động, không phải ước tính phút chơi.

Ảnh tạm: các bản in thật `g4-I*.webp` đang có. Hai prompt `g4-shore-contact`, `g4-shore-watch` trong `assets-src/manifest.d/lane2-extra.json`. Khi có ảnh, thay nền tiệm và cảnh ven bờ trong `light-table.js`; giữ hai ảnh của Mộc và lưới đo độc lập với điểm ảnh.
