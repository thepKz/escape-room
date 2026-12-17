# Vòng 7 · Hình thay chữ · lane/astra-egg

Ngày 17/12/2026. `git merge main` trước khi sửa: đã cập nhật ở `ad00617`. Không thay đổi `src/shared`, Game 1, 4, 5 hay tệp ảnh. Không cần tạo ảnh mới.

**96/96 phép đo đạt** ở 390×844 và 1366×768. Lớn nhất 214 ký tự (C đã điền, máy tính) và 14 điều khiển. `node scripts/gate.mjs` xanh 12/12; `npx vite build` chạy riêng thành công.

## Ảnh và thao tác

- **Tín Hiệu Cuối:** theo thứ tự T1–T9, nền `g3-` là `may-thu`, `desk-v1`, `desk-v3`, `so-tay-ma`, `may-ghi-am`, `desk-v4`, `cua-so-bao`, `desk-v2`, `bang-noi-mach`. Bàn phát dùng `dai-vo-tuyen`. Lớp tối đặt sau chữ; mặt máy dùng `ui-kim-loai-xanh.jpg`. Nút sang trạm dùng mã trạm và ảnh núm vặn, khóa Morse, bóng đèn hoặc tai nghe, có tên truy cập. Chuyển trạm thay độ sáng và độ mờ, không dịch vùng chạm; bỏ hiệu ứng khi yên tĩnh hoặc giảm chuyển động.
- **Ba màn kết:** `air` → `g3-end-a`, `seal` → `g3-end-b`. Xem cả hai qua “Về bản sao” để mở “Hậu truyện” (`g3-end-epilogue`). Trở lại bản phát không đổi kết đầu. Lời dài nằm trong các mục mở rộng, không phát đoạn riêng ở bản niêm.
- **Phòng Đèn:** giữ nền `g2s-*` và tọa độ gốc. Dùng cả 14 ảnh cũ `g2-ham/thang/nk/bd-v*` cho cảnh cận, hướng dẫn, bát úp, cửa và trạng thái sau lắp. H4 dùng bản ngập ở pha 3, 4, 6, không thêm chữ báo bão. Bậc vôi dùng `end-ben-sang.jpg`, khăn xô dùng `end-giong-noi.jpg`. Khôi phục ván đọc ảnh theo cờ kết đã lưu.
- **Hồ sơ chung:** biểu tượng đồng hồ, chìa và người cho A/B/C; tên và điều kiện vẫn đọc được. Quy tắc và nguồn vào (i), các mối nối vào “Đối chiếu”. B cho chạm hải đồ hoặc chọn cột/hàng bằng bàn phím; C sửa từng người, đối chiếu cả sáu dòng. Không đổi đáp án hay điều kiện mở. `meta-dawn` cho Người Thứ Bảy, `ui-go-toi` cho bàn đối chiếu và `ui-hai-dang-emblem` cho báo cáo.
- **Trang chủ:** giữ `shared-hub-bg`, chỉnh điểm cắt trên điện thoại, dùng `shared-logo-emblem` ở lối qua lại với hồ sơ. Mỗi trò có nút (i) để đọc thể loại, thời lượng, trạng thái thử nghiệm và mô tả.
- **Kiểm kê:** `node scripts/prune-images.mjs` từ 124 ảnh / 13,4 MB xuống 88 ảnh / 9,2 MB toàn kho. Đây là số tham chiếu tĩnh; một phần ảnh trước đó đã được ghép tên lúc chạy. Xem [ảnh dư](unused.md) và [đề xuất cảnh báo](shared-requests.md). Không chạy `--move`.

## Mật độ trước và sau

Chrome trên máy phát triển, Playwright mô phỏng cảm ứng ở 390×844. Đo `window.__density()` khi phông đã sẵn sàng, sau cảnh báo và hướng dẫn đầu, chưa mở phần đọc thêm. Trước khi sửa, trang chủ và hồ sơ được nạp thêm mô-đun đo qua trình duyệt. Không thay bộ đo hoặc ngưỡng. Mỗi ô là **ký tự/điều khiển**. Dấu “—” là trạng thái chỉ đo ở lượt sau. Không có đích nhỏ theo `smallTargets` ở 96 mẫu sau.

| Màn | 390×844 trước → sau | 1366×768 trước → sau |
|---|---:|---:|
| Trang chủ | 291/3 → 129/5 | 250/5 → 129/9 |
| Danh sách trò chơi | — → 58/7 | — → 87/11 |
| Hồ sơ trống | 337/9 → 170/11 | 869/12 → 191/13 |
| Nhật ký trống | 281/10 → 127/11 | 281/10 → 127/11 |
| Có mối nối, chưa giải ngăn | 324/12 → 178/12 | 1117/31 → 187/13 |
| A · Mười Một Phút | 436/7 → 182/11 | 518/12 → 182/11 |
| B · Chìa Ba Mảnh | 497/11 → 146/8 | 575/75 → 155/10 |
| C · Người Thứ Bảy | 591/5 → 115/10 | 733/18 → 123/12 |
| C đã điền | — → 206/10 | — → 214/12 |
| Bảng đã giải ba ngăn | 286/12 → 157/13 | 1073/32 → 180/14 |
| Kết Người Thứ Bảy | 436/7 → 144/8 | 436/7 → 144/8 |
| Báo cáo cuối | 557/6 → 173/11 | 587/9 → 171/11 |
| Game 2 · Hầm máy | 116/12 → 116/12 | 123/11 → 123/11 |
| Thang xoắn | 115/13 → 115/13 | 128/12 → 128/12 |
| Phòng nhật ký | 109/14 → 109/14 | 134/13 → 134/13 |
| Buồng đèn | 117/11 → 117/11 | 139/10 → 139/10 |
| Kết bậc vôi | 141/6 → 141/6 | 141/6 → 141/6 |
| Kết khăn xô | 142/6 → 142/6 | 142/6 → 142/6 |
| Game 3 · T1 | 173/12 → 173/12 | 193/12 → 193/12 |
| T2 | 143/14 → 143/14 | 163/14 → 163/14 |
| T3 | 123/12 → 123/12 | 143/12 → 143/12 |
| T4 | 177/14 → 177/14 | 197/14 → 197/14 |
| T5 | 145/14 → 145/14 | 165/14 → 165/14 |
| T6 | 173/14 → 173/14 | 193/14 → 193/14 |
| T7 | 185/12 → 185/12 | 205/12 → 205/12 |
| T7 tách đĩa | 190/12 → 190/12 | 210/12 → 210/12 |
| T8 | 155/13 → 155/13 | 175/13 → 175/13 |
| T9 | 159/11 → 159/11 | 179/11 → 179/11 |
| Bàn phát | 143/10 → 143/10 | 163/10 → 163/10 |
| Phát trọn | 126/10 → 149/10 | 146/10 → 169/10 |
| Niêm cho Yên | 144/10 → 168/10 | 164/10 → 188/10 |
| Đã xem hai kết | — → 169/11 | — → 189/11 |
| Hậu truyện | — → 81/5 | — → 101/5 |

15 trạng thái chốt Game 2 giống nhau trước/sau ở cả hai kích thước:

| H1 | H2 | H3 | H4 | S1 | S2 | S2 đánh dấu | S3 |
|---|---|---|---|---|---|---|---|
| 87/14 | 111/8 | 108/6 | 170/11 | 123/8 | 109/10 | 90/14 | 84/6 |

| N1 | N2 | N3 | N4 | D1 | D2 | D3 |
|---|---|---|---|---|---|---|
| 192/9 | 72/7 | 122/10 | 117/12 | 106/6 | 139/12 | 151/14 |

## Kiểm chứng

- `node --test tests/assets.test.mjs tests/game2-*.test.mjs tests/game3-*.test.mjs tests/meta-*.test.mjs`: 54/54. Có kiểm cận cảnh theo pha, ảnh kết, nền và dụng cụ từng trạm, bìa và biểu tượng từng ngăn.
- `node tests/game2-game3-density.mjs`: 72/72. Có kiểm ảnh tải được, nền qua CSS, khôi phục hai kết, mở và rời hậu truyện.
- `node tests/meta-browser.mjs`: 24/24 phép đo. Đi từ trang chủ, thử nút thông tin, an toàn, nhập/xuất nhật ký, A/B/C, hai lựa chọn gửi/giữ, PNG, tải lại và thu hồi quyền khi mất nguồn.
- `node tests/game3-browser.mjs`: hai tuyến 124375689 và 135246789, hai bản phát, bản sao, khôi phục và âm thanh. Thử thêm T5 ngang 844×390.
- `uv run --no-project --with playwright python tests/game2-browser.py http://127.0.0.1:52781/game2.html` với Vite tại cổng đó: 14/14 chốt, M06–M11, 91 phút giả lập, kiểm giải mã ảnh cận và cửa ra, tải lại, báo cáo và chơi lại ở cả hai cỡ.
- Dùng `CHROME` và `CHROME_PATH` trỏ đến Chrome. Khi chạy đồng thời, một lượt điều hướng chạm giới hạn 6 giây; đã tách thời hạn tải trang khỏi thời hạn thao tác. Chạy riêng bài mật độ đạt. Không thay phụ thuộc. Chưa thử trên điện thoại hoặc trình đọc màn hình thật.
