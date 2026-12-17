# Vòng 8 · Hồ sơ chung · lane/astra-egg

Đã xử lý năm mục của `lanes/BRIEF-8-astra-egg.md`. Bước đầu `git merge main` báo `Already up to date.` tại `9001a2a`. Không thay mã trong các thư mục game, không thêm phụ thuộc, không push.

## Thay đổi và kiểm thử hồi quy

1. **Phiên ở hai thẻ.** Trước đây mỗi thẻ ghi nguyên phiên và chỉ nghe thay đổi của năm trò. `src/meta/main.js` và `src/meta/archive.js` nay đọc lại trước khi ghi, nghe `matthat-lam:meta:session`, hợp nhất `solved` và `seconds` theo giá trị lớn nhất, hợp `hints` theo thứ tự ngăn. `endingTurn` cho phép chủ động chọn lại kết; nếu hai thẻ cùng lượt chọn khác nhau, `keep` thắng. Phiên cũ mặc định lượt 0. Không ghi lại khi dữ liệu đã trùng, không dựng lại biểu mẫu chỉ vì thay đổi thời gian hoặc gợi ý.
2. **Nhật ký.** `src/meta/journal.js` đọc, tính thay đổi, kiểm và ghi trong cùng khoá Web Locks cho cả thêm, xoá và nhập. Xoá theo trò và nội dung thay vì vị trí cũ. Thay đổi khoá hoặc `clear()` ở thẻ khác cập nhật danh sách và tệp xuất nhưng không xoá bản nháp. Khi không có Web Locks, thao tác vẫn đọc lại ngay trước khi ghi, nhưng không thể bảo đảm loại trừ hai lượt ghi đồng thời như khi có khoá.
3. **Điều kiện ngăn C.** `src/shared/crossref.js` không dùng bộ đếm `state.done` của Hồ Sơ Lam Đảo. Đối chiếu `opened` với 38 điểm chuẩn và các nhóm điểm bắt buộc của năm trọng điểm theo thứ tự, kiểm lớp chồng, đầu dây và ô trả lời. `data/meta/scripts/validate-meta.mjs` đối chiếu cấu trúc này với dữ liệu gốc, không chép đáp án. Phòng Đèn cần đủ chốt, `won` và một nhánh kết hợp lệ. Trò 3–5 đã đếm theo mục và phụ thuộc, không theo số tổng. `src/meta/puzzles.js` yêu cầu cả trạng thái hoàn tất lẫn số mục đủ. Thử thiếu từng nguồn, sai số đếm, điểm lạ, điểm trùng và thiếu ô trả lời.
4. **Tải và chia sẻ.** `src/meta/files.js` gắn liên kết vào DOM trước khi nhấp, gỡ ngay sau đó và thu hồi URL sau 30 giây. Nhật ký JSON và thẻ PNG đều chuẩn bị sẵn tệp trước khi nhấp. Chỉ hiện “Chia sẻ tệp” khi `canShare` chấp nhận đúng tệp và có `share`. Tải về, sao chép và chia sẻ văn bản vẫn độc lập. Kiểm tra DOM, bộ hẹn giờ, tên, loại và SHA-256 của tệp chia sẻ so với bản tải.
5. **Gợi ý sau bỏ qua.** Mục 5 nêu đích danh `src/shared/onboarding.js` dù tệp không nằm trong danh sách đầu brief. Chỉ sửa `tipAfterSkip` tại đó: trả hàm dọn, dùng chung `AbortController` cho sự kiện nhấp và `pagehide`, tự dọn sau lần dùng đầu hoặc khi rời màn, giữ khi trang tạm vào bộ nhớ quay lại. Kiểm số listener còn lại sau từng đường dọn.

## Kết quả chạy

| Lệnh | Kết quả |
| --- | --- |
| `node --test tests/meta-*.test.mjs` | 17/17 đạt, gồm `meta-crossref.test.mjs` và `meta-lifecycle.test.mjs` |
| `node data/meta/scripts/validate-meta.mjs` | 18 mối nối, 5 nguồn đúng ID, không vòng, không lộ đáp án |
| `node tests/meta-browser.mjs` | Đạt hai thẻ cùng kho, 390×844 cảm ứng và 1366×768 chuột, hai nhánh kết, tải lại và bảo toàn dữ liệu |
| `node scripts/gate.mjs` | `GATE XANH` · 12/12 bước, gồm vệ sinh mã, unit, kiểm dữ liệu và build |
| `npx vite build` | Đạt riêng, 1,28 giây |
| `git diff --check` | Không có lỗi khoảng trắng |

Trình duyệt: dùng Playwright sẵn trên máy, đặt `$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'`. Kịch bản hai thẻ giữ khoá thật để xếp hàng hai lượt thêm, rồi hai lượt xoá và một lượt nhập; kiểm cả `removeItem` và `clear()`. Các phép đo giao diện không tràn ngang tại các mốc chụp, tối đa 214 ký tự và 14 điều khiển, không có mục tiêu nhỏ. API chia sẻ được giả lập trên Chrome; chưa thử bảng chia sẻ hệ thống trên iOS Safari thật.
