# Báo cáo biên tập liên tục (17/12, review độc lập đối chiếu bible.md với toàn bộ data)

Mốc giờ mặc định là giờ tháp; dải đỏ nhanh 4 phút. Sửa theo từng mục; mọi sửa phải giữ validator, bot test, e2e xanh và đáp án duy nhất.

## I. Nghiêm trọng (sai sự kiện, sai kết, lộ bí mật)
1. data/game5/charts.json G5-10.finding "Tàu đã khuất sau Mũi Đá Nam." sai thời điểm (trạm 00:12:56, bible khuất lúc 00:14). Sửa: "Tàu đang chạy về phía vũng khuất."
2. charts.json endings.B.line "Dấu chọn thứ tư 00:13:02. Phần sau đã niêm." niêm quá phạm vi (bible: công khai lời xác nhận danh tính/che đèn/vị trí ở cả hai kết). Sửa: "Lời riêng sau tiếng gõ đã được niêm."
3. charts.json G5-09.finding "Lúc 23:58 ba người kéo Minh lên Sáo Nâu." lộ cú kết T9/B6. Sửa: "23:58, ba người trên tàu kéo thêm một người lên."
4. charts.json endings.A.line "Việc giữ phiếu và động tác che đèn đã nêu trong biên bản." đánh đồng báo cáo phục dựng với biên bản 02:00. Sửa: "Báo cáo phục dựng đã ghi việc giữ phiếu và che đèn."
5. data/game4/frames.json M12.options.C "Có người che đèn vì chữ ký khống." lộ bí mật đồng ký. Sửa: "Có người che đèn để giấu một sai phạm."
6. data/game3/puzzles.json T6.reveal "Minh kéo màn, không hề cắt điện." chưa đủ chứng cứ ai thao tác. Sửa: "Màn đã khép. Bóng cao vẫn ăn dòng."
7. data/meta/links.json tam-tay.opens "Khi người cha nói 'dưới tay con', con đang vịn vào đâu?" sai vị trí Yên (đã trú trong gian nhật ký). Sửa: "Người cha đã lấy thứ gì làm tay vịn cho con?"
8. data/game1/cases/bac-tay/case.json openingQuestion "Ai bước lên Sáo Nâu giữa biển?" xác nhận trước có người lên tàu. Sửa: "Sáo Nâu có đón thêm người giữa biển không?"

## II. Cao (mâu thuẫn dữ kiện, vật chứng, suy luận)
9. game1 lam-dao D06.a "Tập tôi đặt vào khay hồi 21:22 là tập trắng." sai người/phút (21:22 Mộc giao, 21:23 Viễn đặt). Sửa: "Tập tôi giao ông Viễn hồi 21:22 là tập trắng."
10. game1 bac-tay B12.b và B3.fields "Cột 4 là bãi bùn." trong khi D13.b và data/game2/game2.js (N3) gọi "Bãi Cạn": thống nhất "Bãi Cạn" ở lời, facts và hai danh sách lựa chọn B3 (làn 2: game1; làn 1: game2).
11. game1 bac-tay B13.b "cửa kho 1-2-3" trong khi charts.json CL-1.lights.depot kind fixed và G5-08 gọi đèn kho cố định. Đổi hiệu 1-2-3 thành "Đèn thử", sửa đồng bộ overlays.pulse.
12. charts.json CL-1.lights.S gap_between_s 4, period_s 21 mất quãng tối nhận diện đầu nhóm (B04.b, B13.b cần quãng tối dài nhất sau nhóm hai). Sửa: nghỉ giữa nhóm 3 giây, cuối vòng 6 giây; giữ chu kỳ 21.
13. game1 bac-tay B15.c "Từ lúc áp mạn đến khi khuất mũi đá lúc 00:14: chạy liên tục ra xa bậc" nhưng A4 kết thúc tại M 23:57, A5 bắt đầu từ M 23:58 (một phút tại điểm cứu). Sửa: "Sau khi kéo người lên, tàu chạy ra xa bậc, không ghé đảo."
14. data/game4/frames.json M5.anchors.thung_giay và M5.hints[0] bắt chọn thùng giấy làm mốc cố định nhưng bible 21:05 Mộc đã kê thùng lên cao. Đổi mốc cố định (chân cột...) hoặc thêm chứng cứ thùng đã chằng chặt.
15. data/meta/links.json thuoc "Vạch phấn bên thước triều" nhầm hai dụng cụ (M8/F17, D14 là thước gỗ cạnh dấu giày; G5-05 là thước triều của Sương). Đổi nguồn sang D07.a hoặc D08.b; sửa G5-05.link.
16. frames.json M6.clueCard/M6.links "Tờ 14, đối đế Minh: gót TRÁI sứt..." bản đối đế nằm ở D01.d (D14 là ảnh đi xuống) và thẻ cho sẵn hai điều kiện chọn P3. Sửa: "Đối bản dập trong sổ trực với ảnh số 14. Giữ mũi giày hướng lên."
17. game1 lam-dao D06.b "Trên giấy tôi gạch hai gạch vào dấu giọng cô ấy." làm yếu phép kiểm độc lập Yên-Mộc. Sửa: "Trên dải máy đã có dấu Y hai gạch. Tôi chỉ ghi giờ nhả nút."
18. data/game3/puzzles.json T5.answer.text "Sáo Nâu. Chúng tôi thấy hai chấm trắng. Giàn phát gãy." ghép hai lượt cách 3 phút (23:40 và 23:43). Thêm ký hiệu ngắt: "Sáo Nâu. Chúng tôi thấy hai chấm trắng. [...] Giàn phát gãy." (cập nhật validator/đáp án so khớp nếu cần, đáp án vẫn duy nhất).
19. data/game3/puzzles2.json T10.reveal "Tiếng Sáo Nâu đứt ngang một chữ." bible giữ chữ cuối "gãy". Sửa: "Trên bản thu của bờ, tiếng Sáo Nâu mất phần cuối chữ."
20. data/game2/game2.js endings.khan-xo.text "Cửa mở. Một sợi khăn mắc vào tay áo." gợi khăn quấn xích ngay cửa buồng đèn (bible: 23:49 mở cửa, 23:50 xuống thang, 23:51 bám xích). Sửa: "Nhìn xuống cuối thang, một đầu khăn đang bay trên tay vịn."
21. game1 lam-dao chills.R1 "Vết tì của ngày hôm trước" nhưng D02.c ghi trực ngày 13, biên bản lập 15/11. Sửa: "Vết tì từ phiên trực ngày 13, không một giọt mực mới."

## III. Vừa (liên kết, nhịp kể, tiếng Việt)
22. data/meta/links.json các liên kết quang-toi, hai-ngon, muc-khia, khac-dem, ghe-bac trỏ ID đích C6, C7, H6, H9, H10 không có trong dữ liệu (game 4 M1-M12 cũ, game 5 G5-01..12 cũ; nay đã có cuộn/hải đồ thứ hai: đối chiếu lại); "Cò Biển" trong khac-dem không xuất hiện ở nơi khác. Đối chiếu dữ liệu mở rộng; nếu chưa có thì ẩn.
23. links.json got, giay-sap: "so vị trí đinh bên mép vôi" và "lật bản dập gót giày": M6 chỉ xét chân trái/phải và gót khuyết; overlays.sole của Hồ Sơ yêu cầu xoay 180 độ, không lật gương. Sửa thành "xoay cùng chiều mũi giày rồi đối phần gót khuyết".
24. game1 lam-dao ending "Sửa 'không ai gọi' thành 'con gọi'." không phải nguyên văn D03.a và bỏ Viễn. Sửa: "Sửa 'qua nửa đêm' thành '22:16'. Sửa 'mất điện' thành 'che đèn'. Yên đã gọi cha xuống bậc." Giữ câu cuối về mất tích.
25. game1 bac-tay B05.c "Qua nửa đêm, chiếc áo vá tìm ra máy dự phòng." Sửa: "Qua nửa đêm, người mặc chiếc áo vá tìm thấy máy dự phòng."
26. game1 bac-tay B13.a và overlays.rail.instruction "Chỉ thôi thấy ngọn cao mới phá được cặp trắng." / "Đặt kim không đúng lúc hai mạn chạm nhau." Sửa: "Phải khuất ngọn cao thì cặp trắng mới bị phá." / "Đưa kim về số 0 đúng lúc hai mạn chạm nhau."
27. frames.json endings.A.line/B.line "Đèn cao che, không mất điện." Sửa: "Đèn cao bị che, không mất điện. Chưa rõ vì sao."

## Đã kiểm, không sửa nhầm
Độ lệch đồng hồ nhất quán (23:34 đỏ = 23:30 tháp; 23:47 = 23:43; 23:49 = 23:45; 23:51 = 23:47; 00:16:56 = 00:12:56; shift -4 và offset 4 đúng theo hai quy ước). Nhịp 2-3-1 của Lựu không sai (lỗi nằm ở cấu hình nghỉ, mục 12). Lời khai sai có chủ ý của Viễn, Kha, Yên, Sương và giả thuyết của ông Tín không phải lỗi. Không phát hiện kết luận trực tiếp Minh chết/vô can/Yên biết trước, không máu me.
