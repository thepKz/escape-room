# 01 - Nghệ thuật trinh thám cho "Hồ Sơ Lam Đảo" (chuyên gia trinh thám)

Phạm vi: game 1 (bàn điều tra) là chính; game 2 và 3 dùng lại luật 1-6 và kho manh mối ở mục 3 khi cần.
Mọi tên, ngày, số liệu trong tài liệu này là VÍ DỤ MINH HOẠ để đội dựng hình dung. Đáp án vụ án chốt ở tài liệu kịch bản; nếu lệch thì sửa ví dụ, giữ nguyên luật.
Ghi chú nguồn: các luật cổ điển (Knox 1929, Van Dine 1928, "thách thức độc giả" của Ellery Queen) trích theo hiểu biết chung về thể loại, đội nên đối chiếu lại bản gốc khi viết tài liệu công khai.

---

## 0. Học được gì từ các trường phái (đọc 3 phút)

| Nguồn | Điều đáng lấy | Điều KHÔNG lấy |
|---|---|---|
| Knox "Decalogue" (1929) | Thủ phạm phải xuất hiện sớm; không "trực giác may mắn"; mọi manh mối phải đưa cho người đọc | Cấm "người Trung Hoa" (phân biệt chủng tộc thời đó), bỏ |
| Van Dine "20 luật" (1928) | Người chơi và thám tử có cơ hội ngang nhau; không thủ phạm là kẻ hầu/lính canh vô danh; không để thủ phạm là người chưa từng bị nghi; không đoạn văn mô tả dài dòng | Luật "không có chuyện tình" (ta cần cảm xúc) |
| Christie | "Ba lời nói dối": ai cũng nói dối một điều, nhưng không phải điều ta tưởng; manh mối giấu giữa ánh sáng ban ngày (văn phong, một chữ dùng sai); thủ phạm hợp lý về động cơ nhỏ, không phải động cơ kịch | Thủ đoạn dựa vào hiểu biết hiếm (độc dược lạ) |
| Conan Doyle | Phép loại trừ có thể kể lại từng bước; quan sát chi tiết vật chất (bụi, bùn, vết mài); "con chó không sủa" = manh mối là cái VẮNG MẶT | Thám tử biết hết rồi mới "phô diễn", người chơi chỉ xem |
| Higashino (Yukawa, "Phía sau nghi can X") | Câu hỏi đúng không phải "ai" mà "vì sao chứng cứ hoàn hảo đến thế"; thủ phạm thông minh dựng bằng chứng ngoại phạm từ trước | Bi kịch xin thương cảm bằng cách che lỗi logic |
| Honkaku Nhật (Ayatsuji, Shimada, Ellery Queen ảnh hưởng) | "Thách thức độc giả": ngay trước kết luận, game tuyên bố "mọi dữ kiện đã có đủ"; câu đố dựng như bài toán | Cơ quan kiến trúc phi thực tế |
| Thế Lữ (Lê Phong, thập niên 1930) | Không khí rùng rợn nhưng lời giải duy lý; phóng viên làm thám tử, tức là đi hỏi, đi đọc báo, đi nghe | Thám tử thiên tài nói quá nhiều |
| Phạm Cao Củng (Kỳ Phát) | Tình tiết phức tạp nhưng giải thích bằng suy luận từng lớp; bối cảnh xã hội Bắc Kỳ cụ thể | Đoạn giải thích cuối quá dài |
| Phóng sự điều tra Việt (Vũ Trọng Phụng và phóng sự báo chí các thời kỳ) | Chi tiết đời sống thật làm nên độ tin: giá cả, tiếng lóng, thủ tục hành chính, ngôn ngữ cán bộ | Giọng giáo huấn |
| Truyện hình sự Việt (thể loại hồ sơ công an, báo an ninh) | Văn phong biên bản: "Hỏi - Đáp", "Tôi xin cam đoan lời khai trên là đúng sự thật", đóng dấu, ký từng trang | Kết thúc đạo đức giả; kể thủ phạm bị bắt là xong |

Điểm khác biệt của mình: bàn tài liệu thật, tự đối chiếu, người chơi ĐẶT CHỒNG hai giấy tờ để thấy mâu thuẫn. Không có nhân vật thám tử nói hộ.

---

## 1. Mười hai luật áp dụng cho game hồ sơ này

Mỗi luật có: nội dung, cách kiểm tra bằng máy hoặc bằng người, ví dụ.

**Luật 1. Mọi kết luận trọng điểm phải suy ra được từ tài liệu đã có trên bàn.**
Không kiến thức ngoài đời quá phổ thông (hơn mức "học sinh cấp 3 ở Việt Nam đoán được") và không đọc ý tác giả.
Kiểm tra: mỗi trọng điểm có danh sách `evidence_required` (2-4 id tài liệu/chi tiết). Test tự động: nếu mở khoá hết tài liệu liệt kê mà vẫn không dựng được đáp án từ danh sách này thì fail.
Ví dụ: kết luận "đèn tắt 23:47 do tay người, không do mất điện" cần (a) sổ ghi máy phát điện chạy liên tục đến 00:30, (b) biên bản ghi công tắc ở vị trí OFF.

**Luật 2. Thủ phạm phải xuất hiện trong 5 tài liệu đầu (tối thiểu 3 lần) và có lời khai riêng.**
Không kẻ mới xuất hiện ở đoạn kết, không "nhân vật phụ chưa ai nhắc". (Knox 1 + Van Dine.)
Kiểm tra: đếm số lần tên/vai xuất hiện theo thứ tự mở tài liệu mặc định; ngưỡng >= 3 lần trước mốc 40% tiến độ.

**Luật 3. Không siêu nhiên, không bệnh lý ngoại lệ, không thủ đoạn cần chuyên môn hiếm.**
Nỗi sợ đến từ sương, sóng biển, tiếng còi tàu, tin đồn "ma đèn" của dân chài, và chính sự dối trá. Mọi tiếng động/hiện tượng phải có lời giải vật lý ghi trong hồ sơ (ví dụ: "tiếng gõ vọng từ ống thông gió" = thùng dầu rỗng đập gió).
Kiểm tra: mỗi cảnh rùng rợn gắn cờ `rational_explanation_doc` trỏ về một tài liệu hoặc câu hỏi trọng điểm.

**Luật 4. "Ba lời nói dối": mỗi người khai có tối đa 3 điều sai, và ĐÚNG 1 trong 3 là cái bẫy chính.**
Phân loại: (a) nói dối để bảo vệ bản thân (ngoại phạm ảo), (b) nói dối để bảo vệ người khác (tình thương, nợ ân), (c) nói dối vì nhớ sai/nghe nhầm (không ác ý). Người chơi phải phân biệt được 3 loại; kết luận sai nếu lẫn (c) với (a).
Kiểm tra: bảng `lie_matrix` 5 người x tối đa 3 lời; mỗi lời có `refuted_by` (id tài liệu) và `motive_type`.

**Luật 5. Mỗi mâu thuẫn phải bị bác bằng ít nhất HAI nguồn độc lập; không bao giờ chỉ bằng trực giác.**
Một nguồn = có thể đáng ngờ. Hai nguồn khác loại (ví dụ giờ trong sổ + dấu mộc bưu điện) mới "đóng đinh".
Kiểm tra: mỗi `lie` có `refuted_by.length >= 2`, loại tài liệu khác nhau.

**Luật 6. Chứng cứ nhiễu có chủ đích, không ngẫu nhiên: tỷ lệ 1 thật : 1,2 nhiễu.**
Nhiễu hay: tài liệu đáng ngờ nhưng vô can (tờ hoá đơn rượu lậu của phụ gác, không liên quan vụ án nhưng liên quan bí mật riêng). Mỗi nhiễu phải có lời giải ở một tài liệu khác để người chơi "xoá nghi" được. Không có nhiễu "treo vĩnh viễn".
Kiểm tra: danh sách `red_herring` có `cleared_by` khác rỗng.

**Luật 7. Công bằng về thời điểm: không manh mối nào chỉ lộ sau khi người chơi đã phải chọn kết luận phụ thuộc vào nó.**
Dùng đồ thị mở khoá: tài liệu B (khoá bằng UV) phải lộ trước hoặc cùng lúc câu hỏi cần B. Nếu cần "đọc chồng" thì công cụ đã mở trước câu hỏi đó.
Kiểm tra: duyệt đồ thị phụ thuộc, test mô phỏng "người chơi hoàn hảo" mở dần và trả lời đúng; mọi câu phải đủ dữ liệu ở thời điểm nó xuất hiện.

**Luật 8. Mỗi chi tiết quyết định xuất hiện ÍT NHẤT 2 lần theo hai dạng khác nhau (lộ thẳng + ngầm).**
Ví dụ: lần đầu "chiếc ủng cao su số 42 trong kho" (dòng biên bản), lần sau "vết bùn đỏ bazan đế gân chữ V" trong ảnh. Người chơi tinh mắt bắt ở lần 1, người chậm vẫn còn lần 2.
Kiểm tra: `clue.occurrences >= 2`, hai `form` khác nhau.

**Luật 9. Phần thưởng cho quan sát, không cho kiên nhẫn đơn thuần.**
Tránh "rà từng pixel". Mọi vùng ẩn (UV, kính lúp) đều được gợi hình ngầm: vết nhoè mực lệch, nếp gấp, chênh sáng, lỗi chính tả có chủ ý. Một người chơi đọc kỹ phải THẤY lý do để bật công cụ, không phải bật hết lên cho có.
Kiểm tra: mỗi vùng ẩn có `cue` (dấu hiệu có thể thấy bằng mắt thường, độ tương phản >= 3:1 với nền).

**Luật 10. Lời giải duy nhất, và phải đủ chặt để loại các giả thuyết hợp lý khác.**
Với mỗi trọng điểm, liệt kê 2-3 giả thuyết đối thủ và chỉ ra tài liệu bác chúng. Đáp án chỉ chấm ĐÚNG khi người chơi nối ĐỦ bằng chứng chính (không chấm bằng gõ chữ).
Kiểm tra: bảng `alt_hypotheses`; viết test tìm tổ hợp đáp án khác cũng khớp mọi bằng chứng (nếu có thì lỗi).

**Luật 11. Cảm xúc dựa trên con người, máu nhẹ có kiểm soát.**
Nỗi sợ = cô đơn, phản bội, mặc cảm, nợ ân nghĩa, nỗi sợ làm liên luỵ gia đình. Không mô tả thi thể, không cảnh tra tấn. "Đáng sợ" nằm ở khoảng lặng giữa hai dòng khai.
Chỉ dùng vệt máu nhỏ trên vật chứng giúp kiểm tra một lập luận. Không chụp thương tích, không có thi thể hay cảnh giết người. Minh sống. Đặt `blood: true`, báo trước, mặc định làm dịu. Lời mô tả phải đủ để suy luận khi bỏ màu.

**Luật 12. Người chơi chịu trách nhiệm kết luận; game không nói hộ.**
Không có "thám tử NPC" giải thích; chỉ có phần "Biên bản kết luận của bạn" được game kiểm chứng. Sau cùng mới có tài liệu "Báo cáo bổ sung" (đóng vai hồ sơ chính thức) đối chiếu từng bước với suy luận của người chơi, giải thích vì sao mỗi lời nói dối xảy ra.
Kiểm tra: màn kết có đủ 5 phần: kết luận đúng/sai theo từng trọng điểm; chuỗi bằng chứng; ba lời nói dối của từng người; thứ người chơi bỏ sót (nếu có); câu chuyện thật.

---

## 2. Mẫu kết cấu vụ án 5 trọng điểm

Đây là khung dùng chung cho Lam Đảo. Thời lượng: 60-90 phút. Mỗi trọng điểm mất 8-18 phút, có "nhịp thở" giữa hai trọng điểm (đọc tài liệu mới, không có câu hỏi).

### 2.1 Bộ khung

| Trọng điểm | Vai trò dramatic | Câu hỏi mẫu | Dạng đáp án | Chốt bằng |
|---|---|---|---|---|
| T1. Đêm ấy xảy ra gì? | Dựng dòng thời gian gốc | "Đèn tắt lúc mấy giờ, và có ai thấy?" | Chọn giờ + nối 2 chứng cứ | Sổ đèn + điện báo + lời khai 1 |
| T2. Ai nói thật? | Phơi bày lời nói dối đầu tiên | "Lời khai nào mâu thuẫn với giấy tờ?" | Chọn 1 trong 5 + 2 bằng chứng | So khớp giờ và dấu mộc |
| T3. Vì sao họ phải nói dối? | Động cơ nhân văn | "Ba người cùng giấu một thứ. Là gì?" | Chọn vật + mối quan hệ | Hoá đơn + ảnh + văn phong |
| T4. Chuyện gì đã làm đèn tắt? | Cơ chế vật chất | "Ai/chuyện gì khiến công tắc OFF?" | Chọn cơ chế + người | Sổ máy phát + biên bản hiện trường |
| T5. Minh ở đâu, và ai biết? | Đảo ngược cuối | "Tạ Quang Minh còn ở đâu, và ai giữ bí mật?" | Chọn 1 kịch bản trong 4 | Tổng hợp toàn bộ |

### 2.2 Nhịp độ (tổng 75 phút ví dụ)
- 0-8': mở bàn, đọc 4 tài liệu đầu (biên bản, sổ đèn, 2 lời khai). Công cụ mở dần: kính lúp ở phút 3.
- 8-18': T1. Mở 3 tài liệu mới (điện báo, ảnh, lời khai 3).
- 18-30': T2. Mở đèn UV ở phút 20 (một lần "ồ"). Có 1 lời khai bị phát giác, người chơi chưa biết vì sao (để T3).
- 30-45': T3. Mở 3 tài liệu cuối (hoá đơn, 2 tài liệu đời tư). Đỉnh cảm xúc nhẹ: lộ ra "bí mật đáng thương".
- 45-60': T4. Cần quay lại tài liệu đầu đọc lại bằng mắt khác (kinh nghiệm "tài liệu cũ nói điều mới").
- 60-75': T5. Bản kết luận, thách thức độc giả, rồi báo cáo bổ sung.

### 2.3 Ba tầng sự thật (dùng cho cả viết và kiểm)
1. **Tầng "lời khai"**: điều 5 người nói. (Có dối.)
2. **Tầng "giấy tờ"**: điều tài liệu cho thấy. (Có sai sót vô tình.)
3. **Tầng "sự thật"**: điều xảy ra. Phải khớp được từng chi tiết với tầng 2, và giải thích được từng điều ở tầng 1.
Tài liệu thiết kế phải có một "bản đồ thật" (timeline phút từng phút từ 18:00 đến 02:00) đối chiếu 3 tầng này. Không viết tài liệu trước khi bản đồ thật xong.

### 2.4 Quy tắc 5 trọng điểm
- Không trọng điểm nào chỉ cần MỘT tài liệu.
- Mỗi trọng điểm sau dùng ít nhất 1 kết quả của trọng điểm trước (chuỗi suy luận), nhưng sai ở trọng điểm trước không "khoá cứng" (xem luật 7: cho phép chơi tiếp, điểm tụt, kết luận chốt đính chính).
- Câu hỏi trọng điểm không lộ đáp án trong câu chữ. Cấm câu "Rõ ràng X đã làm gì?".
- Gợi ý 3 bậc: (1) nhắc đọc lại tài liệu nào, (2) chỉ chi tiết cụ thể (không nói kết quả), (3) gần như cho đáp án nhưng vẫn bắt người chơi tự nối.

---

## 3. Thư viện 20 kiểu manh mối kiểm chứng được trên tài liệu giấy

Mỗi kiểu: cách kiểm chứng ngay trên màn hình (thao tác game) - ví dụ Lam Đảo - lưu ý công bằng.
Ký hiệu độ khó: D1 (mọi người thấy), D2 (cần đọc kỹ), D3 (cần đặt chồng/đo), D4 (cần suy luận 2 bước).

**A. Thời gian**
1. **Mâu thuẫn giờ trực tiếp** (D1). Hai lời khai nêu giờ khác nhau. Ví dụ: A khai "23:30 tôi còn ở nhà bếp", sổ đèn ghi "23:34 A lên đèn nhờ giữ cầu thang". Người chơi gạch 2 dòng, nối.
2. **Giờ ngầm (suy tính)** (D3). Giờ không ghi nhưng suy ra từ thời lượng: "đun sôi ấm nước chừng 20 phút" + giờ cuối cùng nhìn đồng hồ. Phải có đủ hai dữ kiện trong hồ sơ.
3. **Đồng hồ sai** (D4). Một đồng hồ chạy chậm 6 phút (ghi trong nhật ký bảo trì). Ai tin đồng hồ đó thì lệch. Phải có chú thích "đồng hồ phòng máy sai" ở chỗ khác.
4. **Giờ múi/thể thức** (D3). 1999 ghi "23g47" kiểu Pháp, khác "23:47"; hoặc dùng giờ 12 kiểu "11 giờ tối". Dễ bẫy: phải ghi thống nhất trong hồ sơ; không bẫy chữ.
5. **Thứ - ngày** (D2). 14/11/1999 là CHỦ NHẬT. Điện báo "gửi từ bưu điện huyện" mà ngày CN đóng cửa theo dấu mộc nhập thông tin "Nghỉ CN" ở tờ niêm yết. Mâu thuẫn dùng một sự thật phổ biến, kiểm bằng lịch trong game (có tờ lịch treo tường).

**B. Chữ viết và văn phong**
6. **Chữ viết cùng tay khác tên** (D3). Hai tài liệu "của hai người" viết chữ cùng tay (dấu "ă" cuộn đuôi, chữ "đ" gạch ngang quá dài). Công cụ: ghép hai ảnh cạnh nhau, kính lúp.
7. **Chữ sửa đè** (D2). Số "3" sửa thành "8" (vết mực đè, nét bút thứ hai khác độ đậm). Soi bằng kính lúp.
8. **Thói quen ngôn ngữ** (D2). Một người luôn viết "độ chừng", người kia "khoảng". Tài liệu "của người này" chứa "độ chừng" thì nghi ai soạn thật. Phải có >= 4 mẫu văn phong hai phía.
9. **Vùng miền/xưng hô** (D2). "Má/ba" (Nam) vs "mẹ/bố" (Bắc) vs "bầm" (xưa). Bắt người chơi nhận ra ai không thuộc nhóm họ nhận. Cẩn thận, chỉ dùng khi gắn với tiểu sử đã có trong hồ sơ.
10. **Lỗi chính tả hệ thống** (D3). Một người viết "sắp xếp" thành "sắp sếp" ở mọi tài liệu tay. Tài liệu có lỗi này nhưng đứng tên người khác = nghi bị đánh tráo.

**C. Dấu mộc, thủ tục**
11. **Dấu mộc sai/ lệch** (D3). Dấu "Trạm Biên phòng" tròn, đường kính 38 mm (ghi trong phụ lục), dấu trên tài liệu 31 mm. Người chơi có thước đo trong UI (kéo 2 điểm).
12. **Số công văn/ số thứ tự** (D2). Biên bản số 14/BB, tờ sau số 16/BB, thiếu số 15 = tài liệu bị rút. Người chơi nhìn chuỗi số.
13. **Chữ ký trùng nét** (D3). Hai "chữ ký" khác ngày nhưng trùng từng pixel = bị sao chép. Công cụ chồng ảnh (lớp trong suốt).
14. **Cấp bậc/ chức danh nhầm** (D2). Biên bản gọi "Thiếu uý" nhưng chữ ký đóng dấu "Trung uý" cùng ngày: chuyển giao ngầm.

**D. Số liệu, vật lý, chi phí**
15. **Số liệu tiêu hao** (D3). Nhật ký dầu: máy phát hao 3,2 lít/giờ, bình đầu 40 lít, cuối 34,4 lít => chạy 1h45 chứ không 4 tiếng. Phép tính phải làm được bằng máy tính bấm trong game, số liệu tròn.
16. **Hoá đơn - số lượng - thời gian** (D2). Hoá đơn mua 6 thùng dầu 21/10, nhưng kho thừa 4. Hai thùng đi đâu? Chỉ nhắc đúng hai thùng, không ngụ ý thứ khác.
17. **Tải trọng/ thời tiết** (D3). Điện báo thời tiết: gió cấp 11 từ 22:00; một lời khai nói "chèo xuồng ra phao lúc 23:15" là bất khả. Phải ghi sẵn cấp gió trong tài liệu khí tượng, không ngoài đời.

**E. Chi tiết hình ảnh**
18. **Ảnh có bóng/ hướng sáng sai** (D3). Ảnh chụp "ban đêm" nhưng bóng đổ về hai hướng (hai nguồn sáng). Dùng 2 mũi tên vẽ chiều bóng trong UI.
19. **Vật không có mặt trong ảnh** (D2). "Con chó không sủa": chiếc áo mưa treo ở móc đã biến mất trong ảnh 2, có trong ảnh 1.
20. **Chữ ẩn UV / lớp dưới** (D3). Một dòng viết bằng bút không màu, hiện dưới UV; gắn với cue nhìn thấy: vết xước giấy, nếp hằn, ghi chú bên lề "xem mặt sau".

Các loại bổ sung nếu cần mở rộng: số điện thoại bưu điện (mã 1999), tem thư, tên tàu cá đăng ký tỉnh, bảng thuỷ triều.

### 3.1 Quy ước dùng thư viện
- Mỗi vụ phải dùng >= 12 trong 20 kiểu, và có >= 3 kiểu thuộc nhóm B hoặc C (chuyên cho "đối chiếu giấy").
- Độ khó phân bố: D1 15%, D2 35%, D3 35%, D4 15%.
- Mỗi kiểu có công cụ game tương ứng hoặc không cần công cụ (kính lúp, UV, thước đo, bút gạch, chồng lớp, máy tính, lịch).

---

## 4. Sáu kiểu đảo ngược (reversal)

Mỗi vụ dùng 1 đảo ngược lớn (T5) + tối đa 1 đảo nhỏ ở T3. Không dùng cả 6.

1. **Nạn nhân là người dàn dựng** (Christie "kẻ biến mất"). Minh tự biến mất vì lý do chính đáng (bảo vệ ai đó), người "bị hại" là người nắm tất cả. Gợi ý ngầm: đôi ủng khô ráo, tờ ghi chú bỏ lại chuẩn bị sẵn. Cần: 2 chi tiết "ông ấy đã tính trước" ở T1-T3.
2. **Nhân chứng đáng tin nhất là người sai nhất** (kiểu Roger Ackroyd). Người kể "trung thực nhất" thật ra lược bỏ một điều quyết định. Cần: người chơi đã có lời khai cho thấy sự lược bỏ nhưng được văn phong chân thành che đi.
3. **Hai người nói dối cùng một điều vì hai lý do ngược nhau**. A che vì thương, B che vì sợ. Người chơi suy ra "đồng loã" nhưng thật ra không hề bàn bạc. Bằng chứng: giờ khai của họ chênh nhau 4 phút (không phối hợp).
4. **Bằng chứng ngoại phạm hoàn hảo là hung khí** (Higashino). Chính sự hoàn hảo là dấu hiệu. Điều bất thường: mọi chi tiết khớp đến phút, trong bão mà không ai nhớ sai. Người chơi cần nhận ra "quá sạch".
5. **Thời gian đảo**. Điều tưởng xảy ra TRƯỚC thì xảy ra SAU (nhật ký ghi bổ sung, không ghi đúng lúc). Chứng cứ: mực khác loại, ghi sát lề, dòng "bổ sung".
6. **Động cơ đảo**. Tưởng vì tiền/hận, thật ra vì ơn nghĩa/ lời hứa (rất Việt: giữ lời với người đã khuất, giữ thể diện gia đình). Chứng cứ: một tài liệu đời tư nhỏ (lá thư, giấy khai sinh, đơn xin chuyển công tác) ngầm cho thấy.

Quy tắc chung cho đảo ngược:
- Phải có ít nhất 3 chi tiết đã xuất hiện trước, mà đọc lại thấy "à thì ra thế".
- Đảo ngược không được làm vô nghĩa mọi câu hỏi trọng điểm trước (T1-T4 vẫn đúng, chỉ T5 đổi ý nghĩa).
- Sau đảo ngược cần 1 khoảng lặng 20-30 giây: màn hình tối xanh, chỉ còn chữ + 1 âm thanh sóng, rồi mới tới báo cáo.

---

## 5. Bối cảnh Việt Nam: cách làm cho "thật"

Mốc: 1999, huyện đảo/ven biển miền Trung (hư cấu), ngày CN 14/11/1999.
- **Hành chính**: biên bản có "CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM / Độc lập - Tự do - Hạnh phúc", số ký hiệu, "Hỏi - Đáp", "Người khai ký tên", điểm chỉ khi người khai không biết chữ. Không dùng tên cơ quan có thật; dùng "Đồn Biên phòng Cát Lam" (hư cấu).
- **Đời sống**: giá 1999 (gạo ~3.000-3.500 đ/kg, xăng ~3.500 đ/lít là ước lượng, hãy dò lại), điện báo/bưu điện, đài Bắc Kinh/VOV, radio cassette, đèn dầu Hoa Kỳ, ủng "Thượng Đình".
- **Ngôn ngữ vùng**: người dân đảo dùng "chớ", "răng", "rứa" hoặc phương ngữ Nam Trung Bộ khác; nhưng không quá nặng gây khó đọc. Đưa 1 trang chú giải tự nhiên (không bắt buộc).
- **Nỗi sợ Việt**: tin đồn "ma đèn" của dân chài, tục kiêng (không nói "chìm", không huýt sáo trên tàu), nợ ân nghĩa, sợ "mất mặt", sợ liên luỵ lý lịch. Dùng làm bối cảnh tâm lý, lời giải vẫn duy lý.
- Cẩn trọng: không gán tội cho một nhóm dân tộc/ tôn giáo/ vùng miền; không dựng người thật; kiểm lại ngày lễ, địa danh, đơn vị hành chính (nếu dùng tên tỉnh thật thì dùng tên chung chung).

---

## 6. Ví dụ minh hoạ: bảng "ba lời nói dối" của 5 người khai (tên tạm)

| Người khai | Lời dối 1 (tự bảo vệ) | Lời dối 2 (bảo vệ người) | Lời dối 3 (nhớ sai) | Bẫy chính | Bị bác bằng |
|---|---|---|---|---|---|
| Lương Văn Đức (phụ gác) | "Tôi ngủ từ 22:00" | "Không ai vào kho dầu" | "Gió cấp 9" (thật 11) | Lời 1 | Sổ đèn 23:34 + dấu mộc điện báo |
| Ngô Thị Hạnh (cấp dưỡng) | "Tôi không nghe tiếng động" | "Ông Minh ăn cơm xong đi ngủ" | "Có 5 người trên đảo" (thật 6) | Lời 2 | Hoá đơn + ảnh bàn ăn |
| Phùng Khắc Lâm (biên phòng) | "Tôi ở trạm cả đêm" | "Tàu cá không phát tín hiệu" | Nhớ sai biển số | Lời 1 | Nhật ký trạm + giờ điện báo |
| Trịnh Hải (chủ tàu) | "Tàu không ra khơi" | "Tôi không quen Minh" | "Đã hết dầu từ chiều" | Lời 2 | Hoá đơn dầu + chữ viết |
| Mai Thu (kỹ thuật viên) | "Tôi chỉ ở đảo 1 ngày" | "Tôi không đụng công tắc" | Nhầm ngày cập bến | Lời 1 | Sổ cập bến + lịch |

Ghi chú: hãy kiểm cân bằng, không để 5 lời dối bẫy cùng một loại tài liệu bác bỏ; mỗi người cần ít nhất 1 lời dối KHÔNG bị bác bởi tài liệu nào khác ngoài lời của người thứ hai (để buộc người chơi so sánh lời khai chéo).

---

## 7. Danh sách lỗi hay gặp làm vụ án thiếu công bằng, và cách tự kiểm

| # | Lỗi | Biểu hiện | Cách tự kiểm (hành động cụ thể) |
|---|---|---|---|
| 1 | Giấu manh mối sau thao tác không gợi ý | UV chỉ lộ ở ô lạ, không có cue | Người thử mới (chưa đọc đáp án) phải bật UV trong 5 phút nhờ cue; nếu < 60% người thử làm được thì thêm cue |
| 2 | Đáp án cần kiến thức ngoài | Ví dụ biết "phương trình hao dầu" của máy cụ thể | Mọi số cần có trong hồ sơ; không cần tra Google |
| 3 | Hai đáp án cùng đúng | Hai người đều có cơ hội và động cơ | Chạy test "alt hypotheses": cố gắng dựng giả thuyết khác từ cùng tài liệu |
| 4 | Thủ phạm xuất hiện muộn | Lần đầu nhắc ở tài liệu 11/14 | Đếm số lần nhắc theo thứ tự mở (luật 2) |
| 5 | Nhiễu vô tận | Chi tiết đáng ngờ không bao giờ giải | Mỗi `red_herring` có `cleared_by` |
| 6 | Mâu thuẫn chỉ một nguồn | Một dòng nhật ký bác một lời khai | Luật 5: >= 2 nguồn khác loại |
| 7 | Tác giả chơi chữ vô lý | Dùng một chữ nghĩa hiếm làm bẫy | Cấm bẫy từ vựng ngoài nghĩa thông dụng |
| 8 | Phụ thuộc may rủi chơi | Phải đúng thứ tự tình cờ mới mở tài liệu | Đồ thị mở khoá có thể duyệt theo mọi thứ tự, không dead-end |
| 9 | Câu hỏi lộ đáp án | "Rõ ràng X đã..." | Rà từng câu: bỏ từ khoá trùng với đáp án |
| 10 | Điều bí mật chỉ nằm trong đầu tác giả | "Hạnh thật ra là em gái Minh" mà không dấu vết | Mỗi mệnh đề trong "sự thật" phải có `evidence_id` |
| 11 | Chi tiết thời đại sai | Dùng điện thoại di động 1999 ở đảo | Đối chiếu bảng "tồn tại ở 1999" trước khi dùng vật dụng |
| 12 | Hệ thống chấm đòi nối quá nhiều | Phải nối 9 dây cho 1 đáp án | Tối đa 4 dây cho 1 câu; quá 4 thì chia nhỏ |
| 13 | Bẫy lặp tay | Người chơi vô tình sai vì kéo nhầm | Cho hoàn tác 20 bước; không phạt khi sai thao tác, chỉ phạt khi sai kết luận |
| 14 | Phi thực tế điều tra | Công an không hỏi điều hiển nhiên | Rà theo quy trình biên bản hỏi cung (người hỏi, địa điểm, thời gian, thành phần) |
| 15 | Tính toán sai | Hao 3,2 l/h x 1,75 h không ra 5,6 | Mọi phép tính viết thành test đơn vị trong code dữ liệu |

### 7.1 "Bài kiểm sống" trước khi phát hành (mỗi vụ)
1. Người thử 1 (đã đọc đáp án): ghi tất cả đường đi đúng. Nếu một câu có > 1 đường đúng, kiểm tra có mâu thuẫn không.
2. Người thử 2 (chưa biết): chơi hết vụ, thời gian 60-90 phút. Ghi chỗ kẹt > 7 phút.
3. Người thử 3 (chưa biết, điện thoại): kiểm xem thao tác (kéo, zoom, ghim) có làm sai kết luận do lỡ tay không.
4. Chấm: >= 80% người thử giải đúng T1-T3; >= 50% đúng T4-T5 trước khi bấm gợi ý bậc 3.
5. Mỗi trọng điểm đo "tỷ lệ gợi ý bậc 1/2/3". Nếu > 40% người cần bậc 3 thì làm dễ lại.

### 7.2 Dữ liệu cho test tự động (đề xuất)
```
case.json:
  truth_timeline[]: { t:"23:47", event, source_ids[] }
  documents[]: { id, type, unlock, hidden_regions[{tool, cue}] }
  lies[]: { who, text, motive_type, refuted_by[>=2], tier }
  clues[]: { id, kind(1..20), occurrences[>=2], doc_ids[] }
  red_herrings[]: { id, cleared_by[] }
  questions[5]: { id, evidence_required[2..4], alt_hypotheses[], hints[3] }
tests:
  - perfect_player_solves_all (simulate unlock order)
  - no_dead_end (any order)
  - every_lie_refuted_by_2_kinds
  - culprit_appears_3_times_before_40pct
  - arithmetic_checks (dầu, giờ, thước dấu mộc)
  - alt_hypothesis_not_consistent
```

---

## 8. Việc cần chốt tiếp theo (để đội kịch bản và dev nhận)
1. Chốt "bản đồ thật" từ 18:00 đến 02:00 (tầng sự thật) và 14 tài liệu (10 tài liệu đã có trong concept + 4 tài liệu cần thêm: bảng thời tiết/khí tượng, sổ cập bến, ảnh thứ hai, thư/đơn đời tư).
2. Chọn 1 đảo ngược chính (mục 4) và 1 đảo nhỏ.
3. Làm bộ công cụ tối thiểu: kính lúp, UV, thước đo, bút gạch, chồng lớp, máy tính, lịch (7 công cụ) vì thư viện manh mối cần chúng.
4. Mỗi game 2 và 3 nhận "lời nói dối" của game 1 làm manh mối chéo: ví dụ giờ Morse ở game 3 xác nhận 23:47.
