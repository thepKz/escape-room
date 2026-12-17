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

## B · Hải Đồ Đêm Bão

Từ báo cáo 12/12, chọn **Hải đồ thứ hai**. **Sổ** giải thích cách đọc từng phép đo. Nhập quãng máy, góc ngắm, dòng hoặc ngả để dựng thử trên lưới. **Trước** xem lại kết luận, **Bản I** về báo cáo mà không mất bản nháp. Mỗi màn có một bẫy và ba gợi ý mở dần. Nút an toàn theo đúng bàn đang mở, kể cả khi tải lại. Chơi lại ở bản I xoá cả hai bản.

Đêm 15–16/11/1999, trạm bờ theo tàu cá Cò Biển, không phải Sáo Nâu. Dữ kiện mới nằm trong `data/game5/offshore.json`. Phép đo dùng thẻ tự sai, lệch từ, vị trí đá và mốc giờ của `charts.json`, nhưng bảng triều và dòng riêng của đêm thứ hai. H10 là phép thử giả định: không thêm chuyến đổ bộ hay bức điện nào vào đêm 14–15/11.

| Màn | Lời giải và bẫy |
| --- | --- |
| H1–2 · D3 | Tự sai +1°, lệch Đông +2° đưa 358° qua Bắc tới 001°, đối hướng 181°. Máy đi 480 m; cộng dòng đủ 6 phút được B ở 1.560 m Tây, 380 m Bắc. |
| H3–4 · D4 | Hai góc thật 135° và 90° cho C ở 1.200 m Tây, 300 m Bắc, cách B 369 m. Trừ vệt máy khỏi CD: dòng 10 m/phút Tây, 20 m/phút Nam, trôi 134 m. |
| H5–6 · D4 | Lưới cấm cả biên. Ngả C dài 417 m, thêm 84 m. R1 đủ 310 cm lúc 22:35, phải đợi 5 phút; 22:34 mới có 308 cm. |
| H7–8 · D5 | Rời ngay 22:30: B dài 474 m, hở 102 m. C chỉ hở 99,50 m, không được làm tròn trước khi so với 100 m. Bù dòng Đông bằng mũi 217°, tiến Nam 40 m/phút, đi 320 m. |
| H9–10 · D5 | Cò Biển đến lúc 00:04 ngày 16, ở 580 m Nam, sau bức điện 85.864 giây. Sáo Nâu chỉ có 896 giây từ lúc vớt Minh. Đường M–S–V dài 1.434 m, thiếu 512 m ngay cả khi không dừng ở bậc. |

`src/game5/offshore.js` tính từ chứng cứ, không dùng đáp án bot. Chỉ nhận số nguyên có sai số **nhỏ hơn 0,5** theo đơn vị ghi trên ô; cho phép số 0 đệm. Thử đủ các ngả, xét từng đoạn và chọn đường hợp lệ ngắn nhất trước khi làm tròn. `data/game5/scripts/validate-offshore.mjs` kiểm điểm giao, phút mở cửa, nghiệm nguyên, các phương án và trường hợp đồng hạng. `tests/game5-offshore-route.mjs` là tuyến bot độc lập.

Lưu: `game5:state.campaign.version = 2`. Giữ `state.version = 1` của bản đầu để bộ đối chiếu meta đọc được 12 màn cũ. Ván dở giữ điểm tàu, số lần thử, gợi ý và màn hiện tại. Không mở bản II chỉ bằng cờ thắng. Khi tải, kiểm lại từng bản ghi đã ký và dừng ở bản sai đầu tiên. `game5:progress` gộp 22 màn. Bot thử cả ván v1 dở, v1 đủ, bản ghi hỏng, đổi dòng, đổi giờ qua đá và từ chối hai ngả đồng hạng.

Ảnh thật dùng tạm: `g5-tex-sea.webp`, `g5-l02-compass.webp`, `g5-l06-fishing.webp`. Khi có `g5-offshore-desk` và `g5-offshore-trawler` theo prompt trong `assets-src/manifest.d/lane2-extra.json`, thay hai nền `.compass`, `.rollover` trong `src/game5/plotter.css`. Không cần sửa phép dựng hình.

## Kiểm tra cuối

- `node --test src/game5/logic.test.mjs tests/game5-*.test.mjs`: 20/20, gồm 5 bài ngoài khơi. `node tests/game5-browser.mjs` kiểm cả kết A và B, ba sự kiện, tải lại và chơi lại bản I.
- `node scripts/gate.mjs`: xanh, gồm cả hai validator mới. `npx vite build`: đạt.
- `npm run e2e -- game4 game5`: 4/4 lượt tới 22/22 ở chế độ yên tĩnh, 0 cảnh báo, không có đích chạm dưới 44 px ở khổ cảm ứng. Game 4 giữ các số đo phần A. Game 5 mỗi khổ 232 bước, trong đó 98 bước phần hai; đỉnh 217 ký tự / 14 điều khiển ở [1366×768](game5-1366x768-second.png), 203 / 14 ở [390×844](game5-390x844-second.png).
