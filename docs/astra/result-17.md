# Vòng 17 — Chỉ việc bằng lời nói

Ngày 18 tháng 12 năm 2026, nhánh `lane/astra-egg`. Bước đầu `git merge main` trả về `Already up to date` ở `e65a452`. Không sửa Game 2, 3, 5 hay `scripts/`.

## Phạm vi thực tế

Game 4 có **22 màn tính điểm**, không phải 24: `frames.json` có 24 ảnh và 12 màn M1 đến M12, `shore.json` có 10 màn C1 đến C10. Đã sửa toàn bộ. Hai bài dịch vòng C4 và C7 mỗi bài có hai bước hướng dẫn: căn vòng, rồi đọc kết quả khi đã chọn cả chiều ngang và dọc. Tổng cộng **24 bước chỉ việc**, không thêm câu đố hoặc thay định dạng bản lưu. M3 còn đổi chữ theo trạng thái đảo màu.

- M1 ghi “Xếp số ở mép phim từ nhỏ đến lớn.” Ngay dưới có “Mép trái đọc ngược: 02 là 20.” Thẻ ghi “Số 17, mép phải”, “Số 01, mép trái”. Số đã chọn hiện theo chiều đọc, chạm để bỏ. Chỉ khi chủ động hỏi rồi bấm “Nhìn vào đâu?” mới được chỉ số nhỏ nhất còn lại.
- Hai cuộn dùng cùng câu chỉ việc trên bàn và trong “Làm gì tiếp?”. Mỗi bước có ví dụ riêng trong “Xem mẫu”. Nút dịch ảnh, đọc giờ, đo và chọn ảnh dùng chữ. Bảng ở bờ phân biệt giờ Mộc, giờ bờ và giờ tháp.
- Game 1: So hai tờ, Nối ý, đèn UV và giấy than có câu chỉ việc, ví dụ và nhãn mới. Viết lại hướng dẫn 6 phép của Lam Đảo và 10 phép của Bậc Tây. Giữ các tầng gợi ý của Lam Đảo và giá trị lưu của từng lựa chọn.
- `tests/ux-voice.test.mjs` nằm trong nhóm `*.test.mjs` mà gate tự tìm. Kiểm trần 18 từ, ký hiệu thay chữ, danh sách từ nghề, giải nghĩa ngay dòng đầu, mẫu một dòng và trùng dữ liệu lời giải. Có ca âm cho luật. Luật bắt được “bản dập” ở D01.d, đã đổi thành “dấu giày trên vôi”. Kiểm tự động không thay thế việc đọc lại nghĩa của ví dụ.

## Chơi lại bằng điện thoại

`tests/game4-investigate.mjs` mở Chrome mới, 390 × 844, có cảm ứng. Lượt này tách khỏi e2e kiểm đáp án. Không nhập bộ giải, tệp lời giải, đường đi có sẵn hay đọc bản lưu. Đọc chữ hiện trên bàn, dùng tên nút, chụp ảnh và chạm. Với các lựa chọn cần diễn giải ảnh, kịch bản ghi lại quyết định theo nhãn nhìn thấy; không phải bộ nhận dạng ảnh tổng quát.

| Màn | Quan sát và cách gỡ |
| --- | --- |
| M1 | Đọc bên mép, đảo chữ số bên trái rồi chọn từ nhỏ đến lớn. Nhãn được ngắt dòng đồng nhất để số và bên không dính nhau. |
| M2 | Lượt kiểm ban đầu bấm Kiểm tra trước khi đặt giờ. Cho xem giờ đang chỉnh và giờ chuông, làm nổi thao tác cần bấm. Lượt chơi tính độ lệch từ hai giờ hiện trên bàn. |
| M3 | Bản đảo màu từng chỉ tìm ô sáng. Dùng đúng màu của cửa ở chế độ đang xem, soi rồi chọn tất cả cửa có bốn ô. |
| M4 | Thử các thời gian in, so cả phần giữ được và phần trắng với ngưỡng trong câu chỉ việc. |
| M5 | Dịch theo phản hồi cho tới khi khớp. Phân biệt đồ cố định với ghế và áo, loại mưa và chuông. Giữ lời chứng lúc 21:05 về thùng giấy. |
| M6 | Gót quá nhạt trên điện thoại, ảnh có lúc chưa giải mã xong khi chụp. Thêm mô tả hướng lõm và chỗ mẻ, chờ ảnh hiện trước khi lưu. |
| M7 | Lượt đầu chỉ chọn một ảnh vì nền vôi ở ảnh kia tối hơn. Nhắc chiếc thước gỗ trong câu chỉ việc. Kiểm lại vùng màu gỗ phía dưới và nền vôi bằng điểm ảnh của từng thẻ. |
| M8 | Căn hai dấu cộng rồi xem đường nào đè lên đường nào. Tách thứ tự vết khỏi số người. |
| M9 | Chấm giữa đèn và hai tia, đọc góc trên bàn rồi so độ sáng ở cuối. |
| M10 | Đo cột và thùng trên hai ảnh. So độ dài theo chiều cao và góc của cùng một vật. |
| M11 | Bật đèn đỏ, đọc vị trí chấm qua năm ảnh. Giới hạn thao tác chọn ở nhóm câu trả lời vì tiêu đề cũng có chữ “trên phim”. |
| M12 | Dùng bốn bằng chứng về giờ, vị trí và hai đèn. Ký điều ảnh chứng minh, không đoán động cơ. |

**Lượt chạy lại từ đầu:** phiếu đã ký, 12/12 màn, 1200/1200 điểm, 0 gợi ý, 0 lần sai. Đây là số của lượt cuối, không tính lần thử bị kẹt ở M7.

## Kiểm tra cuối

Chrome 159.0.8154.107. Lượt e2e đầu có 172 cảnh báo mật độ chữ. Đã bỏ thông tin lặp, gọn hóa nhãn và lời nhắc, không đổi ngưỡng kiểm. Lượt cuối:

| Kiểm tra | Kết quả |
| --- | --- |
| `npm test` | GATE XANH, 18 bước. Bộ unit 217/217, gồm 6 kiểm tra giọng văn. |
| `npx vite build` | Đạt, 1,34 giây. |
| `npm run e2e -- game1 game4 meta` | 6/6 tới kết, 0 cảnh báo, 48,457 giây. 1366 × 768 và 390 × 844. |
| Game 1 | Mỗi lượt 596 bước, cả hai hồ sơ 11/11, Bậc Tây 100/100. |
| Game 4 | Mỗi lượt 235 bước, cả hai cuộn 22/22. Đỉnh chữ và nút: máy tính 220 và 14, điện thoại 218 và 14. |
| Meta | 37 bước mỗi lượt. Dùng bản lưu mẫu cho các trò ngoài phạm vi 2, 3 và 5. |

## Tám ảnh đã xem

Đã ghép và xem tám ảnh điện thoại từ lượt chơi lại: [mép phim](r17-01-mep-phim.png), [cửa sổ](r17-02-cua-so.png), [so ảnh](r17-03-so-anh.png), [dấu giày](r17-04-dau-giay.png), [bậc thềm](r17-05-bac.png), [hai gót](r17-06-got.png), [đo góc](r17-07-do.png), [đo bóng](r17-08-bong.png).

```powershell
npm test
npx vite build
$env:R17='1'; node tests/game4-investigate.mjs
$env:E2E_SHOTS='dist'; npm run e2e -- game1 game4 meta
```

Các chặng: `cccafcb` cuộn đầu, `834ad7b` cuộn bờ, `dc17e2f` hai hồ sơ, `9f582f7` luật trong gate, `e0da6bc` lượt chơi và sửa sau kiểm. Ảnh và báo cáo nằm trong commit tiếp theo.
