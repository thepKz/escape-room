# Kiểm ảnh vòng 13 · Hồ sơ, phòng rửa, hải đồ

Mốc đối chiếu: `4c70d79`. Kiểm ảnh **trước** khi bật hiệu ứng. Dấu “Làm lại” là lỗi thấy trên tờ xem; các hàng còn lại là tiêu chí nghiệm thu, không phải xác nhận tất cả đã đạt. Phóng bản gốc để duyệt nét, đếm đũa, kiểm vết cắt và tọa độ. Ảnh minh họa không thay thế biên bản, thước, bản can hoặc dữ liệu đo.

## Xuất tờ xem và tách prompt

```powershell
node scripts/art-qa-sheet.mjs
node scripts/art-qa-sheet.mjs g1-dem g4-kho g4-got g4-hat g5-den
node scripts/art-qa-sheet.mjs --stage g1-photo-mess-table g4-I32
```

Chạy từ gốc repo. Chín tờ JPG trong `docs/astra2/art-qa/`, không cắt ảnh, nhãn ID nằm ngoài khung. Mỗi nhóm là `qaGroup` trong `assets-src/manifest.d/lane2-extra.json`. 69 ID hiện hữu có `force: true`, thêm một bản dẫn xuất tại chỗ. Không đưa ảnh tạm vào bản phát hành.

**Không chạy trực tiếp regex ID trùng ở gốc.** `scripts/gen-image.mjs` nối các manifest, chưa chọn theo `force`; prompt cũ có thể ghi đè prompt mới và tính phí hai lần. `--stage` chỉ chép bộ sinh và lập manifest riêng đúng các ID yêu cầu, không gọi mạng. Sau khi chọn ảnh sai, người phụ trách có `IMG_KEY` chạy riêng:

```powershell
$env:REAL='1'
node docs/astra2/art-qa/stage/scripts/gen-image.mjs
```

Kiểm từng đầu ra trong `docs/astra2/art-qa/stage/public/img/` trước khi thay ảnh thật rồi xuất lại tờ xem. `realKind` bỏ qua `g5-tower`, `g5-tool-clock`, `g5-tool-sight`; nếu cần, tách riêng ba ID này, bỏ `REAL` và truyền ID tường minh cho bản sao bộ sinh. Không giao chữ, số cạnh, giờ, mã hay tọa độ đo cho mô hình ảnh. Prompt là mục tiêu, không đảm bảo đúng số. Với cặp khóa góc, **sửa cùng một ảnh gốc** thay vì sinh hai cảnh độc lập. Chỉ chấp nhận khi vẫn có đúng một lời giải.

## Game 1 · `g1-dem`, `g1-dau`

Nguồn: `data/game1/cases/{lam-dao,bac-tay}/{board,case}.json`. D là Lam Đảo, B là Bắc Tây. Ảnh trên bàn và ảnh in kèm không tự sinh chứng cứ. Đặc biệt D02.a ghi sáu người trực, D02.b ghi ba người đi tàu; **không** đổi thành bảy hoặc năm theo đạo cụ.

| ID | Phải thấy, vị trí và đối chứng | Phụ thuộc |
|---|---|---|
| `g1-photo-boat-deck` | Bốn người lộ rõ quanh tời, người thứ năm khuất sau cột giữa, không người thứ sáu. Thấy đủ 4 + 1. | Nền Bắc Tây, cảnh F2; không phải số người B1 |
| `g1-photo-mess-table` | **Làm lại: chỉ thấy sáu bát.** Bảy bát riêng (3 + 3 + 1), cạnh mỗi bát đúng một đôi đũa, tổng 14 chiếc. | D02, bản in kèm |
| `g1-photo-fuel-store` | Bốn phuy xanh thành hàng, hai vòng sạch rỗng không chồng ở nền trước hoặc cạnh hàng. Kiểm mép vòng sát khung. | D06, minh họa F1 |
| `g1-photo-hook-a` | Một móc sắt, một áo mưa vàng; cửa và đèn dầu đứng yên. | D04, minh họa F1 |
| `g1-photo-hook-b` | Cùng nền A, bỏ đúng áo, giữ móc trống và đèn. Bản so trên tờ xem, không phải ảnh đã phát hành. | `docs/01-master-plan.md` mục 9: dẫn xuất, không sinh; chưa gắn điểm D04 |
| `g1-photo-boots-rack` | Hai ủng đen, trái dính bùn đỏ, phải sạch. | D01, đối chiếu F5 |
| `g1-photo-boat-bow` | Hai mắt sơn hai bên mũi, chỉ mắt trái bị quệt. Không thêm đốm sáng. | D12; B14.a/b, B4: bảy cột và vệt 3 sang 6 thuộc bản dập, không phải mắt thuyền |
| `g1-photo-wharf` | Một tàu buộc bên bậc bến, không người. | D13, F5 |
| `g1-anh-tau-ca` | Một tàu ở bến, dấu sơn trắng nhạt ở mạn; không nhận dạng người từ ảnh. | D02.b, F2 |
| `g1-anh-kho` | Cửa kho sáng thấp, sau song, đỉnh tháp đen không đốm. Cửa ở khoảng (43%,60%); kiểm lại vị trí bóng sau mỗi lần thay. | D08.b, F3, ảnh 23:51 đỏ; D08.a là lần thử 23:34 |
| `g1-anh-thap` | Một đỉnh tháp tối trong mưa, không tia quét. | Bìa Lam Đảo, đối chiếu D08.b |
| `g1-photo-boot-print` | **Làm lại:** 20:59, chỉ một gót tròn trên vôi ở ngưỡng; bậc dưới sạch, chưa kẻ phấn. Hiện rõ cả đế bùn. | D14.b, F5, M7/F04 |
| `g1-anh-vet-giay` | **Làm lại:** 00:40, mũi xuống đè phấn, thước bên cạnh, không dấu ngược. Xoay mũi lên: gót trái sứt bán nguyệt ngoài sau, đinh 2 thấp hơn 1. Ảnh hiện quay mũi lên, thiếu vạch. | D14.a, F5, M6/P3, M8/F17 |
| `g1-photo-shore-night` | **Làm lại:** đúng một chấm trắng thấp ở phao, ngọn cao tắt; ảnh hiện chủ yếu lan can. Không lấy đốm này làm người. | B11.a, B2/B3; D07 minh họa ghềnh |
| `g1-photo-lamp-door` | Một cửa sắt, then phía trong, sau là thang hẹp. | D11, F2/F3 |
| `g1-photo-generator` | Một máy phát, đồng hồ nhiên liệu và một bóng trần; không cháy hay tắt điện toàn đảo. | D05, F3 |
| `g1-photo-dusk-sky` | Một tháp trắng trên đảo lúc chiều, mây vảy cá. | D01, ảnh bối cảnh |

Tờ `g1-dem` dựng B từ dải ván hai bên áo của A bằng `sharp`, chỉ áp dụng đúng bản A đã khoanh. Nếu hàm băm đổi, script cảnh báo và bỏ bản so B; cần khoanh lại, không tái dùng mặt nạ cũ. Không có ID gốc B trong manifest nên không gửi yêu cầu sinh riêng.

## Game 4 · `g4-kho`, `g4-got`, `g4-cuon`, `g4-hat`, `g4-phong`

Nguồn: `data/game4/frames.json` (`frames`, `levels`, `plates`), `shore.json`, `src/game4/negative.js`, `ui.js`. Tọa độ phần trăm từ góc trên trái, trước dịch khung. Không đồng nhất số F với số I. Tất cả ảnh gốc không người, không chữ/số cạnh in chết. M1/M2: cạnh 1, 4, 10, 11, 17 và dấu 20:38, 20:59, 23:34, 23:51 ngày 14, 00:40 ngày 15 do giao diện in; riêng PB ngược đọc 01. F02–03, F05–09 nhòe giờ. C2/C3/C8 dùng lỗ, mép, dấu trên lớp bài, không đếm hạt ảnh nền.

| ID | Điều kiện | Khung, màn |
|---|---|---|
| `g4-I01` | **Căn lại:** hiện cửa sổ bên phải. Cần cửa sáng bốn ô tại (26,43), bóng đèn (54,39), tháp sáng (76,9), chuông đứng, chưa mưa. | F01 M1–3; nền đăng ký F10/F11 |
| `g4-I03` | **Làm lại:** kho và tháp sáng, chuông nhòe, mưa xiên 12°, đủ bốn ô. | F10 M1–3, C1 |
| `g4-I31` | Bản in I03. Một ghế, áo dầu, cột (52,61), thùng buộc (76,81), đèn kho; tháp sáng. | F10 M4–5/M10/M12 |
| `g4-I04` | **Làm lại:** giữ kho sáng bốn ô, chỉ tháp tắt; chuông đứng, mưa đổi. | F11 M1–5, C4 |
| `g4-I32` | **Làm lại:** không đổi góc I31; hiện mất thùng, cửa khác hẳn. Giữ hai bóng cột/thùng, không vẽ thêm tia. | F11 M5/M9/M10/M12 |
| `g4-I26` | Hai ảnh kẹp: tháp sáng trái, tối phải, cửa thấp sáng cả hai. | C3, đối chứng F10/F11 |
| `g4-I02` | Một gót mờ tròn (36,54), thước (19,84), đinh (74,66), một mắt xích quấn khăn, bậc vôi. Kiểm lại thước và đinh. | F04 M1–3/M6–8, C7 |
| `g4-I05` | Hai gót trái chồng, mép sắc sau cắt mép tròn, không còn xích trong khung. | F17 M1–3/M6–8, C9 |
| `g4-I33` | **Làm lại:** bỏ giày thật. Giữ gót I02, thêm gót sắc (47,55) cắt mép cũ, cùng thước và đinh. Không suy số người. | F17 M8 |
| `g4-I06` | Một ghế dưới cửa, không vết gót. | F02 M7 |
| `g4-I07` | Các thùng giấy sát tường, không bậc vôi. | F03 M7 |
| `g4-I08` | Một hộp chuông có nắp bắt vít, không gót. | F05 M7 |
| `g4-I09` | Một cột cửa kho, không thước và gót. | F06 M7 |
| `g4-I10` | Một xe hồ sơ, đúng hai vệt bánh tròn, không hoa đế hay gót. | F07 M7, nhiễu |
| `g4-I11` | Một ống thiếc trên bàn, không gót. | F08 M7 |
| `g4-I12` | Hành lang ướt trống, không gót. | F09 M7 |
| `g4-I13` | Trắng, lỗ (62,38), bụi (12,31) và (78,19). | F12 M11, nền C5 |
| `g4-I14` | Trắng, lỗ (62,38), bụi (20,31) và (78,33). | F13 M11, nền C6 |
| `g4-I15` | Trắng, lỗ (62,38), bụi (28,31) và (78,47). | F14 M11 |
| `g4-I16` | Trắng, lỗ (62,38), bụi (36,31) và (78,61). | F15 M11 |
| `g4-I17` | Trắng, lỗ (62,38), bụi (44,31) và (78,75). | F16 M11 |
| `g4-I18` | Đuôi phim đen trống, không cảnh hoặc chấm sáng giả. | F18–24, không phải F12–16 |
| `g4-I19` | Một đế phải mũi lên, gót nguyên. | M6 P1 |
| `g4-I20` | Một đế phải mũi lên, sứt ngoài sau bên phải ảnh. **Xoay lại.** | M6 P2 |
| `g4-I21` | Một đế trái mũi lên, sứt ngoài sau bên trái ảnh. Chỉ bản này khớp D14. | M6 P3 |
| `g4-I22` | Một đế trái mũi lên, sứt trong sau bên phải ảnh. **Xoay lại.** | M6 P4 |
| `g4-I23` | Một đèn an toàn đỏ, khay và dây phim. | M1 nền |
| `g4-I24` | Một đèn đỏ, máy phóng và khay. | M2 nền |
| `g4-I25` | Một hiệu ảnh, cửa cuốn nửa chừng; không in sẵn cạnh. | C2/C10 |
| `g4-I27` | Một túi kín có ảnh, không giờ in. | C8 |
| `g4-I28` | Máy phóng, khay và một dải thử; không số giây. | M4/M5 |
| `g4-I29` | Một cuộn treo với kẹp, không số đếm giả. | M3/M7/M11 |
| `g4-I30` | Một phiếu kẻ dòng chưa ký, không tên người. | M12 |

**Ưu tiên cao:** I14–17 hiện có bàn, ghế, tivi thay vì phim trắng. Cần kiểm riêng lớp hạt bạc tại cùng mức phóng, chỉ một lỗ sáng bất động, hai bụi mờ di chuyển; không nhận vệt hù ở mép là lỗ thứ hai. M5 dùng ba mốc cố định, không ghế/áo. M8 chỉ hai lần in. M9 kiểm lớp sáu tia cách 15° đứt gọn. M10 hai bóng sai khác tối đa 5% và 3°. Không vẽ lặp các lớp đo lên bản nền.

## Game 5 · `g5-den`, `g5-ban`

Nguồn `data/game5/charts.json` (`levels`, `moments`, `charts`); giờ, cự ly, mực nước, điểm, nhịp lấy từ dụng cụ và hải đồ, không đọc số sinh trong ảnh. `offshore.json` dùng bảng số và lớp vẽ, không lấy tọa độ từ ảnh trạm.

| ID | Điều kiện | Màn |
|---|---|---|
| `g5-l01-table` | Một thước song song hai thanh, một compa; hoa gió hai vòng trên bản vẽ. | G5-01 |
| `g5-l02-compass` | Một la bàn tàu cạnh sổ, không thêm đồng hồ. | G5-02 |
| `g5-l03-clocks` | Hai đồng hồ, bên đỏ nhanh 4 phút (23:43 và 23:47). **Kiểm kim, chưa thấy đúng giờ.** | G5-03 |
| `g5-tool-clock` | Một mặt lớn, một mặt đỏ phụ nhanh 4 phút. | G5-03 công cụ |
| `g5-l04-twodots` | Hai chấm trắng, tháp trên, phao dưới, thẳng hàng. | G5-04 |
| `g5-tool-sight` | Hai điểm gần trùng trên một đường ngắm, không điểm thứ ba. | G5-04 công cụ |
| `g5-l05-tide` | Một thước nước ở bậc, không thêm trị số. | G5-05 |
| `g5-l06-fishing` | Đúng hai đèn trước mũi tàu, cao và thấp; kiểm lại trục dọc. | G5-06 |
| `g5-l07-shutter` | Một màn sắt che ngọn cao, không tia quét. **Kiểm chấm còn trên tháp.** | G5-07 |
| `g5-l08-lowlight` | Một đèn thấp trên bậc, đỉnh tắt; không dùng sáu đèn để diễn tả nhịp. | G5-08 |
| `g5-l09-skiff` | Một thuyền nhỏ, một người chèo, một đèn tay; chưa lên tàu. | G5-09 |
| `g5-l10-cove` | Một đốm xa sát mặt biển ở cửa vũng, không cụm đèn. | G5-10 |
| `g5-l11-teeth` | Năm răng đá phân biệt, chỉ R1 đủ sâu. Kiểm lại đầu đá chìm. | G5-11 |
| `g5-l12-sheet` | Một phiếu ghim, tuyến tránh đá, không tạo tuyến thứ hai. | G5-12 |
| `g5-moment-1` | Cặp trắng thẳng hàng, điểm cao lịm trước, thấp còn. Hiện chỉ rõ một điểm. | `shutter` G5-07 |
| `g5-moment-2` | **Làm lại:** một đèn thấp ở bậc thay màn hình phản flash. Nhịp 3–1–2 do dụng cụ. | `signal` G5-08 |
| `g5-moment-3` | Một điểm đơn ngoài vũng; kiểm độ rõ ở kích thước nhỏ. Không phải bốn đèn. | `fourth` G5-10 |
| `g5-depot-light` | Một bóng kho sáng liên tục, không tắt cùng tháp. | Công cụ định vị |
| `g5-tower` | Tháp tối, không tia; ảnh dự phòng, không phải lớp đo. | Đối chiếu G5-07 |
| `g5-end-chart` | **Làm lại:** bỏ tuyến in sẵn; lớp SVG cuối ván mới vẽ sáu điểm và chặng nan S–M. | Báo cáo G5-12 |
