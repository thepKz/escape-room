# Vòng 16 · astra-egg · 18/12/2026

**Gate xanh 18/18. E2E 6/6, không cảnh báo. Máy chơi tự ký F1, F2, F3 ở 390×844 và 1366×768, không kẹt.** Đây là thử nghiệm Chrome qua Playwright, không phải khảo sát người chơi bên ngoài.

`git merge main` ở bước 0 trả `Already up to date.` trên `lane/astra-egg`, mốc `20cfb9c`. Không thay mã hay dữ liệu Game 2, 3, 5. Ảnh và báo cáo vòng này nằm trong `docs/astra`.

## Những gì người chơi làm được

- Chạm một trong 14 tờ trên bàn Lam Đảo để mở cả tờ. Ảnh, đầu giấy, giờ in và các mặt nằm trên một trang cuộn. Chữ nội dung tối thiểu 16 px, phóng lên ít nhất 22 px. Không cần nhấn Đọc để lưu phần nhìn thấy. Các góc phải tách, lớp mực và dấu kín vẫn cần thao tác. “Đọc giúp tôi” chuyển sang từng dòng, “Cả tờ” trả về bản đầy đủ.
- Bàn không chọn sẵn Mộc. Thanh trên chỉ hỏi câu hỏi. Trong “Làm gì tiếp?”, bậc 1 gợi hướng quan sát, bậc 2 nêu hai tờ cho ý còn thiếu, bậc 3 cho chọn vị trí và bật vòng chỉ dòng. Không tự điền quan hệ, phép so hoặc kết luận. Phần gợi ý tính điểm trong phiếu là chức năng riêng.
- Chạm đoạn chữ để ghim, mở tờ khác và chạm dòng muốn so. Hai đoạn cùng hiện trong Nối ý, có thể đổi chiều. Kéo hai tờ lên nhau để vào phép so phù hợp, hoặc xem hai bản cạnh nhau nếu không có phép so chuyên biệt. Dùng phím cách chọn hai tờ nếu dùng bàn phím.
- “Tờ trước” trên bàn khôi phục bản vừa xem. Nút trở lại từ tờ thứ hai cũng nhớ tờ trước, mức phóng và vị trí cuộn.

## Chứng cứ và tính duy nhất

- F2: phải phóng D12.b mới thấy phút in và vết răng mẻ chữ V cạnh hai vạch xiên. Khớp thẻ trong D02.b, không suy ra giờ chỉ từ lời khai. Chuông và tiếp điểm cùng cho một độ lệch. Quy đổi giờ kênh chính rồi so với màn.
- F4: đèn UV làm hiện mẫu thử giọng có hai gạch xuyên đuôi Y tại D03.b. Ghép với cột MIỆNG ở D12.c, tách người nói khỏi người giữ nút. Kiểm chéo với sổ tháp và lời Mộc.
- Đồng bộ `data/game1/case.json` và `data/game1/cases/lam-dao/case.json`. `tests/game1-inspect.test.mjs` kiểm tra không tự mở dấu kín, công cụ sai, tải lại, thiếu chứng cứ thì không ký được. Test liệt kê các độ lệch, thẻ và mẫu giọng tương thích trước khi so với đáp án: đúng một kết quả ở mỗi câu. Validator xác nhận 5/5 phiếu, mỗi phiếu 4 nhóm chứng cứ từ 3–5 tờ.

## Nhật ký chơi và sửa kẹt

1. Luồng cũ mở một dòng và hiện ngay mẫu trả lời. Đã bỏ dẫn đường mặc định; kiểm tra onboarding mở Mộc trực tiếp thấy đủ ba đoạn, phóng chữ, chuyển từng dòng rồi trở về. Gợi ý đầu không chứa tên hai người hay giờ giao.
2. Lúc ghim xong, việc quay qua bàn từng xóa lịch sử. Đã giữ tờ trước. Máy thử mở lại tờ đang phóng, rồi từ Viễn quay về Mộc và kiểm ghim vẫn còn.
3. Máy không tìm được ô Quan hệ bằng chuỗi nhãn bao cả các lựa chọn. Chuyển sang tìm theo vai trò và tên hiển thị. So hai đoạn trước khi chọn và bấm Nối hai dòng. Đã kiểm 12 dây qua ba phiếu.
4. Chuột kéo được nhưng thả Giấy than lên Phao bằng cảm ứng vẫn ở bàn. Sự kiện mất quyền bắt con trỏ của ảnh con nổi lên lưới và hủy lượt kéo. Chỉ kết thúc khi chính lưới mất quyền. Thử lại cả ba cặp: Giấy than / Phao, Đài / Máy, Cửa kho / Máy.
5. Một lượt cảm ứng dừng sau ô giờ ảnh F3. Máy kiểm lại giá trị vừa nhập, rời ô rồi mới kiểm hai lớp. Bổ sung chờ chuyển trang sau khi chọn trò để không đọc trang chủ trong lúc điều hướng. Đã chạy lại cả trong gate lẫn độc lập.
6. Bàn và một màn Bậc Tây vượt giới hạn mật độ. Đã rút câu hỏi và bỏ điều khiển trùng. Vì yêu cầu hiện toàn văn, E2E đếm riêng chữ gốc trên tờ: vẫn báo đỉnh thô, kiểm tối đa 220 ký tự giao diện và 14 điều khiển, kiểm chữ giấy ≥16 px, giãn dòng ≥1,45 và không tràn ngang. Đỉnh thô Game 1 là 730/14 và 723/14, không phải 220 ký tự cho cả tài liệu.

`scripts/naive-player.mjs` gọi `tests/game1-investigate.mjs`. Máy dùng giao diện, tên điều khiển, văn bản đã hiện, cuộn các đoạn, chạm hoặc bấm và kéo bằng sự kiện cảm ứng Chrome hoặc chuột. Không đọc storage, route, dữ liệu đáp án, “Xem mẫu” hay “Xem cách nối”. Máy có quy tắc đọc tiếng Việt cho ba câu đầu, không phải mô hình đọc hiểu tổng quát. Nó lấy cặp dòng từ ba bậc trợ giúp, nhận diện lời phủ định, đọc dấu nhận và vết hằn, tính lỗ đối xứng, so hai giờ chuông và đọc kim điện. Chỉ tính thắng khi thấy chữ ký khác nhau.

## Ảnh mở đầu

Đo bằng Sharp trên tệp gốc trong `public/img`: bỏ alpha, chuyển xám, lấy trung bình mọi pixel trên 255. Game 4 dùng `g4-I01.webp` cả ở trang chủ. Bậc Tây mở bằng boong tàu, ảnh đầu B11 là bờ đêm.

| Tệp | Độ sáng / 255 |
| --- | ---: |
| g4-I01.webp | 102,30 |
| g4-I02.webp | 134,67 |
| g4-I03.webp | 87,69 |
| g1-photo-boat-deck.webp | 95,13 |
| g1-photo-shore-night.webp | 57,18 |
| g1-photo-wharf.webp | 126,39 |

Không ảnh nào dưới 28/255. Không cần thêm prompt REAL=1 hay tạo tài sản mới.

## Kết quả kiểm

```text
npm test
DAT  hygiene 12807ms
DAT  unit tests 2393ms
DAT  data/game1/scripts/validate-board.mjs 80ms
DAT  data/game1/scripts/validate-case2.mjs 201ms
DAT  data/game1/scripts/validate-game1.mjs 79ms
DAT  data/game2/scripts/validate-game2.mjs 3101ms
DAT  data/game3/scripts/validate-game3.mjs 176ms
DAT  data/game4/scripts/validate-game4.mjs 75ms
DAT  data/game4/scripts/validate-shore.mjs 83ms
DAT  data/game5/scripts/validate-game5.mjs 81ms
DAT  data/game5/scripts/validate-offshore.mjs 74ms
DAT  data/meta/scripts/validate-meta.mjs 90ms
DAT  data/shared/scripts/validate-onboarding.mjs 63ms
DAT  data/shared/scripts/validate-scares.mjs 92ms
DAT  build 2404ms
DAT  naive-player-g235 14301ms
DAT  readability + onboarding 6402ms
DAT  naive-player 16663ms
GATE XANH

npx vite build
✓ built in 1.29s

node scripts/naive-player.mjs
Chrome 159.0.8154.107
1366x768 Khung Hình Cuối: M1, M2, M3 / 24 bước / 0 kẹt
390x844 Khung Hình Cuối: M1, M2, M3 / 24 bước / 0 kẹt
1366x768 Lam Đảo: F1, F2, F3 / 211 bước / 0 kẹt
390x844 Lam Đảo: F1, F2, F3 / 211 bước / 0 kẹt
16.642 s

$env:E2E_SHOTS='dist'; npm run e2e -- game1 game4 meta
game1-1366x768 · Bậc Tây 377 bước · 10 phép · 100/100 · 11/11
game1-1366x768 · 596 bước · 1:209/12 116:183/13 219:209/6 · đỉnh 730/14 · 0 cảnh báo
game1-390x844 · Bậc Tây 377 bước · 10 phép · 100/100 · 11/11
game1-390x844 · 596 bước · 1:202/12 116:176/13 219:209/6 · đỉnh 723/14 · 0 cảnh báo
game4-1366x768 · phần hai 91 bước · 22/22
game4-1366x768 · 235 bước · 1:206/14 63:174/12 144:153/6 · đỉnh 219/14 · 0 cảnh báo
Hồ sơ chung · dùng bản lưu mẫu cho trò ngoài lượt kiểm: 2, 3, 5
meta-1366x768 · 37 bước · 0:190/14 16:167/9 37:140/12 · đỉnh 205/14 · 0 cảnh báo
game4-390x844 · phần hai 91 bước · 22/22
game4-390x844 · 235 bước · 1:200/14 63:166/12 144:153/6 · đỉnh 211/14 · 0 cảnh báo
Hồ sơ chung · dùng bản lưu mẫu cho trò ngoài lượt kiểm: 2, 3, 5
meta-390x844 · 37 bước · 0:169/12 16:167/9 37:142/12 · đỉnh 197/14 · 0 cảnh báo
6/6 lượt tới kết · 0 cảnh báo · 2848552 byte · 47.792 s
```

## Tám điểm kiểm ảnh 390×844

Đã ghép và xem bằng `scripts/contact.mjs`. Thứ tự: [bàn](r16-01-ban.png), [lời Mộc](r16-02-moc.png), [nối hai lời](r16-03-noi.png), [đang kéo](r16-04-keo.png), [hai lỗ](r16-05-giay-than.png), [vết mẻ khi phóng](r16-06-kinh.png), [hai dải giờ](r16-07-hai-dai.png), [ký F3](r16-08-da-ky.png). Sau lượt xem đầu đã bỏ viền chọn ban đầu, tăng tương phản nút chỉnh phút và đưa vết mẻ vào giữa ảnh kiểm.

```powershell
$env:R16='1'; node scripts/naive-player.mjs
$images=(Get-ChildItem docs/astra/r16-*.png).FullName
node scripts/contact.mjs dist/check.jpg 330 @images
```
