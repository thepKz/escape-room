# Vòng 7 · Hình thay chữ ở Hồ Sơ, Khung Hình và Hải Đồ

17/12/2026 · `lane/astra-egg-2` · `git merge main` trả `Already up to date.` Mốc trước sửa: `ad00617`.

**134/134 lượt đo sau sửa đạt.** Đỉnh toàn bộ giảm từ 214 xuống 204 ký tự. Số điều khiển cao nhất vẫn là 14. Không tràn ngang. Gate xanh và bản dựng Vite đạt.

## Kiểm kê và cách dùng ảnh

`node scripts/prune-images.mjs` (không dùng `--move`): toàn kho **124 ảnh, 13,4 MB → 67 ảnh, 7,7 MB** thiếu tham chiếu. Game 1 **23 → 0**, Game 4 **8 → 0**, Game 5 **26 → 0**. Đây là thống kê tên ảnh trong mã và dữ liệu: một số đường dẫn ghép động trước đây đã hiển thị nhưng công cụ không nhận diện. Không xoá hoặc di chuyển ảnh.

- **Game 1.** D02 trên bàn và Sổ bằng chứng → Ca trực có sáu ô. Chọn Yên, Viễn, Kha, Mộc, Sương để mở lần lượt D03–D07. Ô cuối là `g1-portrait-missing`, mở sổ trực D01 có ảnh lưu của Minh, không thêm lời khai. Tên tệp không phải tên nhân vật: `thu`, `lam`, `duc`, `hanh`, `suong` theo thứ tự trên. Ảnh ngư dân `hai` thuộc bản báo Sáo Nâu ở nếp D02, không tính vào ca trực. Đã nhận và gắn ảnh Sương bổ sung theo `assets-src/manifest.d/lane2-extra.json`.
- **Ảnh kẹp theo mặt giấy.** D01: trời chạng vạng, giá giày; D02: bàn ăn, băng cassette, tàu cá và ngư dân; D03: máy nhắn tin; D04: áo trên móc; D05: máy phát; D06: kho dầu; D07: ghềnh đêm; D11: cửa buồng đèn; D12: mũi tàu; D13: cầu bến. D03 dùng nền phong bì, D10 dùng bìa kẹp và giấy than. Validator kiểm cả người, tờ, tệp ảnh và mô tả ảnh kẹp. Giữ 14 tờ, 31 mặt, 38 điểm và mọi đáp án.
- **Game 4.** Giữ cuộn 24 khung và lớp căn đo. I31, I32, I33 là bản in của F10, F11, F17 trên khay, không thay ảnh gốc ở thước đo. I23, I24, I28, I29, I30 minh hoạ phòng tối, máy phóng, cuộn phim và phiếu rửa ở đầu màn và trong hướng dẫn. I25 là tiệm ảnh trước khi chọn; kết A dùng I26, B dùng I27. Validator kiểm đủ I01–I33, bot xác nhận mỗi màn một nghiệm.
- **Game 5.** Mỗi màn trỏ trực tiếp đến ảnh đầu màn. Sáu dụng cụ dùng ảnh, ba thao tác định vị dùng nét vẽ; giữ tên truy cập, chú giải và phím tắt. Ba cảnh tắt đèn, nhịp 3–1–2 và dấu thứ tư thay chỗ đầu màn, không phủ hải đồ. Ảnh đèn kho ở hướng dẫn giao điểm và đối chiếu F11. Phiếu dùng nền giấy; ảnh hải đồ cuối nằm dưới sáu điểm thực, hai kết dùng ảnh ghim và niêm riêng.

Không sửa `src/shared`, Game 2, Game 3, meta hay hub. Không cần thay đổi phần dùng chung.

## Đo mật độ

Chạy `node tests/game1-4-5-density.mjs` trước và sau trên Chrome qua Playwright. Gọi `window.__density()` sau khi tải phông và ổn định bố cục, đã qua cảnh báo và hướng dẫn. Mỗi kích thước gồm 7 trạng thái Game 1 (mở đầu, bàn, F1–F5), 12 màn Game 4 và 48 ô của 12 màn Game 5. Dùng trạng thái do logic chơi tạo; không mở ngăn phụ, trình đọc hay báo cáo khi đo. Không đổi bộ đo hoặc ngưỡng **220 ký tự, 14 điều khiển**. Bước chờ giải mã ảnh khi chụp diễn ra sau phép đo.

Mỗi ô là **ký tự / điều khiển**. Bảng tóm tắt tính cực đại riêng từng chỉ số, có thể ở hai màn khác nhau.

| Game | 390×844 trước | 390×844 sau | 1366×768 trước | 1366×768 sau |
|---|---:|---:|---:|---:|
| 1 | 155/14 | 155/14 | 204/14 | 204/14 |
| 4 | 160/13 | 160/13 | 185/14 | 185/14 |
| 5 | 195/14 | 177/14 | 214/14 | 196/14 |

## Kiểm thử

| Lệnh | Kết quả |
|---|---|
| `node --test tests/assets.test.mjs` | 1/1, không có đường dẫn ảnh trực tiếp bị thiếu |
| `node --test` với các tệp `*.test.mjs` trong `tests` và `src` | 142/142, không bỏ qua |
| `node tests/game1-browser.mjs <URL Vite>` | Ba lượt chuột, bàn phím, chạm: 100, 95, 70 điểm. Sáu ô mở đúng tờ, 38 điểm, 3 sự kiện, 6 phép chồng và 5 phiếu. Tải lại và xoá đạt. |
| `node tests/game4-browser.mjs` | Hai kích thước, 12/12, đúng bản in và ảnh kết A/B sau tải lại, xoá đạt. |
| `node tests/game5-browser.mjs` | Hai kích thước, 12/12, 9 công cụ, 3 sự kiện, đủ 6 điểm trên phiếu, hai kết A/B, tải lại và xoá đạt. |
| `node scripts/gate.mjs` | 12/12 bước xanh, gồm vệ sinh, test, validator và build |
| `npx vite build` | Dựng riêng thành công |

## Số đo từng bước

| Game · màn · bước | 390×844 trước | 390×844 sau | 1366×768 trước | 1366×768 sau |
|---|---:|---:|---:|---:|
| 1 · intro | 155/12 | 155/12 | 204/12 | 204/12 |
| 1 · desk | 129/13 | 129/13 | 138/13 | 138/13 |
| 1 · F1 | 139/14 | 139/14 | 188/14 | 188/14 |
| 1 · F2 | 137/14 | 137/14 | 186/14 | 186/14 |
| 1 · F3 | 139/14 | 139/14 | 188/14 | 188/14 |
| 1 · F4 | 133/14 | 133/14 | 182/14 | 182/14 |
| 1 · F5 | 134/14 | 134/14 | 183/14 | 183/14 |
| 4 · M1 | 128/12 | 128/12 | 178/14 | 178/14 |
| 4 · M2 | 160/13 | 160/13 | 185/13 | 185/13 |
| 4 · M3 | 147/13 | 147/13 | 172/13 | 172/13 |
| 4 · M4 | 139/10 | 139/10 | 164/10 | 164/10 |
| 4 · M5 | 149/12 | 149/12 | 174/12 | 174/12 |
| 4 · M6 | 136/12 | 136/12 | 161/12 | 161/12 |
| 4 · M7 | 144/12 | 144/12 | 169/12 | 169/12 |
| 4 · M8 | 126/12 | 126/12 | 151/12 | 151/12 |
| 4 · M9 | 145/13 | 145/13 | 170/13 | 170/13 |
| 4 · M10 | 145/12 | 145/12 | 170/12 | 170/12 |
| 4 · M11 | 154/13 | 154/13 | 180/13 | 180/13 |
| 4 · M12 | 136/10 | 136/10 | 162/10 | 162/10 |
| 5 · G5-01 · ô 1 | 160/13 | 142/13 | 175/13 | 157/13 |
| 5 · G5-01 · ô 2 | 167/14 | 149/14 | 182/14 | 164/14 |
| 5 · G5-02 · ô 1 | 162/13 | 144/13 | 177/13 | 159/13 |
| 5 · G5-02 · ô 2 | 162/14 | 144/14 | 177/14 | 159/14 |
| 5 · G5-02 · ô 3 | 168/14 | 150/14 | 183/14 | 165/14 |
| 5 · G5-03 · ô 1 | 183/13 | 165/13 | 198/13 | 180/13 |
| 5 · G5-03 · ô 2 | 183/14 | 165/14 | 198/14 | 180/14 |
| 5 · G5-03 · ô 3 | 184/14 | 166/14 | 199/14 | 181/14 |
| 5 · G5-03 · ô 4 | 186/14 | 168/14 | 201/14 | 183/14 |
| 5 · G5-03 · ô 5 | 188/14 | 170/14 | 203/14 | 185/14 |
| 5 · G5-03 · ô 6 | 195/14 | 177/14 | 210/14 | 192/14 |
| 5 · G5-05 · ô 1 | 166/13 | 148/13 | 193/13 | 175/13 |
| 5 · G5-05 · ô 2 | 165/14 | 147/14 | 192/14 | 174/14 |
| 5 · G5-05 · ô 3 | 166/14 | 148/14 | 193/14 | 175/14 |
| 5 · G5-05 · ô 4 | 172/14 | 154/14 | 199/14 | 181/14 |
| 5 · G5-04 · ô 1 | 154/13 | 136/13 | 181/13 | 163/13 |
| 5 · G5-04 · ô 2 | 153/14 | 135/14 | 180/14 | 162/14 |
| 5 · G5-04 · ô 3 | 155/14 | 137/14 | 182/14 | 164/14 |
| 5 · G5-04 · ô 4 | 162/14 | 144/14 | 189/14 | 171/14 |
| 5 · G5-06 · ô 1 | 167/13 | 149/13 | 201/13 | 183/13 |
| 5 · G5-06 · ô 2 | 163/14 | 145/14 | 197/14 | 179/14 |
| 5 · G5-06 · ô 3 | 180/14 | 162/14 | 214/14 | 196/14 |
| 5 · G5-07 · ô 1 | 169/13 | 151/13 | 203/13 | 185/13 |
| 5 · G5-07 · ô 2 | 155/14 | 137/14 | 189/14 | 171/14 |
| 5 · G5-07 · ô 3 | 159/14 | 141/14 | 193/14 | 175/14 |
| 5 · G5-07 · ô 4 | 161/14 | 143/14 | 195/14 | 177/14 |
| 5 · G5-07 · ô 5 | 162/14 | 144/14 | 196/14 | 178/14 |
| 5 · G5-08 · ô 1 | 161/13 | 143/13 | 176/13 | 158/13 |
| 5 · G5-08 · ô 2 | 176/14 | 143/14 | 191/14 | 158/14 |
| 5 · G5-08 · ô 3 | 181/14 | 148/14 | 196/14 | 163/14 |
| 5 · G5-08 · ô 4 | 181/14 | 148/14 | 196/14 | 163/14 |
| 5 · G5-08 · ô 5 | 195/14 | 162/14 | 210/14 | 177/14 |
| 5 · G5-08 · ô 6 | 192/14 | 159/14 | 207/14 | 174/14 |
| 5 · G5-09 · ô 1 | 171/13 | 153/13 | 186/13 | 168/13 |
| 5 · G5-09 · ô 2 | 171/14 | 153/14 | 186/14 | 168/14 |
| 5 · G5-09 · ô 3 | 169/14 | 151/14 | 184/14 | 166/14 |
| 5 · G5-09 · ô 4 | 177/14 | 159/14 | 192/14 | 174/14 |
| 5 · G5-10 · ô 1 | 184/13 | 166/13 | 201/13 | 183/13 |
| 5 · G5-10 · ô 2 | 170/14 | 152/14 | 187/14 | 169/14 |
| 5 · G5-10 · ô 3 | 189/14 | 171/14 | 206/14 | 188/14 |
| 5 · G5-11 · ô 1 | 162/13 | 144/13 | 189/13 | 171/13 |
| 5 · G5-11 · ô 2 | 162/14 | 144/14 | 189/14 | 171/14 |
| 5 · G5-11 · ô 3 | 162/14 | 144/14 | 189/14 | 171/14 |
| 5 · G5-11 · ô 4 | 162/14 | 144/14 | 189/14 | 171/14 |
| 5 · G5-11 · ô 5 | 162/14 | 144/14 | 189/14 | 171/14 |
| 5 · G5-11 · ô 6 | 175/14 | 157/14 | 202/14 | 184/14 |
| 5 · G5-12 · ô 1 | 181/13 | 163/13 | 198/13 | 180/13 |
| 5 · G5-12 · ô 2 | 183/14 | 165/14 | 200/14 | 182/14 |
