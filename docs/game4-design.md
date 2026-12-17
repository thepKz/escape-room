# Game 4. KHUNG HÌNH CUỐI (bộ Mật Thất Lam)

Nguồn sự thật: `docs/astra/bible.md`. Hướng: `docs/expansion-games.md` mục Game 4, đổi tên và tách cảnh phòng tối thành cuộn kéo ngang.
Chơi độc lập, sau Game 1 càng tốt, không cần Game 2, 3. Ít spoil: cuộn dừng ở 00:36, không có ảnh sau cửa thang ngoài.

## 0. Điều chỉnh so với expansion-games.md (bible thắng)
| Mục | Expansion | Ở đây | Lý do |
|---|---|---|---|
| Khung #1 | 20:02 | **20:34**, dấu in 20:38 | Bible 20:32: Mộc chỉnh máy theo mặt đỏ. Trước đó dấu giờ chưa chắc nhanh 4 phút. #1 là ảnh thử sau chỉnh |
| K8 | "không có người thứ hai" | "chỉ hai lần in cùng một gót, không dấu thứ ba trong khung" | Ảnh không chứng minh ai khác không đi. Bible cấm kết luận vô can |
| K8 | nêu 20:54 và 23:50 | chỉ chặn: lần 1 trước 20:55, lần 2 trước 00:36 | Phim không cho giờ chính xác. Hai giờ đó thuộc Game 1, 2 |
| K5 | 4 vệt lệch | 5 vệt: tháp, chuông, 3 mưa | Chuông rung 23:30 làm nhoè ở F10, phải loại bằng giờ |
| Màn | 10 | 12 (+Thước bóng, +Hạt bạc) | Đủ công cụ yêu cầu. Tổng 57 phút |
| Khung #12 | câu cụt | chấm sáng = lỗ kim phim, lặp ở 5/5 khung | Không thêm sự kiện |

Mở: vị trí vết sứt gót (ngoài-sau) là quy ước Game 4. Nếu tờ 14 Game 1 chốt khác, đổi P3/P4 ở M6.

## 1. Tóm tắt
Mộc để lại một cuộn 35mm, 24 khung, chỉ 5 khung có hình. Người chơi là người rửa ảnh ở bến, 15/11/1999. Phòng tối nhỏ, đèn đỏ, khay nước, ảnh in 10x15. Kéo cuộn, đảo âm bản, chồng khung, đo bóng, soi hạt bạc. Dựng lại **cái máy ảnh đã thấy**, không phải lời ai khai.

**Game này cho cái ba game kia chưa cho:**
1. Bằng chứng vật lý, độc lập lời khai: đèn cao bị che chứ không mất điện, đọc từ chính ảnh (vạch chùm quay đều rồi đứt, bóng đèn kho không đổi).
2. Góc nhìn máy ảnh: khung chứa cửa kho và đỉnh tháp, không chứa Bậc Tây.
3. Khung 20:55: tay vịn xích có quấn khăn từ trước ca. Hồ Sơ chỉ có giấy.
4. Hai lần in của cùng một gót sứt trên một bậc, thứ tự trước-sau đọc được.

Không bao giờ nói ai che đèn, vì sao, hay Minh ở đâu.

## 2. Cơ chế lõi và công cụ
Màn chính: ảnh phóng 3:2 phía trên, **cuộn kéo ngang** 24 ô phía dưới. Dọc 390x844: ảnh trên, cuộn dưới, thanh công cụ nổi. Ngang: cuộn dưới, thanh công cụ phải.

| Công cụ | Làm gì | Cảm ứng | Chuột/phím |
|---|---|---|---|
| Cuộn | chọn khung, đọc số cạnh phim và dấu in | vuốt ngang | `←/→`, cuộn chuột |
| Hạt bạc | zoom 1x đến 8x, lớp hạt lộ chi tiết nền | chụm | cuộn chuột, `+/-` |
| Âm bản | đảo sáng-tối | nút 44 px | `N` |
| Đèn đỏ | phòng tối: lộ khuyết tật phim | nút | `R` |
| Dải thử | 5 dải phơi 4, 8, 12, 16, 20 giây | chọn 1 dải | `1`-`5` |
| Chồng khung | đặt 2 khung lên nhau, chỉnh theo 3 mốc, khoanh lệch | kéo, chụm | `O`, kéo |
| Thước bóng | đo dài bóng / cao vật | kéo 2 đầu | `M` |
| Thước góc | đo góc giữa vạch | kéo | `G` |
| Bộ đếm | đếm vạch, chấm | chạm | `C` |
| Dấu in | đọc dấu giờ góc phải dưới | chạm khung | `D` |

Mọi tương tác đều có nút bấm tương đương (không chỉ cử chỉ). Nút ≥ 44 px. Có chế độ giảm chuyển động. Lưu: `localStorage` khoá `mtl.g4.v1`, có nút xoá.

Đồng hồ máy nhanh 4 phút. Giờ tháp = dấu in − 4 phút. Bible: chuông thử 23:30 → in 23:34; tiếp điểm màn 23:47 → in 23:51.

## 3. Cuộn gốc 24 khung
Dấu in dạng `ngày.tháng.năm giờ`. Giờ tháp ở cột phải. Chỉ khung key có dấu đọc được. Khung nền: dấu lem do ẩm, **không là đáp án**.

| F | Số cạnh | Dấu in | Giờ tháp | Nội dung chi tiết | Chi tiết giấu |
|---|---|---|---|---|---|
| F01 | 1 | 14.11.99 20:38 | 20:34 | Ảnh thử sau chỉnh máy. Mặt trước kho đá thấp, cửa gỗ hé, ánh vàng từ bóng đèn treo. Cửa sổ 4 ô. Ghế dưới cửa sổ, thùng giấy cạnh cửa, chuông đồng dưới mái hiên. Đỉnh tháp sáng góc phải trên. Gió, chưa mưa | chữ thập 2x2 cửa sổ kho (zoom 3x); bóng đèn thấy qua cửa |
| F02 | 2 | lem | không | Ghế gỗ kê cạnh cửa sổ kho, sát | không |
| F03 | 3 | lem | không | Thùng giấy xếp cao cạnh tường | không |
| F04 | 4 | 14.11.99 20:59 | 20:55 | Bậc vôi ướt, dưới đèn tay. Một vết gót **trái, mép tròn**. Tay vịn xích, mắt xích quấn khăn. Thước gỗ vạch không số nằm sát mép bậc | vũng nước trời (sáng); mắt xích sắc dưới khăn; bóng đổ ngả theo đèn tay, đừng đo |
| F05 | 5 | lem | không | Hộp chuông đồng, nắp vít | không |
| F06 | 6 | lem | không | Cột cửa kho, sát | không |
| F07 | 7 | lem | không | Xe hồ sơ, vệt bánh hai vòng tròn trên nền | vệt bánh giống hai dấu gót (bẫy M7) |
| F08 | 8 | lem | không | Ống thiếc trên bàn | không |
| F09 | 9 | lem | không | Mái hiên hành lang tối | không |
| F10 | 10 | 14.11.99 23:34 | 23:30 | Cùng bố cục F01, ban đêm. Chuông đồng nhoè nhịp (vừa rung). Bóng đèn kho sáng. Đỉnh tháp sáng. Mưa chéo | nhoè quả chuông; vệt mưa vị trí khác F11; bóng cột cửa, thùng đổ trên nền |
| F11 | 11 | 14.11.99 23:51 | 23:47 | Bố cục F10, lệch tay nhẹ (dx +0.012, dy −0.008). Cửa kho sáng, **đỉnh tháp đen**. Chuông đứng yên. Mưa chéo vị trí khác | vạch chùm sáng mờ quanh đỉnh (lớp dữ liệu, M9) |
| F12-F16 | 12-16 | không | không | Trắng, hạt dày, tông xanh | 1 chấm sáng cùng toạ độ (0.62, 0.38) ở cả 5; bụi khác vị trí mỗi khung |
| F17 | 17 | 15.11.99 00:40 | 00:36 | Cùng bậc vôi, cùng thước. Hai vết gót chồng: một **tròn mềm**, một **sắc** cắt qua. Không tay vịn trong khung | mép sắc cắt qua mép tròn; vệt ướt bóng giống cửa sổ trên âm bản |
| F18-F24 | 18-24 | không | không | Đuôi cuộn chưa phơi, tối | không |

Ngày trên F17 là **15** (qua nửa đêm). Dùng làm bẫy ở M1, M2.

## 4. Mười hai màn
Thang độ khó theo phút: D1 ≤ 3, D2 = 4, D3 = 5-6, D4 = 7-9, D5 ≥ 10 (không màn nào dùng, dành mở rộng).

### M1. Sắp cuộn · D2 · 4'
Mục tiêu: kéo 5 mảnh cắt rời vào khay theo thứ tự chụp.
Khung: F01, F04, F10, F11, F17 (mảnh cắt, số cạnh hiện: "1", "4", "01" ngược, "11", "17"; mảnh F10 nằm lộn đầu).
Lời giải duy nhất: F01, F04, F10, F11, F17.
Kiểm: mảng bằng nhau. Chéo: dấu in tăng dần theo ngày rồi giờ.
Gợi ý: (1) Số cạnh chạy theo mũi tên cạnh phim. (2) Một mảnh nằm ngược: đọc "01" nhưng mũi tên quay ngược. (3) Mảnh dấu 23:34 đứng thứ ba; xoay lại đọc là 10.
Bẫy: đọc "01" thành 1; xếp 00:40 lên đầu vì nhỏ nhất (quên ngày 15).

### M2. Giờ tháp · D1 · 3'
Mục tiêu: điền giờ tháp cho 5 khung.
Khung: F01, F04, F10, F11, F17. Thẻ chứng: "Trống hầm: chuông thử vang 23:30 (giờ tháp)". Cần: M1.
Lời giải: 20:34, 20:55, 23:30, 23:47, 00:36.
Kiểm: chuỗi `HH:MM` đúng. Suy lệch từ F10: 23:34 − 23:30 = 4 phút.
Gợi ý: (1) Khung chuông có dấu in; so với trống hầm. (2) Máy nhanh. (3) Mọi dấu trừ 4 phút.
Bẫy: cộng thay vì trừ; ngày 15 làm nhầm "đã sang ngày khác 4 giờ".

### M3. Âm bản · D2 · 4'
Mục tiêu: khung nào có kho **sáng**?
Khung: F01, F04, F10, F11, F17 ở âm bản. Cửa sổ sáng thành ô đen. Cần: M1.
Lời giải: F01, F10, F11.
Kiểm: tập bằng nhau. Phân biệt: ô đen có chữ thập 2x2 ở zoom 3x.
Gợi ý: (1) Âm bản đảo sáng-tối. (2) Cửa sổ kho có khung chia ô. (3) Hai khung còn lại có ô đen **không** có chữ thập.
Bẫy: vũng nước trời F04 và vệt ướt F17 thành mảng đen giống cửa sổ.
Rợn 2 xảy ra ở đây.

### M4. Dải thử · D3 · 5'
Mục tiêu: chọn dải phơi in rõ F11.
Khung: F11 âm bản → dương bản, 5 dải 4, 8, 12, 16, 20 giây. Cần: M3.
Lời giải: 12 giây.
Kiểm: bóng đủ chi tiết (shadow ≥ 0.70) và vệt sáng không cháy (clip ≤ 0.15). Chỉ dải 12 đạt cả hai.
Gợi ý: (1) Vùng tối phải còn đọc được. (2) Vùng sáng không được trắng bệch. (3) Dải giữa.
Bẫy: dải 16 "rõ" ở vùng tối nhưng cháy vạch.
Rợn 1 xảy ra ở đây.

### M5. Chồng F10 và F11 · D4 · 8'
Mục tiêu: chồng hai khung, khoanh vệt lệch thật.
Khung: F10, F11 (11 tay lệch dx 0.012, dy −0.008). Cần: M2, M4.
Mốc: cột cửa, thùng giấy, bóng đèn kho (cố định, đúng); ghế, áo dầu vắt lưng ghế (dời được, **bị từ chối**).
Vệt lệch: tháp (đỉnh sáng → đen), chuông (nhoè → đứng), mưa x3 (chéo 12°, đổi mỗi khung).
Lời giải: mốc = {cột cửa, thùng giấy, bóng đèn kho}; vệt thật = đỉnh tháp.
Kiểm: tịnh tiến khớp trong ±0.004 (≈6 px ở 1536). Khoanh đúng `d_thap`. Chuông giải thích được bằng chuông thử 23:30 (M2). Mưa lặp góc 12° mỗi khung.
Gợi ý: (1) Mốc là vật người không dời được. (2) Sau khi khớp, loại vệt giải thích bằng chuông và mưa. (3) Còn một vệt ở đỉnh tháp.
Bẫy: ghế, áo làm mốc; khoanh chuông vì "đổi nhiều".
Cần: lệch tay F11 là tịnh tiến thuần.

### M6. Dấu giày · D3 · 6'
Mục tiêu: chọn dấu đúng trong 4 bản.
Khung: tấm P1-P4 (nhìn từ trên xuống, cùng nền vôi). P1 phải nguyên; P2 phải sứt ngoài-sau (đối xứng P3); P3 trái sứt ngoài-sau; P4 trái sứt trong-sau.
Thẻ chứng: "Tờ 14, đối đế Minh: gót TRÁI sứt". Cần: M1.
Lời giải: P3.
Kiểm: chân + vị trí sứt khớp thẻ.
Gợi ý: (1) Xác định trái hay phải bằng vòm gan bàn chân. (2) Hai dấu là gương của nhau. (3) Sứt ở mép phía ngoài, sau gót.
Bẫy: P2 (đối xứng, sai chân); P4 (đúng chân, sai chỗ).

### M7. Hai số ảnh · D1 · 3'
Mục tiêu: Yên khoanh hai số ảnh cần rửa chung (00:38).
Khung: lưới F02-F09, F04, F17 (thu nhỏ). Cần: M6.
Lời giải: F04, F17.
Kiểm: tập bằng nhau; cả hai chứa vết trái sứt cùng dạng.
Gợi ý: (1) Tìm ảnh có dấu dưới nền. (2) Dấu phải là gót. (3) Hai ảnh trên bậc vôi.
Bẫy: F07 hai vệt bánh tròn nhìn như gót.

### M8. Hai lần in · D3 · 5'
Mục tiêu: trong F17, dấu nào mới hơn?
Khung: F04, F17 chồng theo mốc thước, mép bậc, vết đinh. Cần: M7.
Lời giải: dấu sắc (B), vì mép sắc cắt qua mép tròn (A, cùng dạng với F04).
Kiểm: chồng thấy A trùng F04. Chặn thời gian: lần A trước 20:55, B trước 00:36.
Gợi ý: (1) Dấu nào có trong F04? (2) Cái đè lên mới hơn. (3) Cạnh sắc cắt cạnh tròn.
Bẫy: tưởng dấu to hơn là mới hơn. Ghi chú kết: "chỉ hai lần in cùng một gót".

### M9. Vạch chùm sáng · D3 · 6'
Mục tiêu: đọc vạch ở vùng đỉnh F11.
Khung: F11 + lớp vạch (6 vạch, đều, đứt thẳng). Thẻ chứng: "Sổ máy: motor mất điện quay chậm; vạch thưa và mờ dần". Cần: M4.
Chọn 1 trong 4: A cách đều 15°, đứt đột ngột; B đều 15°, mờ dần rồi tắt; C thưa dần, mờ dần; D đều 20°, đứt đột ngột.
Lời giải: A.
Kiểm: thước góc 15° ±1; bộ đếm 6 vạch; cường độ không đổi đến chỗ cắt.
Gợi ý: (1) Đo góc giữa hai vạch kề. (2) Cạn điện thì vạch thưa và mờ. (3) Ở đây đều và đứt gọn: đèn vẫn quay, chỉ bị chắn.
Bẫy: đo từ đỉnh tháp thay vì tâm lăng kính (lệch góc).

### M10. Thước bóng · D3 · 5'
Mục tiêu: đèn kho có đổi giữa 23:30 và 23:47 không?
Khung: F10, F11. Đo bóng thùng giấy và cột cửa: bóng/cao, góc. Cần: M5.
Chọn 1 trong 4: tắt rồi bật lại; yếu đi; **không đổi**; nguồn khác.
Lời giải: không đổi.
Kiểm: tỉ lệ bóng/cao hai khung chênh ≤ 5%, góc ≤ 3°.
Gợi ý: (1) Bóng đo được ra số. (2) Đo cùng vật ở hai khung. (3) Hai số trùng.
Bẫy: đo bóng ngả theo đèn tay (F04). Liên hệ: Game 1 nói đèn kho và bóng cao chung nguồn.

### M11. Hạt bạc · D2 · 4'
Mục tiêu: chấm sáng ở F12 là gì?
Khung: F12-F16 dưới đèn đỏ. Cần: M4.
Chọn 1 trong 4: đèn xa ngoài biển; vật được chụp; **lỗi phim**; giọt nước.
Lời giải: lỗi phim (lỗ kim).
Kiểm: chấm cùng toạ độ ở 5/5 khung (±0.01); bụi khác vị trí.
Gợi ý: (1) Soi cả 5 khung trắng, không chỉ một. (2) So toạ độ. (3) Vật thật không đứng yên qua 5 lần bấm.
Bẫy: trông như đèn nhỏ. Rợn 3 xảy ra ở đây.

### M12. Phiếu rửa · D2 · 4'
Mục tiêu: chọn kết luận ghi lên phiếu, ghim 4 bằng chứng.
Cần: M2, M5, M8, M9, M10, M11.
A) Cả đảo mất điện đúng lúc đèn tắt. B) Đèn cao tắt do bị che, không do mất điện; chưa rõ lý do che. C) Đèn cao bị che vì có người ký khống. D) Bóng cao hỏng, kho sáng nhờ máy dự phòng.
Lời giải: B.
Kiểm: A sai bởi M9+M10; C quá suy diễn; D sai bởi M10 (kho cùng nguồn).
Gợi ý: (1) Nhìn lại cái đo được ở M9, M10. (2) Một kết luận không được nói quá ảnh. (3) Chọn câu có "chưa rõ".
Bẫy: C hấp dẫn. Hồ Sơ cũng chỉ bác "mất điện", chưa biết lý do che.

Tổng: 4+3+4+5+8+6+3+5+6+5+4+4 = **57 phút**.

## 5. Đồ thị phụ thuộc
```
M1 → M2 → M5 → M10 → M12
M1 → M3 → M4 → M5
          M4 → M9 → M12
          M4 → M11 → M12
M1 → M6 → M7 → M8 → M12
M2 → M12
```
M3 và M6 chơi song song được. M5, M9, M11 mở được ngay sau M4.

## 6. Liên kết 3 game đầu
1. **Hồ Sơ tờ 08** (ảnh đôi chuông/cửa kho) = F10 + F11. M2 lùi 4 phút = phép Kha↔Sương.
2. **Hồ Sơ tờ 14** (gót sứt, đối đế Minh) = M6, M7, M8. Thẻ chứng M6 trích tờ 14.
3. **Hồ Sơ tờ 11** (dải dòng giữ kim 8 qua vết kéo màn) bổ sung M9: vệt quay đều rồi đứt.
4. **Phòng Đèn** hầm máy: kim 8 đứng yên, nguồn kho và bóng cao chung → M10 đo đèn kho không đổi.
5. **Phòng Đèn** thang ngoài: cửa, bậc vôi, chìa để trong ổ = nền F04, F17.
6. **Tín Hiệu Cuối** dải đỏ: cùng độ lệch +4 phút (23:47 → 23:51) = M2; chuông thử 23:30 → 23:34 ở trống hầm.

## 7. Ba khoảnh khắc rợn (không máu)
| # | Cảnh | Kích hoạt | Biến thể yên tĩnh |
|---|---|---|---|
| 1 | Ảnh hiện dần trong khay: đỉnh tháp sáng rồi cháy đen. Tiếng khay nước lắc đều | M4, lần đầu kéo dải thử ≥ 16 giây trên F11 | tắt tiếng, bỏ chuyển động, chỉ đổi sang dải 16 kèm chú thích |
| 2 | Âm bản F11: đỉnh tháp trắng như một con mắt. Về dương bản thì chỉ là nền đen | M3, lần đầu bật âm bản trên F11, zoom ≥ 2x vào đỉnh | không rung, không tiếng; mắt đứng yên, chú thích |
| 3 | F12 trắng. Dưới đèn đỏ lộ một chấm sáng nhỏ, tưởng ánh đèn xa. Qua 5 khung, nó đứng yên ở một chỗ | M11, lần đầu bật đèn đỏ trên F12 | không nhịp tim, chấm không nhấp nháy; chỉ chú thích |

Giảm chuyển động tự bật biến thể yên tĩnh. Không có mặt người rõ, máu, xác.

## 8. Màn kết và hai biến thể
Sau M12 đúng: phiếu rửa ký tên Mộc (ô ký trống một dòng cho người rửa). Cuộn trở về cuộn treo. Người chơi chọn nơi gửi bản in đôi F10 + F11:
- **A. Dán vào biên bản Hồ Sơ (công khai).** Cảnh: bản in 10x15 hai ảnh cạnh nhau, chú thích "Đèn cao che, không mất điện. Chưa rõ vì sao."
- **B. Niêm vào túi khô, giữ riêng.** Cảnh: túi khô trên bàn tối, bản in cùng chú thích.

Cả hai đều không nói Minh ở đâu, không nói ai che, không đổi đêm gốc. Bản in luôn thiếu dòng "ai".

## 9. Dữ liệu máy đọc được
Tệp: `data/game4/frames.json` (schema `game4.frames/1`).

| Khoá | Nghĩa |
|---|---|
| `meta` | `stampOffsetMin`=4, hệ toạ độ chuẩn hoá 0..1 gốc trên-trái, `answerForm` |
| `tools` | mã công cụ |
| `frames[]` | `id, edge, stamp{date,time}, towerTime, kind(key/bg/blank/leader), img, tags` |
| `levels[]` | `id, title, needs[], d, min, frames[], answer, hints[3], traps[]`, riêng màn đầy đủ thêm `pieces/strips/anchors/diffs/plates` |
| `answer` | `type` = order / set / choice / value, `value` ở dạng kiểm được |

Đáp án để dạng thẳng (kiểm được) vì game chạy tĩnh, không có bí mật cần giữ. Nếu muốn băm, `scripts/hash-answers.mjs` sinh `answerHash` lúc build. Không đặt tay.
Toạ độ tạm theo bố cục trong prompt; hiệu chỉnh sau khi gen ảnh, chạy lại test.
Màn đầy đủ: **M1, M4, M5, M6**. Các màn còn lại có khung `answer` + `needs` để test đồ thị và duy nhất.

## 10. Ba mươi ảnh cần gen
Hậu tố chung (mọi prompt, trừ ghi chú): `35mm black-and-white film photograph, deep blue cyan toning, heavy silver grain, soft slight handheld blur, 1999 small Vietnamese island lighthouse, no text, no letters, no numbers, no people, no faces`.
Đường dẫn: `assets/game4/<id>.webp`. Dấu giờ và số cạnh phim vẽ bằng HTML, không nằm trong ảnh.

| id | Kích thước | Vai trò | Prompt (EN, + hậu tố chung) |
|---|---|---|---|
| I01 | 1536x1024 | F01 | Low stone storehouse front at night, wooden door ajar with warm bulb light inside, four-pane window with a cross, wooden chair under the window, cardboard box beside the door, bronze bell under the eave, whitewashed lighthouse tower top lit at upper right, windy, no rain |
| I02 | 1536x1024 | F04 | Wet limewashed stone step lit by a hand lamp, one rounded left-shoe heel print in the lime, taut chain handrail with cloth wrapped around a link, plain wooden ruler with unlabeled ticks lying along the step edge, a bright puddle reflecting sky |
| I03 | 1536x1024 | F10 | Same framing as I01 at night, bell blurred as if ringing, kho bulb glowing in the doorway, tower top lit upper right, diagonal rain streaks about 12 degrees from vertical, box and chair in place, oilskin coat over chair back |
| I04 | 1536x1024 | F11 | Image edit of I03: lantern at tower top completely dark, bell still, keep everything else identical, rain streaks at different positions |
| I05 | 1536x1024 | F17 | Same limewashed step and ruler as I02, no chain in frame, two overlapping left-heel marks: one soft rounded older mark, one sharp-edged newer mark cutting across it, wet sheen patches |
| I06 | 1536x1024 | F02 | Close view of a wooden chair against a storehouse window, plain |
| I07 | 1536x1024 | F03 | Stacked cardboard boxes against a stone wall, plain |
| I08 | 1536x1024 | F05 | Bronze bell housing with a screwed lid on a stone ledge |
| I09 | 1536x1024 | F06 | Close view of a wooden door post of a storehouse, plain stone wall |
| I10 | 1536x1024 | F07 | Wheeled file cart on a stone floor with two round wheel marks on the ground, round marks resembling heel prints |
| I11 | 1536x1024 | F08 | Tin tube on a workbench, small tools, plain |
| I12 | 1536x1024 | F09 | Dark covered corridor under eaves, rain-wet floor, plain |
| I13 | 1536x1024 | F12 | Overexposed near-white frame with fine silver grain, one tiny bright pinhole dot at 62% across 38% down, a few scattered dust specks |
| I14 | 1536x1024 | F13 | Same as I13, pinhole dot at the same position, different dust specks |
| I15 | 1536x1024 | F14 | Same as I13, pinhole dot at the same position, different dust specks |
| I16 | 1536x1024 | F15 | Same as I13, pinhole dot at the same position, different dust specks |
| I17 | 1536x1024 | F16 | Same as I13, pinhole dot at the same position, different dust specks |
| I18 | 1536x1024 | F18-F24 | Unexposed dark film frame, faint edge fog, fine grain |
| I19 | 1024x1024 | M6 P1 | Top-down view of a right-shoe heel and sole print in wet limewash, heel intact |
| I20 | 1024x1024 | M6 P2 | Top-down right-shoe print, heel chipped at the outer rear edge |
| I21 | 1024x1024 | M6 P3 | Top-down left-shoe print, heel chipped at the outer rear edge (mirror of I20) |
| I22 | 1024x1024 | M6 P4 | Top-down left-shoe print, heel chipped at the inner rear edge |
| I23 | 1170x2532 | nền dọc | Small darkroom lit by a single red safelight, trays on a wooden bench, film hanging on a line, dark, no text |
| I24 | 1920x1080 | nền ngang | Same darkroom, wide, red safelight, trays and enlarger |
| I25 | 1536x1024 | mở đầu | Small photo developing shop at a harbour quay in 1999, shutter half closed, dawn after a storm, no sign text |
| I26 | 1536x1024 | kết A | Two 10x15 prints side by side on a clip line, tower lit left, tower dark right, darkroom red light |
| I27 | 1536x1024 | kết B | Sealed dry bag on a dark bench with a few 10x15 prints inside, red light |
| I28 | 1536x1024 | nền M4 | Enlarger head over a tray, paper easel, red light, exposure test strip beside it |
| I29 | 1024x1536 | nền M1 | Developed film roll hanging on a peg with a clip weight, drops falling, red light |
| I30 | 1024x1536 | nền M12 | Blank ruled receipt pad slip, no printing, soft paper texture, red light |

Quy trình: I04 sinh bằng sửa ảnh từ I03 (giữ hình học). I13-I17 giữ chấm ở cùng vị trí bằng prompt, kiểm bằng test; nếu lệch, dời chấm bằng ghép lớp.

## 11. Kế hoạch dựng
| Phần | Cỡ | Ghi chú |
|---|---|---|
| Schema + loader + test đồ thị | S | `frames.json`, vitest |
| Cuộn kéo ngang + Dấu in | M | cảm ứng và phím |
| Zoom hạt bạc | M | lớp hạt, 8x |
| Âm bản, đèn đỏ | S | CSS filter |
| Chồng khung, tịnh tiến, khoanh | L | hit-test, dung sai ±0.004 |
| Dải thử | M | 5 dải, bảng shadow/clip |
| Thước bóng, thước góc, bộ đếm | M | kéo 2 đầu |
| Chọn dấu giày, lưới ảnh | S | |
| Gợi ý 3 bậc, lưu tiến độ | S | `localStorage` |
| Rợn x3 + biến thể yên tĩnh | M | âm thanh, giảm chuyển động |
| Màn kết A/B | S | |
| Gen 30 ảnh + manifest | M | cx/gpt-6-sol-image |
| Test tự động, bằng chứng | L | xem mục 12 |

## 12. Tiêu chí nghiệm thu (đo được)
1. Mỗi màn: script liệt kê toàn bộ ứng viên đáp án, đúng **1** ứng viên pass.
2. 5 khung key: `dấu in − 4 phút = towerTime` (test 5/5).
3. Đồ thị M1..M12 không vòng; M12 cần M2, M5, M8, M9, M10, M11.
4. Tổng `min` trong [45, 70]; hiện 57.
5. Playtest 3 người: trung vị 45-70 phút.
6. 390x844 và 1366x768: ảnh chụp đủ 12 màn; mọi nút ≥ 44 px (đo bằng script).
7. WCAG AA: `axe` không lỗi serious. Có giảm chuyển động.
8. Ảnh: 30 ảnh đủ, mỗi ảnh ≤ 400 KB, tổng ≤ 6 MB; OCR 0 ký tự; không mặt rõ.
9. I13-I17: chấm cùng toạ độ ±0.01 ở 5/5.
10. Lưu tiến độ: tải lại tiếp tục đúng màn; nút xoá sạch khoá.
11. Khớp bible: test quét `frames.json` không chứa giờ khác tập {20:34, 20:55, 23:30, 23:47, 00:36} cho khung key; ghi chú không chứa "Minh vô can", "thi thể", "chết".
12. Cả hai kết A/B chạy được; cả hai có cùng câu "Chưa rõ vì sao."
