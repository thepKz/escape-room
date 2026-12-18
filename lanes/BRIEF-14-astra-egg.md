# Brief vòng 14 · làn astra-egg · LÀM LẠI TRẢI NGHIỆM: Game 1, Game 4, Hồ sơ chung, trang chủ, phần dùng chung
Không hỏi chờ người; ghi docs/astra/result-14.md. Bước 0: `git merge main`. Được sửa: src/game1/**, data/game1/**, src/game4/**, data/game4/**, meta.html và src/meta/**, data/meta/**, index.html và src/home/** (nếu có), src/shared/**, data/shared/**, tests/** liên quan, docs/astra/**. KHÔNG đụng src/game2, src/game3, src/game5 và data tương ứng (làn 2 giữ). Mọi tệp ảnh mới: manifest.d/lane1-extra.json, REAL=1.

## Phản hồi nguyên văn của chủ dự án (mức nghiêm trọng cao nhất, ưu tiên trên mọi việc khác)
"ux trải nghiệm quá tệ, gần như không làm được gì. quá khó sử dụng, đọc cũng khó, mà trình bày không như văn nói, quá khó xài. suy luận kỹ lại. quá kì và cần thêm chút máu me nhẹ."

## Chẩn đoán của điều phối (đã tự mở xem, 1366x768 và 390x844)
1. Vào Game 1 lần đầu: hộp "Trước khi bắt đầu" rồi một bài tập 6 bước ("Nhấp vào tờ giấy tập để mở") trong màn gần đen. Người chơi chưa biết mình là ai, vụ gì, phải làm gì. Học thao tác trước khi có lý do để làm.
2. Bàn điều tra lúc mở chỉ thấy 3 trên 14 tờ, nền tối trống. Tiêu đề "Cùng một phút không?" khó hiểu. Nhãn tab kiểu hồ sơ: "Đặt chồng", "Nối chỉ", "Sổ bằng chứng", "Trọng điểm". Người thường không biết nút nào làm gì.
3. Giọng văn: câu cụt, danh từ hoá, thuật ngữ ("liên", "chồng theo mép", "trọng điểm", "hộp nhập"). Không ai nói như vậy. Phải đọc như một người bạn kể chuyện và chỉ việc.
4. Không có đường đi rõ: màn nào cũng cho mọi thứ cùng lúc, không có "bây giờ làm gì".
5. Chữ nhỏ, dày, tương phản yếu ở vài chỗ; nút chữ ngắn khó hiểu.
6. Chủ dự án muốn thêm chút máu me NHẸ (xem mục D). Hộp báo hiệu hiện nói "Không có máu me": phải sửa.

## A. GIỌNG VĂN NÓI (toàn bộ chữ người chơi thấy trong phạm vi của làn này, và src/shared)
- Xưng "bạn", gọi nhân vật bằng tên. Câu ngắn, như người kể và chỉ việc cho bạn mình nghe. Ví dụ: thay "Chồng theo mép giấy cho kết luận sai" bằng "Đặt hai tờ lên nhau, xem chúng có khớp không."
- Cấm thuật ngữ trần trụi. Mỗi từ chuyên môn lần đầu có lời giải một dòng bằng chữ đời thường. Đổi nhãn tab thành động từ dễ hiểu (ví dụ: Bàn → "Xem hết", Hồ sơ → "Đọc", Sổ bằng chứng → "Đã tìm thấy", Đặt chồng → "So hai tờ", Nối chỉ → "Nối ý"); bạn có thể chọn tên khác nhưng phải kiểm với người chưa chơi bằng quy tắc: đọc tên là đoán được nút làm gì.
- Viết lại mọi lời gợi ý, tiêu đề câu hỏi, thông báo đúng sai, hộp onboarding thành văn nói. Câu hỏi trọng điểm phải là câu hỏi thật người ta hỏi nhau ("Tàu im trước hay sau khi tắt đèn?"), không phải đề bài.
- Giữ không dấu U+00B7 và U+2014 trong chữ sản phẩm (gate check-dau). Không emoji. Tiếng Việt có dấu.
- Dùng Sonnet qua scripts/llm-files.mjs (effort medium) để rà soát lại giọng văn hàng loạt, nhưng bạn duyệt lại từng tệp.

## B. VÀO CHƠI KHÔNG CẦN HỌC TRƯỚC
- Bỏ bài tập 6 bước làm cửa vào bắt buộc. Thay bằng MỞ ĐẦU CÓ TRUYỆN: 40 đến 60 giây, 3 đến 5 màn ngắn có ảnh thật lớn và 1 đến 2 câu mỗi màn, ví dụ Game 1: đêm bão, bạn là người được giao xem hồ sơ vụ người gác đèn mất tích; "Việc của bạn: tìm xem ai nói dối, và vì sao đèn tắt." Có nút Bỏ qua rõ.
- Học thao tác NGAY TRONG việc thật: mỗi thao tác lần đầu hiện một mũi tên hoặc vòng sáng chỉ đúng chỗ kèm một dòng ("Chạm vào tờ này để đọc"), biến mất sau khi làm đúng. Tối đa 1 gợi ý trên màn tại một lúc.
- THANH VIỆC ĐANG LÀM (mission strip), cố định trên cùng mọi game: một câu "Bạn đang tìm: …" và một nút "Làm gì tiếp?" mở gợi ý bậc 1. Cấu trúc dữ liệu chung (src/shared/mission.js) để làn 2 tái dùng: làn 2 sẽ tự dựng bản riêng nếu bạn chưa gộp, sau đó điều phối hợp nhất.
- Game 1: lúc mở bàn phải THẤY ĐỦ: chế độ xem toàn cảnh vừa khít cả 14 tờ (có thể thu nhỏ có nhãn rõ), chạm tờ nào phóng ra tờ đó. Tờ cần đọc trước được làm nổi (viền sáng) theo thứ tự câu chuyện, tờ khác mờ dần. Câu mở "Cùng một phút không?" đổi thành câu chuyện người nghe hiểu.
- Không có ngõ cụt: mọi màn luôn có đúng một nút chính nổi bật, các nút khác thứ yếu.

## C. ĐỌC DỄ, DÙNG DỄ
- Chữ nội dung >= 16px (điện thoại >= 15px), chữ phụ >= 13px, dòng <= 62 ký tự, giãn dòng >= 1.55, tương phản >= 4.5:1 trên nền tối; kiểm bằng script đo (thêm vào scripts/check-visual-density.mjs hoặc tạo scripts/check-readability.mjs, đưa vào gate).
- Nút >= 44px, khoảng cách giữa các nút >= 8px, nút chính một màu duy nhất trong cả bộ game.
- Mật độ chữ vẫn <= 220 ký tự hiện sẵn, <= 14 điều khiển. Chữ dài vào ngăn kéo "Đọc thêm". Nhưng ĐỪNG giấu lời chỉ việc.
- Trang chủ (index.html): hiện rõ "Chơi từ đâu?" với một nút đề nghị cho người mới (Game 1), mỗi game một câu mô tả bằng văn nói, thời lượng ước lượng, nhãn độ khó, và "Đang chơi dở" nếu có save.
- Mỗi màn đổi trạng thái (đúng, sai, nhận vật mới) phải có phản hồi tức thì bằng hình + chữ 1 dòng + âm nhẹ (tôn trọng chế độ yên tĩnh).

## D. MÁU ME NHẸ (có kiểm soát, đúng cốt truyện, không có án mạng)
Hiểu "nhẹ" là dấu vết và bằng chứng của nguy hiểm thật, không phải cảnh giết chóc. Không thi thể. Minh vẫn sống (sự thật trong docs/astra/bible.md không đổi). Ví dụ được phép:
- vệt máu loang trên bậc đá và sợi xích, bàn tay Minh rách vì kéo xích, miếng băng thấm máu trong hộp cứu thương, vệt tay đẫm máu in trên màn sắt hoặc sổ trực, áo mưa dính máu khô, nước trong chậu hồng nhạt, mảnh kính vỡ dính máu ở cửa sổ.
- hiệu ứng: giọt đỏ nhỏ chậm xuống ảnh, vết bàn tay hiện lên khi bật đèn UV, tiếng nhỏ giọt, màn hình đỏ sẫm chớp một nhịp khi sợ.
Bắt buộc:
- Sửa hộp báo hiệu đầu game và src/shared/safety.js: bỏ câu "Không có máu me"; thay bằng nói rõ "Có vết máu và cảnh rợn nhẹ, không có cảnh giết người." Thêm công tắc "Làm dịu hình ảnh máu" (mặc định BẬT theo lựa chọn người chơi trong hộp báo hiệu: hai nút "Giữ nguyên" và "Làm dịu"). Khi làm dịu: ảnh máu được phủ lớp mờ/chuyển sang màu xám và hiệu ứng đỏ tắt; vẫn đủ chứng cứ để giải đố.
- Mọi vật chứng có máu vẫn phải cần cho một lập luận thật (không trang trí). Ghi vào data: field "blood": true để công tắc xử lý được.
- Gen ảnh mới bằng REAL=1 (kiểu ảnh phim 1999, không thẩm mỹ game): 6 đến 10 ảnh vết máu và vật chứng. Prompt không có hình xác, không bạo lực trực diện; chỉ vết, dấu, vật dụng. Xem QA từng ảnh bằng contact sheet.
- Sửa tài liệu docs/council/01,02 (luật "không máu me") thành luật mới "máu nhẹ có kiểm soát", cập nhật data/shared/scares.json để vài khoảnh khắc rợn dùng hiệu ứng máu nhẹ (tôn trọng cấp L1-L3 và công tắc).

## E. KIỂM (bắt buộc, dán đầu ra vào result-14.md)
- Test: tests/ux-voice.test.mjs quét chữ người chơi: không từ thuật ngữ cấm (danh sách do bạn lập: "liên", "chồng theo mép", "hộp nhập", "trọng điểm" trần trụi...), không câu quá 28 từ, mọi nhãn nút <= 4 từ; tests/ux-onboarding: người mới mở game 1 tới việc thật đầu tiên trong <= 60 giây mô phỏng, <= 5 lần bấm.
- Playwright (Chrome thật): lấy ảnh 1366x768 và 390x844 của 8 điểm: trang chủ, mở đầu truyện, bàn khi mở, mở một tờ, hộp gợi ý, vật chứng máu, bật Làm dịu, kết. Lưu docs/evidence/r14-*.png. Tự xem ảnh bằng scripts/contact.mjs và ghi lại điều chưa ưng ý rồi sửa tiếp.
- `node scripts/gate.mjs` xanh, `npx vite build`, `npm run e2e` phần game 1, 4, meta (e2e cần cập nhật theo luồng mới). Commit từng chặng nhỏ, không đợi hết.
Khi xong nhắn điều phối: tệp đã đổi, ảnh trước/sau, các số đo, điều chưa làm.
