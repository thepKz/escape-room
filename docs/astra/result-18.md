# Vòng 18 · Tông cổ điển và tương phản sau đổi màu

Ngày 18/12/2026, nhánh `lane/astra-egg`. Đã chạy `git merge --no-edit main`: hai nhánh cùng ở `efe3d02`, không cần tạo commit merge. Bản kiểm cuối: `7b35c35`, Playwright với Chrome 159.0.8154.107 trên Windows.

**Gate 19/19, unit 220/220, e2e 12/12, không cảnh báo e2e. Cả hai máy chơi đều không kẹt.**

## Những chỗ đã sửa

- Trang chủ, hub và phần dùng chung: giữ nền óc chó, giấy da, nút rượu vang. Tách đồng thau, ánh đèn và chữ hiện dưới UV khỏi `--action` vàng. Dùng Lora, nét đôi mảnh, khung giấy, tem và bo 4 px cho thẻ hồ sơ; không dựng lại bố cục.
- Hồ Sơ Lam Đảo: bỏ sắc bạc hà trên tem, thông báo và đèn UV; chỉnh mực đỏ, nền giấy, chữ ký lời khai, số trên dụng cụ. Ở Bậc Tây, dây đi qua nhãn B06 và biểu tượng trên thẻ khác. Đã kiểm chứng bằng cách ẩn riêng dây tại bước 365 và 503 rồi cho dây luồn dưới vùng tem bằng mặt nạ SVG, kể cả khi di chuyển tờ giấy.
- Khung Hình Cuối: âm bản có lớp sepia sau phép đảo màu. Số trên phim và điểm đo có nền riêng; chữ A/B có viền tối, tách khỏi độ mờ khi chồng ảnh. Viền đôi, gạch dưới, vạch đứt và nhãn trạng thái giúp nhận ra lựa chọn không cần phân biệt màu.
- Hồ sơ chung: tăng độ tối sau tên vụ, đặt tiến độ điện thoại dưới tên thay vì đè lên ảnh. Biểu tượng ngăn đang mở dùng màu mực của nút. Dấu hải đăng được nhuộm ấm, ảnh báo cáo xuất từ canvas lấy màu từ theme và có khung đôi.
- Hiệu ứng: giảm chớp sáng, bỏ đảo màu lạnh lúc giật mình; dùng vàng đèn cồn, bóng đỏ rượu và vết nâu ấm. Đã kiểm tra đèn đỏ M11 và hiệu ứng chung ở hai cỡ màn: phân biệt vết đầy đủ với làm dịu, lớp phủ không hiện khi yên tĩnh hoặc giảm chuyển động.

Đã xem ảnh trước/sau trên hai cỡ màn, rà SVG, canvas, CSS, JS và 267 tệp ảnh trong `public`. `node scripts/retone.mjs --dry` báo 0/152 tệp cần đổi. Đối chứng trên Chrome 390 px ở trang chủ, Game 1, Game 4 và Meta: các điểm có lam cao hơn đỏ trên 10 đơn vị biến mất khi ẩn chữ hoặc chạy `--disable-lcd-text`. Đây là viền khử răng cưa LCD, không đổi cách trình duyệt vẽ phông trong game. Không sinh ảnh mới, không sửa `public` hay manifest.

## Đo AA

`scripts/check-readability.mjs` đã kiểm chữ trên nền đặc nhưng không đo icon và bỏ qua SVG. Đã thêm `data/shared/scripts/validate-contrast.mjs` cùng `contrast.mjs`. Gate tự tìm `validate-*.mjs` trong `data`, không cần sửa `scripts/gate.mjs`. Phép đo dùng Vite từ mã nguồn vì bước này chạy trước build.

Script lấy màu, cỡ, độ đậm, độ mờ và vùng hiển thị của từng dòng chữ, trường nhập, placeholder, chữ SVG và icon 24 × 24. Ẩn mực mà giữ bố cục để lấy mẫu nền Chrome đã vẽ, gồm ảnh, gradient và lớp bán trong suốt. So tỉ lệ chưa làm tròn với 4,5:1 cho chữ thường, 3:1 cho icon và chữ lớn (24 px hoặc đậm từ 14 pt). Không tính điều khiển vô hiệu hóa. Các số dưới đây là cực tiểu của **mẫu hiển thị**, không phải chứng nhận mọi tổ hợp tương tác hay từng pixel của ảnh xuất.

| Lượt | Cỡ màn | Lần đo màn | Mẫu | Chữ thường | Chữ lớn | Icon |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Gate | 390 × 844 | 19 | 242 | 7,121 | 7,352 | 7,414 |
| Gate | 1366 × 768 | 19 | 270 | 6,768 | 5,692 | 7,424 |
| `--full` | 390 × 844 | 886 | 19.928 | 5,002 | 5,396 | 5,284 |
| `--full` | 1366 × 768 | 886 | 20.182 | 4,964 | 5,692 | 5,399 |

Gate kiểm nhanh phần mở đầu, thư viện cuộn, tuỳ chọn, đọc giấy, gợi ý, ảnh, màn chơi và Meta. Hub cũ không có trang HTML riêng nên dùng khung HTML tạm nạp đúng `src/hub/hub.js` và `hub.css`. Lượt sâu đo 40.110 mẫu, không có mẫu dưới ngưỡng. Mỗi cỡ chạy qua Game 1 (596 bước), Game 4 (235) và Meta (37); chỉ lượt đo sâu dùng bản lưu mẫu cho các trò 2, 3, 5. E2E cuối chơi thật cả năm trò trước Meta.

## Kiểm tra và chạy lại

- `naive-player.mjs`: mỗi cỡ qua F1–F3 trong 211 bước và M1–M3 trong 39 bước, 0 kẹt. Không sửa luật nhận diện nút.
- `naive-player-g235.mjs`: qua 4 phòng và Hầm nước, T1–T15 cả hai băng, Hải Đồ màn 1–8, 0 kẹt ở cả hai cỡ.
- Lượt e2e đầu chạy đồng thời với đo sâu, Game 3 điện thoại hết thời gian đợi `.coast-bank` rồi Meta thiếu mối nối. Không đổi test hoặc timeout. Chạy riêng lượt cuối sau gate: 12/12 tới kết, 0 cảnh báo, 6.117.120 byte ảnh, 93,28 giây. Game 1 hoàn tất 11/11, Bậc Tây 100/100; Game 4 hoàn tất 22/22. Ngoại tuyến mở được trang chủ và Game 1.

```powershell
node scripts/retone.mjs --dry
node data/shared/scripts/validate-contrast.mjs --full
node scripts/gate.mjs
$env:E2E_SHOTS = (New-Item -Type Directory -Force -Path (Join-Path $env:TEMP 'astra18-e2e')).FullName
npm run e2e
```

Hai máy chơi nằm trong gate, cũng đã chạy riêng bằng `node scripts/naive-player.mjs` và `node scripts/naive-player-g235.mjs`. Ảnh kiểm tra nằm ngoài repo.

## Commit

`e49fdfd` bảng màu và ảnh; `125d851` kiểm AA, sửa tương phản và trạng thái; `93345e5` chữ, khung và dấu; `01bd45a` hiệu ứng; `7b35c35` sửa hai lớp che nhãn sau đo sâu. Báo cáo ở commit kế tiếp.
