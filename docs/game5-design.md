# Game 5. HẢI ĐỒ ĐÊM BÃO

Cùng đêm 14/11/1999. Chơi độc lập, nên chơi sau Game 3. Tông xanh, tiếng Việt, 390x844 và chuột. Nút >= 44 px. 12 màn, 66 phút (45-70).

## 0. Sự thật khóa (khớp bible)

| Giờ tháp | Việc | Màn dùng |
|---|---|---|
| 23:43 | Sáo Nâu im tiếng kênh chính (giàn phát gãy) | G5-03, 06, 07 |
| 23:47 | Minh kéo màn sắt, đèn cao tắt nhìn từ biển | G5-03, 07 |
| 23:48 | Đèn thấp Bậc Tây chớp 3-1-2 | G5-08 |
| 23:52 | Thuyền nan rời Bậc Tây | G5-09 |
| 23:58 | Ba người trên tàu kéo Minh lên | G5-09, 10 |
| 00:12:56 | Tín hiệu cuối, ngày 15/11 (dấu thu đỏ 00:16:56) | G5-03, 10 |

Cấm: án mạng, thi thể, "Minh vô can", "Yên biết trước cha an toàn". Không tên người đi tàu (bible không đặt). Không ai trong ba người đặt chân lên đảo. Thuyền nan "tuột mất" sau 23:58, không dựng nơi nó trôi tới. Không cổng bác lời khai (bible chỉ cho ba phép của Hồ Sơ).

Mọi con số ngoài bảng trên (tọa độ, độ sâu, tốc độ, thước triều 2.68) là dữ liệu dựng của Game 5, không mâu thuẫn bible.

## 1. Tóm tắt

Sau bão, sổ hải trình Sáo Nâu, bảng triều của Sương và bản luồng cũ/mới được gom về một tờ hải đồ giấy. Người chơi đặt thước song song, compa, la bàn, bảng triều lên hải đồ. Dựng lại từng đoạn đường của Sáo Nâu và thuyền nan từ 23:40 đến 00:12:56. Không GPS, không radar. Chỉ phương vị, độ sâu, giờ, tốc độ.

**Game này cho biết mà ba game kia chưa cho:**
- Vị trí và khoảng cách thật. 23:47 tàu cách răng đá 173 m, còn 2 phút 48 giây nếu giữ đà.
- Vì sao đá không thấy. Triều lớn phủ Răng Lược, chỉ R1 đủ nước cho mớn 2.6 m.
- Đường vòng 23:54-23:57 cách răng gần nhất 109 m.
- Thuyền nan chèo 281 m trong 5 phút (1.8 nút, phải nước rút).
- Sáo Nâu ở Vũng Khuất lúc 00:12:56, cách Bậc Tây hơn 1 km.

## 2. Cơ chế lõi và công cụ

Mỗi màn: một hải đồ CL-1 (lưới 100 m, hoa gió hai vòng), một câu hỏi, nhập số hoặc đặt điểm, "Kiểm" chấm bằng hàm thuần. Lưu `localStorage` khóa `mtl.g5.v1`.

| Công cụ | Làm gì | Cảm ứng | Chuột/phím |
|---|---|---|---|
| Thước song song | Đo/vẽ phương vị thật: nối hai điểm, đi bộ sang hoa gió | kéo 2 thanh; nút ±1° | `R`, ←/→ 1°, Shift 5° |
| Compa đo | Khoảng cách, đặt lên thước tỉ lệ (m) | chạm 2 điểm | `D` |
| La bàn + bảng lệch | La bàn → thật: C + lệch + biến sai Đông | nhập/stepper | `C` |
| Bảng thủy triều | Quy tắc 1-2-3-3-2-1, thanh giờ, số đọc thước | kéo thanh | `T` |
| Đồng hồ | Giờ tháp / nhãn đỏ (+4 phút), tính khoảng cách qua 00:00 | công tắc + thanh | `H` |
| Kính ngắm hai chấm | Kéo tàu trên đường; hai chấm lệch nhau theo hiệu phương vị tàu→tháp và tàu→phao | kéo chấm tàu | `K` |

Mọi thao tác kéo có đối chứng nút ±: không bắt buộc ngón chính xác. Chụm zoom hải đồ. Dọc: hải đồ trên, dock công cụ dưới (>= 44 px). Ngang: dock bên phải. Giảm chuyển động: tắt nhấp nháy, thay bằng chấm tĩnh.

Quy ước đi biển trong game:
- Hướng đọc từ vòng ngoài (thật); vòng trong là từ, lệch 2° Đông.
- Hướng "từ A tới B". Hướng ngược cộng/trừ 180.
- Biến sai 2° Đông. Bảng lệch tàu (nội suy tuyến tính, tròn độ): C 000:+1, 045:+2, 090:+1, 135:0, 180:-1, 225:-2, 270:-1, 315:0, 360:+1. La bàn cầm tay chỉ cộng biến sai.
- 1 nút = 30.87 m/phút. Mớn Sáo Nâu 2.6 m + dự phòng 0.5 = cần 3.1 m nước.
- Số đo sâu dương: sâu dưới mực chuẩn. Số âm: đá nhô cao trên mực chuẩn.

ponytail: triều nội suy tuyến tính giữa mốc giờ :20 (không cos), nước dâng 0.40 m coi như không đổi cả đêm, bỏ trôi dạt gió/dòng ở đoạn lái. Nâng khi cần mô phỏng sát hơn.

## 3. Hải đồ CL-1

Gốc tọa độ = tháp. x Đông, y Bắc, mét. Khung x[-1200,300], y[-1200,500].

| Điểm | Tọa độ | Ghi chú |
|---|---|---|
| T Tháp Cát Lam | (0,0) | đèn cao; từ biển nhìn tắt từ 23:47 |
| BT cửa Bến Trong | (-150,87) | cuối đường dẫn gốc (300°) |
| B0 phao (gốc) | (-190,110) | hướng 300.1° từ T |
| B1 phao (sau trôi) | (-251,67) | hướng 284.9° từ T, cách B0 75 m ở 235° |
| S Bậc Tây | (-90,-70) | đèn thấp 3-1-2 từ 23:48 |
| GH đầu ghềnh | (-138,-99) | thuyền nan lúc 23:53 |
| MN Mũi Đá Nam | (-420,-700) | che Vũng Khuất |
| Răng Lược R1..R5 | (-300,-80), (-300,-40), (-300,0), (-300,40), (-300,80) | đo sâu hải đồ: +0.4, -1.0, -2.0, -0.8, -1.5 |

Đèn: phao chớp đơn 1 s/5 s. Bậc Tây nhóm 3-1-2 (chớp 1 s, tối 1 s trong nhóm, tối 4 s giữa nhóm, chu kỳ 21 s). Đèn kho cố định, không có trên bản luồng, không dùng làm mốc.

Đường vết Sáo Nâu (cần dựng, đáp án nằm trong JSON):

| Đoạn | Giờ | La bàn | Thật | Tốc độ | Từ → tới |
|---|---|---|---|---|---|
| A1 | 23:40-23:43 | 102 | 105 | 4.0 | F40 (-1063,285) → F43 (-705,189) |
| A2 | 23:43-23:47 | 102 | 105 | 2.0 | F43 → F47 (-467,125) |
| A3 | 23:47-23:54 | trôi | 198 | 0.6 | F47 → F54 (-507,3) |
| A4 | 23:54-23:57 | 139 | 141 | 3.0 | F54 → M (-332,-213) |
| A5 | 23:58-00:12:56 | 199 | 200 | 2.0 | M → V Vũng Khuất (-647,-1079) |
| N1 thuyền nan | 23:52-23:57 | - | 239 | 1.8 | S → M |

Triều (bảng Sương): nước ròng 18:20 cao 0.60, nước lớn 00:20 cao 3.40. Mốc giờ: 18:20 0.60, 19:20 0.83, 20:20 1.30, 21:20 2.00, 22:20 2.70, 23:20 3.17, 00:20 3.40.

## 4. 12 màn

| # | Màn | D | Phút | Cần |
|---|---|---|---|---|
| 01 | Hải đồ trên bàn | D1 | 4 | - |
| 02 | La bàn Sáo Nâu | D1 | 4 | - |
| 03 | Giờ tháp, giờ đỏ | D2 | 5 | - |
| 04 | Hai chấm chồng nhau | D2 | 5 | 01 |
| 05 | Nước dâng | D2 | 5 | - |
| 06 | Điểm tàu 23:40 | D3 | 6 | 04, 05 |
| 07 | Đến 23:47 và giờ chạm đá | D3 | 6 | 02, 03, 06 |
| 08 | Điểm tàu 23:54, đèn 3-1-2 | D4 | 7 | 01, 07 |
| 09 | Thuyền nan | D3 | 5 | 02, 08 |
| 10 | Vũng Khuất | D3 | 5 | 02, 09 |
| 11 | Răng Lược cho phép | D4 | 7 | 04, 05 |
| 12 | Phiếu hải đồ | D4 | 7 | 03, 10, 11 |

Thang: D1 <=4', D2 5', D3 6', D4 7-8', D5 >=9' (chưa dùng). Tổng 66'.

Dung sai là tolerance trong hàm kiểm. Điểm đặt chấm bằng khoảng cách tới điểm chuẩn. Giờ cộng trừ tính qua 00:00.

### G5-01 Hải đồ trên bàn
- Mục tiêu: nối Bậc Tây với tháp.
- Dữ liệu: S (-90,-70), T (0,0). Hoa gió hai vòng.
- Lời giải duy nhất: 052° thật, 114 m.
- Kiểm: `bearing(S,T)`=52.1 ±1. `dist(S,T)`=114.0 ±8.
- Gợi ý: 1) Nhìn từ Bậc Tây tới tháp. 2) Thước song song nối hai điểm, đi bộ sang vòng ngoài. 3) Compa lên thước tỉ lệ ≈ 114 m; hướng ≈ 52.
- Bẫy: đọc ngược (232°); đọc vòng từ (050°); đếm ô sai (1 ô = 100 m).

### G5-02 La bàn Sáo Nâu
- Mục tiêu: đổi ba hướng la bàn trong sổ hải trình sang thật (tay lái lái theo la bàn).
- Dữ liệu: C 102 (23:40-23:47), 139 (23:54-23:57), 199 (23:58-00:12:56); biến sai 2°E; bảng lệch.
- Lời giải: 105, 141, 200.
- Kiểm: `c2t` đúng từng số nguyên (102→lệch +1→105; 139→0→141; 199→-1→200).
- Gợi ý: 1) La bàn → Thật: cộng lệch rồi cộng biến sai Đông. 2) Lệch nội suy hai hàng gần nhất, tròn độ. 3) 102 +1 +2 = 105.
- Bẫy: quên lệch (cho 104, 141, 201); trừ biến sai.

### G5-03 Giờ tháp, giờ đỏ
- Mục tiêu: đưa nhãn dải đỏ về giờ tháp, xếp thứ tự.
- Dữ liệu: nhãn đỏ chuông 23:34, tàu im 23:47, Yên gọi 23:49, tiếp điểm màn 23:51, tín hiệu cuối 00:16:56. Đỏ nhanh 4 phút.
- Lời giải: 23:30, 23:43, 23:45, 23:47, 00:12:56. Tàu im trước màn đúng 4 phút.
- Kiểm: mỗi nhãn trừ 4:00; thứ tự tăng dần; khoảng(23:43→23:47)=4:00.
- Gợi ý: 1) Đỏ nhanh 4 phút, giờ tháp = đỏ − 4. 2) Qua nửa đêm: 00:16:56 − 4:00 = 00:12:56. 3) Hai nhãn "23:47" khác nhau ở loại việc, không phải cùng phút.
- Bẫy: đọc nhãn đỏ thành giờ tháp; coi tàu im và màn cùng phút; trừ qua 00:00 ra 23:12:56.

### G5-04 Hai chấm chồng nhau
- Mục tiêu: đường nối mới tháp-phao sau khi phao trôi, và vật nó cắt.
- Dữ liệu: T, B0, B1, năm răng đá.
- Lời giải: đường T→B1 hướng 285°; xuyên R5 (lệch 0.1 m). Phao trôi 75 m ở 235°. Đường gốc T→B0 (300°) cách R5 81 m.
- Kiểm: `bearing(T,B1)`=284.9 ±1. `onLine(T,B1,răng)`=R5, ngưỡng 10 m (R4 cách 39 m, R3 77 m). `dist(B0,B1)`=74.6 ±8. `bearing(B0,B1)`=234.8 ±3.
- Gợi ý: 1) Chồng nhau = tàu nằm trên đường nối tháp và phao. Phao đã trôi: vẽ đường mới. 2) Thước nối T và B1, đi bộ sang hoa gió. 3) Răng gần đường nhất là thứ năm từ nam; compa B0-B1 ≈ 75 m.
- Bẫy: chọn R3 (cao nhất trông nổi bật); đọc đường ngược (105); dùng B0.

### G5-05 Nước dâng
- Mục tiêu: nước dâng bão và triều lúc 23:47.
- Dữ liệu: bảng triều; thước đọc 2.68 lúc 21:44.
- Lời giải: bảng 21:44 = 2.28; dâng +0.40; bảng 23:47 = 3.27; thực 3.67.
- Kiểm: `tideAt`, `surge`, sai số 0.03.
- Gợi ý: 1) Mốc giờ của bảng là :20, không phải giờ tròn. 2) Nội suy tuyến tính hai mốc kẹp giờ cần. 3) 21:44 nằm giữa 21:20 (2.00) và 22:20 (2.70): 2.00 + 0.70×24/60.
- Bẫy: dùng nước lớn 3.40; mốc giờ tròn; bỏ nước dâng.

### G5-06 Điểm tàu 23:40
- Mục tiêu: vị trí tàu lúc "vừa trông thấy hai đốm trắng".
- Dữ liệu: hai chấm chồng nhau; máy dò sâu 28.6 m (từ mặt nước); bảng đo sâu dọc đường 285: 350:4, 400:8, 450:11, 500:13, 600:15, 700:17, 800:19, 900:21, 1000:23, 1100:25, 1200:27.
- Lời giải: độ sâu hải đồ 24.95; cách tháp ≈ 1100 m; F40 = (-1063,285).
- Kiểm: `chartDepth`=24.95 ±0.2. `profileDist`=1098 ±10. `along(T,285,1100)` trong 15 m. `offsetDeg(F40,T,B1)`=0 ±0.25.
- Gợi ý: 1) Chồng nhau: tàu trên đường 285, phía ngoài. 2) 28.6 từ mặt nước: trừ triều lúc 23:40 và dâng. 3) 24.95 giữa 23 (1000 m) và 25 (1100 m).
- Bẫy: quên dâng (ra ≈ 1118 m, trượt 10 m); đặt tàu bên đường 105 (sai phía); đọc đường qua B0.

### G5-07 Đến 23:47 và giờ chạm đá
- Mục tiêu: dựng đường A1-A2 và hỏi nếu giữ đà thì chạm đá lúc nào.
- Dữ liệu: log 23:40 C102 4 nút, 23:43 C102 2 nút; từ F40.
- Lời giải: F47 = (-467,125). Cách R5 173 m. 173 / 61.7 = 168 s → 23:49:48. Nước trên R5 lúc đó 2.18 < mớn 2.6.
- Kiểm: `dr` trong 15 m. `etaSeconds`=168 ±10. `waterOver(R5)`=2.18 ±0.08. `grounds`=đúng.
- Gợi ý: 1) Đổi 102 sang thật (G5-02). 2) 1 nút = 30.87 m/phút. 3) Còn ≈ 173 m, 2 nút = 61.7 m/phút.
- Bẫy: dùng 4 nút cả đoạn (tới được R5 sớm 1 phút); quên đổi la bàn; mốc giờ 23:43 thay 23:40.
- Đây là phép "nếu", không phải sự kiện. Sự thật: tàu không chạm.

### G5-08 Điểm tàu 23:54, đèn 3-1-2
- Mục tiêu: nhận ra đèn Bậc Tây và định vị bằng hai phương vị.
- Dữ liệu: ba đèn: A nhóm 3-1-2, B chớp đơn, C cố định (đèn kho). La bàn cầm tay: A 098, B 074. Tháp tối từ 23:47.
- Lời giải: A = Bậc Tây, B = phao B1 (không dùng C). Thật 100° và 076°. F54 = (-507,3). Từ F47 trôi 129 m, 0.6 nút.
- Kiểm: `fix2` trong 15 m. `distance(F47,F54)`=129 ±10.
- Gợi ý: 1) Đếm chớp: nhóm ba, một, hai. 2) Cầm tay: chỉ cộng biến sai. Vẽ phương vị ngược từ mỗi mốc. 3) Hai đường cắt nhau cách Bậc Tây ≈ 430 m về tây.
- Bẫy: chọn đèn kho; quên +2°; vẽ phương vị thẳng thay vì ngược; dùng tháp làm mốc (đã tắt).

### G5-09 Thuyền nan
- Mục tiêu: đoạn S → điểm gặp và tốc độ.
- Dữ liệu: M = đầu mút A4 (F54, C139, 3 nút, 3 phút). Thuyền rời 23:52, tàu áp sát 23:57. Giới hạn chèo đơn: bền 1.5 nút, nước rút 2.0 nút trong <=6 phút.
- Lời giải: M = (-332,-213). Hướng 239°, 281 m, 5 phút → 1.82 nút. Kịp, nhưng phải nước rút.
- Kiểm: `bearing(S,M)`=239.4 ±1. `dist`=281 ±10. `speedKn`=1.82 ±0.08.
- Gợi ý: 1) C139 sang thật; ba phút ở 3 nút. 2) Giờ rời 23:52, tàu áp sát 23:57. 3) 281 m / 5 phút ≈ 56 m/phút.
- Bẫy: dùng 23:58 làm mốc (6 phút, 1.52 nút, tưởng kịp bền); quên C139→141.
- Không dựng thuyền nan sau 23:58.

### G5-10 Vũng Khuất
- Mục tiêu: tàu ở đâu lúc 00:12:56.
- Dữ liệu: A5 từ M lúc 23:58, C199, 2 nút.
- Lời giải: 14 phút 56 s (qua 00:00), 922 m, V = (-647,-1079), sau Mũi Đá Nam.
- Kiểm: `span`=14.93 ±0.02. `dr` trong 20 m.
- Gợi ý: 1) Qua nửa đêm: 23:58 → 00:00 là 2 phút. 2) 199→200. 3) 2 nút × 14.93 phút ≈ 922 m.
- Bẫy: hiệu giờ ra 74 phút hoặc 134 phút; quên đổi la bàn.

### G5-11 Răng Lược cho phép
- Mục tiêu: răng nào Sáo Nâu qua được, từ mấy giờ.
- Dữ liệu: độ sâu răng, mớn + dự phòng = 3.1, bảng triều + dâng 0.40.
- Lời giải: chỉ R1 qua được, từ 21:46. R2-R5 không bao giờ đủ nước (cao điểm 3.80; R4 thiếu 0.1 m).
- Kiểm: `passable` từng răng; `firstOk(R1)`=21:46 ±1 phút.
- Gợi ý: 1) Nước trên đá = độ sâu + triều + dâng. 2) Cần >= 3.1. 3) R4: -0.8 + 3.80 = 3.00 < 3.1.
- Bẫy: bỏ dâng (cho 22:20); R4 coi qua được; quên dự phòng.

### G5-12 Phiếu hải đồ
- Mục tiêu: khoảng cách gần nhất tới răng đá trên đường vết, rồi chọn kết luận.
- Dữ liệu: các điểm F40, F43, F47, F54, M, V.
- Lời giải: 109 m (R1, đoạn F54→M). Kết luận C.
- Kết luận: A "Chạm R5 lúc 23:50" (sai). B "Đèn tháp tắt do mất điện" (sai). C "Tàu theo đường chồng sai đến cách đá 173 m lúc 23:47. Đèn cao tắt cắt cặp dẫn. Đèn thấp Bậc Tây và thuyền nan dẫn tàu vòng, gần nhất 109 m. Thuyền nan 281 m trong 5 phút." (đúng). D "Thuyền nan đi thẳng ra Vũng Khuất, Minh vô can" (sai).
- Kiểm: `nearestApproach`=109 ±10; lựa chọn = C.
- Gợi ý: 1) Nối sáu điểm theo giờ. 2) Mỗi đoạn tính khoảng cách điểm tới đoạn. 3) Đoạn F54→M qua R1.
- Bẫy: lấy khoảng F47-R5 (173 m); chọn B vì nhớ lời Kha (bác lời khai không phải cổng ở Game 5, nhưng B sai về đèn).

## 5. Đồ thị phụ thuộc và liên kết

```
01 → 04 → 06 → 07 → 08 → 09 → 10 → 12
02 → 07, 09, 10
03 → 07, 12
05 → 06, 11
04 → 11 → 12
01 → 08
```
Mở đầu song song: 01, 02, 03, 05.

Liên kết với ba game đầu (nhắc, không cổng; chưa chơi vẫn qua được):
1. **Game 3 (dải đỏ, chênh 4 phút)** → G5-03 và G5-10: tàu im ở nhãn đỏ 23:47 = 23:43; tín hiệu cuối nhãn đỏ 00:16:56 = 00:12:56.
2. **Game 4 (ảnh 23:51 máy ảnh = 23:47)** → G5-07: đèn cao tắt, đèn kho sáng. Khung #17 vết giày cạnh thước triều → G5-05: thước ở chân bậc, Sương đọc qua kính từ chòi.
3. **Game 1 tờ 13 (bản luồng trước/sau trôi)** → G5-04: cùng B0/B1. Tờ 01 sổ Minh ghi "con gọi - bậc" → G5-09 khởi đầu ở Bậc Tây.
4. **Game 2 (cửa thang ngoài 23:49, chìa trong ổ, vết gót 23:50)** → G5-09: S là điểm rời thuyền 23:52.
5. **Game 3 dấu chọn thứ tư 00:13:02** → khoảnh khắc 3: sáu giây từ 00:12:56.

Nếu đã chơi Game 4: mốc 23:47/đen đỉnh tháp hiện sẵn ở G5-07 (ghi chú, không tự điền đáp án).

## 6. Ba khoảnh khắc rợn (không máu)

| # | Kích hoạt | Diễn | Biến thể yên tĩnh |
|---|---|---|---|
| 1 | G5-07: đặt F47 đúng (<=15 m), mở bước ETA | Kính ngắm hai chấm chồng. Chấm cao tắt. Số "2:48" giữ dưới R5 đang chìm trong nước. Sóng lùi | không âm, không nhấp nháy, chấm cao mờ tức thì, chữ tĩnh |
| 2 | G5-08: chọn đúng đèn nhóm 3-1-2 lần đầu | Hải đồ tối. Chỉ đèn Bậc Tây: ba, một, hai, lặp hai chu kỳ (42 s), mỗi chớp một nốt thấp | một chu kỳ, thay chớp bằng ba chấm, một chấm, hai chấm tĩnh |
| 3 | G5-10: đặt V đúng (<=20 m) | Một chấm sáng sáu giây tại Vũng Khuất (00:12:56), dấu thứ tư tới 00:13:02, rồi hết | chấm tĩnh, chú thích "00:12:56 - 00:13:02", không âm |

## 7. Màn kết và hai biến thể

Sau G5-12: hải đồ cuối có sáu điểm tàu, đoạn thuyền nan, ba dòng chữ thật: "Phao trôi, đường chồng đi qua Răng Lược." "Đèn cao tắt 23:47. Tàu qua cách răng gần nhất 109 m." "Minh lên tàu 23:58. Tín hiệu cuối 00:12:56." Không nói nơi thuyền nan trôi, không nói Minh ở đâu sau 00:14.

Biến thể theo lựa chọn ở Game 3 (đọc `mtl.g3.ending`, mặc định A):
- **A Công khai:** hải đồ ghim vào biên bản. Thêm câu: "Việc giữ phiếu và động tác che đèn đã nêu trong biên bản."
- **B Niêm riêng:** cùng hải đồ. Dòng cuối thay bằng "Dấu chọn thứ tư 00:13:02. Phần sau đã niêm." Phong bì xanh, không hiện nội dung.

Cả hai không thay đêm gốc, không kết án, không minh oan.

## 8. Dữ liệu máy đọc

`data/game5/charts.json`, schema `matthatlam.game5.charts/1`:
- `constants`, `deviation_card`, `tide`, `bible_anchors`: hằng số dùng chung.
- `functions[]`: tên + chữ ký hàm thuần. Cài tại `src/game5/calc.js` (Phụ lục).
- `charts[]`: `points`, `hazards`, `lights`, `profiles`, `fixes`.
- `tracks`: `sao_nau[]`, `thuyen_nan[]` (legs: giờ, la bàn, thật, nút, từ-tới).
- `levels[]`: `status:"full"` (4 màn: 02, 04, 06, 07) có `answer.checks[]`, `hints[3]`, `traps[]`. Màn khác `status:"design"` có `expect` để hồi quy.
- Tham chiếu: `$pt.<id>`, `$fix.<id>`, `$const.<khoá>`, `$deviation_card`, `$hazards.teeth`.
- Mỗi `check`: `{input, fn, args, expect, tol}`. Hàm tính lại truth
