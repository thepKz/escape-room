# Brief vòng 14 · làn astra-egg-2 · LÀM LẠI TRẢI NGHIỆM: Game 2 (Phòng Đèn), Game 3 (Tín Hiệu Cuối), Game 5 (Hải Đồ)
Không hỏi chờ người; ghi docs/astra2/result-14.md. Bước 0: `git merge main`. Được sửa: src/game2/**, data/game2/**, src/game3/**, data/game3/**, src/game5/**, data/game5/**, tests/ liên quan (game2-*, game3-*, game5-*, tests/e2e/game2*, game3*, game5*), docs/astra2/**. KHÔNG đụng src/game1, src/game4, src/meta, index.html, src/shared, data/shared (làn 1 giữ; cần gì ghi vào docs/astra2/shared-requests.md, và tự làm bản cục bộ trong thư mục game của bạn). Ảnh mới: manifest.d/lane2-extra.json, REAL=1.

## Phản hồi nguyên văn của chủ dự án (ưu tiên cao nhất)
"ux trải nghiệm quá tệ, gần như không làm được gì. quá khó sử dụng, đọc cũng khó, mà trình bày không như văn nói, quá khó xài. suy luận kỹ lại. quá kì và cần thêm chút máu me nhẹ."

## Chẩn đoán của điều phối (đã tự mở xem)
1. Mỗi game vào là một bảng điều khiển nhiều nút, không nói "bây giờ làm gì". Game 2: cảnh nhỏ, hotspot là chấm nhỏ khó thấy, "Tìm vật"/"Túi đồ"/"Gợi ý" không đủ để người mới hiểu phải chạm gì. Game 3: núm vặn, đồng hồ, băng, mà không có câu chuyện dẫn vào; "Đổi hai mẫu", "Dán băng" là thuật ngữ. Game 5: hải đồ, thước, phiếu, độ lệch: người thường không biết đang đo cái gì để làm gì.
2. Giọng văn: danh từ hoá, cụt, thuật ngữ, không giống người nói. Phải viết như một người bạn đứng cạnh chỉ cho bạn.
3. Chữ nhỏ và nhiều lớp, người chơi mất phương hướng.
4. Thiếu máu me nhẹ (xem mục D).

## A. GIỌNG VĂN NÓI
- Xưng "bạn". Câu ngắn, như kể và chỉ việc. Ví dụ Game 2: không viết "Mở ngăn kéo tủ", viết "Ngăn kéo này hơi hé. Thử kéo ra xem." Gợi ý ba bậc theo kiểu bạn bè nhắc: bậc 1 hướng chú ý ("Nhìn kỹ chỗ gần cái đèn dầu."), bậc 2 nói rõ hơn, bậc 3 mới chỉ thẳng.
- Mọi thuật ngữ (kim, phao, phiếu, độ lệch, mẫu băng...) lần đầu có lời giải một dòng bằng chữ đời thường, và có nút (?) giải thích lại.
- Viết lại: lời mô tả phòng, câu hỏi của câu đố, gợi ý, phản hồi đúng sai, tên nút. Tên nút <= 3 từ và tự giải thích (đoán được nút làm gì). Cấm dấu U+00B7 và U+2014 trong chữ sản phẩm, không emoji.
- Dùng Sonnet qua scripts/llm-files.mjs (effort medium) để viết lại hàng loạt, bạn duyệt từng tệp.

## B. MỞ ĐẦU CÓ TRUYỆN, LUÔN BIẾT LÀM GÌ TIẾP
- Mỗi game mở bằng 3 đến 5 màn ngắn (40 đến 60 giây) có ảnh thật lớn và 1 đến 2 câu mỗi màn: bạn là ai, vì sao ở đây, cần tìm gì. Có Bỏ qua. Không bài tập thao tác tách rời.
- Dạy thao tác ngay trong việc thật bằng vòng sáng/mũi tên chỉ đúng chỗ một lần, kèm một dòng, tự biến mất khi làm đúng.
- THANH VIỆC ĐANG LÀM cố định trên cùng: "Bạn đang tìm: …" và nút "Làm gì tiếp?" (gợi ý bậc 1). Nếu làn 1 chưa gộp src/shared/mission.js, dựng bản cục bộ trong thư mục game, cùng dạng dữ liệu {goal, nextHint}.
- Game 2 (Phòng Đèn): cảnh phải là TRUNG TÂM. Chấm hotspot bự và rõ hơn, nhịp thở nhẹ để mắt bắt được; nút "Cho tôi thấy chỗ chạm được" làm sáng mọi hotspot 2 giây (không giải đố). Tự động tập trung vào hướng cần xem khi người chơi kẹt quá 90 giây. Chạm vào đồ không phải hotspot cho một câu nhận xét ngắn có khí chất, đã có nền ở vòng 13. Phòng nào cũng có mục tiêu một câu.
- Game 3 (Tín Hiệu Cuối): mỗi câu có đoạn dẫn một câu ("Băng này nghe như bị đảo. Cắt và dán lại cho đúng thứ tự."), hiện trước núm/mẫu, và có chế độ "Thử từng bước" cho người mới: chỉ hiện điều khiển của bước hiện tại.
- Game 5 (Hải Đồ): mỗi màn bắt đầu bằng câu hỏi thật ("Tàu Sáo Nâu có thể đã đi qua chỗ nào?"), dụng cụ đo nằm gọn một chỗ, mỗi dụng cụ có nhãn tên việc nó làm ("Đo khoảng cách", "Đo hướng"), kết quả hiển thị bằng hình trên bản đồ.
- Không ngõ cụt: luôn có đúng một nút chính nổi bật, luôn thoát được, luôn lưu.

## C. ĐỌC DỄ, DÙNG DỄ
- Chữ nội dung >= 16px (điện thoại >= 15px), chữ phụ >= 13px, dòng <= 62 ký tự, giãn dòng >= 1.55, tương phản >= 4.5:1; nút >= 44px, cách nhau >= 8px. Mật độ <= 220 ký tự hiện sẵn, <= 14 điều khiển nhưng đừng giấu lời chỉ việc.
- Điện thoại dọc: Game 2 đã được điều phối cho cảnh phóng 1.5 lần ngang, căn giữa, viền báo kéo; hãy giữ và cải thiện (ví dụ chạm hai lần để phóng, mũi tên chỉ hướng khi hotspot ngoài khung). Game 3 và Game 5: không để khoảng trống lớn, dụng cụ dưới ngón cái.
- Phản hồi tức thì mọi thao tác (hình + chữ 1 dòng + âm nhẹ, tôn trọng chế độ yên tĩnh).

## D. MÁU ME NHẸ (có kiểm soát, đúng cốt truyện, không có án mạng)
"Nhẹ" là dấu vết và bằng chứng của nguy hiểm thật, không phải cảnh giết chóc, không thi thể. Minh vẫn sống (docs/astra/bible.md không đổi). Ví dụ được phép:
- Game 2: vệt máu khô trên bậc thang xoắn và tay vịn, bàn tay in máu trên màn sắt, băng gạc thấm máu trong hộc tủ, nước hồng trong chậu, mảnh kính vỡ ở cửa sổ phòng nhật ký dính máu, giọt đỏ nhỏ xuống từ mép tủ; hiệu ứng: ngăn kéo hé ra có miếng vải thấm máu, vệt tay hiện khi soi đèn UV.
- Game 3: băng cassette có vệt đỏ nâu, micro dính máu khô, tiếng thở và tiếng nhỏ giọt trong băng thứ hai.
- Game 5: hải đồ có vết bàn tay máu ở mép, dải băng vải thấm máu buộc quanh phao.
Mọi chi tiết máu phải phục vụ một lập luận thật (không trang trí) và gắn field "blood": true trong data để công tắc xử lý. Làn 1 dựng công tắc "Làm dịu hình ảnh máu" trong src/shared; bạn đọc cờ từ prefs (prefs.softenBlood, nếu chưa có thì dùng localStorage key "matthat:soften-blood" tạm và ghi vào shared-requests.md): khi làm dịu, phủ lớp mờ/xám lên ảnh máu và tắt hiệu ứng đỏ, vẫn đủ chứng cứ giải đố.
Gen 6 đến 10 ảnh REAL=1 (kiểu ảnh phim 1999): vết máu trên bậc đá, bàn tay máu trên sắt, gạc thấm máu, cassette vết đỏ nâu, mảnh kính dính máu. Prompt không có xác chết, không cảnh bạo lực. Xem QA từng ảnh bằng contact sheet.

## E. KIỂM (bắt buộc, dán đầu ra vào result-14.md)
- Test: tests/ux-voice-g235.test.mjs quét chữ người chơi trong game 2, 3, 5 (không thuật ngữ trần trụi, không câu quá 28 từ, nhãn nút <= 4 từ), tests về luồng mở đầu truyện <= 60 giây mô phỏng và <= 5 lần bấm tới việc thật đầu tiên; mọi vật chứng "blood" đều tham gia một lập luận.
- Playwright (Chrome thật): ảnh 1366x768 và 390x844 của 8 điểm mỗi game: mở đầu truyện, màn việc đầu, hotspot/dụng cụ nổi bật, gợi ý bậc 1, vật chứng máu, bật Làm dịu, giữa game, kết. Lưu docs/evidence/r14-g2-*.png... Tự xem bằng scripts/contact.mjs, ghi điều chưa ưng ý, sửa tiếp.
- `node scripts/gate.mjs` xanh, `npx vite build`, `npm run e2e` phần game 2, 3, 5 (cập nhật e2e theo luồng mới). Commit từng chặng nhỏ.
Khi xong nhắn điều phối: tệp đã đổi, ảnh trước/sau, số đo, điều chưa làm.
