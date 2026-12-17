# 04 - Teardown đối thủ và game tham chiếu (Mật Thất Lam)

Người viết: nhà phân tích sản phẩm. Ngày đọc: 17/12/2026.

## 0. Phương pháp và giới hạn bằng chứng

Đã đọc trang miễn phí `casefile-tap01.html` (Hồ sơ 01) và `casefile-tap02.html` (Hồ sơ 02) qua công cụ tải trang, chỉ lấy được văn bản đã dựng ra HTML. Chưa mở bằng trình duyệt thật nên chưa xem được bố cục điện thoại, hiệu ứng kéo/zoom, cảm giác tay.

Nhãn độ tin cậy dùng trong tài liệu:
- [ĐỌC] thấy trực tiếp trong văn bản trang.
- [SUY] suy ra từ tên nút hoặc cách đặt chữ, chưa xác nhận.
- [CHƯA RÕ] không thấy trong văn bản; cần người thật mở trang trên điện thoại (390x844) và máy tính (1366x768) để xác nhận trước khi dựa vào.

Phần game tham chiếu (mục 3) dựa trên hiểu biết chung về các game, không phải đọc lại hôm nay; ghi rõ là kiến thức nền.

## 1. Bảng tính năng đối thủ

| # | Hạng mục | Hồ sơ 01 | Hồ sơ 02 | Độ tin cậy |
|---|----------|----------|----------|------------|
| 1 | Bàn điều tra ảo "Hồ sơ trên bàn" | 32 tài liệu đánh số | 28 tài liệu đánh số | ĐỌC |
| 2 | Chia tầng "Trọng điểm" | 5 tầng; tầng 1 = tài liệu 01-10 miễn phí; 11-32 niêm phong | 5 tầng; tầng 1 = tài liệu 01-07 miễn phí | ĐỌC |
| 3 | Đếm tiến độ | "Trọng điểm 0/5" ở banner | 0/5; kết luận khoá tới khi 100% | ĐỌC |
| 4 | Điều hướng tài liệu | Bấm mục trong danh sách thì khung nhìn "bay" tới tài liệu | Tương tự | ĐỌC |
| 5 | Đọc cận cảnh | Nhấp đúp tờ giấy mở xem gần | Tương tự | ĐỌC |
| 6 | Kéo/zoom bàn | Ngụ ý qua "bay tới" và cận cảnh, không có nút zoom nào được liệt kê | Như vậy | SUY |
| 7 | Định dạng tài liệu | Ảnh WebP, một số PDF, tài liệu nhiều trang (1/2, 2/2) | Thêm âm thanh, điện thoại tương tác, hộp khoá | ĐỌC |
| 8 | Tải bản gốc từng tài liệu | Có "Tải bản gốc" | Có ở nhiều mục | ĐỌC |
| 9 | Tải cả hồ sơ .zip | Có | Có (ở panel kết luận) | ĐỌC |
| 10 | Bút, ghi chú | Không thấy mô tả | Không thấy mô tả | CHƯA RÕ |
| 11 | Nối dây | Có nút "Gỡ dây" nên chắc có dây nối | Không thấy mô tả | SUY |
| 12 | Câu hỏi Trọng điểm | Mỗi tầng một câu, nút "Bắt đầu điều tra" | Như vậy | ĐỌC |
| 13 | Đáp án A/B và gợi ý | Không thấy trong bản miễn phí | Gợi ý đến từ băng âm thanh, sổ giải mã, ví dụ mật mã | CHƯA RÕ |
| 14 | Kết luận | Panel "Nhiệm vụ", % hoàn thành, "Lời giải" | Tương tự, kết luận khoá tới 100% | ĐỌC |
| 15 | Mở khoá bằng mã | "Đã mua bản đầy đủ? Nhập mã mở khoá" | Có | ĐỌC |
| 16 | Niêm phong tầng | Lớp phủ "Niêm phong" + nút "Mở khoá" tuần tự | Như vậy | ĐỌC |
| 17 | Âm thanh | Không | Trình phát có timeline, tốc độ 0,5x / 0,75x / 1x / 1,5x, mỗi băng có gợi ý nghe | ĐỌC |
| 18 | Điện thoại tương tác | Không | Lớp phủ: màn hình khoá, nút mở, hiện giờ, thông báo kiểu tin nhắn | ĐỌC |
| 19 | Sổ giải mã trong truyện | Không | Bảng Morse và hướng dẫn Vigenère có ví dụ và bảng tra | ĐỌC |
| 20 | Hộp khoá vật lý | Không | Mở bằng cách chọn 3 tên nghi phạm, nút "mở", có nút "tháo dây" | ĐỌC |
| 21 | Điều khiển bàn | "Xếp tài liệu về chỗ cũ", "Chơi lại từ đầu", "Gỡ dây" | Tương tự | ĐỌC |
| 22 | Hướng dẫn chơi | Nút "Cách chơi" | Nút "Cách chơi" ở header và kết luận | ĐỌC |
| 23 | Skip link tới kết luận | Có | Có | ĐỌC |
| 24 | Thương mại | Link "Mua hộp" (hộp vật lý) | Link mua hộp, trang dành cho chủ hộp, link hồ sơ mở rộng | ĐỌC |
| 25 | Bố cục điện thoại | Không có thông tin | Không có thông tin | CHƯA RÕ |

Nhận định chung: sản phẩm là "bàn điều tra làm cửa hàng cho hộp vật lý". Bản web là bản dùng thử, mục tiêu là bán hộp và mã mở khoá, nên độ sâu cơ chế bị giới hạn có chủ đích. Điều đó vừa là điểm yếu vừa là chỗ ta có thể vượt: ta làm sản phẩm trọn vẹn, không phải phễu bán hàng.

## 2. 15 điểm yếu đáng khai thác

Mỗi điểm ghi độ tin cậy. Những điểm [CHƯA RÕ] phải xác minh bằng trình duyệt thật trước khi dùng làm luận điểm chính.

1. **Skip link tới kết luận nằm cùng panel với Lời giải** [ĐỌC]. Người chơi nhấn nhầm là thấy đáp án. Ta: kết luận không tồn tại trong DOM cho tới khi đủ điều kiện; không có đường tắt.
2. **Niêm phong có thể chỉ là lớp phủ hình ảnh** [SUY]. Đường dẫn ảnh tầng 2-5 có khả năng nằm sẵn trong mã trang và .zip có thể chứa đủ. Ta: tài liệu tầng sau chỉ tải khi mở, và không có tải .zip đầy đủ trước khi xong.
3. **Cơ chế bút, ghi chú không được giới thiệu** [CHƯA RÕ]. Nếu có thì khó thấy; nếu không có thì người chơi phải ghi ngoài giấy. Ta: ghi chú gắn thẳng vào tài liệu và vào dây.
4. **Nối dây chỉ là trang trí** [SUY]. Có "Gỡ dây" nhưng không thấy dây được chấm hay kiểm. Ta: dây là bằng chứng, kết luận chấm theo dây đã nối.
5. **Câu hỏi trọng điểm dạng A/B** [CHƯA RÕ về cách trình bày]. A/B cho 50% đoán mò. Ta: câu hỏi nhiều bước, nhập đáp án tự do có chuẩn hoá, hoặc chọn bằng chứng.
6. **Tiến độ đo bằng số tầng mở (0/5)** [ĐỌC], không đo chất lượng suy luận. Người chơi mở tầng bằng việc bấm, không chứng minh đã hiểu. Ta: đo bằng số mâu thuẫn tìm ra, số dây đúng, số gợi ý đã dùng.
7. **Không có hồi sức chống bí** [CHƯA RÕ]. Gợi ý ở bản miễn phí nằm rải trong tài liệu. Ta: gợi ý 3 bậc có chi phí điểm, bậc 1 nhẹ như đẩy hướng nhìn.
8. **Phụ thuộc mã mua hàng để đi tiếp** [ĐỌC]. Ngắt trải nghiệm ở giữa. Ta: toàn bộ chơi miễn phí, không paywall.
9. **Trải nghiệm điện thoại không được nói tới** [CHƯA RÕ]. Bàn kéo/zoom kiểu desktop thường khổ trên màn 390 px: ngón tay che tài liệu, chụm hai ngón xung đột với cuộn trang. Ta: thiết kế mobile trước.
10. **Truy cập (accessibility) không được nêu** [CHƯA RÕ]. Chỉ có skip link, không thấy chế độ chữ lớn, tương phản, giảm chuyển động, bàn phím cho kéo thả. Ta: WCAG AA, thao tác bàn phím đầy đủ.
11. **Tài liệu là ảnh tĩnh quét** [ĐỌC: WebP/PDF]. Chữ trong ảnh không tìm được, không bôi được, không phóng chữ sắc nét. Ta: tài liệu dựng bằng chữ thật trên nền giấy, có tìm kiếm trong hồ sơ.
12. **Không thấy cơ chế mâu thuẫn lời khai** [CHƯA RÕ]. Không thấy đặt chồng hai tài liệu để so giờ. Ta: lớp chồng (overlay) so khớp, đây là điểm khác biệt của game 1.
13. **Giọng điệu thiên về đố vui theo hộp** [SUY từ cấu trúc tầng + đáp án]. Chưa thấy áp lực tâm lý, nhịp độ, hay khung sợ hãi. Ta: chương trình nhịp độ cảm xúc: âm thanh nền, tiếng bão, đèn chập, cảnh báo bão.
14. **Không có lưu và so sánh kết quả** [CHƯA RÕ ngoài nút "Chơi lại từ đầu"]. Ta: lưu tự động, nhiều slot, báo cáo cuối ván (thời gian, gợi ý, mâu thuẫn tìm được).
15. **Mỗi hồ sơ là một vụ độc lập, ít đan xen** [ĐỌC: có link hồ sơ khác nhưng như quảng cáo]. Ta: ba game cùng một đêm 14/11/1999, mỗi game giữ một mảnh chân lý, game 3 ráp lại.

## 3. Game tham chiếu (kiến thức nền, không đọc lại hôm nay)

| Game | Học được gì | Mang sang Mật Thất Lam thế nào |
|------|-------------|-------------------------------|
| Hunt A Killer | Vật chứng giấy theo từng đợt, cảm giác "hộp bằng chứng", cộng đồng cùng suy luận | Tài liệu có đợt phát (tầng), có vật chứng hư cấu: băng cát-xét, bản đồ thuỷ triều |
| The Case of the Golden Idol | Bắt người chơi ĐIỀN từ vào câu mô tả sự việc từ chứng cứ; điều kiện đúng/sai rõ; không có gợi ý rác | Câu hỏi trọng điểm dạng điền khuyết có ngân hàng từ (xem F3), kiểm bằng bằng chứng |
| Return of the Obra Dinn | Nhận diện từng người từ manh mối rải rác, chỉ xác nhận khi đủ ba mục đúng; tránh đoán mò | Kết luận chấm theo nhóm: chỉ báo "đúng" khi đủ cụm bằng chứng (xem F4) |
| Duskwood | Điều tra qua tin nhắn thời gian thực, tạo gắn kết cảm xúc, nhịp chờ | Tài liệu điện thoại: nhóm tin nhắn trễ giờ, trả lời có hậu quả nhẹ (F13) |
| Her Story | Cơ sở dữ liệu video tìm theo từ khoá, người chơi tự khám phá và nối | Tìm kiếm trong hồ sơ theo từ khoá; băng ghi âm trong game 3 tìm theo từ (F8) |

## 4. 20 tính năng ta thêm để vượt xa

Ưu tiên: P0 = bắt buộc có ở bản 1.0; P1 = nên có; P2 = làm nếu còn thời gian. Công sức: S (<= 1 ngày), M (2-4 ngày), L (>= 5 ngày). Mỗi tính năng có chỉ số đo được để nghiệm thu.

| # | Tính năng | Ưu tiên | Công sức | Chỉ số đo được |
|---|-----------|---------|----------|----------------|
| F1 | Bàn kéo/zoom mobile-first: một ngón kéo bàn, hai ngón chụm zoom, nhấn giữ nhặt tài liệu, không xung đột cuộn trang | P0 | L | Chạy ở 390x844 và 1366x768; không có cử chỉ nào gây cuộn trang ngoài ý muốn trong 20 lần thử; nút >= 44 px |
| F2 | Tài liệu dựng chữ thật (HTML + font chữ viết tay), có tìm kiếm toàn hồ sơ | P0 | M | Gõ "23:47" trả về >= 5 kết quả; chữ sắc nét ở zoom 300% |
| F3 | Câu hỏi trọng điểm điền khuyết: câu mô tả có ô trống, ngân hàng từ, mỗi ô gắn bằng chứng bắt buộc | P0 | M | >= 5 câu trọng điểm, xác suất đoán đúng ngẫu nhiên < 1% mỗi câu; kiểm tự động mỗi lời giải duy nhất |
| F4 | Kết luận chấm theo bằng chứng: chỉ xác nhận khi nhóm bằng chứng đủ, không báo "gần đúng" từng mục (học Obra Dinn) | P0 | M | Test: đáp án đúng nhưng thiếu dây thì không qua; qua khi đủ |
| F5 | Dây là bằng chứng: nối hai tài liệu, chọn nhãn quan hệ (cùng giờ, mâu thuẫn, bổ sung), dây đúng được ghi nhận | P0 | M | >= 25 dây hợp lệ ở game 1; dây sai không báo, chỉ ảnh hưởng chấm |
| F6 | Đặt chồng tài liệu để so giờ: kéo tờ này lên tờ kia, bàn hiện lớp mờ, các mốc giờ thẳng hàng | P0 | M | >= 6 mâu thuẫn lời khai khám phá bằng cách đặt chồng; thời gian phát hiện trung bình 3-8 phút |
| F7 | Công cụ pháp y: kính lúp, đèn UV lộ chữ ẩn, bút gạch, tô sáng, mỗi công cụ có chỗ dùng bắt buộc ít nhất 3 lần | P0 | M | 3 công cụ x >= 3 lần dùng bắt buộc; phím tắt trên máy tính |
| F8 | Băng ghi âm có tìm theo từ, chép lời có thể bật/tắt, phát ngược, đổi tốc độ 0,5-1,5x (vượt trình phát chuẩn của họ) | P1 | M | >= 4 băng; bản chép lời đồng bộ theo giây |
| F9 | Gợi ý 3 bậc: bậc 1 chỉ vùng cần nhìn, bậc 2 chỉ phương pháp, bậc 3 gần đáp án; mỗi bậc trừ điểm, chờ 90 giây mới mở bậc tiếp | P0 | S | Số lượt dùng gợi ý ghi vào báo cáo cuối; kiểm cooldown bằng test |
| F10 | Tiến độ theo suy luận (không chỉ theo tầng): thanh "Độ hiểu hồ sơ" tính từ mâu thuẫn tìm ra + dây đúng | P1 | S | Công thức công khai; tăng đều, không nhảy vọt |
| F11 | Chống lộ: kết luận và lời giải không có trong DOM tới khi đủ điều kiện; tài liệu tầng sau tải lười | P0 | S | Quét mã nguồn trang: không thấy chuỗi lời giải trước khi mở |
| F12 | Lưu tự động (localStorage) nhiều slot, tiếp tục chơi, xuất/nhập tiến độ ra file | P0 | S | Tải lại trang không mất tiến độ; reset có xác nhận |
| F13 | Tài liệu điện thoại/BBS 1999: máy nhắn tin, tin nhắn trễ giờ; chọn trả lời có hậu quả nhẹ cho thái độ nhân vật (học Duskwood) | P1 | L | >= 40 tin; 2 nhánh ảnh hưởng chứng cứ nhận được |
| F14 | Nhịp độ cảm xúc: âm thanh nền bão, tiếng đèn quay, đèn chập; áp lực mềm bằng đồng hồ bão dâng 90 phút nhưng không thua cứng | P1 | M | Có công tắc tắt âm thanh và giảm chuyển động; không có tiếng hù đột ngột quá 6 dB so với nền |
| F15 | Chế độ chơi chung hai người trên một thiết bị/hai thiết bị: chia sẻ mã phòng để cùng nhìn bàn (đọc bằng chứng cho nhau) | P2 | L | Hai tab đồng bộ vị trí con trỏ trong <= 1 giây (nếu dùng BroadcastChannel cho cùng máy trước) |
| F16 | Nhật ký điều tra tự ghi: mọi việc đã làm (mở tài liệu, nối dây, dùng gợi ý) thành dòng thời gian xem lại được | P1 | M | Xuất được thành trang in/PDF |
| F17 | Chế độ tiếp cận: chữ lớn, tương phản cao, giảm chuyển động, điều khiển bàn phím cho kéo/nối dây, mô tả thay thế cho mọi ảnh | P0 | M | Quét axe-core: 0 lỗi nghiêm trọng; tương phản >= 4,5:1 |
| F18 | Bản đồ thời gian đêm bão (linh hoạt): trục 14/11/1999 từ 18:00 tới 06:00, kéo mốc từ tài liệu lên trục, kiểm tính nhất quán | P1 | M | >= 30 mốc; kiểm tự động mốc mâu thuẫn |
| F19 | Cầu nối ba game: vật chứng tìm được ở game này mở mã/đáp án ở game khác (ví dụ tần số ghi trong nhật ký đèn dùng ở Tín Hiệu Cuối) | P0 | M | >= 6 liên kết liên game; đồ thị phụ thuộc có test không vòng |
| F20 | Báo cáo cuối ván: thời gian, số gợi ý, mâu thuẫn tìm ra, dây đúng/sai, xếp hạng kiểu "Thám tử / Cộng sự / Người đọc hồ sơ" | P2 | S | Hiển thị đúng với 5 bộ dữ liệu mẫu |

Thứ tự đề xuất làm: F11, F12, F9 (nền, S) rồi F1, F2, F5, F6, F7 (lõi game 1), rồi F3, F4, F19, F17, cuối cùng P1, P2.

## 5. Cảnh báo bản quyền và tránh bắt chước

- Không sao chép nội dung, hình, chữ, tên vụ án, cốt truyện, câu hỏi, đáp án hay bố cục chính xác của unsolvedcasevietnam.com. Tài liệu này chỉ mô tả cơ chế chung (bàn kéo/zoom, dây nối, câu hỏi theo tầng), vốn là ý tưởng phổ biến của thể loại.
- Không dùng tên "Trọng điểm", "Niêm phong", "Gỡ dây" nguyên văn làm nhãn giao diện; đặt nhãn riêng (ví dụ "Điểm mấu chốt", "Dán niêm", "Gỡ chỉ") và giọng riêng.
- Không tải ảnh, PDF, âm thanh của họ vào repo, kể cả để tham khảo tạm; mọi hình do ta gen bằng cx/gpt-6-sol-image và ghi prompt vào manifest.
- Cốt truyện hoàn toàn hư cấu: không dùng người thật, địa danh vụ án thật, cơ quan thật. Đảo Lam Đảo, hải đăng Cát Lam, Tạ Quang Minh là bịa.
- Tham chiếu game khác (Obra Dinn, Golden Idol, Duskwood, Her Story, Hunt A Killer) chỉ lấy ý tưởng cơ chế, không lấy nội dung, tên nhân vật hay thiết kế hình.

## 6. Việc cần xác minh bằng trình duyệt thật (trước khi khoá thiết kế)

1. Mở cả hai trang ở 390x844: bố cục bàn, kích thước nút, xung đột cử chỉ.
2. Kiểm có bút, ghi chú, nối dây hay không và cách thao tác.
3. Xem câu hỏi A/B và gợi ý trông thế nào khi bấm "Bắt đầu điều tra".
4. Đo thời gian tải trang và số byte ảnh tầng 1.
5. Kiểm cơ chế niêm phong (điểm yếu 2) bằng quan sát mạng, chỉ để học tránh; không khai thác hay tải tài liệu bị khoá.
