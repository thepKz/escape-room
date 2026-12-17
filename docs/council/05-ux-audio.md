# 05 - UX/UI và Âm thanh (art director + sound designer)

Phạm vi: hệ thiết kế "Lam" (tông xanh), bố cục 4 kích cỡ, cử chỉ, phím tắt, trợ năng, micro-interaction, hạt, đèn UV, và toàn bộ âm thanh tổng hợp bằng WebAudio (không tải tệp âm thanh nào). Mọi con số dưới đây là giá trị khởi điểm để dựng; đội được chỉnh tai/mắt nhưng phải giữ các ràng buộc đánh dấu **[BẮT BUỘC]**.

Nguyên tắc nền: tối, lạnh, ít chữ trên giao diện, nhiều chất liệu thật. Giao diện (chrome) là kính xanh đêm; nội dung (tài liệu) là giấy cũ ố. Hai thế giới này tách bạch: kính = công cụ của người chơi, giấy = thế giới vụ án. Nhìn vào là biết cái nào bấm được, cái nào đọc được.

---

## 1. Bảng màu (token CSS, đặt ở `:root`)

### 1.1 Nền (tối dần theo độ sâu)
| Token | Hex | Dùng cho |
|---|---|---|
| `--abyss` | `#050B14` | nền ngoài cùng, viền vignette |
| `--night` | `#0A1626` | nền trang, nền cảnh |
| `--deep` | `#0F2238` | thanh công cụ, ngăn kéo, thẻ |
| `--tide` | `#16314F` | thẻ nổi, nút phụ, hover nền |
| `--line` | `#25476B` | đường kẻ, viền 1px |

### 1.2 Chữ và nhấn
| Token | Hex | Tương phản trên `--night` / `--deep` / `--tide` | Dùng cho |
|---|---|---|---|
| `--ink` | `#E6F1FA` | 15.9 / 14.0 / 11.6 | chữ chính |
| `--mute` | `#9DB4C8` | 8.5 / 7.5 / 6.2 | chữ phụ, nhãn |
| `--dim` | `#7F97AD` | 6.0 / 5.3 / **4.4** | chú thích nhỏ. **Chỉ dùng trên `--night` và `--deep`**; trên `--tide` cấm vì dưới 4.5 |
| `--cyan` | `#5EE1F0` | 11.7 / 10.3 / 8.5 | nhấn chính, liên kết, tia đèn pha |
| `--sea` | `#3FA7D6` | 6.7 / 5.9 / 4.9 | icon, viền nhấn, biểu đồ |
| `--uv` | `#B38CFF` | 7.0 / 6.2 / 5.1 | mọi thứ thuộc UV (chữ ẩn, nút UV) |
| `--warn` | `#FFC857` | 11.8 / 10.5 / 8.6 | cảnh báo, ánh đèn dầu, đồng hồ bão |
| `--danger` | `#FF7A8A` | 7.3 / 6.4 / 5.3 | sai, mất tín hiệu |
| `--ok` | `#6EE7B7` | 11.9 / 10.6 / 8.7 | đúng, đã khớp |

Nút chính: nền `--cyan`, chữ `#04121F` (tương phản 12.2). Nút phụ: nền `--sea`, chữ `#04121F` (6.9). Nút trên nền xanh đậm kiểu chữ trắng: `#1E6FA8` + `#FFFFFF` = 5.4 (đạt AA, dùng cho nút trong thẻ giấy).

### 1.3 Chất liệu giấy (tài liệu trong game)
| Token | Hex | Chữ `#1B2A3A` | Chữ mực xanh `#2B4A7A` | Chữ đỏ dấu `#7A1F2B` |
|---|---|---|---|---|
| `--paper-new` | `#E9E2CF` | 11.3 | 6.9 | 7.9 |
| `--paper-mid` | `#D8CFB4` | 9.4 | 5.7 | 6.6 |
| `--paper-old` | `#C9BE9E` | 7.9 | 4.8 | 5.5 |

Quy tắc: giấy càng cũ (năm càng xa) càng dùng `--paper-old`, nhưng chữ thân bài vẫn >= 7:1. Mực bút bi xanh `#2B4A7A` trên `--paper-old` chỉ 4.8, nên **chữ viết tay dài (trên 40 chữ) bắt buộc dùng `#1B2A3A`**, mực xanh chỉ cho gạch chân, chữ ký, con số ngắn.

### 1.4 Mã màu cho trạng thái trò chơi
- Chưa xem: viền `--sea` nhấp nháy chậm 2.4 s (tắt khi giảm chuyển động).
- Đã xem: viền `--line`.
- Đã nối vào sợi chỉ: chấm ghim `--cyan`.
- Mâu thuẫn đã xác nhận: sợi chỉ `--danger` dạng nét đứt (không chỉ dựa màu, xem mục 7.4).
- Khớp: sợi chỉ `--ok` nét liền.
- Chỉ UV: `--uv`, luôn kèm viền kép để mù màu vẫn thấy.

### 1.5 Chế độ tương phản cao (công tắc trong Cài đặt)
Đổi: `--night #000814`, `--ink #FFFFFF`, `--mute #D0E2F2`, viền 2px thay vì 1px, bóng bỏ hẳn, kính (blur) thay bằng nền đặc `--deep`. Tất cả cặp >= 7:1 (AAA).

### 1.6 Gradient và nền
- Nền cảnh: `radial-gradient(120% 90% at 50% 0%, #12304F 0%, #0A1626 55%, #050B14 100%)`.
- Vignette phủ toàn màn: `radial-gradient(ellipse at center, transparent 55%, rgba(5,11,20,.72) 100%)`, `pointer-events:none`.
- Tia đèn pha (chỉ trang trí ở màn chờ): `conic-gradient(from 200deg at 50% 100%, transparent 0 20deg, rgba(94,225,240,.22) 30deg, transparent 42deg)` xoay 1 vòng / 14 s.

---

## 2. Chữ (typography)

### 2.1 Cặp font (tự do bản quyền)
Không dùng CDN. Nhúng `woff2` đã subset (Latin + Latin Extended + Vietnamese) vào `assets/fonts/`, `font-display: swap`, kèm dự phòng hệ thống.

| Vai | Font nhúng (giấy phép OFL) | Dự phòng hệ thống | Kích cỡ |
|---|---|---|---|
| Giao diện | **Be Vietnam Pro** 400/500/700 | `system-ui, "Segoe UI", Roboto, sans-serif` | 16 px nền |
| Tiêu đề, bìa hồ sơ | **Playfair Display** 700 hoặc **Bitter** 700 (đều hỗ trợ tiếng Việt) | `Georgia, serif` | 28-44 px |
| Văn bản đánh máy (biên bản, điện báo) | **Special Elite** (không có đủ dấu tiếng Việt, chỉ dùng cho chữ không dấu hoặc tên riêng; văn bản có dấu dùng **Courier Prime**) | `"Courier New", monospace` | 15-17 px |
| Chữ viết tay (nhật ký, ghi chú) | Ứng viên OFL: **Caveat**, **Patrick Hand**, **Dancing Script**. Chọn font nào qua được test phủ đủ dấu tiếng Việt (ằ ẳ ẵ ặ ề ể ễ ệ ồ ổ ỗ ộ ờ ở ỡ ợ ừ ử ữ ự); thử bằng câu "Ông Minh đã không ra khỏi phòng đèn", lưu ảnh kết quả `docs/font-test.png` | `cursive` | 20-24 px |
| Số, mã, tần số | **JetBrains Mono** hoặc **IBM Plex Mono** 500 | `ui-monospace, Consolas, monospace` | 14-18 px |

Tổng dung lượng font sau subset <= 280 KB; tải trễ các font giấy/viết tay khi vào game (không tải ở màn chính).

**[BẮT BUỘC]** Có test tự động `font-coverage`: dựng chuỗi chứa đủ 134 tổ hợp chữ cái tiếng Việt (a-z kèm toàn bộ dấu, hoa và thường), đo bằng `document.fonts.check` và so độ rộng với font dự phòng để phát hiện ký tự rơi sang font khác.

### 2.2 Thang cỡ chữ (dùng `clamp` để một bộ cho mọi màn)
| Bậc | CSS | Ví dụ (390 / 1920 px rộng) |
|---|---|---|
| `--t-xs` | `clamp(12px, .72rem + .1vw, 13px)` | 12 / 13 |
| `--t-sm` | `clamp(14px, .85rem + .1vw, 15px)` | 14 / 15 |
| `--t-md` | `clamp(16px, .95rem + .2vw, 18px)` | 16 / 18 |
| `--t-lg` | `clamp(20px, 1.1rem + .6vw, 26px)` | 20 / 26 |
| `--t-xl` | `clamp(26px, 1.4rem + 1.6vw, 44px)` | 26 / 44 |

Chiều cao dòng: văn bản dài 1.6, giao diện 1.35, tiêu đề 1.15. Độ rộng dòng tối đa 62 ký tự (`max-width: 62ch`). Không dùng chữ dưới 12 px ở bất kỳ đâu; chữ chức năng trên nút tối thiểu 14 px.

### 2.3 Chữ lớn (công tắc trợ năng)
Ba mức: 100% (mặc định), 125%, 150%, đặt bằng `html{font-size: 16px/20px/24px}`; mọi kích thước dùng `rem`, không dùng `px` cho chữ. Bố cục phải không vỡ ở 150% trên 390 px (kiểm bằng ảnh chụp tự động).

---

## 3. Lưới, khoảng cách, bán kính, bóng, kính, giấy

### 3.1 Khoảng cách (thang 4 px)
`--s1:4px; --s2:8px; --s3:12px; --s4:16px; --s5:24px; --s6:32px; --s7:48px; --s8:64px`. Lề an toàn màn hình = `max(16px, env(safe-area-inset-*))`. Khoảng cách giữa hai đích chạm >= 8 px.

### 3.2 Lưới
- Điện thoại dọc: 4 cột, lề 16, rãnh 12.
- Điện thoại ngang / máy tính bảng: 8 cột, lề 24, rãnh 16.
- Máy tính: 12 cột, lề 32, rãnh 24, độ rộng tối đa vùng nội dung 1440 px, căn giữa.
- Bàn điều tra không dùng lưới cứng: bàn là mặt phẳng vô hạn 4000 x 2800 đơn vị, tài liệu đặt tự do (xem mục 4).

### 3.3 Bán kính
`--r-sm:6px` (chip), `--r-md:12px` (nút, thẻ), `--r-lg:20px` (ngăn kéo, hộp thoại), `--r-pill:999px`. Giấy tài liệu: bán kính 2 px (góc gần vuông), kèm góc mòn bằng mặt nạ ảnh.

### 3.4 Bóng (3 bậc, tông xanh, không dùng bóng đen thuần)
- `--sh-1`: `0 1px 2px rgba(2,8,16,.5), 0 2px 8px rgba(2,8,16,.35)` (nút)
- `--sh-2`: `0 8px 24px rgba(2,8,16,.55), 0 0 0 1px rgba(94,225,240,.06)` (thẻ nổi)
- `--sh-3`: `0 24px 64px rgba(2,8,16,.7), 0 0 80px rgba(63,167,214,.12)` (hộp thoại, tài liệu đang xem)
- Bóng giấy trên bàn: `0 2px 0 rgba(0,0,0,.25), 0 10px 22px rgba(0,0,0,.5)`; khi nhấc lên (đang kéo): `0 18px 40px rgba(0,0,0,.6)` và `transform: scale(1.03) rotate(-0.6deg)`.
- Phát sáng (glow) nhấn: `0 0 0 1px rgba(94,225,240,.5), 0 0 24px rgba(94,225,240,.35)`.

### 3.5 Hiệu ứng kính (glass)
```
.glass{
  background: linear-gradient(180deg, rgba(22,49,79,.62), rgba(15,34,56,.72));
  backdrop-filter: blur(14px) saturate(140%);
  border: 1px solid rgba(94,225,240,.16);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.07), var(--sh-2);
}
```
- Dự phòng khi không hỗ trợ `backdrop-filter` hoặc bật tương phản cao hoặc máy yếu: nền đặc `--deep` 96%.
- **[BẮT BUỘC]** Tối đa 2 lớp kính chồng nhau mỗi khung hình (hạn chế chi phí GPU điện thoại). Blur giảm còn 8 px ở thiết bị có `deviceMemory <= 4`.
- Đường viền sáng phía trên (`inset 0 1px`) cho cảm giác kính dày.

### 3.6 Chất liệu giấy (tạo bằng CSS + SVG, không cần ảnh)
- Nền giấy: `--paper-*` + nhiễu hạt bằng SVG `feTurbulence` (`baseFrequency .8, numOctaves 2`) phủ ở độ mờ 0.10, `mix-blend-mode: multiply`.
- Vết ố: 2-4 `radial-gradient` màu `rgba(120,85,30,.18)` đặt ngẫu nhiên theo seed của tài liệu (cùng seed = cùng vết, để tài liệu nhất quán giữa các lần mở).
- Nếp gấp: 1-2 đường `linear-gradient` mỏng 2 px, sáng - tối xen kẽ, `opacity .25`.
- Mép rách: `mask-image` bằng đường SVG răng cưa ngẫu nhiên theo seed.
- Dấu thời gian trên giấy: con dấu tròn đỏ `#7A1F2B` ở độ mờ 0.85, xoay -8 đến +8 độ, hiệu ứng "đóng dấu" 120 ms (scale 1.4 -> 1 và mờ dần).
- Hình ảnh gen (cx/gpt-6-sol-image) dùng cho ảnh chụp, bản đồ; phủ lớp "ảnh in cũ": `filter: sepia(.35) contrast(1.05) saturate(.8)` và hạt phim.
- Cảnh chụp "chai nhựa, vết nước": ảnh tĩnh PNG/WebP, nhưng lớp ố, dấu, chữ viết tay, UV là lớp riêng để bật tắt.

---

## 4. Bố cục theo thiết bị

Điểm ngắt: `<= 480` điện thoại dọc, `481-900 và orientation:landscape` điện thoại ngang, `901-1279` máy tính bảng, `>=1280` máy tính. Dùng `100dvh` (không dùng `100vh` vì thanh địa chỉ di động), `viewport-fit=cover`, `touch-action: none` trên khung bàn, `overscroll-behavior: none` trên thân trang.

### 4.1 Điện thoại dọc 390 x 844
Vùng: thanh trên 56 px (nút menu, tiêu đề cảnh, nút gợi ý), thân bàn 100% còn lại, thanh dưới 72 px (công cụ), cộng `safe-area-inset-bottom`.
- Thanh dưới chứa 5 công cụ tối đa, mỗi đích 56 x 56 px (cao hơn mức 44 tối thiểu để dùng một tay): Kính lúp, Đèn UV, Bút gạch, Ghim/chỉ, Ghi chú. Tài liệu "ngăn kéo" mở từ đáy.
- Ngăn kéo (bottom sheet) có 3 điểm dừng: 18% (chỉ thấy tay nắm), 52%, 92% chiều cao. Vuốt xuống 120 px hoặc tốc độ > 0.6 px/ms thì đóng. Ngăn kéo đồ (Phòng Đèn) và ngăn kéo ghi chú dùng chung thành phần.
- Tài liệu mở toàn màn (modal): lề 12 px, nút đóng 48 x 48 ở góc trên phải vùng ngón cái với (cũng cho vuốt xuống để đóng).
- Cụm nút quan trọng nằm nửa dưới (vùng ngón cái): xác nhận, tiếp tục, gợi ý. Chỉ thông tin và đóng nằm nửa trên.
- Chữ thân tài liệu 16 px, tài liệu rộng hơn màn thì cho kéo ngang + chụm; không bao giờ ép co chữ dưới 14 px hiệu dụng khi ở mức zoom 1.
- Minimap bàn điều tra: ô 96 x 66 ở góc dưới trái trên thanh dưới, chạm để nhảy; ẩn khi ngăn kéo mở.

### 4.2 Điện thoại ngang (844 x 390)
Chiều cao eo hẹp nên: thanh trên biến mất (gộp vào một cột trái 56 px rộng), công cụ xếp dọc ở cột phải 64 px rộng. Thân bàn chiếm phần giữa (>= 700 px rộng). Ngăn kéo thành bảng bên phải 320 px rộng, trượt từ cạnh. Hộp thoại giới hạn `max-height: 92dvh` có cuộn trong. Tránh tai thỏ: dùng `env(safe-area-inset-left/right)`. Phòng Đèn: cảnh 16:9 vừa khít chiều cao, đồ vật tương tác không nhỏ hơn 44 x 44 px sau khi scale (nếu nhỏ hơn thì phóng vùng chạm bằng phần tử vô hình, xem 4.5).

### 4.3 Máy tính 1366 x 768
Bố cục 3 vùng: cột trái 72 px (công cụ, biểu tượng + nhãn khi hover), thân bàn ở giữa, cột phải 340 px (ghi chú / bảng bằng chứng / túi đồ) thu gọn được bằng phím `Tab`. Thanh trên 48 px. Ở 768 cao: tài liệu mở ở chế độ "xem" chiếm tối đa 86% chiều cao (660 px) với thanh tiêu đề 44 px; văn bản đánh máy 15 px, 62 ký tự/dòng. Cột phải mặc định thu gọn khi rộng < 1280 (hiện dưới dạng tab dọc 40 px).

### 4.4 Máy tính 1920 x 1080
Cùng bố cục 4.3 nhưng: cột phải 420 px, thanh công cụ trái 88 px, vùng nội dung có thể kéo thêm các "tài liệu ghim cố định" (pinned) cạnh nhau (tối đa 3 cái 560 px) để so sánh lời khai; hiển thị lời nhắc phím tắt như chip nhỏ cạnh công cụ. Ở màn >= 2200: không phóng to giao diện thêm, chỉ nới bàn; nền có thêm họa tiết bản đồ hải đồ chìm 4% cho đỡ trống.

### 4.5 Quy tắc chung
- Đích chạm: tối thiểu 44 x 44 CSS px **[BẮT BUỘC]**; đồ vật nhỏ trong cảnh có vùng chạm mở rộng thêm 12 px mỗi phía (SVG `<rect fill="transparent">`). Kiểm bằng test: duyệt mọi phần tử `[data-hit]` và đo `getBoundingClientRect` + padding hiệu dụng.
- Khung cảnh Phòng Đèn: tỉ lệ nội dung 16:9, đặt `object-fit: contain` trong dọc (có dải xanh đen phía trên và dưới, dùng cho thanh công cụ), hai ngón kéo ngang hoặc chạm cạnh để xoay hướng nhìn trong phòng (mỗi phòng có 2-4 "hướng": đông, tây, bắc, nam).
- Xoay màn hình: giữ trạng thái (zoom, vị trí, ngăn kéo mở); animate 240 ms; không tải lại.
- Màn hình gập, cửa sổ thu nhỏ: bố cục co theo `ResizeObserver`, không theo user agent.

---

## 5. Cử chỉ, chuột, phím tắt

### 5.1 Bảng cử chỉ (Pointer Events thống nhất chuột và cảm ứng)
| Hành động | Cảm ứng | Chuột | Ngưỡng và chi tiết |
|---|---|---|---|
| Chạm = chọn/mở | tap | click | di chuyển < 8 px và < 300 ms |
| Kéo tài liệu | một ngón trên giấy | giữ chuột trái | bắt đầu sau 6 px (tránh nhầm với chạm); quán tính với `friction .92`/khung, dừng khi < 0.02 px/ms |
| Kéo bàn (pan) | một ngón trên nền trống | kéo chuột giữa / Space + kéo / kéo nền | |
| Chụm / phóng (zoom) | hai ngón | cuộn chuột, Ctrl + cuộn, `+` `-` | thang 0.4x - 4x (bàn), 1x - 6x (tài liệu); neo tại điểm giữa hai ngón |
| Nhấn giữ | long-press 450 ms | giữ chuột 450 ms | mở menu ngữ cảnh (ghim, ghi chú, gạch, đặt chồng); rung `navigator.vibrate(12)` |
| Hai ngón chạm = quay lại | tap 2 ngón | - | hoàn tác bước cuối (chỉ trong bàn điều tra) |
| Xoay tài liệu | hai ngón xoay | giữ Alt + kéo | bước nhỏ 0.5 độ, hít về 0 độ khi cách < 3 độ |
| Hai ngón vuốt lên/xuống | cuộn tài liệu dài | cuộn chuột | |
| Vuốt cạnh | từ cạnh trái = mở menu, từ đáy = ngăn kéo | - | chỉ tính khi bắt đầu trong 20 px từ cạnh, để tránh xung đột cử chỉ hệ thống |
| Chạm đúp | zoom nhanh 1x <-> 2.5x tại điểm | double-click | cửa sổ 280 ms |
| Kéo thả vật vào ô | kéo | kéo | vùng nhận có độ lệch cho phép 28 px; hít (snap) khi < 36 px; ô đúng sáng viền `--cyan` |
| Đặt chồng (so khớp) | kéo tài liệu A lên B rồi thả | tương tự | khi chồng > 40% diện tích: B mờ 55% xuyên thấu để thấy giờ ở hai tài liệu cùng lúc; nút "Ghim cặp này" xuất hiện |
| Quay núm / bánh xe | kéo vòng cung quanh tâm | kéo hoặc cuộn khi hover | độ phân giải theo góc, mỗi nấc 15 độ có tiếng "tách" và rung 6 ms |
| Vặn tần số (Tín Hiệu Cuối) | kéo ngang trên thanh dò: thô; kéo núm nhỏ: tinh | cuộn chuột: thô, Shift + cuộn: tinh | thô 0.5 MHz/vạch; tinh 0.005 MHz |

**Phân xử cử chỉ**: một máy trạng thái (idle -> pending -> pan | pinch | drag | longpress). Hai con trỏ xuất hiện thì hủy mọi kéo một ngón đang chờ. Mọi cử chỉ kéo đều có phương án thay thế chạm một lần (xem 7.5) cho người không kéo được.

### 5.2 Phím tắt (máy tính)
| Phím | Việc | Phím | Việc |
|---|---|---|---|
| `Tab` | thu/mở cột phải | `1`..`5` | chọn công cụ 1-5 |
| `Esc` | đóng / bỏ chọn / mở menu tạm dừng | `L` | kính lúp |
| `U` | bật/tắt đèn UV | `P` | bút gạch |
| `T` | ghim và sợi chỉ | `N` | ghi chú nhanh |
| `H` | gợi ý (bậc kế) | `M` | tắt/mở âm thanh |
| `Z` hoặc `Ctrl+Z` | hoàn tác | `Ctrl+Shift+Z` | làm lại |
| `+` `-` `0` | zoom vào/ra/đặt lại 1x | `F` | vừa khít tài liệu / toàn màn hình (hai lần nhấn) |
| Mũi tên | dịch bàn 80 px (Shift = 320 px) | `Space` giữ | kéo bàn bằng chuột |
| `[` `]` | tài liệu trước/sau trong chồng | `Enter` | xác nhận ô nhập / mở vật đang chọn |
| `?` | bảng phím tắt | `Ctrl+K` | tìm trong ghi chú và tài liệu |
| `J` / `K` | (Phòng Đèn) hướng nhìn trái/phải | `I` | (Phòng Đèn) túi đồ |
| `R` | (Tín Hiệu Cuối) phát lại tín hiệu | `,` `.` | (Tín Hiệu Cuối) tinh chỉnh tần số -/+ 0.005 |

- **[BẮT BUỘC]** Phím tắt không kích hoạt khi tiêu điểm đang ở ô nhập (`input`, `textarea`, `[contenteditable]`).
- Cho phép gán lại 5 phím chính trong Cài đặt; lưu localStorage `lam.keymap`.
- Bảng `?` liệt kê bằng chip, mở được bằng cả nút (dành cho cảm ứng).

### 5.3 Tay cầm
Không bắt buộc. Nếu `navigator.getGamepads()` có thiết bị: cần gạt trái = con trỏ, A = chọn, B = đóng, bumper = đổi công cụ. Ưu tiên thấp; làm sau cùng.

---

## 6. Micro-interaction và hiệu ứng

Thời lượng chuẩn: `--d-fast:120ms`, `--d-med:240ms`, `--d-slow:480ms`. Easing: vào `cubic-bezier(.2,.8,.2,1)`, ra `cubic-bezier(.4,0,1,1)`, nảy `cubic-bezier(.34,1.56,.64,1)`. Chỉ animate `transform` và `opacity` (và `filter` ở vùng nhỏ) để giữ 60 fps trên máy tầm trung.

| Sự kiện | Hiệu ứng | Âm kèm theo (mục 9) |
|---|---|---|
| Chạm nút | nút lún 0.96 trong 80 ms, bóng thu lại, sóng ánh sáng `--cyan` tỏa 280 ms từ điểm chạm | `uiTick` |
| Hover nút (chuột) | viền sáng lên, nền `--tide`, nâng 1 px | không |
| Nhấc tài liệu | scale 1.03, xoay nhẹ ngẫu nhiên +/-0.6 độ, bóng sâu hơn, giấy rung nhẹ khi thả (160 ms, tắt oscillate khi giảm chuyển động) | `paperLift` rồi `paperSet` |
| Mở tài liệu | tài liệu bay từ vị trí trên bàn vào vị trí xem (FLIP, 320 ms), nền bàn mờ + tối 40% | `paperOpen` |
| Ghim vào bàn | ghim rơi từ trên xuống 14 px, nảy 1 lần, bóng ghim hình elip | `pinPress` |
| Kéo sợi chỉ | đường cong Bézier có độ chùng (`sag = khoảng cách * 0.12`) mô phỏng lò xo 2 chiều; thả = sợi chỉ lắc 3 nhịp tắt dần 600 ms | `threadStretch` rồi `threadSnap` |
| Nối đúng/sai | đúng: chỉ sáng `--ok` chạy từ A tới B 400 ms. Sai: không phạt lộ liễu; chỉ chạm và rơi `--dim`, chữ "chưa thấy điểm chung" mờ 1.2 s | `linkOk` / `linkNope` |
| Lộ chữ UV | chữ hiện dần bằng mặt nạ theo vòng tròn đèn (xem 8), huỳnh quang tím rồi ổn định trong 300 ms | `uvOn`, `uvReveal` |
| Khoá mở | cơ khí: vòng/bánh nhảy nấc, cửa trượt 480 ms; số: từng chữ cuộn như bảng lật 200 ms/chữ | `lockClick`, `lockOpen` |
| Sai mật mã | rung ngang 6 px x 3 lần (180 ms), nền ô đỏ nhạt `rgba(255,122,138,.15)`, số lần sai được đếm lặng (dùng để tăng độ gợi ý) | `lockDenied` |
| Nhận gợi ý | thẻ gợi ý trượt từ trên xuống, bóng đèn dầu `--warn` nhấp nháy 1 lần | `hintChime` |
| Vật mới vào túi | vật bay vòng cung vào biểu tượng túi (400 ms), túi nảy 1 nhịp | `itemGet` |
| Chuyển cảnh | cắt qua "màn sương" xanh 480 ms (mờ + noise), không dùng trượt ngang | `sceneWhoosh` |
| Đồng hồ bão dâng | thanh sóng ở thanh trên nhích dần, ở 75% thêm rung sáng nhẹ ở viền 1 px mỗi 6 s; không bao giờ làm tối màn hình vì đọc | `stormRise` |
| Hoàn thành chương | dòng chữ tiêu đề kiểu máy đánh chữ 30 ms/ký tự + dấu "ĐÃ KHÉP" | `stampThud` |

**[BẮT BUỘC]** Không có hiệu ứng nào bắt buộc chờ để tiếp tục (mọi hoạt ảnh bỏ qua được bằng chạm). Không chớp quá 3 lần/giây, không có vùng sáng nhấp nháy > 25% diện tích (an toàn chống co giật, WCAG 2.3.1).

### 6.1 Màn hình tải và trạng thái rỗng
- Tải: vòng đèn pha quay (SVG) + dòng tiến trình thật (tải font, tải ảnh), không có "spinner vô nghĩa". Ngân sách: vào được trong <= 3 s trên 4G.
- Rỗng (chưa có ghi chú): chữ gợi ý một câu, một icon, không tranh minh họa lớn.

### 6.2 Sợ hãi tâm lý bằng UI (không máu me)
- "Nhiễu giao diện" vi mô, dùng rất tiết kiệm (<= 1 lần / 8 phút chơi, không bao giờ trong lúc gõ đáp án): 1 khung hình (1/60 s) chữ lệch 2 px; bút gạch tự vẽ thêm một nét ngắn; nhật ký có một chữ đổi nét viết; con trỏ đèn pin trễ nửa nhịp. Tất cả tắt khi bật Giảm chuyển động hoặc "Chế độ dịu" trong Cài đặt.
- Im lặng đột ngột: âm nền hạ 12 dB trong 2.5 s rồi trả lại (kỹ thuật "nín thở" - xem 9.14).
- Cảnh báo nội dung ở màn đầu: "Có chủ đề mất tích, bão, nỗi sợ ngột ngạt; không có hình ảnh bạo lực".

---

## 7. Trợ năng

### 7.1 Đọc màn hình và cấu trúc
- Mọi điều khiển là phần tử thật (`button`, `input`, `a`), không `div` bấm. Mọi icon có `aria-label` tiếng Việt ("Bật đèn UV", không "uv-btn").
- Bàn điều tra: mỗi tài liệu là `role="button"` có `aria-label` "Biên bản khám nghiệm, đã xem / chưa xem, có 2 điểm đáng chú ý chưa ghim". Có chế độ **Danh sách** (bật bằng Cài đặt hoặc phím `Alt+L`): bàn chuyển thành danh sách tuần tự cùng chức năng; người dùng đọc màn hình chơi trọn vẹn bằng danh sách này, không cần kéo.
- Văn bản trên giấy là văn bản thật (HTML hoặc SVG `<text>`), không phải ảnh. Với ảnh/bản chụp: `alt` mô tả đủ nội dung quan trọng cho điều tra ("Ảnh chụp cửa phòng đèn, then cài từ bên trong, có vệt gỉ mới ở bản lề").
- Chữ ẩn UV có bản mô tả tương đương chỉ lộ khi đã khám phá (để không lộ đáp án): `aria-live="polite"` thông báo "Dưới đèn UV hiện dòng chữ: ...".
- Thông báo trạng thái dùng vùng `aria-live="polite"` duy nhất; `assertive` chỉ cho lỗi nghiêm trọng. Hộp thoại: `role="dialog" aria-modal="true"`, bẫy tiêu điểm, trả tiêu điểm về nút đã mở, Esc đóng.
- Thứ tự Tab theo thứ tự logic (thanh công cụ -> thân -> ngăn kéo), mũi tên điều hướng trong nhóm (roving tabindex).

### 7.2 Tiêu điểm
Vòng tiêu điểm 3 px kép: ngoài `#FFD84D`, trong `#050B14`. Tương phản vòng vàng với `--night` 13.1; trên giấy vẫn thấy nhờ vòng trong tối. `:focus-visible` hiển thị cho bàn phím; cảm ứng không hiện. Không bao giờ `outline: none` mà không thay thế.

### 7.3 Giảm chuyển động
Đọc `prefers-reduced-motion` + công tắc riêng trong Cài đặt (ưu tiên công tắc). Khi bật:
- Tắt: quán tính kéo, nảy, rung, sương chuyển cảnh, hạt, tia đèn pha quay, nhiễu giao diện.
- Giữ: chuyển mờ 120 ms (opacity), thay đổi trạng thái tức thì, hoạt ảnh tối thiểu cho phản hồi (viền sáng).
- Âm thanh rung (haptic) cũng tắt. Hạt chuyển thành ảnh tĩnh.

### 7.4 Mù màu và không chỉ dựa vào màu
- Mọi trạng thái đúng/sai/khớp có **icon + hình dạng + nhãn** ngoài màu: đúng = dấu tick trong ô tròn, sai = dấu x trong hình thoi, mâu thuẫn = nét đứt, khớp = nét liền, UV = viền kép.
- Chế độ "Mù màu" trong Cài đặt: đổi `--ok` thành `#56B4E9`, `--danger` thành `#E69F00`, `--warn` thành `#F0E442` (bộ Okabe-Ito), tăng độ dày nét sợi chỉ 1.5 lần, thêm hoa văn (chấm / sọc) cho sợi chỉ theo loại.
- Kiểm bằng mô phỏng protanopia/deuteranopia/tritanopia trong test ảnh chụp: mọi câu đố không được phụ thuộc phân biệt đỏ - lục. Câu đố dựa màu (nối mạch) phải có nhãn chữ hoặc ký hiệu hình học đi kèm.

### 7.5 Phương án thay thế cho cử chỉ khó
- Kéo thả: nút "Chọn rồi chạm đích" (chạm vật, chạm ô) thay thế kéo. Công tắc "Thao tác đơn giản" bật mặc định cho người dùng bật Switch Control.
- Chụm: nút +/- trên thanh công cụ. Xoay: nút 15 độ.
- Nhấn giữ: có nút "..." thay thế.
- Mọi hành động có hạn giờ (đồng hồ bão): tắt được, "Chế độ không thời gian" tắt hẳn áp lực.
- Câu đố thính giác (Morse, tần số, băng đảo ngược) có phương án thị giác: đồ thị phổ / Morse hiện nhấp nháy chấm-gạch trên màn (không nhanh quá 2 lần/giây) và bản chép chữ sau khi người chơi mở khoá "Xem bản chép" (có phạt nhẹ về điểm đánh giá để giữ thử thách, nhưng không chặn tiến trình). Người điếc/nặng tai được đề xuất chế độ này ở màn đầu.
- Câu đố thị giác nặng (UV, kính lúp) có mô tả chữ cho người đọc màn hình (xem 7.1).

### 7.6 Đọc, nhận thức
- Gợi ý 3 bậc: bậc 1 hướng chú ý (hỏi), bậc 2 thu hẹp (chỉ vùng), bậc 3 gần đáp án; mỗi bậc cách nhau >= 90 giây hoặc cần xác nhận.
- Nhật ký nhiệm vụ ("Cho tôi nhớ lại") luôn mở được: tóm tắt 5 dòng những điều đã biết (tạo từ dữ liệu, không do người chơi viết).
- Ngôn ngữ giao diện ngắn, câu < 20 từ, tránh Hán Việt không cần thiết ở UI (nội dung hồ sơ thì cứ kiểu công vụ thật).
- Khoảng cách chữ tuỳ chọn: bật "Chữ dễ đọc" (khoảng cách chữ +0.08em, dòng 1.8).
- Mọi thời gian chờ nhập >= 20 s hoặc tắt được (WCAG 2.2.1).

### 7.7 Danh sách kiểm tra trợ năng (có test tự động)
`axe-core` chạy trên 6 màn đại diện (chính, bàn điều tra, tài liệu mở, Phòng Đèn, Tín Hiệu Cuối, cài đặt), không có lỗi mức serious/critical **[BẮT BUỘC]**. Test tương phản tự tính từ token (script tính tỉ lệ trước khi build, báo lỗi nếu cặp dưới 4.5 hoặc cỡ lớn dưới 3). Test đích chạm >= 44.

---

## 8. Hạt, ánh sáng, và đèn pin UV

### 8.1 Hệ hạt (canvas 2D, một canvas cho cả cảnh)
Một canvas phủ cảnh `pointer-events:none`, `devicePixelRatio` giới hạn 2, tối đa 180 hạt (điện thoại), 400 hạt (máy tính). Tạm dừng khi tab ẩn, khi giảm chuyển động bật, hoặc FPS đo < 40 liên tục 2 s (tự giảm một nửa số hạt, sau đó tắt).
| Hạt | Số lượng | Mô tả |
|---|---|---|
| Bụi bay | 40-80 | chấm 1-2 px `rgba(230,241,250,.25)`, trôi chậm 6-14 px/s, dao động sin, sáng lên khi qua tia đèn |
| Mưa | 90-160 | vạch xiên 12-22 px, góc 12 độ, tốc độ 900-1400 px/s, mờ .15-.35; mưa tăng theo "đồng hồ bão" |
| Bọt nước/sương | 20-40 | vòng tròn mờ lớn 24-80 px, `blur(8px)`, chậm 4-9 px/s |
| Tàn tro / mảnh giấy | 10-20 | cánh lật xoay khi mở hộp thư cũ |
| Đom đóm (UV) | 14-30 | chấm tím nhỏ quanh khu vực đèn UV, bay vòng chậm |
Hạt dùng bộ sinh số giả ngẫu nhiên theo seed (mulberry32) để đồng nhất giữa các lần chạy và thử nghiệm bằng ảnh chụp.

### 8.2 Ánh sáng (lớp CSS)
- Đèn pha hải đăng quét: lớp `conic-gradient` xoay 360 độ / 10 s; tại Phòng Đèn, cường độ ánh sáng quét vào cảnh theo hàm `0.5 + 0.5*cos(góc)`; lúc tia quét qua, các vật phản quang sáng lên 400 ms (là gợi ý có thật cho một câu đố, nhưng đủ nhẹ).
- Đèn dầu / đèn pin thường: `radial-gradient(circle at x y, rgba(255,200,87,.35), transparent 60%)` chồng bằng `mix-blend-mode: screen`; bán kính 22% chiều rộng bàn; nhấp nháy `0.94 + 0.06*noise(t*8)`.
- Tối hoá cảnh: một lớp `rgba(3,8,16,.78)` phủ cảnh + "lỗ sáng" khoét bằng `mask-image: radial-gradient(...)`. Dùng khi mất điện trong Phòng Đèn.

### 8.3 Đèn pin UV (canvas + CSS, chạy cả chuột lẫn cảm ứng)
**Cấu trúc 3 lớp**:
1. Lớp gốc: tài liệu (giấy, ảnh, hoạ tiết) như bình thường.
2. Lớp ẩn (hidden layer): cùng toạ độ, chứa chữ/hình chỉ hiện dưới UV (ví dụ "Khoá van B. 4417" bằng mực huỳnh quang). Mặc định `visibility:hidden`, hiển thị thông qua mặt nạ.
3. Lớp ánh sáng: canvas phủ tài liệu, vẽ quầng UV.

**Mặt nạ**: lớp ẩn dùng `mask-image: radial-gradient(circle at var(--ux) var(--uy), #000 0, #000 var(--ur-core), transparent var(--ur))` với `--ur = 130px` (điện thoại: 110px, vì ngón che), `--ur-core = 0.55*--ur`; cập nhật `--ux/--uy` bằng `requestAnimationFrame` từ `pointermove`, làm mượt lerp `p += (target-p)*0.35`.

**Đèn có "pin"**: không cần pin thật nhưng có hành vi: bật có độ trễ 140 ms và quầng nở dần (`ur` từ 0 tới 130 trong 220 ms, ease-out). Để người chơi không quét kiểu "xịt toàn bộ", chữ hiện rõ nhất ở lõi, mờ dần ngoài rìa: `opacity = smoothstep(ur, ur_core, d)` và cần ở lại 350 ms trong vùng thì chữ mới "bắt sáng" hẳn (dùng bộ đếm tích luỹ `charge` từng vùng 0..1, vùng rời đèn thì phân rã 0.4/s). Như vậy phải rà đủ chậm, nhưng người trợ năng có công tắc "UV tức thì" để bỏ phần tích luỹ.

**Màu**: quầng tím `rgba(179,140,255,.28)` blend `screen`, lõi `rgba(220,200,255,.18)`; chữ ẩn có `text-shadow: 0 0 6px #B38CFF, 0 0 18px rgba(179,140,255,.6)` và màu `#E4D6FF`. Bốn điểm sáng "sợi" (fiber) nhỏ lấp lánh trên giấy tạo cảm giác thật (canvas 2D, 30 điểm trong vùng đèn, tắt khi giảm chuyển động).

**Khi UV bật, giao diện chung**: lớp phủ tối `rgba(5,11,20,.55)` làm nổi quầng; công cụ khác bị làm mờ; con trỏ chuột hiện vòng `--uv`; ở cảm ứng, quầng đặt lệch lên trên ngón tay 40 px (để không bị ngón che) và có nút "Khoá đèn" cố định để đặt đèn một chỗ rồi dùng ngón kia kéo tài liệu qua.

**Hiệu năng**: canvas ánh sáng chỉ cập nhật vùng bao quanh quầng (dirty rect 2*ur); tài liệu lớn hơn 2048 px dùng kết cấu chia ô. Mục tiêu 60 fps ở tài liệu 2048 x 1448 trên máy tầm trung; đo bằng `performance.now()` trong test.

**Hợp lệ khi đồng hành**: lớp ẩn luôn nằm trong DOM (cho người đọc màn hình đã mở khoá), nhưng `aria-hidden="true"` đến khi `charge >= 1` ít nhất một lần cho vùng đó.

### 8.4 Kính lúp
Một vòng tròn bán kính 90 px (điện thoại 80), nội dung bên trong phóng 2.5x bằng nhân bản `canvas drawImage` từ ảnh nguồn độ phân giải gốc (không phóng ảnh mờ). Viền kim loại SVG với vệt phản chiếu. Kéo bằng một ngón; chụm trong vòng tròn đổi độ phóng 1.5x-5x. Chữ nhỏ (vết bút chì, số seri 6 pt) chỉ đọc được khi kính lúp >= 3x, nên ảnh nguồn cần 3-4x độ phân giải hiển thị.

### 8.5 Bút gạch
Nét bút SVG path làm mịn (Catmull-Rom), độ dày 14 px, mờ .55 màu `#FFC857` (highlight) hoặc `#FF7A8A` (gạch mâu thuẫn); nhận biết văn bản bằng lớp `Range` (gạch theo từ, hít vào ranh giới từ để dòng sạch). Có Hoàn tác từng nét. Lưu theo `{docId, start, end}` (không lưu pixel) để đổi cỡ chữ vẫn đúng.

---

## 9. Thiết kế âm thanh (WebAudio, tổng hợp 100%, không tải tệp)

### 9.1 Nguyên tắc
- **Tắt tiếng mặc định [BẮT BUỘC]**. Lần đầu vào, `AudioContext` **không được tạo** (hoặc ở trạng thái `suspended`). Màn đầu hiển thị nút lớn "Bật âm thanh (khuyến nghị đeo tai nghe)" và "Chơi không âm thanh". Chọn bật thì mới gọi `audioCtx.resume()` ngay trong sự kiện chạm/nhấp (để vượt qua chính sách autoplay). Lựa chọn lưu `lam.audio.enabled`; lần sau vẫn phải có một cử chỉ chạm trước khi phát (trình duyệt buộc), nên hiện nút "Chạm để tiếp tục âm thanh" nhỏ nếu `ctx.state==='suspended'`.
- Trạng thái AudioContext: `running` / `suspended` / `interrupted` (iOS). Bắt `statechange`; khi `interrupted`/`suspended` do hệ thống (cuộc gọi, chuyển tab) thì tự `resume()` ở cử chỉ kế tiếp, và dừng bộ lập lịch.
- Khi tab ẩn (`visibilitychange`): `ctx.suspend()` sau 300 ms, `resume()` khi quay lại. Trên pin yếu (`navigator.getBattery().level < .15`): tắt bộ tổng hợp nền phức tạp (xem 9.13).
- Không phát âm to đột ngột: mọi nguồn có `GainNode` với envelope; ngắt qua `linearRampToValueAtTime` 15-30 ms để không "tạch" (click).
- Không tải tệp: không `fetch` âm thanh, không `<audio src>`. Mọi mẫu (impulse reverb, noise) sinh trong bộ nhớ lúc khởi động (một lần, ~0.25 s CPU, thực hiện sau cử chỉ chạm đầu tiên, ngoài luồng chính nếu có `OfflineAudioContext`).
- Giữ nội dung âm thanh bổ sung thông tin; không phát âm thanh là thứ duy nhất báo sự kiện (xem 7.5).

### 9.2 Đồ thị tổng (master graph)
```
voices (từng âm) ─► busSfx ─┐
                    busAmb ─┼─► busMix ─► Compressor ─► Limiter ─► masterGain ─► destination
                    busVox ─┤      ▲
                    busUi  ─┘      └─ reverbSend (ConvolverNode, wet 0.12-0.45 tuỳ cảnh)
```
- `masterGain`: 0..1, mặc định 0.6 khi bật (mặc định tắt = 0 và không tạo graph).
- `busAmb` (nền): gain 0.5; `busSfx` (hiệu ứng): 0.8; `busUi` (giao diện): 0.35; `busVox` (tiếng nói/radio): 0.9.
- `DynamicsCompressorNode`: threshold -18 dB, knee 12, ratio 4, attack 8 ms, release 220 ms. Giới hạn cuối (limiter): compressor thứ hai threshold -3 dB, ratio 20, attack 1 ms, release 90 ms. Đỉnh âm cuối không vượt -3 dBFS.
- Ducking: khi có `busVox` hoặc `hintChime`, `busAmb.gain` hạ còn 0.5 lần trong 120 ms và trả lại sau 900 ms (đặt trước bằng `setTargetAtTime`).
- Tách bộ lọc cuối cho tai nghe giá rẻ: high-pass 30 Hz (bỏ rumble không nghe được nhưng ăn headroom) và low-pass 14 kHz.

### 9.3 Quản lý âm lượng và cài đặt
Cài đặt âm thanh có 4 thanh trượt (Chung, Nền, Hiệu ứng, Giao diện) 0-100, và công tắc:
- Âm lượng: đường cong tai nghe `gain = (v/100)^2.0` (nghe tuyến tính hơn), bước 5. Phím `M` = tắt/bật; phím `[`/`]` không dùng (đã dùng cho tài liệu), thay bằng `Ctrl + ↑/↓` ±10%.
- Công tắc: "Cảnh báo âm to" (đã đề cập: đỉnh luôn <= -3 dBFS), "Giảm âm sợ" (chặn jump-scare âm thanh, hạ 6 dB các âm đột ngột, đổi các âm gắt sang mềm), "Chế độ đơn sắc" (mono, cho người một tai).
- Mọi giá trị lưu `localStorage` dưới `lam.audio.*`; thay đổi áp dụng bằng `setTargetAtTime(v, now, 0.03)`.
- Mỗi game có thanh "Nền âm" tạm tắt riêng (ví dụ tắt ambience nhưng giữ hiệu ứng).
- Chặn phát chồng: tối đa 24 voice đồng thời (cắt voice cũ nhất / nhỏ nhất bằng fade 20 ms). Mỗi loại âm có `maxPolyphony` (ví dụ `lockClick` 4).

### 9.4 Công cụ dựng âm (thư viện nhỏ)
Viết một mô-đun `audio/synth.js` với các hàm dùng chung (đã định tham số):
- `noise(type)`: tạo `AudioBuffer` 2 s lặp. `white`: `Math.random()*2-1`. `pink`: bộ lọc Paul Kellet 7 cực (hoặc Voss-McCartney 8 hàng), chuẩn hoá biên độ ±0.5. `brown`: tích phân `last=(last+0.02*white)/1.02; out=last*3.5`. Buffer đủ dài (>= 2 s) và `loop=true`, bắt đầu ở offset ngẫu nhiên để các voice không đồng pha.
- `env(param, t0, [attack, decay, sustain, release], peak)`: ADSR bằng `setValueAtTime` + `linearRampToValueAtTime` + `exponentialRampToValueAtTime` (không đưa về 0 tuyệt đối với exponential, dùng 0.0001).
- `lfo(freq, depth, target)`: `OscillatorNode` sine nối tới `GainNode(depth)` rồi tới `AudioParam`.
- `reverb(seconds, decay)`: `ConvolverNode` với impulse sinh: nhiễu trắng nhân `(1-t/T)^decay`, hai kênh khác nhau cho độ rộng; tạo 3 impulse (căn phòng nhỏ 0.6 s/decay 3, hầm đá 1.8 s/decay 2.2, ngoài trời 0.35 s/decay 5) và đổi bằng cross-fade 600 ms.
- `distort(amount)`: `WaveShaperNode` đường cong `tanh` (k = amount*50).
- `panner`: `StereoPannerNode` (không dùng HRTF để tiết kiệm CPU điện thoại); nguồn có vị trí thì pan = (x/chiều rộng cảnh)*2-1, gain theo khoảng cách.
- Toàn bộ voice là "bắn rồi quên": tạo node, `start(t)`, `stop(t+len+0.1)`, `onended` ngắt kết nối và thu hồi.
- Bộ lập lịch nhìn trước (lookahead 100 ms, bước 25 ms) cho nhịp (nhịp tim, Morse, đồng hồ) để không lệch nhịp khi luồng chính bận. Không dùng `setInterval` để phát âm trực tiếp.

### 9.5 Ambience theo cảnh (lớp nền, vòng lặp tổng hợp liên tục)
Mỗi cảnh = tổ hợp các "lớp" bật/tắt và crossfade 2-3 s khi đổi cảnh. Công thức từng lớp ở 9.6-9.9.
| Cảnh | Lớp | Reverb | Ghi chú |
|---|---|---|---|
| Bàn điều tra (ban đêm, trong căn phòng điều tra) | gió xa (-30 dB), mưa trên mái (-26), kẽo kẹt ghế hiếm, đồng hồ quả lắc 60 BPM (-34), vo ve đèn bàn 100 Hz (-42) | phòng nhỏ 0.6 s, wet .18 | yên ắng, lộ tiếng chi tiết |
| Hầm máy | rền động cơ thấp 38-52 Hz (-24), nhỏ giọt có reverb hầm, ống hơi rít thỉnh thoảng, kim loại cọt kẹt | hầm đá 1.8 s, wet .4 | |
| Thang xoắn | gió hú qua cầu thang (resonant sweep), bước chân vọng ngẫu nhiên (khi người chơi di chuyển), sắt rung | hầm đá, wet .3 | |
| Phòng nhật ký | mưa gõ cửa kính (gần, -22), lửa lép bép nhỏ, kẽo kẹt gỗ, đồng hồ | phòng nhỏ, wet .2 | ấm hơn: thêm drone ấm 110 Hz |
| Buồng đèn | gió mạnh (-18), sóng biển dưới xa, tiếng máy quay đèn (lặp theo vòng quét 10 s), còi sương xa | ngoài trời .35, wet .25 | cao trào |
| Tín Hiệu Cuối (đài vô tuyến) | tĩnh điện nền (-28), hum 50 Hz nguồn điện (-40), bóng đèn điện tử "nóng" (-45), thỉnh thoảng nhiễu chéo giọng người (giả, đã xử lý đảo) | phòng nhỏ .15 | |
| Màn chính, hội thoại | một drone xanh 2 nốt (xem 9.12) | hầm .3 | |

Mức tổng ambience luôn thấp: trung bình RMS -34 dBFS; chỗ cần căng thẳng thì thêm một lớp tần thấp chứ không tăng to.

### 9.6 Công thức thiên nhiên (mỗi âm có công thức cụ thể)

**Gió (loop liên tục)**
- Nguồn: `pink noise` (buffer lặp, 2 s).
- Chuỗi: `BiquadFilter bandpass`, `Q = 0.9`, tần số tâm biến thiên 280 -> 900 Hz theo LFO chậm (0.07 Hz, depth ±320 Hz) cộng LFO thứ hai (0.19 Hz, depth ±120 Hz, pha khác) cho tự nhiên.
- Biên độ: gain gốc 0.18, modulation LFO 0.05 Hz depth 0.10 (gió thổi từng đợt).
- "Hú" khi gió mạnh: thêm bandpass thứ hai, `Q = 14`, tần số 380-520 Hz cùng LFO thứ ba (0.11 Hz), gain 0.02 (gió gào qua khe). Pan: LFO 0.03 Hz biên ±0.5.
- Biến thể "gió ngoài cửa số": lowpass 700 Hz và thêm kẽo kẹt (9.8). Khi bão dâng: gain gốc nội suy 0.18 -> 0.42, tâm bandpass nâng 20%.

**Mưa**
- Lớp 1 (mưa đều): `white noise` -> highpass 900 Hz -> lowpass 7.5 kHz, gain 0.09; mô phỏng hàng nghìn giọt.
- Lớp 2 (giọt lớn): xung ngẫu nhiên, trung bình 11 giọt/s (Poisson, lập lịch lookahead). Mỗi giọt: `white noise` 18 ms -> bandpass tâm ngẫu nhiên 1800-4200 Hz, `Q=3`, envelope tấn công 1 ms, suy giảm 14 ms, đỉnh 0.04-0.12 ngẫu nhiên, pan ngẫu nhiên ±0.7.
- Lớp 3 (mưa trên mái tôn/ kính): giọt tăng độ vang kim loại: thêm `sine` 1200-2400 Hz suy giảm 40 ms, đỉnh 0.02, chỉ 3 giọt/s. Cho cảnh có cửa kính/mái, đổi sang "mưa mềm" (lowpass 3 kHz) cho cảnh trong hầm.
- Lớp 4 (nhỏ giọt có vang, hầm máy): `sine` 900 -> 450 Hz giảm theo hàm mũ trong 90 ms, gain 0.1, vào reverb hầm (send 0.7), khoảng cách ngẫu nhiên 1.5-5 s.
- Cường độ mưa gắn với biến `storm` (0..1): độ dày lớp 1 gain 0.05 + 0.2*storm; tần suất lớp 2: 5 + 28*storm giọt/s.

**Sóng biển**
- `brown noise` -> lowpass; tần số cắt mô phỏng sóng vỗ: LFO chu kỳ 8-12 s (ngẫu nhiên mỗi vòng) dạng "răng cưa trơn": cắt từ 180 Hz lên 1100 Hz trong 3.2 s (sóng dâng) rồi xuống 180 Hz trong 5 s (sóng rút). Gain theo cùng đường: 0.05 -> 0.30 -> 0.05.
- Bọt sủi khi sóng vỡ: tại đỉnh của sóng, thêm `white noise` -> highpass 2 kHz, gain đạt 0.06 trong 0.4 s rồi suy trong 2.2 s.
- Sóng ở xa: thêm lowpass thứ hai 400 Hz và giảm gain 50% (cảnh trong nhà); sóng xô vào đá (cảnh buồng đèn): ngoài ra mỗi 12-20 s thêm "ầm" `sine` 55 Hz suy giảm 0.6 s, gain 0.2 và va chạm bọt noise.

**Còi sương (foghorn, tàu xa)**
- Hai bộ dao động hơi lệch (tạo "độ rền"): `sawtooth` 87 Hz và `sawtooth` 87.7 Hz (beat 0.7 Hz), cộng một `square` 43.5 Hz (octave dưới), gain tỉ lệ 1 : 1 : 0.5.
- Lọc: lowpass 380 Hz `Q = 4`; sau đó `peaking` 220 Hz +6 dB để có "thân" ống.
- Envelope: tấn công 0.35 s (mô phỏng hơi nạp), giữ 2.4 s, nhả 1.4 s; trong khi giữ, có tremolo nhẹ 6 Hz sâu 8% và sụt cao độ cuối (detune -35 cent trong 0.5 s cuối).
- Lặp: 1 tiếng dài, nghỉ 4 s, 1 tiếng dài, nghỉ 24 s (mẫu "hai hồi một chu kỳ" của hải đăng); ở xa: lowpass thêm 250 Hz, reverb ngoài trời send 0.55, gain 0.12. Có thể nhận ra là âm hiệu lệnh trong game (khi tàu mất tín hiệu thì còi không đáp lại: đây là mốc cốt truyện, tài liệu kịch bản phải thống nhất).

**Đèn quay và tiếng máy**: `square` 28 Hz qua lowpass 90 Hz gain 0.05 (động cơ), cộng xung "tách" mỗi 10 s (khi tia quét qua) = `noise` 30 ms -> bandpass 1.4 kHz.

### 9.7 Kẽo kẹt (cửa, gỗ, bản lề, ghế)
Công thức tổng quát (sinh theo 3 giao thức, chọn ngẫu nhiên):
- Nguồn: `sawtooth` nền tần số `f0` 140-260 Hz; thay đổi `f0` bằng đường ngẫu nhiên "trượt - dính" (stick-slip): chuỗi 6-14 đoạn, mỗi đoạn kéo dài 30-90 ms, trong đoạn tần số tăng đường thẳng ±8%, hết đoạn thì "nhảy" ngược xuống ≈ 6% (mô phỏng ma sát bật ra).
- Bộ cộng hưởng gỗ: hai `bandpass` song song, `Q = 12`: tâm 520 Hz và 1340 Hz (hơi dịch ngẫu nhiên ±8% mỗi lần), gain 0.7 / 0.4.
- Nhiễu ma sát: `white noise` -> bandpass 2.6 kHz (Q=2) nhân biên độ xung theo từng đoạn stick-slip, gain 0.03.
- Envelope tổng: tấn công 40 ms, giữ theo dài 0.4-1.6 s (cửa dài, ghế ngắn 0.3-0.5 s), nhả 120 ms; đỉnh 0.08-0.14.
- Biến thể "bản lề sắt gỉ" (hầm, buồng đèn): `f0` cao 320-520 Hz, `Q = 22`, ít nhiễu. Biến thể "sàn gỗ": `f0` thấp 90-140 Hz, đỉnh xung "cọt" 25 ms ở bước chân, một `sine` 70 Hz suy 80 ms.
- Phản ứng ngữ cảnh: kẽo kẹt ngẫu nhiên 1 lần / 40-70 s, chỉ khi không có hiệu ứng khác; luôn pan ngẫu nhiên ±0.8 (để "ở phía sau bạn") và gain thấp -30 dB.

### 9.8 Morse
- Máy tạo: sóng `sine` 650 Hz (nghe như tín hiệu điện báo) qua lowpass 1.4 kHz, gain đỉnh 0.18, envelope mỗi dấu: tấn công 4 ms, nhả 6 ms (loại bỏ "tạch" của gõ thẳng).
- Thời gian chuẩn (PARIS): đơn vị `u` (mặc định 80 ms = 15 WPM, người chơi chọn 8-25 WPM; Chậm mặc định 12 WPM = 100 ms cho câu đố đầu). Chấm = 1u, gạch = 3u, giữa các ký hiệu trong một chữ = 1u, giữa chữ = 3u, giữa từ = 7u.
- Bộ lập lịch nhìn trước đặt từng chấm/gạch chính xác tại `ctx.currentTime` (không dùng `setTimeout`).
- Biến thể "phát từ xa" (đài ven biển): thêm nhiễu trắng -> bandpass 650 Hz Q=2, gain 0.04 chạy theo; phai (fading) bằng LFO 0.4 Hz làm biên độ 0.4..1; thỉnh thoảng nhiễu xung (crackle) 3 lần/10 s. Với tín hiệu "yếu", hạ SNR (tín/ nhiễu) 0.8 để người chơi phải lọc.
- Biến thể "gõ" (gõ ống, gõ tường): mỗi dấu là `noise` ngắn 12 ms qua bandpass 250 Hz Q=6 + `sine` 120 Hz suy 60 ms, nghe như gõ kim loại. Dùng cho câu đố "gõ từ trong tường".
- Phản hồi hình ảnh đồng bộ với chuỗi: chấm/gạch nhấp nháy trên màn (<= 2 lần/giây ở chế độ trợ năng, tự động làm dãn); bản chép chữ bị khóa tới khi người chơi chép (xem 7.5).
- Người chơi gõ Morse bằng phím `Space` (hoặc chạm giữ): chạm < 2u ra chấm, >= 2u ra gạch; nghe lại tiếng của chính mình theo cùng công thức; không ngưỡng cứng, dùng phân loại theo trung bình trượt để chấp nhận người gõ chậm.

### 9.9 Tĩnh điện radio, vặn tần số
- Nền tĩnh: `white noise` -> bandpass tâm 2.2 kHz `Q = 0.5` (rộng) -> gain 0.10; kèm `pink noise` -> lowpass 600 Hz gain 0.05 (ấm).
- Crackle: xung ngẫu nhiên 4-14/s, mỗi xung `noise` 2-6 ms, biên độ ngẫu nhiên log (đuôi dài: thỉnh thoảng một xung lớn 0.25), qua highpass 1.2 kHz.
- Heterodyne khi vặn: khi người chơi vặn núm tới gần một đài, phát `sine` có tần số = |f_dò - f_đài| * 400 Hz (tiếng "ù ù tít" hạ dần khi gần đúng, về 0 khi bắt đúng) cộng bộ lọc băng thông tâm tại 1 kHz; cho cảm giác "bắt sóng" thật. Công thức gain: `1 - smoothstep(0, 0.4 MHz, |f_dò - f_đài|)`.
- Khi bắt trúng đài: tĩnh điện (gain) hạ 70% trong 400 ms (ducking), tín hiệu rõ dần; "độ sạch" tỉ lệ khoảng cách: `signalGain = (1 - d/Δ)^2`, `noiseGain = 0.1 + 0.9*(d/Δ)`.
- Giọng đài (nếu có lời nói giả): không dùng TTS cho nội dung chính (nhẹ, nhưng có thể cho giọng radio vô nghĩa kiểu "babble": nhiều `sawtooth` 90-220 Hz modulate bởi formant `bandpass` 700, 1220, 2600 Hz đổi mỗi 90 ms ngẫu nhiên); đây là giọng ma "đọc không ra chữ". Nội dung quan trọng luôn có bản chép văn bản.
- Băng đảo ngược (reverse tape): phát một tín hiệu mã hoá tương ứng đã sinh theo mẫu (thí dụ chuỗi số đọc bằng nốt/"beep" theo bảng chữ), sau đó đảo thứ tự mẫu trong `AudioBuffer` (reverse array) trước khi phát; hiệu ứng "rè băng": `wow & flutter` bằng LFO 0.6 Hz làm `detune` ±18 cent + LFO 7 Hz ±6 cent.
- Tiếng vặn núm: `lockClick` biến thể (9.10) 1 lần mỗi nấc, cao độ tăng nhẹ theo chiều tăng.

### 9.10 Giao diện, giấy, khoá, vật phẩm (SFX ngắn)
Mọi SFX dùng mẫu: nguồn + bộ lọc + envelope, chiều dài <= 600 ms trừ khi ghi khác. Các tham số gain là đỉnh trước bus.
| Tên | Công thức |
|---|---|
| `uiTick` | `sine` 1800 Hz, envelope 1 ms lên, 35 ms xuống mũ, gain 0.08; cộng `noise` 8 ms -> highpass 4 kHz gain 0.02 |
| `uiConfirm` | hai nốt `triangle` 660 -> 990 Hz, mỗi nốt 70 ms, gain 0.1, reverb send 0.2 |
| `uiBack` | `triangle` 520 -> 390 Hz trượt 90 ms, gain 0.08 |
| `paperLift` | `noise` pink 120 ms -> bandpass tâm trượt 900 -> 2400 Hz, `Q=1.2`, envelope lên 15 ms xuống 100 ms, gain 0.09 |
| `paperSet` | `noise` 60 ms -> lowpass 1800 Hz, gain 0.12 + `sine` 110 Hz suy 50 ms gain 0.05 (đặt xuống bàn gỗ) |
| `paperOpen` | `paperLift` kéo dài 220 ms + chuỗi 5 xung `noise` 4 ms cách ngẫu nhiên 20-45 ms (sột soạt) |
| `pinPress` | `noise` 10 ms -> bandpass 3.2 kHz gain 0.08, `sine` 2.4 kHz 30 ms gain 0.04, `sine` 140 Hz 50 ms gain 0.06 (cắm vào bảng) |
| `threadStretch` | `triangle` 190 -> 260 Hz theo độ căng (liên tục khi kéo, gain theo vận tốc kéo), lowpass 800, gain 0.03 |
| `threadSnap` | `triangle` 420 Hz suy mũ 160 ms với vibrato 38 Hz depth 10 cent, gain 0.07 |
| `linkOk` | ba nốt đi lên `sine` 523.25, 659.25, 783.99 Hz mỗi 70 ms, gain 0.09 với reverb 0.25 (hợp âm C thứ trưởng ngắn gọn, hơi lạnh) |
| `linkNope` | `sine` 196 Hz trượt xuống 164 Hz 140 ms, gain 0.07, không phát âm tăng; ngắn, dịu, không "buzzer" |
| `uvOn` | `sine` 90 Hz + `sawtooth` 2.4 kHz qua bandpass `Q=8`, tăng cao độ 1.8 -> 3.4 kHz trong 180 ms, kèm "ù" 100 Hz duy trì gain 0.015 khi bật; `uvOff` đảo ngược 120 ms |
| `uvReveal` | `sine` 1760 + 2640 Hz (quãng 5) chuông nhỏ 450 ms, suy mũ, gain 0.05 mỗi vùng "bắt sáng" lần đầu |
| `lockClick` | `noise` 6 ms -> bandpass 2.8 kHz `Q=6`, gain 0.12 + `sine` 320 Hz 18 ms gain 0.05 (nấc cơ khí) |
| `lockOpen` | `lockClick` x 2 cách 70 ms + `sine` 180 Hz 120 ms + `noise` 220 ms -> bandpass 1 kHz (bản lề trượt), gain 0.1 |
| `lockDenied` | `square` 110 Hz 90 ms với 2 xung (cách 130 ms), lowpass 500, gain 0.08 (ục ục), kèm rung 12 ms |
| `itemGet` | `sine` 880 Hz -> 1320 Hz 90 ms + chuông `sine` 1760 Hz suy 300 ms, gain 0.07, reverb send 0.3 |
| `hintChime` | `triangle` 659.25 + 987.77 Hz (quãng 5) 900 ms suy chậm, gain 0.06, reverb hầm send 0.4 |
| `stampThud` | `sine` 70 Hz suy 180 ms gain 0.22 + `noise` 25 ms lowpass 600 gain 0.12 |
| `sceneWhoosh` | `noise` pink 480 ms qua bandpass quét 300 -> 3000 -> 300 Hz `Q=0.8`, gain hình chuông 0 -> 0.1 -> 0, pan quét -0.6 -> 0.6 |
| `stormRise` | ngoài ambience; khi qua mốc 50% / 75% / 90%: một tiếng sấm xa (xem 9.11), không dùng làm dọa |

Cỡ mẫu: các hiệu ứng này đủ ngắn và nhỏ để ít ảnh hưởng CPU; tổng chi phí < 3% CPU/ lõi điện thoại tầm trung khi chạy 8 voice (mục tiêu đo bằng `performance.now()` ở test).

### 9.11 Sấm, nhịp tim, đồng hồ, ánh sáng điện
- **Sấm xa**: `brown noise` 2.6 s -> lowpass quét 280 -> 60 Hz (suy giảm) với envelope: tấn công 0.15 s, suy mũ 2.4 s, gain 0.35, cộng hai "rền" `sine` 48 Hz và 63 Hz suy 1.8 s, gain 0.1. Kèm lóe sáng (CSS, một lần 120 ms, độ mờ tối đa .18) trước âm 0.2-0.6 s (sét tới trước, sấm tới sau; khoảng cách = số giây * 340 m).
- **Nhịp tim** (khi căng thẳng, chỉ dùng ở thời điểm kịch bản định sẵn, <= 25 s mỗi lần): hai xung "lub-dub": `sine` 52 Hz suy 90 ms (đỉnh 0.35) rồi 130 ms sau `sine` 62 Hz suy 80 ms (đỉnh 0.25), lowpass 140 Hz, có `noise` brown 40 ms lowpass 200 Hz tại đỉnh để mềm. Nhịp từ 62 BPM tăng lên tối đa 108 BPM qua `tension` (0..1), theo bộ lập lịch nhìn trước. Biến cảm giác: gain nén dần ở cuối để người chơi "thở ra" khi xong. Có hiệu ứng thị giác tương ứng nhẹ (vignette co nhịp 2%, tắt khi giảm chuyển động).
- **Đồng hồ quả lắc** (phòng nhật ký): `sine` 2.2 kHz 6 ms -> bandpass `Q=14`, gain 0.05, "tích" mỗi 1.0 s, "tách" luân phiên (tích cao 2200 Hz, tách thấp 1700 Hz); cộng thân hộp `sine` 280 Hz suy 60 ms gain 0.02. Chuông giờ: `sine` 440 Hz + hài 1100, 1700 Hz suy 2.5 s (hầm vang).
- **Đèn bàn vo ve**: `sine` 100 Hz + 200 Hz (gain 0.012 : 0.006), thỉnh thoảng nháy `noise` 8 ms. Dùng như "hơi thở" của phòng.

### 9.12 Nhạc nền tối giản (drone có cấu trúc)
Không nhạc đầy đủ; dùng drone tổng hợp, ít nốt, theo điều kiện:
- Drone "Lam": hai `sine` cách quãng 5 đúng: 110 Hz (La2) và 164.81 Hz (Mi3), thêm `triangle` 55 Hz (gain 0.4 so với trên); mỗi bộ dao động detune ±6 cent bằng LFO chậm (0.05-0.09 Hz) cho "thở". Lọc lowpass 600 Hz, Q = 0.7, reverb hầm send 0.5. Gain tổng 0.05.
- Thay đổi hoà âm theo tiến độ: khi người chơi tiến một giai đoạn câu chuyện, đổi quãng 5 thành quãng 4 tăng (Mi - La dièse, một chút "lạ"), 3 giây chuyển; khi cao trào, thêm `sine` 369.99 Hz (Fa dièse) tạo bất ổn nhẹ rồi trở về ở cuối.
- Âm "kim loại lạnh": ping chuông `sine` 1318.5 Hz (Mi6) suy 3 s với reverb send .6, đặt ngẫu nhiên 18-40 s một lần, pan ngẫu nhiên.
- Khoảng lặng có chủ đích: mỗi 3-5 phút, ambience hạ 12 dB trong 2.5 s (nín thở), sau đó một tiếng động nhỏ (kẽo kẹt hoặc bước chân) rồi quay lại. Người chơi cảm thấy bị theo dõi mà không có hình ảnh.
- Vào kết thúc: drone giải quyết về quãng 5 đúng, bỏ hẳn nốt lạ; gió hạ dần, còi sương xa đáp lại một tiếng (điểm cảm xúc).

### 9.13 Tối ưu CPU và pin
- Ngân sách: <= 24 voice, <= 6 nguồn nhiễu loop liên tục, <= 2 `ConvolverNode` (một reverb dùng chung, đổi impulse bằng crossfade hai node).
- Dùng `AudioBufferSourceNode` loop cho noise; dùng 1 buffer noise cho mọi voice nhưng offset khác nhau.
- Giảm số lớp theo thiết bị: `navigator.hardwareConcurrency <= 4` hoặc `deviceMemory <= 2`: bỏ lớp mưa 3, đom đóm âm, vibrato và reverb chuyển sang chất lượng thấp (impulse ngắn 0.4 s).
- Tab nền: `suspend`. Màn hình tắt: dừng bộ lập lịch.
- `latencyHint: 'interactive'` cho SFX, nhưng nếu thiết bị kêu "lỗi" (glitch) thì tăng lên `'playback'`.
- Đồ thị âm thanh khởi tạo trì hoãn (lazy): chỉ dựng các lớp cần cho cảnh hiện tại.

### 9.14 Kịch bản hoá âm thanh (gắn vào câu chuyện, không chỉ nền)
- Mọi manh mối âm thanh có nguồn thị giác tương đương (xem 7.5), nhưng để người nghe được có thêm thưởng: ví dụ tiếng còi sương ngắt 1 hồi trong đêm 14/11 thì nhật ký đèn ghi "còi hú 23:41": đối chiếu hai nguồn là một suy luận.
- "Nín thở": khi người chơi sắp mở ra điều đáng sợ, ambience hạ, chỉ còn tiếng tim hoặc tiếng đồng hồ; sau cú lộ thông tin, dội lại 400 ms rồi khôi phục. Không dùng tiếng thét/jump-scare to; nỗi sợ đến từ im lặng, xa-gần, và sự bất thường nhỏ (gió ngừng đột ngột, đồng hồ lệch nhịp 1 lần, tiếng thở cách xa).
- Ký hiệu âm thanh (leitmotif): mỗi nhân vật có một hạt âm 2-3 nốt (ví dụ người gác đèn = 2 nốt Mi - La chạy xuống), cài vào chỗ hợp, người chơi dần nhận ra mà không cần nhắc.

### 9.15 Test âm thanh (tự động được)
- Dùng `OfflineAudioContext` để render từng âm 1-3 s, kiểm: đỉnh <= 0.7 (-3 dBFS), không NaN, không DC offset > 0.01, độ dài đúng, không "click" (đạo hàm lớn đầu/cuối: |s[0]| < 0.01 và |s[n-1]| < 0.01).
- Kiểm tra phổ (FFT trong test): tâm phổ gió 300-900 Hz, còi sương đỉnh 87 Hz, Morse đỉnh 650 Hz +/- 10.
- Kiểm tra lập lịch Morse: chuỗi "SOS" ở 12 WPM có dấu thời gian đúng bội 100 ms +/- 2 ms.
- Test hành vi: chưa chạm thì `AudioContext` không chạy (`state !== 'running'`) và không có node nào kết nối; chạm "Bật" thì `running`; `M` tắt thì masterGain 0 trong 60 ms.
- Test không tải tệp: giám sát `performance.getEntriesByType('resource')`, không có mục nào kiểu `audio`/`media` hay có đuôi `.mp3/.ogg/.wav`.

---

## 10. Cài đặt (một màn, mọi thứ có mặc định tốt)
Nhóm: Âm thanh (mục 9.3), Hiển thị (cỡ chữ 100/125/150, tương phản cao, mù màu, chữ dễ đọc, giảm chuyển động, chế độ dịu - tắt nhiễu giao diện), Điều khiển (thao tác đơn giản, UV tức thì, danh sách thay bàn, gán phím), Trò chơi (gợi ý, không thời gian, xem bản chép Morse), Dữ liệu (xuất/nhập tiến độ JSON, đặt lại có xác nhận 2 bước nhập chữ "XOA"). Mỗi công tắc có một câu mô tả < 15 từ. Cài đặt lưu `localStorage` dưới `lam.settings`, mặc định theo `prefers-*` của hệ thống lần đầu (giảm chuyển động, tương phản cao, màu sắc).

---

## 11. Kiểm chứng (bằng chứng phải nộp theo lauren-agent)
1. `npm run check:tokens`: tính toán tương phản từ token, báo lỗi nếu cặp chữ-nền dưới 4.5 (hoặc 3 cho chữ lớn >= 24 px / 19 px đậm).
2. Ảnh chụp tự động 390x844, 844x390, 1366x768, 1920x1080 cho 6 màn đại diện + chế độ chữ 150% + tương phản cao + mù màu (tổng >= 30 ảnh); người duyệt xem lưới ảnh so sánh.
3. `axe-core` 0 lỗi nghiêm trọng, `font-coverage` đạt, đích chạm >= 44 đạt.
4. Hiệu năng: kéo/zoom bàn 14 tài liệu ở 4x CPU throttling giữ >= 45 fps; UV 60 fps ở tài liệu 2048 px; tải ban đầu <= 3 s (4G giả lập), tổng JS + CSS + font <= 700 KB gzip (chưa tính ảnh gen).
5. Âm thanh: bộ test 9.15 xanh; thử tai tối thiểu 10 phút liên tục: không có "tạch", không gắt ở 80% âm lượng tai nghe, không mệt tai (đánh giá tai người, ghi vào `docs/audio-listening-log.md`).
6. Kiểm cử chỉ: kịch bản Playwright mô phỏng 2 con trỏ (chụm), nhấn giữ 450 ms, kéo vật vào ô, phím tắt chính; chạy cả hai chế độ chuột và cảm ứng.

## 12. Thứ tự dựng gợi ý
(1) Token + font + kính/giấy + bố cục khung 4 kích cỡ + Cài đặt. (2) Bàn điều tra kéo/zoom + ngăn kéo + cử chỉ. (3) Thư viện `audio/synth.js` + master graph + cổng "Bật âm thanh" + tắt tiếng mặc định. (4) UV + kính lúp + bút + ghim/chỉ. (5) Ambience từng cảnh. (6) Hạt, nhiễu giao diện, nhịp tim. (7) Trợ năng toàn diện + test. Mỗi bước phải qua mục 11 trước khi sang bước kế.
