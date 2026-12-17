# Bằng chứng vòng 8

Chạy từ gốc kho trên Node 24 với các gói của dự án đã có sẵn. Máy đo dùng Playwright 1.65.2 qua `createRequire` và Chrome 159.0.8154.107 đã cài. Không bổ sung phụ thuộc, không tải trình duyệt.

```powershell
node -p "require.resolve('playwright')"
$env:CHROME_PATH = (Get-Command chrome).Source
npx vite build
npm run e2e
```

Nếu bước đầu không tìm thấy Playwright, đặt `$env:NODE_PATH` trỏ tới thư mục `node_modules` có sẵn chứa `playwright`. Nếu Chrome không nằm trong `PATH`, đặt `CHROME_PATH` là đường dẫn tuyệt đối tới tệp chạy. Không đặt biến này thì runner tìm Chrome ở `Program Files` rồi thử Chromium sẵn có của Playwright.

Vite preview phục vụ `dist` trên `127.0.0.1`, bắt đầu ở cổng 4818. Hai ngữ cảnh sạch chạy song song. Mỗi ngữ cảnh giữ dữ liệu qua cả năm trò, sau đó mới vào `meta.html`. Không dùng dữ liệu lưu mẫu. Lệnh `npm run e2e -- game1 game4 game5` chỉ chạy hồi quy ba trò này, không thay thế lượt đầy đủ (ngoại tuyến, liên kết và hai nhánh kết của Game 5). Mỗi lần chạy ghi lại ảnh của các trò đã chọn.

**Lượt đầy đủ: 67,206 giây**, chưa tính build. 12/12 lượt tới kết, 1.596 bước, 36 PNG đúng cỡ khung nhìn, bảng màu 192 màu, tổng 5.145.547 byte. Không giảm kích thước, không ghép ảnh. Mã thoát 1 do các vi phạm nêu trong [báo cáo lỗi](../astra2/bugs-other-games.md). Gate chạy riêng.

Tên tệp: `<game>-<viewport>-<mốc>.png`. Mỗi ô là số thứ tự bước ở `mo-dau` / `giua` / `ket`. Tính một bước cho một thao tác chạm, nhấp, kéo, phím, điền, chọn hoặc tải lại. Không tính mở URL, chờ, đo, chụp, thiết lập yên tĩnh ở trang chủ hay thử ngoại tuyến.

| Trò | 390x844, cảm ứng | 1366x768, chuột và phím | Mốc giữa sau tải lại |
|---|---:|---:|---|
| game1 | 1 / 188 / 288 | 1 / 188 / 288 | F2 và các dây đã nối |
| game2 | 1 / 46 / 98 | 1 / 47 / 106 | Phòng nhật ký, trước N1 |
| game3 | 1 / 83 / 126 | 1 / 83 / 126 | T5, thứ tự và chiều các mẩu |
| game4 | 1 / 53 / 124 | 1 / 53 / 124 | M6, lựa chọn trên phiếu |
| game5 | 1 / 54 / 130 | 1 / 54 / 130 | G5-06, ô thứ hai cùng giá trị |
| meta | 0 / 9 / 28 | 0 / 9 / 28 | Ngăn B mở lại sau A, đã chọn ô |

[Bảng số đo, lệnh và đầu ra](../astra2/result-8.md)
