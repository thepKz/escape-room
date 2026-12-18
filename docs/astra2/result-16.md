# Vòng 16 · astra-egg-2 · 18/12/2026

**Gate xanh. 212/212 test. Máy chơi 0 kẹt ở 390×844 và 1366×768. E2E 6/6 lượt đến kết, 0 cảnh báo.**

`git merge main` ở `20cfb9c`: `Already up to date.` Không sửa Game 1, Game 4, meta hay thư mục shared. Chỉ mở rộng script được chỉ đích danh; các phần kiểm mới nằm trong `tests`. Không cần sinh ảnh game hay yêu cầu shared mới. Ảnh do E2E ghi tạm vào `docs/evidence` đã trả về bản cũ.

## Chơi như thế nào

Mỗi lượt mở Chrome từ trang đầu, không nạp ván mẫu. `scripts/naive-player-g235.mjs` cùng `tests/naive-*.mjs` đọc chữ, nhãn, hình học trên màn hình và gợi ý. Không nhập bộ dữ liệu, đáp án, lời giải E2E, không đọc lưu trữ hay trạng thái game để giải. Khi chưa thấy đích chạm, máy tiến đồng hồ mô phỏng từng giây và báo kẹt ở 20 giây. Lỗi thao tác, suy luận mơ hồ và vùng chạm sai cũng làm lượt kiểm thất bại.

| Game | Phạm vi ở mỗi cỡ | Cách tìm bước tiếp |
| --- | --- | --- |
| Phòng Đèn | 14 chốt chính, 3 bảng ở Hầm nước, qua cửa, mở Chuyện cuối tháp | Theo vòng sáng, rẽ nhánh sau Cân cửa sắt. Tính lượng rót từ mực và dung tích; tìm nấc van và dịch hàng từ số cột. Hai lượt chọn hai kết khác nhau. |
| Tín Hiệu Cuối | T1–T9, chọn kết, sang Băng thứ hai T10–T15 | T1–T3 đọc máy và suy luận. T4–T15 mở tới bậc 3, đọc hướng dẫn rồi thao tác trên máy; có chỗ bậc 3 cho thẳng thứ tự. T8 mang độ lệch T6 sang giờ đỏ rồi cộng nhịp T7. |
| Hải Đồ Đêm Bão | Màn 1–8 tới nút Màn 9 | Đo mốc, đọc giờ, dùng gợi ý 3 để xác định răng đá ở màn 4. Đọc bảng triều, nội suy mặt cắt, vẽ hai chặng, đối nhịp đèn và dựng giao điểm. |

Đây là kiểm tự động theo quy tắc trên Chrome, không phải số liệu thử người mới. 390×844 mô phỏng cảm ứng, không đo tầm với ngón cái hay độ rung thực trên máy cầm tay. E2E là bộ kiểm độc lập, dùng dữ liệu đối chiếu sẵn có của repo.

## Chỗ kẹt và cách gỡ

| Điểm | Quan sát trước sửa | Thay đổi và kiểm lại |
| --- | --- | --- |
| Game 2, các mép phòng | Tâm vòng Trống sao giấy, Hòm đồ nghề, Về Hầm máy, Chuông ống, Lên Phòng nhật ký, Gáy sổ, Màn sắt và Trống đèn thấp ra ngoài hoặc sát mép. Có lần Về Hầm máy ở x = −113. | Dịch cảnh theo đích lúc cần. Kiểm tâm bằng `elementFromPoint` trước khi bấm, không dựa vào cuộn tự động của Playwright. |
| Cân, Túi da, Thang xoắn, Chuông ống, luồng phao, Gáy sổ | Đĩa, 24 bậc, hàng gõ, ô sổ chỉ cao 44 px; Túi da rộng 53 px; ba đích bờ 44×44. | Đích thả tối thiểu 56×56. Đo nút, nguồn kéo và đích thả ở 390 px. Vẫn có đường chạm thay kéo. |
| Cân cửa sắt | Chạm đúng **chữ trên quả cân** rồi kéo: phần chữ nhả bắt con trỏ cho nút cha, cả lượt kéo bị hủy. Hai đĩa vẫn trống. | Chỉ hủy khi chính nguồn mất đúng con trỏ; lấy đích lúc nhấc ngón. Kéo cả hai quả trên Chrome cảm ứng rồi mở chốt. |
| Hầm nước và cửa cuối | Thiếu quy tắc dừng rót, vòng van cuối, vòng dấu; chưa kiểm được lựa chọn sau khi cắm chìa. | Đưa quy tắc ra mặt máy, thêm ví dụ rót và tính van. Báo cột thiếu/thừa, có Đặt lại. Tách số chốt Hầm nước trên tổng kết; mở cả lời kết trong test. |
| Game 3, T1, T3, T5 và kẹp ảnh | T1 thiếu một phần px; ổ dây 70×50, mẩu băng cao 44. T5 hướng dẫn từng bước ghi C đến D khác nhãn Đầu/Cuối trên máy. | Nới vùng thả và khoảng hàng; theo số ở mép, cho phép đảo khi xếp. Thử đổi chỗ, Đặt lại rồi kéo từng mẩu. |
| T7–T9 | T8 có hai mốc cùng giây 56: 00:12:56 và 00:16:56. Chỉ nhìn giây không chọn được. T9 nhắc cả cần D trong khi còn cần C. | Ghi chênh lệch đỏ ngay cạnh giờ tháp. Ví dụ T7 qua ô 0, T8 qua phút, T9 bù vạch. Chỉnh lại bước cuối T9. |
| Hải đồ 4 | Dụng cụ ngắm không cho số đo cần ghi. B0 có thể ẩn ở tỉ lệ nhỏ; hai phao gần nhau. | Mở Đo hướng, chọn mốc theo tên từ Chỉnh. Bắt tay kéo trong bán kính 22 px, hút về mốc khi thả trong 28 px, ưu tiên gần nhất. Kéo đi rồi kéo về và đối chiếu số đo. |
| Hải đồ 5–8 | Một chỉ dẫn dùng cho nhiều ô khác nhau. Khó biết cần đổi dụng cụ, đọc bảng nào, ghim lúc nào; nhập sai chỉ báo chung. | Gợi ý theo ô, chi tiết trong Cách đo (i), ví dụ không phải số đích; báo đúng tên trường và khoảng nhập khi vẽ. Có Ô trước, Xoá nét hoặc Đặt lại dụng cụ, không xóa ván. |
| Hải đồ 7, 1366×768 | Lần xem ảnh ghép đầu: khi mở Chỉnh, thanh phóng to ẩn làm bản đồ nhảy sang hàng lưới cao gần 0. Bấm số vẫn được nên chỉ kiểm đáp án sẽ bỏ sót. | Cố định hàng của biển, thêm kiểm chiều cao bản đồ trong lúc chỉnh. Xem lại ảnh thấy F40, hai chặng và R5. |
| Mật độ khi thêm nút và lời dẫn | Lượt E2E đầu vẫn tới kết nhưng lặp 394 cảnh báo mật độ, sau đó còn 40 ở T5–T6. | Rút gọn lời dẫn. D3 có Đặt lại trong Gợi ý; T1, T2, T4, T5, T6, T8 trong Cách chơi; các máy khác có nút tại bàn. Giữ nguyên ngưỡng kiểm. Cuối cùng đỉnh 219 ký tự / 14 điều khiển, 0 cảnh báo. |

## Âm, rung, dấu máu và hù

- Khi bật âm, đúng dùng hai nốt đi lên, sai hai nốt đi xuống, nhận/ghép vật ba nốt. Rung lần lượt `12`, `[9,32,9]`, `[14,40,7]` ms nếu trình duyệt hỗ trợ. Vào yên tĩnh ngắt âm đang bật, không gọi phát tín hiệu mới hay rung.
- `tests/g235-feedback.test.mjs` đối chiếu ba chữ ký âm và rung, kể cả khi âm đang bật và khi thiếu API rung. Trên điện thoại mô phỏng, từng game thử công tắc âm và yên tĩnh, bấm lựa chọn trên ảnh dấu; kiểm lệnh phát nốt và gọi `navigator.vibrate`. Trong cả sáu đường chơi yên tĩnh không ghi nhận nốt hoặc rung.
- Kiểm chuyển ảnh xám → màu → xám qua Làm dịu trong cả ba game. Không thay tranh, nội dung máu hay lịch hù. Kiểm đích phòng và thao tác trên hải đồ khi có cảnh báo; cảnh đèn vẫn hiện bên cạnh bản đồ.

## Kết quả chạy

```text
npm test
DAT  hygiene 9799ms
DAT  unit tests 2163ms
DAT  data/game1/scripts/validate-board.mjs 72ms
DAT  data/game1/scripts/validate-case2.mjs 201ms
DAT  data/game1/scripts/validate-game1.mjs 77ms
DAT  data/game2/scripts/validate-game2.mjs 2798ms
DAT  data/game3/scripts/validate-game3.mjs 180ms
DAT  data/game4/scripts/validate-game4.mjs 85ms
DAT  data/game4/scripts/validate-shore.mjs 86ms
DAT  data/game5/scripts/validate-game5.mjs 89ms
DAT  data/game5/scripts/validate-offshore.mjs 87ms
DAT  data/meta/scripts/validate-meta.mjs 96ms
DAT  data/shared/scripts/validate-onboarding.mjs 67ms
DAT  data/shared/scripts/validate-scares.mjs 96ms
DAT  build 2295ms
DAT  naive-player-g235 28674ms
DAT  readability + onboarding 5209ms
DAT  naive-player 11077ms
GATE XANH

node --test (các tệp *.test.mjs trong tests và src)
tests 212, pass 212, fail 0, cancelled 0, skipped 0, todo 0

npm run build
vite v6.4.6 building for production...
165 modules transformed.
built in 1.00s

npm run e2e -- game2 game3 game5
Chrome 159.0.8154.107
game2-1366x768 · 190 bước · 1:139/13 131:155/14 190:143/6 · đỉnh 213/14 · 0 cảnh báo
game2-390x844 · 182 bước · 1:149/13 130:155/11 182:144/6 · đỉnh 213/14 · 0 cảnh báo
game3-1366x768 · 218 bước · 1:212/14 86:215/14 129:181/11 · đỉnh 219/14 · 0 cảnh báo
game3-390x844 · 218 bước · 1:209/14 86:212/14 129:180/11 · đỉnh 216/14 · 0 cảnh báo
game5-1366x768 · phần hai 98 bước · 22/22
game5-1366x768 · 234 bước · 1:212/14 56:199/14 132:203/5 · đỉnh 218/14 · 0 cảnh báo
game5-390x844 · phần hai 98 bước · 22/22
game5-390x844 · 234 bước · 1:214/14 56:175/14 132:172/5 · đỉnh 218/14 · 0 cảnh báo
6/6 lượt tới kết · 0 cảnh báo · 3017296 byte · 38.538 s

node scripts/naive-player-g235.mjs
Chrome 159.0.8154.107
1366x768 / Phòng Đèn: 4 phòng + Hầm nước, 17 chốt, tới kết
390x844 / Phòng Đèn: 4 phòng + Hầm nước, 17 chốt, tới kết
1366x768 / Tín Hiệu Cuối: T1–T15, hai băng
390x844 / Tín Hiệu Cuối: T1–T15, hai băng
1366x768 / Hải Đồ Đêm Bão: màn 1–8
390x844 / Hải Đồ Đêm Bão: màn 1–8
0 kẹt / 33.6 s

node tests/g235-mobile.mjs
Game 2: 17/17 bảng, 182 bước
Game 3: 15/15 bảng, 218 bước
game5-390x844 · phần hai 98 bước · 22/22
Game 5: 22/22 bảng, 234 bước
390x844: 0 lỗi
```

## Tám điểm đã xem

`node scripts/naive-player-g235.mjs --shots` rồi ghép bằng `node scripts/contact.mjs` (rộng 390 và 680 px mỗi ô). Đã xem cả hai tấm sau khi sửa. Quét CSS bổ sung của Impeccable gắn cờ 8 nét viền cũ của đồ vật/hiệu ứng; giữ nguyên hình vẽ, không phải cảnh báo E2E.

- [Điện thoại](r16-390.jpg): [Dãy van](r16-g2-van-390.png), [T5](r16-g3-bang-390.png), [T14](r16-g3-tia-390.png), [hai phao](r16-g5-phao-390.png). Đọc được từng mực, năm mép băng, hàng/cột và hai mốc khi chỉnh.
- [Máy tính](r16-1366.jpg): [Bàn thử đèn](r16-g2-den-1366.png), [T7](r16-g3-dia-1366.png), [đường F40](r16-g5-duong-1366.png), [giao điểm F54](r16-g5-tia-1366.png). Các cột đèn, cung đĩa và tuyến đo không bị lớp hiệu ứng che.

## Các chặng

`44dab03` Phòng Đèn, `5a84b6e` Tín Hiệu Cuối, `2794004` Hải Đồ, `8add70b` phản hồi và yên tĩnh, `3021922` kéo cảm ứng và bản đồ, `0fa6fb5` giảm mật độ, `93af524` thử đặt lại và đọc gợi ý, `3d414d7` ảnh.
