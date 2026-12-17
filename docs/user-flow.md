# 02 - Luồng người dùng "Mật Thất Lam" (UX lead)

Phiên bản: v1.0. Ngày: 17/12/2026. Nguồn: `docs/01-master-plan.md` (thắng khi mâu thuẫn), `docs/00-concept.md`.
Phạm vi: 3 game (G1 Hồ Sơ Lam Đảo, G2 Phòng Đèn, G3 Tín Hiệu Cuối), khung mở rộng lên 5 game.
Dữ liệu vụ án (tên, giờ, ai làm gì) chưa qua cổng M0-D4. Mọi chi tiết vụ án trong tài liệu này là **giữ chỗ**, ghi dạng `fact:*` hoặc "mâu thuẫn giờ #n". Bible chốt thì chỉ đổi dữ liệu, không đổi luồng.

---

## 0. Quy ước

| Mục | Quy ước |
|---|---|
| Mã màn | `S01..S34` (mục 6). Gốc mỗi màn có `data-screen="Sxx"`. Test dùng mã này |
| Nhãn UI | "Điểm mấu chốt", "Dán niêm", "Gỡ chỉ", "Bàn hồ sơ" (C12). Cấm "Trọng điểm", "Niêm phong", "Gỡ dây" |
| Thua cứng | Không có (C18). Áp lực chỉ là hình ảnh và âm thanh |
| Gợi ý | Bậc 1/2/3 mở sau 120/240/420 giây không tiến triển. Bấm sớm chờ 20 giây, phạt hạng x1,5 (C7) |
| "Tiến triển" | Một trong: mở tài liệu mới, đánh dấu bằng bút/UV lộ chữ mới, nối chỉ hợp lệ, nhặt hoặc ghép vật mới, mở khoá, xong một bước câu đố, lấp ô điểm mấu chốt |
| Phím | `H` gợi ý, `Shift+H` bấm thẳng "Tôi thấy không ổn", `Esc` menu tạm dừng (tiêu điểm đầu vào "Tôi thấy không ổn"), `M` tắt tiếng, `Ctrl+K` tìm hồ sơ (C15) |
| Lưu | Envelope `matthat-lam:save` + `.bak`, ≤ 200 KB. Tự lưu sau mỗi "tiến triển" (debounce 500 ms) và khi `visibilitychange` sang hidden |
| Đích chạm | ≥ 44x44 CSS px kể cả `hitSlop` (C25) |
| Ngôn ngữ | Tiếng Việt, NFC. Câu UI < 20 từ |

---

## 1. Chân dung người chơi

### 1.1 Ba persona

| | **P1 Hà, 24, xe buýt** | **P2 Quân và Linh, cặp đôi, một máy** | **P3 Bách, 38, mê trinh thám, máy tính** |
|---|---|---|---|
| Thiết bị | Điện thoại 360x640 đến 390x844, 4G chập chờn, một tay | Máy tính bảng hoặc laptop chung, cạnh nhau trên sofa | Laptop 1366x768 hoặc 1920x1080, chuột + bàn phím, tai nghe |
| Ngữ cảnh | Phiên 5-15 phút, bị ngắt (trạm dừng, cuộc gọi), có người nhìn màn hình, thường tắt tiếng | Phiên 40-90 phút buổi tối, một người cầm, người kia chỉ trỏ và tranh luận | Phiên 60-120 phút, đọc kỹ, ghi chú ngoài, chơi đêm khuya |
| Mục tiêu | Chơi được từng đoạn nhỏ, tiếp tục đúng chỗ, không mất tiến độ khi mất mạng | Cùng suy luận, đổi tay cầm dễ, không ai bị "bỏ rơi", không bị spoil khi người kia bấm nhầm | Chiều sâu, công bằng, tự bắt mâu thuẫn, không bị dắt tay, hạng cao, không gợi ý |
| Nỗi sợ/ác cảm | Chữ nhỏ, kéo trúng nhầm, mất tiến độ, tốn dữ liệu | Bấm nhầm lời giải, nhạc/giọng gọi tên bất ngờ khi có người bên cạnh | Câu đố đoán mò, pixel hunt, gợi ý lộ đáp án quá sớm, "đáp án trong đầu tác giả" |
| Cài đặt dự kiến | Tắt tiếng (mặc định), yên tĩnh, chữ 125% | Âm thanh bật vừa, tắt jump scare, phụ đề âm thanh | Âm thanh bật, UV mặc định, giảm gợi ý, có thể xuất nhật ký |
| Đường chính | Hub -> G1 -> thoát/quay lại nhiều lần | Hub -> G1 chung -> G2 hôm sau | G1 -> G2 -> G3 liền mạch, chế độ không thời gian cho G2 |
| Thành công = | Nhập lại <= 3 giây tới đúng chỗ dừng; 0 lần mất dữ liệu | "Đổi tay" không làm mất ngữ cảnh; có chỗ ghi nhớ giả thuyết chung | Hạng "Thám tử", huy hiệu "Không gợi ý", xuất nhật ký điều tra |
| Hệ quả thiết kế | Autosave dày; ngoại tuyến; gợi ý không cần chờ mạng; ngăn kéo thấp một tay | Không có đồng bộ (đã cắt, mục 2.2 kế hoạch); "Ghi chú nhóm" là ghi chú thường; hộp xác nhận cho mọi nút lộ lời giải | Tìm kiếm toàn hồ sơ; phím tắt; nhật ký xuất; không nới độ khó để chiều |

### 1.2 Nhu cầu chung rút ra

| # | Nhu cầu | Cơ chế đáp ứng |
|---|---|---|
| N-1 | Vào chơi < 3 chạm từ trang chủ | Nút "Tiếp tục" lớn nhất ở hub khi có save |
| N-2 | Không bao giờ mất tiến độ | Autosave, `.bak`, xuất/nhập JSON |
| N-3 | Không bị bất ngờ bởi âm thanh/rợn | Tắt tiếng mặc định, cổng "Bật âm thanh", cảnh báo nội dung, yên tĩnh, "Tôi thấy không ổn" |
| N-4 | Bí vẫn đi tiếp được, không mất mặt | Gợi ý 3 bậc, mở khoá mềm, "Làm thay tôi" sau S4 |
| N-5 | Chơi mà không bị lộ lời giải | Nút lộ lời giải luôn qua xác nhận; chia sẻ không chứa đáp án |

---

## 2. Luồng lần đầu

### 2.1 Sơ đồ

```mermaid
flowchart TD
  A["Mở URL"] --> B{"Có save hợp lệ?"}
  B -- "Không" --> C["S02 Cảnh báo nội dung, một lần"]
  C --> D["S01 Trang chủ: 3 thẻ game"]
  B -- "Có" --> E["S01 Trang chủ: nút Tiếp tục nổi bật"]
  D --> F["S04 Giới thiệu game"]
  E --> G["Tải save, vào đúng chỗ dừng"]
  F --> H{"Âm thanh đã chọn?"}
  H -- "Chưa" --> I["S03 Cổng Bật âm thanh: Bật hoặc Để im"]
  H -- "Rồi" --> J["Onboarding S05/S06/S07, 60 giây"]
  I --> J
  J --> K["Chơi"]
  K --> L["Autosave sau mỗi tiến triển"]
  L --> M{"Thoát?"}
  M -- "Không" --> K
  M -- "Menu Esc" --> N["S19 Tạm dừng: Lưu và thoát"]
  M -- "Đóng tab, Back, mất pin" --> O["Lưu ở visibilitychange hoặc lần lưu gần nhất"]
  N --> P["S01 Trang chủ"]
  O --> Q["Một đêm sau: mở lại"]
  P --> Q
  Q --> E
  G --> R["Chạm để tiếp tục, âm thanh theo lựa chọn cũ"]
  R --> K
```

### 2.2 Bước chi tiết

| # | Bước | Màn | Hành vi bắt buộc | Số đo |
|---|---|---|---|---|
| 1 | Vào trang chủ lần đầu | S01 | Hiện ngay nền tĩnh + 3 thẻ game. Chưa phát tiếng. Không popup nào ngoài S02 | LCP <= 2,5 s; hub JS <= 25 KB gzip |
| 2 | Cảnh báo nội dung | S02 | Một lần duy nhất, 4 dòng: nội dung rợn nhẹ, không máu, không xác chết; có cài đặt yên tĩnh. Hai nút: "Tôi hiểu, vào chơi" và "Vào chế độ yên tĩnh". Cờ `profile.warnSeen` | 1 lần / hồ sơ |
| 3 | Chọn game | S01, S04 | Thẻ G1 gắn nhãn "Nên bắt đầu ở đây", G2 và G3 không khoá. Chạm thẻ mở S04 (ảnh bìa, thời lượng, độ khó, nút "Chơi") | G2, G3 vào được từ lần đầu |
| 4 | Cổng âm thanh | S03 | Nút "Bật âm thanh" và "Để im lặng". Tạo `AudioContext` sau cử chỉ này. Lựa chọn nhớ trong `profile.audio` | `AudioContext` không chạy trước cử chỉ |
| 5 | Onboarding 60 giây | S05/06/07 | Mục 2.3. Dạy bằng làm, không tường chữ | <= 60 giây; "Bỏ qua" luôn thấy |
| 6 | Chơi | S08.. | Mục 3 | |
| 7 | Lưu | mọi màn | Toast "Đã lưu" 1,2 giây ở mốc nghỉ (xong điểm mấu chốt, qua phòng, qua trạm). Không toast ở mỗi autosave | |
| 8 | Thoát giữa chừng | S19 | Ba đường: menu "Lưu và thoát"; đóng tab; nút Back (giữ ở trang, hỏi "Thoát về trang chủ?") | 0 mất dữ liệu |
| 9 | Quay lại sau một đêm | S01 | Thẻ game có chip: tiến độ, "lần cuối: 14 giờ trước", "Tiếp tục". Vào lại: khôi phục mục 2.4 | <= 3 giây tới cảnh cũ |

### 2.3 Onboarding 60 giây (mỗi game một bài, học bằng tay)

Nguyên tắc: tối đa 1 câu <= 12 từ mỗi bước. Có bàn tay ma chỉ cử chỉ. Bước chỉ qua khi người chơi làm đúng. Nút "Bỏ qua" mọi lúc; bỏ qua thì mẹo xuất hiện lười ở lần đầu dùng mỗi công cụ. Nội dung luyện tập là **vật giữ chỗ không thuộc canon** (tờ giấy tập, cánh cửa tập).

**G1 (S05)**

| Giây | Việc người chơi làm | Chữ trên màn | Phản hồi |
|---|---|---|---|
| 0-8 | Chạm tờ giấy tập trên bàn | "Chạm để mở." | Tờ giấy nổi lên, S09 |
| 8-20 | Chụm hai ngón (hoặc cuộn chuột + `Ctrl`) để phóng to; có nút `+` thay thế | "Chụm để phóng to." | Chữ nhỏ ở góc rõ ra |
| 20-32 | Chọn kính lúp, rê lên dòng chữ mờ | "Soi chỗ mờ." | Chữ hiện rõ; tick |
| 32-44 | Bật UV, rê chậm (thanh `charge`) | "Rê chậm để chữ hiện." | Dòng ẩn lộ ra; nếu rê nhanh, thanh không đầy, nhắc nhẹ 1 lần |
| 44-56 | Ghim hai mẩu, nối chỉ (chạm ghim A, chạm ghim B) | "Nối hai mẩu liên quan." | Sợi chỉ hiện, tick |
| 56-60 | Hiện "Bắt đầu hồ sơ" | | Sang S08 |

**G2 (S06)**

| Giây | Việc | Chữ | Phản hồi |
|---|---|---|---|
| 0-10 | Chạm vùng sáng trên cánh cửa tập | "Chạm vật để xem." | Hotspot mở, cảnh zoom |
| 10-25 | Nhặt chìa tập vào túi | "Nhặt vào túi." | Ô túi sáng |
| 25-40 | Chạm chìa rồi chạm ổ khoá (kéo-thả cũng được) | "Chạm chìa rồi chạm ổ khoá." | Mở |
| 40-52 | Đổi hướng nhìn (kéo hoặc nút mũi tên) | "Kéo để nhìn quanh." | Cảnh xoay |
| 52-60 | Chỉ nút "Gợi ý" (không bắt bấm) | "Bí thì có đèn dầu ở đây." | Hiện 3 bấc, đang tối |

**G3 (S07)**

| Giây | Việc | Chữ | Phản hồi |
|---|---|---|---|
| 0-15 | Vặn núm tần số tới vạch sáng (kéo vòng hoặc bấm mũi tên `+/-`) | "Vặn tới vạch sáng." | Tiếng nhiễu rõ dần, có chỉ báo thị giác |
| 15-35 | Gõ phím Morse theo mẫu nhấp nháy: chấm, gạch (giữ ngắn, giữ dài; có nút "Chấm", "Gạch" riêng) | "Gõ theo đèn." | Hiện chữ vừa gõ |
| 35-50 | Xoay bánh xe mã một nấc | "Xoay một nấc." | Bảng thay đổi |
| 50-60 | Mở "Bản chép" (phụ đề âm thanh) | "Nghe không rõ thì xem bản chép." | Hiện bản chép |

Nghiệm thu onboarding: xem tiêu chí T04..T07.

### 2.4 Khôi phục "tiếp tục đúng chỗ"

| Trạng thái | Khôi phục | Ghi chú |
|---|---|---|
| G1 | Vị trí và zoom bàn, tài liệu đang mở, công cụ đang chọn, ghim, chỉ, nét bút, vùng UV đã lộ, nội dung ô điểm mấu chốt đang soạn, ngăn kéo mở/đóng | Trong `game1.state` + `ui` |
| G2 | Phòng, góc nhìn, túi đồ, vật đang cầm, trạng thái từng khoá, pha bão, thời gian chơi tích luỹ | Pha bão theo **thời gian chơi tích luỹ**, không theo đồng hồ treo tường: thoát một đêm không làm bão dâng |
| G3 | Trạm, giá trị núm, bản đã nghe, vị trí băng, nhánh đang đi | |
| Chung | Ngôn ngữ, cỡ chữ, cài đặt, hạng tạm, số gợi ý đã dùng | |
| Đặt lại sau quay lại | Bộ đếm "không tiến triển" về 0; khoá khoá-sai còn hiệu lực chỉ khi chưa hết giây | Tránh phạt gợi ý oan |
| Âm thanh | Nhớ lựa chọn Bật/Im nhưng trình duyệt cần cử chỉ mới: hiện "Chạm để tiếp tục" 1 chạm | Giới hạn iOS |
| Chưa nạp được ảnh (mạng) | Hiện ảnh giữ chỗ SVG, tải nền, thay bằng ảnh khi xong, không chặn chơi | |

---

## 3. Luồng từng game theo phút

Quy ước bảng: **QĐ** = điểm quyết định. **Bí** = chỗ dễ bí và lối thoát (gợi ý bậc 1 nhắc hướng, bậc 2 chỉ vùng/tài liệu, bậc 3 giải từng bước; "mở khoá mềm" = sau bậc 3 mà bí thêm 3 phút thì hiện "Làm thay tôi", mục 3.4). **Nghỉ** = chỗ tạm dừng tốt, đã lưu. Số phút là trung vị người mới không gợi ý. Chi tiết vụ án giữ chỗ.

### 3.1 G1 Hồ Sơ Lam Đảo, 90 phút

```mermaid
flowchart TD
  A["S05 Onboarding, 0-3"] --> B["Đọc tài liệu đầu, 3-14"]
  B --> C["T1 Điểm mấu chốt 1, 14-27"]
  C --> D["Nghỉ 1"]
  D --> E["T2, 27-42"]
  E --> F["T3, 42-57"]
  F --> G["Nghỉ 2"]
  G --> H["T4, 57-72"]
  H --> I["Đảo ngược, 72-76, lặng 20-30 giây"]
  I --> J["T5, 76-86"]
  J --> K["S24 Báo cáo cuối ván, 86-90"]
  B -. "Bí" .-> X["Gợi ý 3 bậc, S20"]
  C -. "Bí" .-> X
  E -. "Bí" .-> X
  H -. "Bí" .-> X
  X -.-> B
```

| Phút | Việc người chơi | QĐ | Bí và lối thoát | Nghỉ |
|---|---|---|---|---|
| 0-3 | Mở S04, onboarding S05 | Bỏ qua onboarding? | Không có chỗ bí | |
| 3-14 | Mở lần lượt các tài liệu đầu (sổ đèn, biên bản, lời khai). Thủ phạm xuất hiện >= 3 lần trong 5 tài liệu đầu (luật 2) mà không nhấn mạnh | Mở tài liệu nào trước (thứ tự tự do) | Không biết bắt đầu từ đâu: sau 120 giây, bậc 1 "Đọc theo giờ, tìm giờ lệch". Có chấm "Chưa đọc" trên tài liệu chưa mở | Không (chưa có mốc) |
| 14-27 | **T1**: soi UV và kính lúp trên tài liệu có vùng ẩn; thả chồng hai tài liệu để so giờ, lộ **mâu thuẫn giờ #1** | Kết luận giờ nào là thật; nối chỉ hai nguồn | Không thấy vùng ẩn: vùng có `cue` tương phản >= 3:1 (viền hơi lệch/vết). Bậc 1 "Có tờ chưa soi UV"; bậc 2 chỉ tờ; bậc 3 chỉ vùng. Không biết thả chồng: bậc 1 gợi "Kéo một tờ lên tờ khác" | **Nghỉ 1** sau khi nộp T1: toast "Đã lưu", ngăn kéo mở nhật ký điều tra |
| 27-42 | **T2**: đối chiếu lời khai A với giấy tờ kỹ thuật (nhiên liệu, thước dấu mộc); dùng máy tính bấm | Tin lời khai nào; nối chỉ "bác bỏ" | Phép tính sai: nhật ký hiện phép tính đã làm; bậc 2 nêu số liệu cần cộng | |
| 42-57 | **T3**: lịch 1999, thước đo dấu mộc, tìm tài liệu "vô hại" nhưng nhiễu (nhiễu có `cleared_by`) | Loại nhiễu hay giữ? | Sa vào nhiễu: bậc 1 "Có chi tiết đã được giải thích ở tài liệu khác" | **Nghỉ 2** sau T3 |
| 57-72 | **T4**: ghép chuỗi bằng chứng 3 nguồn cho một lời nói dối; đa số dây hợp lệ (<= 4 dây mỗi câu) | Bộ 3 điền khuyết đúng | Chấm sai: "Chưa khớp", khoá 20 giây sau 3 lần sai (C6a). Bậc 3 cho từng ô | |
| 72-76 | **Đảo ngược**: một tài liệu cũ đổi nghĩa; hiệu ứng lặng 20-30 giây, nhạc nền hạ | Không | Không bí | **Nghỉ**: màn lặng không bị ngắt bởi gợi ý tự động |
| 76-86 | **T5**: kết luận lớn, bắt buộc có đủ dây liên quan | Nộp kết luận | Thiếu dây: "Chưa khớp" kèm "Còn bằng chứng chưa nối" (không nói dây nào). Bậc 2 chỉ nhóm tài liệu | |
| 86-90 | S24 báo cáo 5 phần | Xem "Thứ bạn bỏ sót" | | Cuối game |

Điểm quyết định có hệ quả hạng: nộp kết luận trước khi đủ dây (bị từ chối, không phạt), dùng gợi ý (hạ hạng), mở "Xem lời giải" (có xác nhận, đánh dấu "đã xem lời giải" và không cho hạng trên "Người đọc hồ sơ").

### 3.2 G2 Phòng Đèn, 80 phút

```mermaid
flowchart TD
  A["S06 Onboarding, 0-3"] --> B["Phòng 1 Hầm máy, 3-23"]
  B --> C["Nghỉ 1, qua phòng"]
  C --> D["Phòng 2 Thang xoắn, 23-40"]
  D --> E["Nghỉ 2"]
  E --> F["Phòng 3 Nhật ký, 40-58"]
  F --> G["Nghỉ 3"]
  G --> H["Phòng 4 Buồng đèn, 58-77"]
  H --> I["Kết, 77-80"]
  B -. "Bí" .-> X["Gợi ý, S20"]
  D -. "Bí" .-> X
  F -. "Bí" .-> X
  H -. "Bí" .-> X
```

Đồng hồ bão: 7 pha trong 90 phút thời gian chơi, không số, "thước thuỷ triều" thay số đếm. Không thua. Chế độ "Không thời gian" tắt hẳn.

| Phút | Pha bão | Việc | QĐ | Bí và lối thoát | Nghỉ |
|---|---|---|---|---|---|
| 0-3 | 0 | S06 onboarding | | | |
| 3-12 | 0 | Hầm máy v1: nhặt đèn dầu, chìa gãy, dây đồng; khám góc nhìn v1-v2 | Nhặt gì trước (thứ tự tự do) | Pixel hunt: hotspot hiện vòng sáng mờ khi chạm-giữ (cue) và nút "Tìm vật" (không lộ vị trí, chỉ rung nhẹ khi gần) | |
| 12-23 | 1 | Van/ống (P17), bánh răng 8/12/16/24 (P16), tủ điện (P24) | Ghép bánh răng nào lên trục nào | Bánh răng: đúng 1 cấu hình; bậc 1 "Tỉ số bánh răng phải ra 3:1"; bậc 3 cấu hình | **Nghỉ 1**: qua cửa sắt, toast "Đã lưu" |
| 23-32 | 2 | Thang xoắn v1-v2: khoá ràng buộc (P11), nhặt phiến đồng | Mở tủ gỗ hay đi lên | Khoá số: 5 lần sai khoá 10 giây, 10 lần 30 giây, 20 lần tự bật bậc 1 (C6c) | |
| 32-40 | 2-3 | Cửa sắt đỉnh thang (3 khoá số); khoảnh khắc M06, M07 (L1-L2) | | Thiếu 1 trong 3 số: số nằm ở 3 vật; bậc 2 chỉ phòng chứa | **Nghỉ 2** |
| 40-50 | 3-4 | Nhật ký: ô trượt (P13), la bàn, ban thờ (4 nén hương) | Thắp hương (hành động có tính nghi lễ, không bắt buộc, có cảnh báo nhẹ "Hành động này không đổi tiến độ" nếu không cần) | Ô trượt: 500 seed đều giải được; tối ưu 20-45 nước; nút "Xáo lại" không phạt; "Làm thay tôi" xuất hiện sau S4 | |
| 50-58 | 4-5 | Ghép chuông (P19), võng (M08 [M] mơ hồ có chủ ý), M09 | | Chuông đúng thứ tự âm: có bản chép thị giác; bậc 1 nói "nghe, rồi xem bản chép" | **Nghỉ 3**: ranh giới phòng |
| 58-70 | 5-6 | Buồng đèn: 5 gương, lăng kính, 3 cảm biến | Chỉnh gương nào trước | Ánh sáng: chế độ UV tức thì; bậc 3 cho góc từng gương | |
| 70-77 | 6 | Ghép thấu kính, mở đèn; M10 (L3 duy nhất ở G2, có bản êm) | Bật đèn | Không bí kiểu cứng; nếu bí, "Làm thay tôi" | **Trước M10**: có thể tạm dừng; không báo trước (giữ bất ngờ), nhưng `jumpScareOff` thay bằng bản êm |
| 77-80 | 7 | Kết G2, "Chìa Ba Mảnh" (Meta B) nhắc nhặt mảnh | | | |

Hai chỗ G2 đặc thù:
- **Đội Chìa gãy**: ghép chìa gãy cần cả hai nửa (một ở thang, một ở nhật ký). Người chơi sang phòng khác trước vẫn được; đồ thị không ngõ cụt (U6).
- **Hiệu ứng bão**: pha cao chỉ thêm tiếng gió, rung nhẹ, nước dâng ở ảnh nền `g2-ham-v1-flood`; không đổi câu đố.

### 3.3 G3 Tín Hiệu Cuối, 65 phút

```mermaid
flowchart TD
  A["S07 Onboarding, 0-3"] --> B["Trạm 1 Tần số, 3-14"]
  B --> C["Trạm 2 Morse, 14-26"]
  C --> D["Nghỉ 1"]
  D --> E["Trạm 3 Caesar, 26-36"]
  E --> F["Trạm 4 Mạch, 36-47"]
  F --> G["Nghỉ 2"]
  G --> H["Trạm 5 Băng đảo ngược, 47-56"]
  H --> I["Trạm 6 Cổng cuối, 56-62"]
  I --> J{"Chọn nhánh"}
  J --> K["Kết A"]
  J --> L["Kết B"]
  K --> M["S23, S25"]
  L --> M
```

| Phút | Trạm | Việc | QĐ | Bí và lối thoát | Nghỉ |
|---|---|---|---|---|---|
| 0-3 | | S07 | | | |
| 3-14 | 1 (P21) | Vặn tần số; dung sai +-0,3 kHz; dải dung sai không chồng, không phủ > 3/1000 dải | Dò tới tần số nào | Dò mò: không trúng vì dải hẹp; chỉ báo thị giác khi gần; bậc 1 "Có một tần số lặp ở bản tin"; bậc 3 tần số | |
| 14-26 | 2 (P22) | Giải Morse <= 45 giây mỗi lần; chỉnh 8-20 WPM; phụ đề thay âm | Đoán ký tự hay chép lại | Tai kém: bản chép (không phạt với chế độ trợ năng, C23) | **Nghỉ 1** |
| 26-36 | 3 (P23) | Bánh xe Caesar; đúng 1 nghiệm có >= 80% từ trong từ điển | Dịch bao nhiêu (độ dịch liên quan Meta A nếu đã chơi G1) | Bí: bậc 2 "Thử với từ ngắn nhất"; nếu đã có `knows_offset11` từ G1, dịch có sẵn (Meta A) | |
| 36-47 | 4 | Nối mạch điện: BFS không ngõ cụt | Cầu chì nào trước | Thiếu một dây: bậc 1 "Đèn báo thứ hai chưa sáng" | **Nghỉ 2** |
| 47-56 | 5 | Băng đảo ngược (`decode(reverse(x)) == x`); M13 (L3, có bản êm) | Tua ngược hay xuôi | Hết băng: chỉ cho tua lại, không thua (C18) | **Trước M13**: không chặn tạm dừng |
| 56-62 | 6 | Cổng cuối: đọc `profile.facts` | Đưa ra bằng chứng nào cho cổng | Thiếu `fact` từ G1/G2: đường dự phòng "tự suy ra" tốn thêm 5-10 phút | |
| 62-65 | | Chọn nhánh A hoặc B (đánh đổi đạo đức nào do bible chốt, câu 9 mục 2.4) | Nhánh | Không bí | Cuối game |

### 3.4 Thang gợi ý 3 bậc và mở khoá mềm

```mermaid
flowchart TD
  A["Không tiến triển"] --> B{"120 s?"}
  B -- "Có" --> C["Bấc 1 sáng: nhắc hướng"]
  C --> D{"240 s?"}
  D -- "Có" --> E["Bấc 2: chỉ tài liệu, phòng, vùng"]
  E --> F{"420 s?"}
  F -- "Có" --> G["Bấc 3: giải từng bước"]
  G --> H{"Bí thêm 180 s?"}
  H -- "Có" --> I["S4: Làm thay tôi, tối đa 40 s, cờ chưa tự giải"]
  B -- "Bấm sớm: Tôi chịu rồi" --> J["Chờ 20 s, phạt hạng x1,5"]
  J --> C
  A -. "Có tiến triển" .-> K["Reset bộ đếm, bấc tắt"]
```

| Quy tắc | Giá trị |
|---|---|
| Hiển thị | 3 bấc đèn dầu; mỗi bấc sáng khi mở |
| Bậc 1 | <= 220 ký tự, không chứa đáp án |
| Bậc 2 | Chỉ tới tài liệu/phòng/vùng, không giải thích |
| Bậc 3 | `solutionTrace` từng bước; người chơi tự thao tác bước cuối |
| Phạt | Chỉ hạng: 10/20/40%, trần 70%. Nội dung không khoá (C7) |
| "Làm thay tôi" | Chỉ sau S4. Làm xong trong <= 40 giây, đánh dấu "chưa tự giải". Không có nút nhảy thẳng tới kết luận (C24) |
| Phím | `H` mở panel gợi ý, `Shift+H` là "Tôi thấy không ổn" |

---

## 4. Luồng lỗi và biên

### 4.1 Bảng tình huống

| # | Tình huống | Phát hiện | Hành vi | Màn | Khôi phục |
|---|---|---|---|---|---|
| E1 | Mất mạng giữa lúc chơi | `offline` event, `navigator.onLine` | Không làm gì (game chạy ngoại tuyến sau lần đầu). Chấm xanh nhỏ "Ngoại tuyến" ở hub, không ở game. Ảnh chưa tải dùng giữ chỗ SVG | S31 | Mạng về: tải nền, không báo |
| E2 | Mất mạng lúc tải lần đầu một game | Lỗi tải chunk | "Chưa tải được game. Thử lại" kèm nút "Thử lại", không mất save | S33 | Retry 3 lần luỹ thừa; cho phép chọn game khác |
| E3 | Hết bộ nhớ lưu (`QuotaExceededError`) | try/catch ở `save` | Cắt `history` xuống 50; bỏ `telemetry`; nếu vẫn lỗi: biểu ngữ "Không lưu được tiến độ" + nút "Xuất JSON ngay"; ván vẫn chơi tiếp trong bộ nhớ | S30 | Sau xuất, "Thử lưu lại" |
| E4 | `localStorage` bị chặn (riêng tư) | Ghi thử | Biểu ngữ ngay ở hub: "Tiến độ chỉ giữ trong phiên này". Nút xuất luôn mở | S30 | |
| E5 | JSON lưu hỏng | Parse lỗi | Đọc `.bak`; nếu `.bak` cũng hỏng: bắt đầu mới và hỏi có nhập từ tệp không | S27 | |
| E6 | Save của phiên bản tương lai | `v` lớn hơn | Từ chối ghi đè; "Bản lưu từ phiên bản mới hơn. Không thay đổi" | S30 | Cho xuất/đọc |
| E7 | Xoay màn hình | `orientationchange`, `resize` | Giữ trạng thái; animate <= 240 ms; không tải lại; bố cục: ngăn kéo dưới <-> bảng bên | mọi màn | |
| E8 | Tắt tiếng hoặc chưa bật | Mặc định | Mọi âm thanh quan trọng có phương án nhìn: phụ đề, chỉ báo thị giác, bản chép. Không câu đố nào phụ thuộc âm | | |
| E9 | Tab ẩn | `visibilitychange` | Lưu ngay; dừng `pressure` và bộ đếm gợi ý; âm thanh tạm dừng | | Quay lại: "Chạm để tiếp tục" nếu âm bị trình duyệt chặn |
| E10 | Bấm sai liên tục | Đếm sai theo câu | Mục 4.2 | S12, S16 | |
| E11 | Bỏ qua tài liệu | Không mở sau N phút | Mục 4.3 | S08 | |
| E12 | Hai tab cùng lúc | `storage` event, khoá `matthat-lam:lock` | Tab thứ hai thấy "Đang mở ở tab khác"; tab cũ chuyển chỉ đọc | S29 | "Dùng tab này" lấy quyền |
| E13 | Nhập JSON sai | Ajv | "Tệp không đúng định dạng", không đổi save hiện tại | S27 | |
| E14 | Service worker cập nhật | `sw` waiting | Chỉ áp dụng khi ở hub; không giữa lúc đang chơi | S31 | |
| E15 | Nút Back trình duyệt khi chơi | `popstate` | Chặn, mở hộp "Thoát về trang chủ?" | S19 | |
| E16 | iOS xoá dữ liệu sau 7 ngày | Không phát hiện được trực tiếp | Lúc hub, nhắc 1 lần/tuần "Xuất bản sao lưu" nếu có tiến độ | S27 | |
| E17 | Trình đọc màn hình | `aria` | Chế độ Danh sách thay bàn, đầy đủ chức năng | S11 | |

### 4.2 Người chơi bấm sai liên tục (khớp C6)

| Loại | Sai bao nhiêu | Hành vi | Không bao giờ |
|---|---|---|---|
| Điểm mấu chốt G1 (bộ 3) | 3 lần liên tiếp | Chỉ "Chưa khớp"; khoá 20 giây có đếm ngược nhìn thấy; không nói ô nào sai | Phạt điểm cứng; báo từng ô |
| Bảng P04/P06 | 3 lần | Báo **số** hàng sai, không báo vị trí; khoá 60 giây | |
| Khoá số | 5 lần / 10 lần / 20 lần | Khoá 10 s / 30 s / tự bật bậc 1 | Đổi trạng thái thế giới |
| Ô trượt, mạch | Không giới hạn | Không khoá; "Xáo lại" miễn phí | |
| Chạm nhầm hotspot liên tục | > 12 lần/phút không hợp lệ | Hiện gợi ý cử chỉ "Chạm giữ để thấy vật" một lần | Phạt |

Sau khoá: ô nhập về trạng thái cũ, không xoá phần người chơi đã điền. Nút "Gợi ý" bật sẵn trong lúc khoá.

### 4.3 Người chơi bỏ qua tài liệu

| Trường hợp | Hành vi |
|---|---|
| Có tài liệu chưa mở sau 20 phút | Chấm "Chưa đọc" trên tài liệu; ở thanh Bàn hồ sơ hiện số "3 tài liệu chưa mở" (không nói tài liệu nào) |
| Nộp điểm mấu chốt khi thiếu tài liệu cần | "Chưa khớp". Sau 2 lần: câu phụ "Có tài liệu chưa mở" |
| Thả chồng khi chưa mở tài liệu | Cho thả, nhưng mặt chữ ẩn đến khi mở; không lộ mâu thuẫn |
| Bỏ qua mặt sau/trang | Ghi chú "mặt sau" trên viền giấy (dấu gập) |
| Bỏ qua tài liệu gây nhiễu | Không phạt; nhiễu có `cleared_by` |
| Cuối ván | "Thứ bạn bỏ sót" liệt kê tài liệu/vùng ẩn chưa mở (không lộ trước) |

### 4.4 Chế độ yên tĩnh / tắt rợn

| Hạng mục | Thường | Yên tĩnh |
|---|---|---|
| Khoảnh khắc L3 (M10, M13) | Có, kèm bản êm nếu `jumpScareOff` | Không L3, thay bằng bản êm |
| Đỉnh âm | không giới hạn quá -6 dBFS | <= -20 dBFS |
| Khoảng lặng > 3 giây | Có (M15 bảy giây) | Không |
| "Nín thở" hạ nền | Ở điểm hẹn kịch bản | Tắt |
| Nhiễu giao diện (rung chữ) | <= 1 lần/8 phút | Tắt |
| Phụ đề âm thanh | Bật mặc định | Bật |
| Nút "Tôi thấy không ổn" | Góc luôn hiện >= 44 px | Như nhau |

"Tôi thấy không ổn": dừng đồng hồ, hạ âm về -30 dBFS, hiện hai lựa chọn trong <= 200 ms: "Tiếp tục ở chế độ yên tĩnh" và "Nghỉ một chút" (về menu tạm dừng).

### 4.5 Chế độ trợ năng

| Nhu cầu | Cài đặt | Hành vi |
|---|---|---|
| Trình đọc màn hình, không dùng chuột | "Danh sách" | Bàn thành danh sách tài liệu có tiêu đề, tìm kiếm, nối chỉ bằng menu "Nối với..."; G2/G3 có điều hướng hotspot bằng `Tab` |
| Không kéo/chụm | Mặc định luôn có | Mọi kéo/chụm/giữ có nút `+/-`, nút "Mở", nút "Chạm-rồi-chạm" |
| Chữ to | 100/125/150% | Không vỡ bố cục ở 390 px |
| Mù màu | Okabe-Ito | Nhãn kèm hình dạng, không dựa màu duy nhất |
| Nhạy ánh sáng | Giảm chuyển động | Không quán tính, hạt, sương chuyển cảnh; nhấp nháy <= 2 lần/giây (WCAG 2.3.1) |
| UV khó với tay run | "UV tức thì" | Chạm là lộ toàn bộ vùng ẩn |
| Điếc/nghe kém | Phụ đề âm thanh | Bản chép Morse/băng, chỉ báo thị giác; không phạt hạng (C23) |
| Không thời gian | "Không thời gian" | Tắt thước thuỷ triều và pha bão G2 |
| Tương phản cao | Chuyển token | >= 4,5:1 |

---

## 5. Luồng liên game

### 5.1 Nguyên tắc

- Thứ tự gợi ý G1 -> G2 -> G3, **không ép**. Mọi game mở từ đầu.
- Chơi riêng lẻ vẫn kết thúc trọn vẹn game đó (S23).
- Mọi liên kết có đường dự phòng "tự suy ra" tốn thêm thời gian; đồ thị liên game không vòng.
- Giá trị chảy qua `profile.facts` (chỉ id `fact:*`), vật chứng ở `profile.items`.

### 5.2 Liên kết (giữ chỗ, đủ >= 6; id và số cụ thể theo `cross/links.json` ở M2)

| # | Từ | Tới | Loại | Hiệu quả khi đã có | Dự phòng nếu chưa chơi |
|---|---|---|---|---|---|
| L1 | G1 sổ đèn (độ lệch đồng hồ buồng đèn) | G2 đồng hồ buồng đèn | Fact | Số khoá lấy nhanh | Đọc đồng hồ + sổ ở G2, tốn thêm vài phút |
| L2 | G1 ảnh/tài liệu (bảy chén cơm, vị trí ban thờ) | G2 ban thờ | Fact | Bậc 1 sớm ở câu hương | Đếm tại ban thờ |
| L3 | G2 chìa gãy, chìa ba mảnh | G3 cổng cuối | Vật | Mở ngăn băng cuối | Giải bằng suy ra từ 3 ô G3 |
| L4 | G2 nhật ký phòng đèn (bản chép) | G3 bản tin hải văn | Fact | Phần bản tin hiện đủ | Nghe và ghép từ 2 lần phát |
| L5 | G1 lời nói dối bị bác | G3 nhánh kết | Fact | Mở thêm một lựa chọn lời | Lựa chọn mặc định |
| L6 | G3 độ dịch / giờ thật | G1 báo cáo cuối | Fact | Phần "câu chuyện thật" nhắc lại | Không đổi |
| L7 | G1, G2, G3 (meta C "Người Thứ Bảy") | Kết toàn cục | Lưới | Mở một lớp "Báo cáo bổ sung" | Không cần để kết |

Quy tắc hiển thị: màn nhận liên kết chỉ nói "Bạn đã biết điều này từ hồ sơ" (không nhắc mặt chữ), và ghi huy hiệu "Mối nối" không đổi hạng.

### 5.3 Sơ đồ liên game

```mermaid
flowchart LR
  G1["G1 Hồ Sơ Lam Đảo"] -- "L1, L2" --> G2["G2 Phòng Đèn"]
  G2 -- "L3, L4" --> G3["G3 Tín Hiệu Cuối"]
  G1 -- "L5" --> G3
  G3 -- "L6" --> G1
  G1 -- "Meta C" --> END["Kết toàn cục"]
  G2 -- "Meta C" --> END
  G3 -- "Meta C" --> END
  G1 -. "Thứ tự tùy ý" .-> G3
```

Ghi chú: sơ đồ chỉ thể hiện dữ liệu chảy, L6 chỉ cập nhật báo cáo nên không tạo vòng điều kiện mở.

### 5.4 Màn kết và chia sẻ

| Màn | Nội dung | Điều kiện |
|---|---|---|
| S23 Kết game | Hạng, huy hiệu, thời lượng, số gợi ý, nút "Xem báo cáo", "Chia sẻ", "Game tiếp theo", "Về trang chủ" | Mỗi game |
| S24 Báo cáo cuối ván G1 | 5 phần: đúng/sai từng điểm; chuỗi bằng chứng; ba lời nói dối từng người; thứ bạn bỏ sót; câu chuyện thật | G1; chunk tải lười |
| S25 Kết toàn cục + Báo cáo bổ sung | Hai nhánh khác thật; Báo cáo bổ sung | Cả 3 game xong hoặc nhánh G3 xong; chunk tải lười |
| S26 Chia sẻ | Thẻ: tên game, hạng, nhãn thời lượng (xấp xỉ), huy hiệu, số gợi ý (khoảng), một câu cảm xúc cố định | Từ S23 |

**Chia sẻ không lộ lời giải:**
- Thẻ chỉ gồm dữ liệu tổng hợp: hạng, huy hiệu, nhãn thời lượng (làm tròn 10 phút), số gợi ý (0 / 1-3 / 4+), tên game.
- Không có tên thủ phạm, đáp án, nội dung kết, ảnh cảnh kết, số khoá, tên nhánh.
- Văn bản mẫu: "Tôi vừa khép hồ sơ Lam Đảo: hạng Cộng sự, không gợi ý. Đêm bão 14/11/1999 vẫn còn điều chưa nói. Mật Thất Lam".
- Có `navigator.share` thì dùng; không thì "Sao chép văn bản" và "Tải ảnh" (canvas, không gửi đi đâu).
- Kiểm: test quét thẻ so với danh sách chuỗi lời giải đã băm (tiêu chí T36).

---

## 6. Bản kê màn hình (34 màn)

Mọi màn có trạng thái: **Rỗng** (chưa có dữ liệu), **Lỗi**, **Tải**. Dấu "-" = không áp dụng.

| Mã | Màn | Mục đích | Thành phần | Rỗng | Lỗi | Tải |
|---|---|---|---|---|---|---|
| S01 | Trang chủ | Chọn game, tiếp tục | Nền, 3 thẻ game, "Tiếp tục", Cài đặt, Sao lưu, Lời tác giả, chip ngoại tuyến | Chưa có save: không hiện "Tiếp tục", thẻ G1 gắn "Nên bắt đầu" | Save hỏng: biểu ngữ S30 | Ảnh nền giữ chỗ SVG, thẻ hiện ngay |
| S02 | Cảnh báo nội dung | Báo nội dung, cho yên tĩnh | 4 dòng, 2 nút, liên kết Cài đặt | - | - | - |
| S03 | Cổng bật âm thanh | Bật `AudioContext` sau cử chỉ | Nút "Bật âm thanh", "Để im lặng", hộp "Nhớ lựa chọn" | - | Trình duyệt chặn: nhắc chạm thêm lần | - |
| S04 | Giới thiệu game | Thông tin game, vào chơi | Bìa, thời lượng (trung vị), mô tả 3 dòng, tiến độ, "Chơi" | Chưa chơi: "Mới" | Tải gói lỗi: "Thử lại" | Thanh tải theo MB, "Tải ngoại tuyến" |
| S05 | Onboarding G1 | Dạy 4 thao tác | Tờ giấy tập, bàn tay ma, câu <= 12 từ, "Bỏ qua" | - | Cử chỉ không nhận: hiện nút thay thế sau 8 giây | - |
| S06 | Onboarding G2 | Dạy chạm, túi, hướng nhìn | Cánh cửa tập, chìa tập, "Bỏ qua" | - | như S05 | - |
| S07 | Onboarding G3 | Dạy núm, Morse, bánh xe | Núm, phím, bản chép, "Bỏ qua" | - | Không có âm: bản chép tự mở | - |
| S08 | Bàn hồ sơ G1 | Làm việc chính G1 | Bàn 4000x2800, tài liệu, thanh công cụ dưới (5 nút), ngăn "Dụng cụ" (thước, máy tính, lịch), ngăn kéo/bảng bên, nút Tạm dừng, Gợi ý, "Tôi thấy không ổn" | Bàn trống chưa có ghim | Ảnh tài liệu lỗi: giữ chỗ + chữ thật vẫn đọc | Tài liệu hiện chữ ngay, ảnh nền tải sau |
| S09 | Tài liệu mở | Đọc, soi, bút gạch | Giấy CSS chữ thật, nút Lật (trước/sau/trang), bút, kính lúp, UV, Ghim | Chưa có ghi chú | Mặt sau thiếu: "Không có mặt sau" | Chữ có ngay |
| S10 | Ngăn Dụng cụ và bảng | Công cụ phụ | Thước dấu mộc, máy tính bấm, lịch 1999 | Lịch chưa chọn tháng | - | - |
| S11 | Chế độ Danh sách | Thay bàn cho trình đọc màn hình | Danh sách tài liệu, "Nối với...", tìm kiếm, nút thao tác | Chưa có kết nối | - | - |
| S12 | Điểm mấu chốt | Nộp kết luận | Câu hỏi, ô điền khuyết, ngân hàng từ, danh sách dây hợp lệ, "Nộp", bộ đếm khoá | Chưa nối dây: "Chưa có bằng chứng nối" | Chưa khớp, khoá 20 giây | - |
| S13 | Nhật ký và tìm kiếm | Xem lại, `Ctrl+K` | Dòng thời gian hành động, ô tìm chữ toàn hồ sơ | "Chưa có gì" | Không thấy kết quả: "Không có tài liệu chứa..." | - |
| S14 | Cảnh Phòng Đèn | Điểm-và-chạm G2 | Ảnh nền, hotspot `<button>`, nút hướng nhìn, thước thuỷ triều, túi | Cảnh chưa có vật | Ảnh lỗi: nền giữ chỗ; hotspot dùng danh sách | Nền LQIP |
| S15 | Túi đồ và ghép vật | Chọn, ghép | Ô vật, kéo-thả và chạm-rồi-chạm, nút "Ghép" | Túi rỗng: "Chưa có gì" | Ghép sai: lắc nhẹ, không lời | - |
| S16 | Câu đố / khoá (overlay) | Giải một khoá | Khoá số, bánh răng, ô trượt, núm, ... | Chưa thử | Sai: số lần + khoá | - |
| S17 | Bàn đài G3 | Trung tâm G3 | Máy thu, núm, phím, tai nghe, băng, bản chép | Chưa bắt sóng | Nhiễu: chỉ báo thị giác | Nền LQIP |
| S18 | Bản chép / băng | Phụ đề, tua | Danh sách câu, tua, tốc độ | Chưa nghe gì | - | - |
| S19 | Tạm dừng | Dừng, thoát | "Tiếp tục", "Tôi thấy không ổn" (tiêu điểm đầu), Cài đặt, "Lưu và thoát", "Về trang chủ" | - | - | - |
| S20 | Gợi ý | Hỏi gợi ý | 3 bấc, thời gian chờ còn lại, "Tôi chịu rồi", "Làm thay tôi" (S4) | Chưa tới bấc 1: bấc tối + đếm ngược | - | - |
| S21 | Cài đặt | Tuỳ biến | Âm thanh (4 thanh trượt), chữ, tương phản, mù màu, giảm chuyển động, UV tức thì, Danh sách, yên tĩnh, tắt jump scare, phụ đề, gán phím, "Ghi số liệu cục bộ" | Mặc định | Lưu lỗi: S30 | - |
| S22 | Tôi thấy không ổn | Dừng khẩn | 2 lựa chọn, nút nghỉ | - | - | - |
| S23 | Kết game | Tổng kết một game | Hạng, huy hiệu, thời lượng, "Chia sẻ", "Báo cáo", "Game tiếp theo" | - | Lỗi tải báo cáo: "Thử lại" | - |
| S24 | Báo cáo cuối ván G1 | 5 phần | Đúng/sai, chuỗi bằng chứng, lời nói dối, bỏ sót, câu chuyện thật | Không có "bỏ sót": ghi "Bạn đã xem hết" | Chunk lỗi: "Thử lại" | Bộ khung + xoay |
| S25 | Kết toàn cục | Kết cục | 2 nhánh, "Báo cáo bổ sung", "Lời tác giả" | - | như S24 | như S24 |
| S26 | Chia sẻ | Chia sẻ không spoil | Thẻ xem trước, "Chia sẻ", "Sao chép", "Tải ảnh" | - | Chia sẻ không được: chuyển sang "Sao chép" | Tạo thẻ < 500 ms |
| S27 | Sao lưu và nhập | Xuất/nhập JSON | "Xuất", "Nhập", kích thước, lần xuất cuối | Chưa xuất: "Chưa từng sao lưu" | Tệp sai: E13 | - |
| S28 | Đặt lại | Xoá tiến độ | 2 bước: xác nhận, gõ `XOA` | - | Gõ sai: không xoá | - |
| S29 | Đa tab / chỉ đọc | Một tab ghi | Biểu ngữ "Đang mở ở tab khác", "Dùng tab này" | - | - | - |
| S30 | Lỗi lưu / hết bộ nhớ | Báo mất lưu | Biểu ngữ, "Xuất JSON ngay", "Thử lại" | - | (là màn lỗi) | - |
| S31 | Ngoại tuyến / tải gói | Quản lý ngoại tuyến | Danh sách gói theo game, kích thước, "Tải", "Xoá", cập nhật | Chưa tải gói nào | Hết chỗ trình duyệt | Thanh tiến trình |
| S32 | Lời tác giả / Credits | Ghi công, hư cấu | Lời tác giả, giấy phép phông, "Hoàn toàn hư cấu" | - | - | - |
| S33 | Lỗi tải / không tìm thấy | Trang lỗi | Câu ngắn, "Thử lại", "Về trang chủ" | - | (là màn lỗi) | - |
| S34 | Chuyển cảnh / đang tải game | Che tải | Hiệu ứng sương (tắt khi giảm chuyển động), thanh tải | - | Lỗi: S33 | (là màn tải) |

---

## 7. Tiêu chí kiểm thử luồng (40)

Quy ước: Playwright; `data-screen="Sxx"` gốc mỗi màn; `data-testid` cho từng điều khiển; khung 390x844 (M), 844x390 (L), 1366x768 (D). Đồng hồ giả (`page.clock`) cho mọi mốc giờ. "Save" là `localStorage['matthat-lam:save']`.

| ID | Tiền điều kiện | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| T01 | Xoá storage, M | Mở `/` | `S02` hiển thị trước `S01`; 0 âm thanh phát; 0 `console.error` |
| T02 | T01 đã qua | Bấm "Tôi hiểu, vào chơi", tải lại | `S02` không hiện lại; `profile.warnSeen = true` |
| T03 | T02 đã qua | Bấm "Vào chế độ yên tĩnh" ở lần mới (storage mới) | `profile.settings.quiet = true`; vào `S01` |
| T04 | M, vào G1 lần đầu | Làm đủ 5 bước S05 bằng cảm ứng | Hoàn thành <= 60 s đồng hồ giả; tới `S08` |
| T05 | M, S05 | Bấm "Bỏ qua" ở giây 3 | Tới `S08` ngay; nút công cụ lần đầu dùng hiện mẹo 1 lần |
| T06 | M, G2 lần đầu | Làm S06 bằng chạm-rồi-chạm (không kéo-thả) | Mở khoá cửa tập; <= 60 s |
| T07 | M, G3 lần đầu | S07 chỉ dùng nút `+/-` và "Chấm/Gạch" | Hoàn thành; không cần kéo |
| T08 | M, S03 chưa chọn | Quan sát trước khi bấm | `AudioContext.state !== 'running'` |
| T09 | T08 | Bấm "Bật âm thanh" | `AudioContext.state = 'running'`; `profile.audio.enabled = true` |
| T10 | G1 đang chơi | Nhấn `M` | `masterGain` về 0 trong <= 60 ms |
| T11 | G1, có save 3 ghim, 2 chỉ | Đóng tab, mở lại, bấm "Tiếp tục" | Cùng vị trí bàn, zoom, ghim, chỉ; <= 3 s |
| T12 | G1 đang có tài liệu mở | `Esc` | `S19` hiện; tiêu điểm vào "Tôi thấy không ổn" |
| T13 | G1 đang chơi | Bấm "Lưu và thoát" | Save ghi; về `S01`; chip hiện "lần cuối" |
| T14 | Save cách 14 giờ (đồng hồ giả) | Mở lại | Pha bão G2 không đổi; bộ đếm gợi ý = 0 |
| T15 | G2 | Xoay M -> L | Trạng thái (vật cầm, hướng nhìn, túi) giữ; hoạt ảnh <= 240 ms; không reload |
| T16 | G1 | `page.setOffline(true)` sau khi tải xong, tải lại | Vào được `S01` và G1; không mất tiến độ |
| T17 | M, tải lần đầu, offline | Mở G2 | `S33` với "Thử lại"; save không đổi |
| T18 | `localStorage` giả lập `QuotaExceeded` | Thực hiện 1 tiến triển | `S30` hiện; game chơi tiếp; "Xuất JSON ngay" tải được tệp hợp lệ |
| T19 | Có save + `.bak`, save chính bị làm hỏng | Mở `/` | Đọc từ `.bak`; không mất; hiện thông báo khôi phục |
| T20 | `profile.v` = tương lai | Mở `/` | Không ghi đè; `S30` báo; còn xuất được |
| T21 | Hai tab | Mở tab 2 | Tab 2 hiện `S29`; tab 1 chuyển chỉ đọc (nút ghi vô hiệu) |
| T22 | G1, điểm mấu chốt 1 | Nộp sai 3 lần | "Chưa khớp"; khoá 20 s (đồng hồ giả); không nói ô nào sai |
| T23 | G1, T22 hết khoá | Nộp đúng đáp án nhưng thiếu dây | Không qua |
| T24 | G1, đủ dây, đáp án sai | Nộp | Không qua |
| T25 | G2, khoá số | Sai 5, 10, 20 lần | Khoá 10 s; 30 s; sau lần 20 bậc 1 tự bật |
| T26 | G1, không tiến triển | Đẩy đồng hồ 120, 240, 420 s | Bậc 1, 2, 3 mở đúng thời điểm; bậc 3 không đổi trạng thái thế giới |
| T27 | T26, bấc 1 chưa mở | Bấm "Tôi chịu rồi" | Chờ 20 s; phạt hạng x1,5; nội dung không khoá |
| T28 | Bậc 3 đã mở, bí thêm 180 s | Quan sát | Hiện "Làm thay tôi"; bấm thì <= 40 s hoàn thành; đánh dấu "chưa tự giải" |
| T29 | G1 | Bấm "Tôi thấy không ổn" | <= 200 ms hiện `S22`; đồng hồ dừng; âm <= -30 dBFS |
| T30 | Yên tĩnh bật | Mô phỏng 1000 lần ScareManager | Không L3; đỉnh <= -20 dBFS; không khoảng lặng > 3 s |
| T31 | Thường | Mô phỏng 1000 lần | Mọi cặp L2+ cách >= 6 phút; 8 phút đầu 0 khoảnh khắc; `jumpScareOff` thay bản êm |
| T32 | G1, 14 tài liệu | Bot chỉ bàn phím, chế độ Danh sách | Hoàn thành G1; axe 0 serious |
| T33 | Chữ 150%, M | Mở S01, S08, S21 | `scrollWidth <= innerWidth`; không chồng chữ |
| T34 | Giảm chuyển động | Mở S08 và chuyển cảnh | Không hạt, không quán tính, không sương chuyển cảnh |
| T35 | M, mọi màn | Đo mọi `button/a/[role=button]/input` | 100% >= 44x44 px |
| T36 | Xong G1 | Mở S26 | Thẻ và văn bản không chứa chuỗi lời giải (so băm); chỉ có hạng, huy hiệu, nhãn thời lượng, nhãn gợi ý |
| T37 | Chơi G3 -> G1 -> G2 | Bot ba thứ tự | Cả 3 tới kết toàn cục; không vòng |
| T38 | Chỉ chơi G2 | Bot G2 | Kết G2 trọn vẹn (`S23`), không yêu cầu fact G1 |
| T39 | Xuất JSON, xoá storage, nhập | S27 | Băm trạng thái trước = sau |
| T40 | Mạng chặn mọi request ngoài origin | Chơi 10 phút | 0 request tới origin khác; 0 request mang số liệu theo dõi |

Ma trận phủ luồng: onboarding T04-T07; âm thanh T08-T10; lưu/tiếp tục T11-T14, T39; ngoại tuyến T16-T17; lỗi lưu T18-T20; đa tab T21; sai liên tục T22-T25; gợi ý T26-T28; an toàn T29-T31; trợ năng T32-T35; chia sẻ T36; liên game T37-T38; riêng tư T40; xoay T15.

---

## 8. Chỉ số theo dõi cục bộ (không gửi đi đâu)

### 8.1 Nguyên tắc

- Ghi vào `profile.telemetry`, tối đa 40 KB (ring buffer), trong envelope lưu, thuộc bản xuất.
- Không có request mạng, không `navigator.sendBeacon`, không script ngoài. Test T40 bảo đảm.
- Công tắc "Ghi số liệu cục bộ" ở S21, bật mặc định, tắt thì ngừng ghi và xoá. Không có định danh người dùng.
- "Tôi thấy không ổn": chỉ đếm số lần (không ghi thời điểm chi tiết).
- Xuất `puzzle-telemetry.csv` từ S27 (cho thử người M7, người thử đồng ý gửi tay).

### 8.2 Chỉ số theo câu đố / điểm mấu chốt

| Trường | Ý nghĩa |
|---|---|
| `puzzleId`, `game`, `D` | Mã, game, độ khó thiết kế |
| `tStart`, `tSolve` (giây chơi) | Thời gian giải |
| `firstTrySolved` | Đúng lần đầu |
| `wrongCount` | Số lần sai |
| `lockoutCount` | Số lần bị khoá |
| `hintMaxTier`, `hintOpenCount` | Bậc cao nhất, số lần mở |
| `idleMaxSec` | Khoảng không tiến triển dài nhất |
| `toolUse` | Lần dùng từng công cụ (kính, UV, bút, ghim, chỉ, thước, máy tính, lịch) |
| `docsOpenedOrder` | Thứ tự mở tài liệu (G1) |
| `docsNeverOpened` | Tài liệu chưa mở khi nộp |
| `helpMeDoItUsed` | Cờ "Làm thay tôi" |

### 8.3 Chỉ số theo phiên và toàn cục

| Trường | Ý nghĩa |
|---|---|
| `sessionCount`, `sessionLenSec` (p50, p90) | Độ dài phiên |
| `pauseCount`, `resumeGapSec` | Tạm dừng, khoảng giữa các lần quay lại |
| `quitScreen` | Màn cuối cùng trước khi thoát (phát hiện điểm bỏ cuộc) |
| `orientationChanges` | Số lần xoay |
| `settingsUsed` | Yên tĩnh, tắt jump scare, chữ, mù màu, giảm chuyển động, UV tức thì, Danh sách, không thời gian |
| `unsafeButtonCount` | Số lần bấm "Tôi thấy không ổn" |
| `soundOnRate` | Có bật âm thanh không |
| `storageErrors`, `offlineEvents` | Lỗi lưu, ngoại tuyến |
| `scareFired` | Khoảnh khắc nào đã chạy (M01-M15) |
| `crossLinksUsed` | Liên kết đã dùng (L1-L7) |
| `rankFinal`, `badges` | Kết quả |

### 8.4 Quy tắc chỉnh độ khó (dùng khi đọc CSV ở M7, và "van" cân bằng tự động nhẹ)

| Điều kiện (trên >= 4 người thử/game) | Hành động của đội |
|---|---|
| `firstTrySolved` D1-2 < 80% | Làm rõ cue, hạ độ khó câu đó |
| `firstTrySolved` D3 < 55% | Thêm một chi tiết chỉ hướng ở tài liệu liên quan |
| `hintMaxTier = 3` > 40% ở một điểm | Làm dễ lại điểm đó và thử lại điểm đó |
| `idleMaxSec` >= 420 ở > 30% người | Thêm cue hoặc chia bước; xem lại thứ tự mở tài liệu |
| `wrongCount` trung vị >= 10 ở một khoá | Nới dung sai +30%, giảm nhiễu 50% (van S3 của R20) |
| `docsNeverOpened` > 0 ở > 25% người khi nộp | Làm nổi tài liệu (cue vị trí, dấu "Chưa đọc" mạnh hơn) |
| `quitScreen` tập trung ở một màn > 20% | Xem lại màn đó (UX hoặc quá khó) |
| `unsafeButtonCount` >= 2/6 người cùng một chỗ | Giảm cường độ hoặc đẩy khoảnh khắc ra xa (M7-A5) |
| `sessionLenSec` p50 < 8 phút (P1) | Thêm mốc nghỉ, rút ngắn bước giữa hai lần lưu |
| `storageErrors` > 0 | Giảm kích thước lưu (cắt `history`) |

Số liệu chỉ để chỉnh nội dung ở M7; không tự động đổi độ khó theo người chơi trong lúc chơi, trừ gợi ý tự bật bậc 1 sau 20 lần sai khoá số (C6c).

---

## 9. Sổ thay đổi

| Ngày | Thay đổi | Người |
|---|---|---|
| 17/12/2026 | Tạo v1.0 | UX lead |
