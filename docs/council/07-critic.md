# 07 - Phản biện độc lập "Mật Thất Lam" (người phản biện, mặc định hoài nghi)

Ngày: 17/12/2026. Đối tượng phản biện: `docs/01-master-plan.md` v1.0 và 6 tài liệu `docs/council/01..06`.
Mục đích: tìm chỗ kế hoạch sẽ vỡ TRƯỚC khi đội dựng, không phải chê cho vui. Mỗi mục có: vấn đề, hậu quả, sửa cụ thể.

Nhãn độ tin cậy (cùng quy ước với 04): [ĐÃ KIỂM] đã đối chiếu trực tiếp với tệp/repo hôm nay; [SUY] suy luận từ số liệu trong kế hoạch; [CẦN XÁC MINH] kiến thức ngoài, phải kiểm bằng nguồn hoặc người bản địa trước khi dựa vào.
Giới hạn: tôi chưa chơi thử trên thiết bị thật; về đối thủ chỉ đọc lại văn bản trang `casefile-tap01.html` (không thấy mô tả bút/ghi chú/gợi ý/âm thanh ở tập 01, không có thông tin điện thoại), nên mọi nhận định "đối thủ giỏi hơn ở đâu" ở mục 3 là giả thuyết cần kiểm, không phải sự thật.

---

## 1. Danh sách ưu tiên (xếp theo mức nguy hại tới việc "xong thật và chơi hay thật")

Mức: P0 = phải sửa trước khi M0 đóng; P1 = sửa trước M3 hoặc trước khi dựng phần liên quan; P2 = sửa trước M7.

### #1 [P0] Canon chưa tồn tại mà mọi thứ khác chờ nó
- Vấn đề: kế hoạch (mục 0) ghi bible mới 248 byte, chỉ có tiêu đề và tên tàu. M0-D4 giao việc khoá 10 câu canon cho làn Astra 1, trong khi chính kế hoạch nhận (R5) rằng làn Astra hay gián đoạn (tunnel tạm, giới hạn 100 giây, mất ngữ cảnh). Toàn bộ M2, M3, M4, M5 treo ở một tệp chưa viết, giao cho làn kém tin cậy nhất.
- Hậu quả: M0 không đóng, hai làn Astra viết nội dung trên số liệu minh hoạ của hội đồng (23:47, "Hải Âu 07", 4 thuyền viên) rồi phải đập đi làm lại. Mỗi ngày trễ ở đây là trễ nguyên cả đường găng.
- Sửa: (1) đặt hạn cứng 24 giờ; sau hạn mà bible chưa đủ 10 câu thì Claude tự viết "bible tối thiểu" (1-2 trang, đủ 10 câu mục 2.4 + lie_matrix 6x2) và Astra chỉ được MỞ RỘNG, không được thay đổi sự thật đã khoá. (2) Khoá canon theo 2 bước: `canon-lite.json` (chỉ 10 câu + 6 nhân vật + giờ) trong ngày 1, bản đầy đủ 120 mốc ở ngày 3-4; M2 chỉ cần canon-lite để bắt đầu. (3) Hạ ngưỡng M0-A4 "bản đồ thật >= 120 mốc" xuống "đủ cho 5 điểm mấu chốt, >= 60 mốc" ở M0, 120 mốc là mục tiêu M2.

### #2 [P0] Lịch không khớp đường găng, và nút cổ chai là một người
- Vấn đề [SUY, số liệu của chính kế hoạch]: đường găng M0(5) + M2(9) + M4(9) + M5(10) + M6(6) + M7(9) + M8(3) = 51 ngc, trong khi kế hoạch hứa "26-32 ngày lịch" (mục 3.0). Phần việc của Claude một mình: M0 gần như toàn bộ, M1 (6), phần lớn M2-D5/D6, M3 (7), duyệt RFC, ScareManager, M6 (6), M8 (3), cộng nghiệm thu lại mọi lệnh của hai làn Astra (tối thiểu ~35 ngc việc làm + việc duyệt). Astra 2 gánh dữ liệu G1 (14 tài liệu, 5 điểm mấu chốt, 25 dây) rồi lại nhận cả mã G2 từ M4 (R22 đã thừa nhận). Ước lượng "ngc" chưa từng được hiệu chỉnh bằng một lần làm thật (bible 1 ngày vẫn 248 byte).
- Hậu quả: M7/M8 trượt vô hạn; hoặc cắt âm thầm chất lượng ở khâu cuối (đúng thứ chủ dự án đòi "khó, lâu, kỹ" mất đầu tiên).
- Sửa: (1) tính lại ước lượng với hệ số 1,5 (ngưỡng R4 của chính kế hoạch): đường găng ~77 ngc; ghi vào Sổ thay đổi. (2) PHÁT HÀNH THEO TẦNG thay vì một cú M8: tầng 1 = Game 1 trọn vẹn (sau M3 + phần G1 của M7: thử người, duyệt văn hoá, trợ năng) công bố riêng, tầng 2 = G2, tầng 3 = G3 + liên game. Mỗi tầng tự đứng được (kế hoạch đã yêu cầu mỗi game kết thúc trọn vẹn). (3) Danh sách cắt cho 1.0 để đổi lấy chiều sâu: meta chỉ làm Meta A (cắt B, C xuống 1.1); 15 khoảnh khắc xuống 10 (giữ M01, M03, M05, M07, M09, M10, M12, M13, M14, M15); 30 cơ chế xuống ~22 (bỏ các cơ chế chỉ dùng một lần ở ngoài 11 cơ chế dùng chung); 84 ảnh xuống ~55 (P0 chỉ những ảnh người chơi nhìn quá 5 giây). (4) Giao thêm một "người thứ hai" cho việc duyệt: subagent S4 chạy lại gate và đóng dấu "lại chạy được" thay vì Claude chạy tay mọi thứ.

### #3 [P0] Kế hoạch lệch với repo đang có (hai engine, ảnh và tệp chưa commit)
- Vấn đề [ĐÃ KIỂM]: (a) repo đã có `src/game2/engine.js` (173 dòng) với mô hình dữ liệu riêng (`scenes/hotspots/cond/act`, khoá lưu `game2:state`) và `lanes/prompts/game2-engine.md`; kế hoạch lại định nghĩa engine `step(state, action)` + đồ thị + envelope `matthat-lam:save` và giao `src/game2/**` cho Astra 2 từ M4. Hai hợp đồng chồng nhau, kế hoạch không nhắc tới tệp có sẵn. (b) `public/img/` đã có 17 ảnh JPG (cover x3, desk-board, paper-aged, 9 ảnh `g2-*`, 3 ảnh `g3-*`) trong khi kế hoạch nói "đã có 5 ảnh", đặt đầu ra ở `public/assets/<game>/` dạng WebP và lên danh sách gen 84 ảnh, trong đó có nhiều cảnh trùng ý với ảnh G2/G3 đã gen. (c) `src/shared/audio.js` (98 dòng) và bàn điều tra `src/game1/main.js` (186 dòng: pan/zoom, UV, nối chỉ) đã có, kế hoạch coi M1 là viết mới. (d) `docs/01-master-plan.md`, `lanes/prompts/`, 12 ảnh mới và thay đổi `.gitignore` đều CHƯA commit (git status): một lần dọn thư mục là mất.
- Hậu quả: ba bản engine chạy song song, dữ liệu G2 của Astra 1 theo đồ thị không nạp được vào engine kiểu `scenes/hotspots`; ảnh trùng, tốn quota gen; mất việc đã làm.
- Sửa: thêm bước M0-D0 "kiểm kê" (1/2 ngày, làm trước mọi thứ): commit ngay các tệp chưa commit; quyết định rõ cho `src/game2/engine.js` (đề xuất: chuyển thành `src/game0/` làm mẫu, hoặc viết adapter `build-graph` đọc được dữ liệu của nó, KHÔNG để hai hợp đồng cùng sống); đưa 12 ảnh JPG có sẵn vào `manifest.d/*.json` với `promptHash: "legacy"` và đánh dấu "dùng làm ảnh neo", trừ chúng khỏi 84; thống nhất một thư mục đầu ra (`public/img` hay `public/assets`) rồi sửa C27; ghi tất cả vào Sổ thay đổi.

### #4 [P0] "Gate" do chính làn bị kiểm có thể sửa; và check-secrets tự bắt chính kế hoạch
- Vấn đề: (a) `check-ownership.mjs`, `gate.mjs`, `package.json` nằm trong worktree của từng làn; làn Astra chạy Codex `danger-full-access` (kế hoạch mục 0/R6) hoàn toàn có thể sửa script kiểm của mình trong nhánh của mình (kể cả vô ý, để "cho xanh"). Kiểm quyền sở hữu bằng mã mà bên bị kiểm sở hữu là kiểm tự chấm bài. (b) `check-secrets` đòi "0 kết quả cho mẫu `sk-`, `<khoá egg>`..." (M0-A9) trên toàn repo, nhưng chính dòng 246 của `docs/01-master-plan.md` chứa chữ `<khoá egg>` [ĐÃ KIỂM bằng tìm kiếm]. Hoặc gate đỏ ngay ngày đầu, hoặc ai đó loại `docs/` khỏi quét và khoá thật sẽ lọt vào tài liệu mà không ai biết. (c) `danger-full-access` còn đọc được mọi tệp ngoài worktree, kể cả `.env` có `IMG_KEY`.
- Hậu quả: lấn làn không bị bắt; hoặc gate đỏ vô nghĩa nên bị tắt; khoá lộ qua log của Astra.
- Sửa: (1) Claude chạy kiểm quyền sở hữu TỪ BẢN `main` chống lại worktree của làn (`node <main>\scripts\check-ownership.mjs --repo <worktree>`), đồng thời so băm của `scripts/**`, `package.json`, `eslint.config.js` trong nhánh làn với `main`: khác băm thì đỏ. Không tin gate chạy trong worktree làn. (2) `check-secrets` quét theo mẫu khoá THẬT (độ dài, tiền tố + ký tự) và có danh sách cho phép tường minh cho dòng tài liệu; hoặc đổi tài liệu viết "mẫu khoá nội bộ" thay vì chữ thật. (3) Khoá chỉ nằm ở biến môi trường của tiến trình gen ảnh do Claude/S1 khởi chạy; không truyền vào môi trường Codex; xoay khoá ngay vì khoá đã xuất hiện trong tin nhắn giao việc.

### #5 [P0] Âm thanh: nguồn sợ chính lại là phần rẻ nhất, mặc định tắt, và không ai nghe thử được
- Vấn đề: 02 mục 5.1 nói âm thanh là "80% hiệu quả sợ". Kế hoạch (C9) lại chọn: 100% tổng hợp (gió/mưa/sóng từ nhiễu lọc), tắt tiếng mặc định, tệp giọng <= 14 cái, <= 600 KB, bằng TTS tiếng Việt qua 9router. Mưa, sóng, gió tổng hợp bằng nhiễu lọc dễ nghe giả và mệt tai; TTS tiếng Việt không ra giọng Trung, không "ru", không "gọi tên giữa đêm" thật được. M5-A5 đòi "thử tai 10 phút" nhưng không giao cho ai nghe (làn Astra và subagent không có tai) [ĐÃ KIỂM: không có người nghiệm thu được nêu tên]. Thêm: trên iOS, WebAudio bị công tắc chuông (silent switch) tắt tiếng; kế hoạch chỉ xử lý trạng thái `interrupted`. Và mọi khoảnh khắc rợn phụ thuộc âm thanh sẽ mất tác dụng ở người chơi tắt tiếng (đi tàu xe, 40% người chơi di động [SUY]); "Chế độ yên tĩnh" không phải là "âm thanh tắt".
- Hậu quả: game "kinh dị tâm lý" mà tai nghe thấy giả thì mọi cảnh rợn thành hài; người dùng iPhone tưởng game hỏng tiếng.
- Sửa: (1) nới C9: cho phép 5-6 vòng lặp thu thật giấy phép CC0/CC-BY (mưa trên mái tôn, sóng vỗ đá, gió hú, còi sương xa, máy phát điện) mono 64 kbps, mỗi vòng <= 120 KB, tổng <= 700 KB; trộn thêm lớp tổng hợp để không lặp; ghi giấy phép vào `docs/CREDITS.md`. (2) Giọng gọi tên, lời ru, câu radio: nhờ MỘT người thật (chủ dự án hoặc người nhà gốc miền Trung) thu bằng điện thoại, 14 câu x 3 lần thu, khoảng 30-40 phút; TTS chỉ là bản tạm. Đây là việc 1 buổi, đáng hơn 10 ngc tinh chỉnh tổng hợp. (3) Giao rõ người nghe: chủ dự án ký tên vào `audio-listening-log.md`; thiếu chữ ký thì M5 không đóng. (4) iOS: đặt `navigator.audioSession.type = 'playback'` (Safari 16.4+) và, để dự phòng, phát một thẻ `<audio>` im lặng lặp trong cử chỉ đầu; thêm test thủ công trên iPhone thật với công tắc chuông bật/tắt. (5) Mỗi khoảnh khắc trong 02 mục 3 có thêm cột "âm thanh tắt": thay bằng hiệu ứng hình/chữ tương đương, test mô phỏng chạy cả 3 chế độ (thường, yên tĩnh, tắt tiếng).

### #6 [P0] Không có chương dạy chơi, trong khi bàn điều tra có 8 công cụ và 5 cử chỉ
- Vấn đề [ĐÃ KIỂM]: tìm "hướng dẫn / tutorial / onboarding / dạy / Cách chơi" trong `01-master-plan.md` không ra kết quả nào; chỉ 03 nhắc "mở màn/dạy" cho G2 (phút 0-5). Game 1 đưa người chơi vào bàn 4000x2800 với kính lúp, UV có `charge`, bút, ghim, chỉ + nhãn quan hệ, thả chồng, thước, máy tính, lịch, Ctrl+K, đèn dầu gợi ý 3 bấc. Chưa kể trước đó họ đi qua màn cảnh báo, cổng âm thanh, cài đặt.
- Hậu quả: người chơi mới (đối tượng "đọc hồ sơ" trên điện thoại) rời đi trong 5 phút đầu; công cụ "bắt buộc dùng >= 3 lần" biến thành việc vặt vì không hiểu để làm gì.
- Sửa: thêm giao phẩm M1-D9 "Chương mở đầu 6-8 phút" (một hồ sơ nhỏ 3 tài liệu): mỗi công cụ được mở khoá và dạy ĐÚNG MỘT LẦN bằng một nhiệm vụ nhỏ (kéo, mở tài liệu, kính lúp, bút gạch, thả chồng so giờ); mở khoá công cụ theo tiến trình (bắt đầu 3 công cụ, thêm UV ở tài liệu thứ 4, thước/máy tính/lịch khi tài liệu cần) thay vì đưa đủ 8 ngay. Nghiệm thu đo được: 5 người chưa chơi bao giờ, không ai hướng dẫn, >= 4/5 hoàn thành chương mở đầu; thời gian tới "à ra thế" đầu tiên <= 8 phút; số chạm từ mở trang tới tài liệu đầu tiên <= 3 (gộp màn cảnh báo + cổng âm thanh thành một màn: "Chơi bình thường có tiếng / Chơi yên tĩnh / Không âm thanh").

### #7 [P0] Hạ tầng triển khai và kiểm thử trên điện thoại thật chưa có chỗ chạy
- Vấn đề: service worker chỉ chạy ở HTTPS hoặc localhost; `crypto.subtle` (SHA-256 cho đáp án băm, C19) cũng chỉ có ở ngữ cảnh an toàn. Kiểm thử điện thoại thật thường qua `vite --host` bằng địa chỉ LAN `http://192.168.x.x` (đúng script `dev`/`preview` hiện có) = KHÔNG an toàn: SW không đăng ký, `crypto.subtle` là `undefined`, mọi ô nhập đáp án không chấm được, nhưng bot desktop trên localhost vẫn xanh. Kế hoạch để "nơi triển khai do chủ dự án chọn" tới M8, trong khi M6-A5 (ngoại tuyến) và M7-A7 (3 thiết bị thật, 4G thật, iOS) cần một URL HTTPS từ trước.
- Hậu quả: lỗi chỉ lộ ở M7, phút chót; "ngoại tuyến" chưa từng được thử trên máy thật.
- Sửa: (1) viết SHA-256 thuần JS (~1 KB, đã có sẵn thuật toán gọn) thay vì phụ thuộc `crypto.subtle`; test chạy một lần với `crypto.subtle` bị vô hiệu. (2) Đề xuất chủ dự án chọn nơi tĩnh HTTPS miễn phí ngay ở M0 (repo `thepKz/escape-room` đã có `origin`, `base: './'` đã hợp với địa chỉ có đường dẫn con); mỗi tag mốc tự đẩy một bản xem trước; lúc đó kế hoạch có URL để gửi người thử. Quyết định chọn nơi thuộc về chủ dự án, không tự mở tài khoản. (3) Thêm `scripts/check-secure-context.mjs`: chạy bản build với `crypto.subtle` và `serviceWorker` giả là không có, game vẫn chơi được (chỉ mất ngoại tuyến).

### #8 [P0] Cách đo chất lượng câu đố dễ bị "xanh giả" và người thật đến quá muộn
- Vấn đề: (a) cổng chất lượng đếm SỐ test (>= 60, 150, 250, 320, 340): làn Astra sinh được 100 test tầm thường trong vài phút; số lượng không đo chất lượng (định luật Goodhart). (b) R3 đã thừa nhận bot dùng `dispatch` cho phần lớn `witnessPath`; chỉ 6 bước mỗi game đi bằng giao diện thật, tức 7-15% của 40-90 nút (G2) [SUY]. Hotspot sai, nút bị che, cử chỉ nhầm ở 85% còn lại không ai bắt. (c) Bộ giải kiểm mô hình dữ liệu, không kiểm câu đố cảm quan: gương/tia sáng P15, dò tần P21, Morse P22, ô trượt P13. Chúng chỉ được thử bởi người ở M7, khi mọi thứ đã dựng xong, sửa là đập đi làm lại. (d) Người nghiệm thu kết quả của S2 "kiểm công bằng" vẫn là một LLM.
- Hậu quả: câu đố "đúng trên giấy, hỏng trên tay"; phát hiện muộn nhất, đắt nhất.
- Sửa: (1) thay ngưỡng đếm test bằng: kiểm đột biến (`scripts/mutate-check.mjs`: mỗi câu đố đổi một giá trị trong dữ liệu, bộ test PHẢI đỏ; ngưỡng >= 90% đột biến bị bắt) và "mỗi câu đố có >= 1 test âm" (đáp án sai, thiếu vật, sai thứ tự). Giữ số test như chỉ báo phụ. (2) Bot giao diện tổng quát: mỗi hotspot/nút có `data-action`/`data-needs`, một bot Playwright chung đọc `witnessPath` và nhấp thật ở >= 60% bước (chạy ban đêm, không trong gate nhanh); chi phí thấp vì mọi hành động đã ở dạng dữ liệu. (3) THỬ GIẤY SỚM ở M2: với mỗi game, 5 câu đố khó nhất (D >= 4) cho 2 người ngoài đội thử trên bản thô (không ảnh đẹp, chỉ dữ liệu + giao diện tối thiểu), ghi thời gian và chỗ kẹt; sửa trước khi dựng ảnh/âm. (4) Kiểm duyệt cuối của S2 do con người ký: chủ dự án tự chơi từng điểm mấu chốt một lần ở M3 và ghi "đã tự giải / phải xem gợi ý bậc N".

### #9 [P1] Người thử, dữ liệu thử và duyệt văn hoá đều đến quá muộn, và chưa có đường thu dữ liệu
- Vấn đề: M7 cần ~20 người ngoài đội (>= 4 mỗi game, 6 người nhạy cảm, 2-3 người làng chài duyệt văn hoá, 3 thiết bị). Chưa ai được giao tuyển (R13 chỉ nói "chủ dự án lên danh sách từ M3"). Telemetry (`puzzle-telemetry.csv`) "chỉ cục bộ, không gửi đi": người thử ở xa lấy gì gửi về cho đội? Không có nút xuất. Duyệt văn hoá ở M7, tức SAU khi cả tiền đề (miền Trung, Cá Ông, lệ đèn không tắt) đã thành ~40 ngc nội dung.
- Hậu quả: M7 không đóng được (kế hoạch tự nói thiếu người thì không đóng), hoặc đóng bằng dữ liệu bịa.
- Sửa: (1) giao tuyển người cho chủ dự án với mốc ngày; mẫu thông tin + đồng ý tham gia (không thu tên, loại người dưới 18 tuổi khỏi nhóm "nhạy cảm"). (2) Thêm giao phẩm M3-D8 "Xuất nhật ký thử" (một nút, tạo tệp JSON ẩn danh: thời gian từng bước, số gợi ý, chỗ kẹt, thiết bị; người thử gửi tệp lại). (3) Dời "duyệt văn hoá sơ bộ" lên M0/M2: gửi bảng tín ngưỡng 11 dòng + tiền đề (3 trang) cho 2 người đọc trước khi viết nội dung; duyệt đầy đủ ở M7 là bước xác nhận chứ không phải lần đầu.

### #10 [P1] Tiền đề dễ bị đoán trước vì giống vụ nổi tiếng; điểm lỗi đơn ở giờ lệch 11 phút
- Vấn đề: (a) bộ chi tiết của G1/G2 (bão, đèn tắt, người gác đèn biến mất, mâm cơm bày sẵn với 7 chén, áo mưa còn trên móc, nhật ký ghi sự việc không khớp) trùng nhiều với vụ Flannan Isles (1900) và kiểu "tàu ma Mary Celeste"; bộ 3 kết luận lấy cơ chế Obra Dinn. Người chơi biết các vụ này sẽ đoán lời giải từ chi tiết "mồi" [CẦN XÁC MINH: kiểm bible khi có]. Báo cáo độc đáo S7 chỉ so với đối thủ, không so với tiền lệ. (b) Giờ lệch 11 phút: ít nhất 3 trong >= 6 mâu thuẫn chỉ lộ khi cộng +11, mà bằng chứng của độ lệch (biên bản kiểm định) lại nằm ở chữ ẩn UV (03 Meta A). Bỏ lỡ một dòng chữ ẩn là mất một nửa suy luận, vi phạm luật 8 (chi tiết quyết định xuất hiện >= 2 lần ở hai dạng). (c) Caesar độ dịch 11 "vì 11 phút" là liên kết do tác giả áp đặt, người chơi không có lý do suy ra (đúng lỗi "đáp án nằm trong đầu tác giả", 01 mục 7 lỗi 10).
- Hậu quả: lời giải bị lộ sớm hoặc câu đố trông tuỳ tiện; người chơi bỏ lỡ UV bị kẹt ở G1 mà không biết vì sao.
- Sửa: (1) mở rộng S7: so với Flannan Isles, Mary Celeste, phim/ game về hải đăng; liệt kê chi tiết trùng, thay ít nhất 2 chi tiết "mồi" nhận ra ngay bằng chi tiết bản địa; lời giải KHÔNG dùng "sóng cuốn/ ngộ độc/ đánh nhau rồi rơi xuống biển" ở dạng quen thuộc. (2) Độ lệch 11 phút phải có >= 2 nguồn khác dạng trong G1 (một nhìn thấy ngay: ảnh đồng hồ + dòng ghi tay "sửa đồng hồ"; một ẩn UV) và công cụ "Hiệu chỉnh đồng hồ" trong thước/máy tính để người chơi tự thử lệch. (3) Caesar: đổi thành khoá có lý do: ví dụ khoá là SỐ chữ cái của một từ đã gặp, hoặc cho người chơi thử cả 26 độ dịch (đã đảm bảo 1 nghiệm), nối với "11" bằng mảnh giấy ghi "lệch 11" nằm cạnh bảng mã.

### #11 [P1] Ngân sách và phạm vi kỹ thuật tự mâu thuẫn
- Vấn đề [SUY, từ số liệu trong 1.4/M5-A10]: engine <= 30 KB + 3 game x 60 KB + hub 25 KB = 235 KB > trần 220 KB của chính kế hoạch (M6-A8). M5-A10 lại cho "mỗi game <= 90 KB gồm engine" (3 x 90 = 270 nếu tính riêng). Engine đang phải chứa: store/bus/save/migrate/clock/rng/i18n/input/graph/hints/audio/ScareManager + thư viện 11 cơ chế dùng chung + tổng hợp âm thanh (28 công thức ở 05 mục 9) + panzoom + UV canvas, trong 30 KB. Giới hạn gate "toàn bộ <= 3 phút" (M8-A1) nhưng gate gồm axe 6 màn x 4 hồ sơ, 3 bot trọn game, 134 tổ hợp chữ, build, ảnh chụp: khó dưới 3 phút trên một máy.
- Hậu quả: ngân sách bị nới bằng "RFC" ngay từ M4, mất ý nghĩa của gate; gate chậm khiến đội tắt nó.
- Sửa: tính lại bảng một lần ở M0 (đo engine thật sau khi viết khung, trước khi hứa số); tách `audio` thành chunk tải lười (chỉ tải sau khi bấm "Bật âm thanh"); đặt trần từng chunk thay vì trần tổng; gate chia hai tầng (nhanh <= 60 giây chạy mỗi commit; đầy đủ <= 10 phút chạy trước hợp nhất), sửa M8-A1 thành "đầy đủ <= 10 phút".

### #12 [P1] Quy trình ảnh sẽ cho ra ảnh "dán nhãn", không ra cảnh liền mạch
- Vấn đề: (a) khoảng 6/23 vật G2 là trong suốt hoặc phản chiếu (lăng kính, mảnh thấu kính Fresnel, gương, la bàn có nắp kính, đèn bão có chụp thuỷ tinh, cầu chì thuỷ tinh): khử nền xanh lục (chroma key) KHÔNG phục hồi được độ trong suốt, viền xanh loang lên đồng thau và kính. (b) vật chụp "studio trung tính" dán lên nền "điện ảnh xanh" cho ra cảm giác sticker (khác ánh sáng, khác tỉ lệ, không có bóng). (c) bốn góc nhìn của "cùng một phòng" sinh từ bốn lời nhắc độc lập: kiến trúc, đồ đạc, ánh sáng sẽ khác nhau nên người chơi thấy "đổi phòng" thay vì "quay đầu". (d) ảnh có số đếm quan trọng (5 bóng người, 7 chén) phụ thuộc mô hình sinh vốn đếm sai thường xuyên. (e) kế hoạch cho phép gen lại ảnh lỗi ở M7 trong khi hotspot đã đo trên ảnh cũ.
- Hậu quả: chất lượng thị giác thấp hơn bản quét thật của đối thủ; hotspot trượt; công đo lại.
- Sửa: (1) vật trong suốt không cần alpha: đặt tất cả vật trong túi đồ trên "thẻ" nền tối bo tròn (không alpha), chỉ vật rắn nhỏ mới cần tách nền; còn vật trong suốt dùng vẽ SVG/CSS đơn giản làm biểu tượng. (2) vật chỉ xuất hiện NỔI trong cảnh khi cảnh được thiết kế sẵn chỗ (ảnh nền sinh kèm ô trống), còn lại hiển thị trong "cận cảnh" riêng. (3) mỗi phòng 1 ảnh neo + các góc là TẤM CẮT/DỊCH của cùng ảnh 1536x1024 (ví dụ 3 vùng cắt 16:9 + zoom 1,6x) hoặc dùng chỉnh sửa có ảnh tham chiếu nếu endpoint hỗ trợ; chỉ khi đó thêm góc nhìn sinh mới. (4) khoá ảnh G2 ở cuối M4: sau mốc đó mọi lần gen lại phải kèm phiếu "đo lại hotspot". (5) bất kỳ ảnh có số đếm nào thì chọn cảnh mà người chơi đếm bằng tay (zoom), ghi đáp án đếm vào `art-qa.md` TRƯỚC khi viết dữ liệu.

### #13 [P1] Nội dung đủ cho 60-90 phút chưa được lập dự toán (nhất là Game 1)
- Vấn đề: kế hoạch tính giờ bằng `T_e` ước của tác giả và đường cong 03, nhưng không có ngân sách chữ/dữ liệu. Phép tính thô [SUY]: G1 = 14 tài liệu, >= 30 mặt, 6 mâu thuẫn, 25 dây, 5 điểm mấu chốt. Nếu trung bình 350 từ/tài liệu = ~4.900 từ; đọc trên điện thoại 150-180 từ/phút ≈ 27-33 phút thuần đọc ≈ 30-37% của 90 phút, lệch với tỷ lệ 20:55:25 (tìm : hiểu : làm) mà kế hoạch tự đặt, vì "đọc" không nằm trong ba pha đó. Đến 7.000 từ thì đọc > 45 phút. Chữ viết tay (Patrick Hand) trên ảnh nền giấy ở 390 px, dài > 40 từ, khó đọc. G2: 14-16 câu đố trong 80 phút = 5,0-5,7 phút/câu kể cả di chuyển; với phân bố khó của 03 (D1-2 >= 35%) thì trung vị chỉ ~65-75 phút nếu T_e của D1 là 2 phút [SUY]. G3: 10 câu đố tuần tự (frontier 2-3, dọc nhiều) trong 65 phút: một chỗ kẹt khoá cả game. Chưa ước khối lượng viết: ~140 mục gợi ý (3 bậc x (5 điểm mấu chốt + ~41 câu đố)), mỗi mục <= 220 ký tự, cộng `solutionTrace`, ~12 lỗi thời đại, 6 giọng nhân chứng, ~120 mốc giờ.
- Hậu quả: hoặc ngắn hơn lời hứa (45 phút), hoặc dài vì đọc (người chơi mệt, bỏ), hoặc nội dung đuối ở cuối vì Astra hết công.
- Sửa: (1) đặt ngân sách chữ: G1 tổng 4.500-6.000 từ tài liệu (script đếm từ trong `data/game1`; > 6.500 thì cắt), mỗi tài liệu <= 600 từ, mỗi mặt <= 220 từ; chữ dài dùng phông đánh máy, chỉ ký tên/ghi chú ngắn dùng viết tay. (2) "Chế độ đọc" là lối chính trên điện thoại: chạm tài liệu mở toàn màn hình cuộn dọc, giữ bút/kính lúp/UV; bàn 4000x2800 là chế độ xem tổng cho màn lớn. (3) tăng chiều sâu bằng mối nối, không bằng độ dài: mỗi điểm mấu chốt >= 1 câu "suy luận thật" mất >= 6 phút, và một phần "tự kiểm" (người chơi tự lập bảng giờ). (4) G3 thêm 2 câu đố song song (dự bị) để frontier >= 2. (5) thêm một dòng ngân sách việc viết vào M2: số mục gợi ý, số từ, giờ ước.

### #14 [P1] Trợ năng được hứa nhiều hơn khả năng chứng minh
- Vấn đề: M6-A7 nói "mọi câu đố nghe có phương án nhìn", "G2, G3 có phương án chạm một lần cho mọi thao tác". Nhưng chế độ Danh sách (cho trình đọc màn hình) chỉ nói tới G1. G2/G3 là cảnh ảnh AI + hotspot + gương/tia sáng/Morse/dò tần; ai viết mô tả thay thế (alt) cho 55-84 ảnh? Không có trong giao phẩm. `axe-core` chỉ bắt được một phần lỗi, không thay được thử với NVDA/TalkBack/VoiceOver. UV cần "rà đủ chậm" là thao tác phụ thuộc vận động (có công tắc "UV tức thì" là tốt, nhưng chưa là mặc định gợi ý).
- Hậu quả: tuyên bố "WCAG AA" không đứng vững; người dùng trình đọc màn hình thực tế chỉ chơi được G1.
- Sửa: (1) viết thẳng phạm vi: G1 hỗ trợ trình đọc màn hình đầy đủ ở chế độ Danh sách; G2, G3 hỗ trợ "bàn phím + chạm một lần + mô tả cảnh", chưa cam kết trình đọc màn hình trọn vẹn ở 1.0 (ghi trong README). (2) `alt` là trường BẮT BUỘC trong manifest ảnh (test: 100% ảnh có alt, mỗi alt <= 140 ký tự), S5 biên tập. (3) thêm giao phẩm M7: 1 giờ thử mỗi game với trình đọc màn hình thật (TalkBack, VoiceOver) và 1 buổi bàn phím-only, ghi `docs/a11y-manual.md`. (4) mặc định bật "UV tức thì" khi phát hiện `prefers-reduced-motion` hoặc gợi ý ở màn cài đặt đầu.

### #15 [P1] Lưu tiến độ và ngoại tuyến: nền tốt nhưng có bốn lỗ hổng
- Vấn đề: (a) F12 của 04 (P0) nói "nhiều slot, xuất/nhập"; kế hoạch chỉ có MỘT envelope `matthat-lam:save`, "đặt lại" chỉ ở mức toàn bộ ("XOA" 2 bước), không có "chơi lại riêng một game" và không có nhiều hồ sơ (anh em dùng chung máy). (b) Safari xoá dữ liệu trang web không cài PWA sau 7 ngày không dùng [CẦN XÁC MINH phiên bản]; kế hoạch chỉ "nhắc" mà không có cơ chế cứu: không có nút "Sao lưu ngay" sau mỗi game xong, không nhắc theo thời gian. (c) PWA: bản SW hỏng hoặc mắc cache cũ là lỗi kinh điển ("bản mới không bao giờ lên"); kế hoạch có cập nhật an toàn nhưng không có "công tắc huỷ" (kill-switch) và không có cách người chơi tự gỡ bản cache hỏng. (d) precache cả game <= 6 MB nhưng chưa nói tải bậc `srcset` nào (nếu cả 480/960/1536 thì nặng ~1,75 lần).
- Hậu quả: người chơi mất tiến độ iPhone sau kỳ nghỉ; hoặc kẹt ở bản lỗi không thoát được.
- Sửa: thêm `profile` nhiều hồ sơ (>= 3) ở envelope v1 (rẻ nếu làm ngay, đắt nếu di trú sau); nút "Chơi lại game này" tách khỏi "Xoá tất cả"; sau mỗi game xong, tự gợi ý xuất sao lưu; `sw.js` đọc `/sw-kill.json` mỗi lần mở, nếu `{"kill":true}` thì tự huỷ đăng ký và xoá cache; precache chỉ bậc 960 (và 480 cho `saveData`); nút "Làm mới dữ liệu ngoại tuyến" trong Cài đặt.

### #16 [P1] Chống lộ lời giải tự mâu thuẫn với màn kết
- Vấn đề: M2-A15 đòi "`dist/` không chứa chuỗi lời giải của 5 điểm mấu chốt dạng rõ". Nhưng màn kết 5 phần (M3-A7) và "Báo cáo bổ sung" hiển thị "câu chuyện thật" bằng chữ; nội dung đó phải nằm đâu đó trong `dist/` (chunk tải lười), và nhóm precache `game1` sẽ chép nó vào máy người chơi. Nghĩa là test hoặc sai, hoặc đã bị nới lỏng ngầm. Đáp án băm 4 chữ số (khoá số) thì dò ngược trong một phần nghìn giây.
- Hậu quả: test xanh giả hoặc đỏ vĩnh viễn; thông điệp "chống lộ" với chủ dự án sai.
- Sửa: phân biệt hai việc: (1) "không lộ qua bấm nhầm Lời giải" (đã đủ bằng chunk tải lười sau điều kiện); (2) "khó đọc trước khi giải" (mã hoá chunk sự thật bằng AES-GCM, khoá dẫn xuất từ bộ đáp án đúng đã băm, để chỉ giải mã được sau khi đã nhập đúng; không cần máy chủ). Chọn (2) cho chunk `canon.truth`, sửa M2-A15 thành: "chuỗi lời giải không xuất hiện ở dạng rõ trong bất kỳ tệp nào của `dist/`" và nêu rõ giới hạn trong README (không phải bảo mật thật). Nếu thấy phức tạp thì chấp nhận chunk dạng rõ và đổi tên test thành "không lộ trong chunk vào đầu/precache lõi".

### #17 [P1] Văn hoá và đạo đức: năm điểm chưa được chặn
1. Thảm hoạ thật [CẦN XÁC MINH]: tháng 11/1999 miền Trung có đợt lũ lịch sử (nổi tiếng ở Huế, đầu tháng 11) gây nhiều thiệt hại; vụ án đặt đêm 14/11/1999 ở một đảo miền Trung gần như trùng thảm hoạ có thật. Luật cấm của chính 02 mục 7.2: "không dùng sự kiện thảm hoạ có thật". Sửa: kiểm lịch bão/lũ của tháng đó, và nếu trùng thì dời mốc thời gian (kéo theo đổi "Chủ nhật" ở 01 loại 5 và Meta A) HOẶC chuyển tỉnh/đặt "một cơn bão nhỏ không được ghi chép" và ghi rõ trong Lời tác giả. Quyết định trước khi bible khoá, không sau.
2. "Người thứ năm trên tàu / người thứ bảy trên đảo" + "sợ liên luỵ lý lịch" + tàu cá mất tín hiệu trong thập niên 1990 gần như chắc chắn gợi tới vượt biên/ buôn người. Đây là chủ đề đau với nhiều gia đình và nhạy với cơ quan quản lý. Sửa: bible phải nêu danh tính và lý do của hai "người thừa" và đưa cho người duyệt đọc ở bước sơ bộ; không để mơ hồ kiểu gợi ý.
3. Phương ngữ [CẦN NGƯỜI BẢN ĐỊA XÁC NHẬN]: 01 mục 5 dùng "chớ, răng, rứa" cho "Nam Trung Bộ"; "răng/rứa" thường thuộc vùng Bắc Trung Bộ - Huế, còn từ Quảng Nam trở vào hay dùng "chi, mô, tê, rứa". Sai phương ngữ là thứ khán giả miền Trung bắt ngay và chê "dựng". Sửa: chốt MỘT địa phương hư cấu có phương ngữ rõ trong bible, đưa người bản địa đọc 6 câu thoại mẫu trước khi viết hàng loạt.
4. Hư cấu lẫn với tín ngưỡng thật: lệ "đèn không tắt trước canh một", "gõ ba tiếng", "hương 4 nén là điềm" nằm cạnh Cá Ông, cúng cô hồn thật. Người chơi (và học sinh) có thể nhớ nhầm là phong tục thật. Nhãn [Hư cấu Lam Đảo] chỉ ở tài liệu nội bộ; "Lời tác giả" chỉ hiện CUỐI game, người bỏ giữa chừng không bao giờ thấy. Sửa: một dòng ở màn cảnh báo ban đầu ("nhân vật, địa danh và một số tập tục trong game là hư cấu") và lời giải thích ở menu; trong thoại luôn gán "người đảo này tin vậy".
5. Hải đồ và toạ độ (G3, Meta B): vĩ độ/kinh độ + hải đồ + "đảo thứ hai Cồn Sao" trên vùng biển thật của Việt Nam dễ chạm vấn đề chủ quyền biển đảo (đường biên, tên quần đảo) và bản đồ do mô hình sinh có thể vẽ đường bờ thật/sai. Sửa: dùng LƯỚI GIẢ (ô A-L, 1-12) và hải đồ vẽ tay hư cấu, không nhãn vĩ độ/kinh độ thật, không vẽ đường bờ nhận ra được; kiểm bằng mắt từng bản đồ trước khi nhận; cấm trong dữ liệu tên quần đảo/đảo thật.

### #18 [P1] Bản quyền, giấy phép và điều khoản dịch vụ
- Vấn đề: (a) ảnh và giọng sinh qua 9router với model `cx/...` (có vẻ đi qua đăng ký/tài khoản dịch vụ khác) rồi phân phối công khai: chưa ai đọc điều khoản về quyền dùng đầu ra và về việc định tuyến qua proxy; tình trạng bản quyền của ảnh sinh bằng AI ở Việt Nam và Mỹ chưa rõ ràng. (b) Chân dung "người Việt" sinh bằng AI có thể giống người thật. (c) Tên người ("Tạ Quang Minh", "Nguyễn Thị Hạ") là tên phổ biến; trùng người thật là không tránh được nhưng cần câu miễn trừ chuẩn. (d) README/tài liệu công khai không nên nêu tên đối thủ, hay tuyên bố "hơn" khi chưa đo.
- Hậu quả: gỡ sản phẩm hoặc tranh chấp sau phát hành.
- Sửa: `docs/CREDITS.md` ghi nguồn từng loại tài sản (phông OFL, âm CC0, ảnh/giọng sinh) và điều khoản đã đọc kèm ngày; chủ dự án xác nhận được phép dùng đầu ra thương mại/công khai trước M8; lời miễn trừ "mọi tên người là hư cấu" ở Lời tác giả; kiểm chân dung bằng mắt và tránh dùng tên + mặt gắn với nghề thật; README không so sánh trực tiếp với trang khác.

### #19 [P2] Khoảnh khắc rợn phụ thuộc cổng âm thanh/chế độ; thiếu ma trận trình duyệt
- Vấn đề: ScareManager mô phỏng 1000 lần tốt, nhưng chỉ mô phỏng nhịp, không mô phỏng người chơi không có âm thanh. Không có ma trận trình duyệt tối thiểu (iOS Safari bao nhiêu, Chrome Android bao nhiêu): `100dvh` (Safari 15.4+), WebP, Pointer Events, `AudioContext` bản có tiền tố đều phụ thuộc phiên bản.
- Sửa: định nghĩa tối thiểu ở M0 (đề xuất iOS Safari 15.4+, Chrome/Edge 100+, Firefox 100+; Android WebView 100+), thêm màn "trình duyệt quá cũ" thân thiện và test dò tính năng; gate chạy 3 mô phỏng (thường, yên tĩnh, tắt tiếng).

### #20 [P2] Chấm điểm và gợi ý có thể phá cảm giác khám phá
- Vấn đề: bốn hệ thống chồng lên: đèn dầu 3 bấc, hạng S/A/B/C, phạt 10/20/40%, "thưởng nhanh" +10%, huy hiệu "Không gợi ý". Thưởng "Nhanh" khuyến khích đọc lướt trong game mà phần thưởng là đọc kỹ. Cải thiện hạng bằng cách bấm nhanh trái với "chơi lâu và kỹ" mà chủ dự án yêu cầu.
- Sửa: bỏ thưởng "Nhanh" khỏi điểm (giữ thời gian chỉ để thống kê); hạng chỉ dựa trên gợi ý + đúng lần đầu; ẩn mọi chỉ số trong lúc chơi (đã có), hiện ở màn kết.

### #21 [P2] Thiếu các việc nhỏ nhưng người chơi sẽ chạm tới
- Vấn đề: (a) không có đường thoát cuối cùng cho người thật sự bí sau nhiều giờ (C24 cấm nhảy thẳng tới kết luận): người chơi sẽ ra khỏi game và tìm lời giải trên mạng. (b) không có trang in/tải hồ sơ sau khi giải. (c) không có thẻ chia sẻ kết quả không spoil. (d) không có khoá "ghi nhớ vị trí đọc" trong tài liệu dài. (e) không có trang "Khắc phục sự cố" (âm thanh không có tiếng trên iPhone, tải lại lỗi).
- Sửa: "Xem lời giải đầy đủ" mở sau khi đã dùng S4 và xác nhận 2 bước, gắn nhãn "đã xem lời giải" không chê trách, vẫn cho kết thúc; `print.css` cho tài liệu đã mở; thẻ kết quả bằng canvas (hạng + thời gian, không tiết lộ); trang trợ giúp 1 màn.

---

## 2. Điều kế hoạch sai bằng con số hoặc tự mâu thuẫn (kiểm nhanh, sửa trong Sổ thay đổi)

| # | Chỗ | Mâu thuẫn | Sửa |
|---|---|---|---|
| a | Mục 3.0 vs M-sum | 51 ngc đường găng, nói 26-32 ngày | xem #2 |
| b | 1.4 vs M5-A10 vs M6-A8 | 30 + 3x60 + 25 = 235 > 220; "mỗi game <= 90 gồm engine" | xem #11 |
| c | 4.1 quyền ghi | không glob nào cho `tests/game1/*.test.mjs` (laws), `data/game2/puzzles/**` (C11), `public/assets/game*/**` (S1), `tests/game2/**` mà M2-D5 giao cho Claude (glob đó của Astra 2) | sửa bảng 4.1 và thêm glob cho S1 |
| d | C10 vs 06 | phông 160 KB (kế hoạch) vs 90 KB (06); M0-A7 chỉ kiểm tổng, không kiểm từng họ | giữ 160 nhưng đặt <= 55 KB mỗi họ |
| e | M0-A9 | quét `<khoá egg>` bắt chính kế hoạch (dòng 246) | xem #4 |
| f | M2-A15 vs M3-A7 | không chuỗi lời giải dạng rõ vs màn kết hiện sự thật | xem #16 |
| g | M0-A12 | "hub JS <= 25 KB" và "engine <= 30 KB" kiểm ở M0 khi chưa có engine thật | đo sau khi có khung, đừng hứa trước |
| h | 1.3 dòng 1-12 | cột đối thủ chỉ từ văn bản trang (kế hoạch tự nhận); "đo được điểm hơn" là mục tiêu chưa kiểm | giữ nhãn [CHƯA RÕ] đến khi M0-D9 xong; không nêu trong README |
| i | M7-A1 vs 01 7.1 | 80% đúng điểm 1-3 trước gợi ý bậc 3 vs "đúng T1-T3 >= 80%" khác ngưỡng nền | thống nhất một định nghĩa "đúng" (có/không dùng gợi ý bậc 1-2) |

---

## 3. Mười điều làm sản phẩm kém hơn đối thủ (giả thuyết cần kiểm; sửa kèm theo)

Ghi chú: "đối thủ" là các hồ sơ trên unsolvedcasevietnam.com. Bằng chứng về họ chỉ là văn bản trang (xem 04), nên mỗi điều là RỦI RO ta kém hơn, không khẳng định họ làm tốt.

| # | Ta có thể KÉM hơn ở đâu | Vì sao | Sửa cụ thể (đo được) |
|---|---|---|---|
| K1 | Độ chân thực vật chứng | Họ có hộp vật lý và ảnh quét giấy thật; ta là chữ HTML trên giấy CSS, ảnh sinh bằng AI, phông viết tay đều đặn, mộc/dấu "sạch": cảm giác "ứng dụng", không "hồ sơ thật" | Chụp 8-10 loại giấy, tem, dấu mộc thật bằng điện thoại (của chủ dự án, tự sở hữu) làm kết cấu; mộc là SVG có nhiễu mực và lệch tâm ngẫu nhiên theo `seed`; viết tay: 2 bản viết thật của 1 người, ghép bằng SVG, không dùng một phông cho mọi người. Đo: 5 người thử mù đánh giá "trông như hồ sơ thật" >= 4/5 điểm trên >= 70% tài liệu |
| K2 | Dễ vào | Họ chỉ cần "bay tới" và "nhấp đúp xem gần"; ta 8 công cụ, 5 cử chỉ, nhiều chế độ | #6: chương mở đầu, mở khoá công cụ theo tiến trình |
| K3 | Ma sát trước tài liệu đầu tiên | Họ vào thẳng bàn; ta có màn cảnh báo, cổng âm thanh, cài đặt, cách chơi | gộp màn; <= 3 chạm tới tài liệu đầu; hồ sơ lưu thì 1 chạm "Tiếp tục" |
| K4 | Mượt trên máy yếu | Họ là ảnh tĩnh; ta canvas UV, kính mờ, hạt, 55-84 ảnh, SW | "Chế độ nhẹ" tự bật khi `deviceMemory <= 4` hoặc FPS < 40 trong 3 giây: tắt blur, hạt, UV canvas (thay bằng mặt nạ CSS); đo trên 1 điện thoại Android tầm thấp thật, không chỉ throttle |
| K5 | Giọng văn và độ chắc của tay biên kịch | Hồ sơ của họ do người viết, có chủ ý; văn bản do LLM dễ cho mọi nhân chứng cùng một giọng, câu cùng độ dài, từ Hán Việt thừa | "Voice sheet" mỗi nhân vật: 12 từ hay dùng, 5 từ kiêng, độ dài câu trung bình, lỗi chính tả/ngữ pháp riêng (vd người học 5/12 viết sai "s/x"); test thống kê: đo độ dài câu và từ vựng giữa các nhân chứng, khác nhau >= ngưỡng; biên tập người thật (chủ dự án) đọc 5 lời khai |
| K6 | Dùng nhẹ trên điện thoại | Bàn 4000x2800 thu vào 390 px chưa chứng minh tốt hơn một trình xem tài liệu đơn giản; ngón tay che giấy, chụm xung đột cuộn | Chế độ đọc là mặc định trên điện thoại (#13); đo: người thử đọc xong 5 tài liệu trên điện thoại, >= 80% nói "không phải mò" |
| K7 | In và tải bản gốc | Họ cho tải từng tài liệu và cả hồ sơ; ta bỏ hẳn (để chống lộ) | `print.css` + "Xuất tài liệu đã mở" thành một tệp in được (chỉ phần đã mở, không lộ tầng sau) |
| K8 | Cộng đồng và chia sẻ | Họ gắn với hộp vật lý và người chơi chung; ta không có chia sẻ, không có "cùng chơi" | thẻ kết quả không spoil (canvas), mã "so khớp kết luận" ẩn danh để bạn bè so sánh KHÔNG cần máy chủ (mã nhỏ chứa băm các lựa chọn) |
| K9 | Chiều sâu một vụ | Rộng (3 game, 41 câu đố, 30 cơ chế) thì dễ mỏng; một hồ sơ chăm chút đủ có thể thắng ba game 70% | Phát hành G1 trước (#2); trước khi phát hành, đo "hơn" bằng so sánh mù: 3 người đã chơi hồ sơ của họ chơi 30 phút G1 và xếp hạng; < 2/3 chọn G1 thì chưa phát hành |
| K10 | Lối thoát cho người bí và độ ổn định | Họ có "Lời giải"; ta cố tình khó tới mức người bí rời đi; PWA mới lạ + lưu local dễ gặp lỗi mất tiến độ hơn một trang tĩnh | #21 (xem lời giải có xác nhận), #15 (nhiều hồ sơ, kill-switch, sao lưu); bot "mất tiến độ" chạy hằng đêm: 0 lần mất qua 200 lần tải lại ngẫu nhiên |

---

## 4. Danh sách thiếu theo chủ đề bạn yêu cầu

| Chủ đề | Đã có | Còn thiếu (làm cụ thể) |
|---|---|---|
| Âm thanh | graph master, limiter, 28 công thức, ScareManager, quiet | nguồn thu thật CC0 + giọng thật; người nghe ký; iOS silent switch; biến thể "tắt tiếng"; ngân sách CPU thật trên điện thoại (#5, #19) |
| Lưu tiến độ | envelope có phiên bản, `.bak`, di trú, xuất/nhập, đa tab | nhiều hồ sơ; chơi lại riêng một game; nhắc sao lưu theo game xong; xử lý hết dung lượng `localStorage` (bắt `QuotaExceededError`, thông báo, không im lặng mất dữ liệu) (#15) |
| Ngoại tuyến | SW theo nhóm, precache, cập nhật an toàn | kill-switch SW; bậc `srcset` trong precache; HTTPS để thử thật; kiểm tra "mất mạng giữa chừng khi tải nhóm game" (tải dở = trạng thái nhất quán) (#7, #15) |
| Trợ năng | token tương phản, Danh sách (G1), axe, chữ 150%, mù màu | alt ảnh bắt buộc; thử trình đọc màn hình thật; phạm vi G2/G3 nói thật; cỡ chạm kết hợp vận động (#14) |
| Kiểm thử câu đố | U1..U7, solver, bot, mô phỏng ScareManager | kiểm đột biến; bot giao diện tổng quát; thử giấy sớm (M2); câu đố cảm quan có người thật trước khi dựng ảnh (#8) |
| Trình duyệt | `100dvh`, iOS lưu ý | ma trận phiên bản tối thiểu, màn "trình duyệt cũ" (#19) |
| Phát hành | README, tag, đẩy `origin main` | URL HTTPS từ M0, bản xem trước theo mốc, phát hành theo tầng (#2, #7) |
| Pháp lý | CREDITS, báo cáo độc đáo | điều khoản đầu ra AI/TTS, miễn trừ tên, S7 so với tiền lệ (#10, #18) |

---

## 5. Việc nên làm trong 48 giờ (theo thứ tự)

1. Commit mọi tệp chưa commit (kế hoạch, `lanes/prompts`, ảnh `public/img`, `.gitignore`), rồi chạy kiểm kê M0-D0 (#3).
2. Đặt hạn 24 giờ cho bible; chuẩn bị "bible tối thiểu" của Claude để thay thế nếu quá hạn (#1).
3. Chuyển việc kiểm quyền sở hữu sang bản `main` và so băm script; loại bỏ khoá khỏi môi trường Codex; xoay khoá (#4).
4. Quyết định hosting HTTPS với chủ dự án (một câu hỏi); thay `crypto.subtle` bằng SHA-256 thuần JS (#7).
5. Gửi 2 người làng chài (chủ dự án tìm) tiền đề + bảng tín ngưỡng để đọc; kiểm lịch bão tháng 11/1999; chốt phương ngữ (#17).
6. Viết lại bảng 1.4 và đường găng với hệ số 1,5; ghi danh sách cắt cho 1.0 và kế hoạch phát hành theo tầng vào Sổ thay đổi (#2, #11).
7. Thêm M1-D9 chương mở đầu và tiêu chí nghiệm thu "5 người mới" (#6).

## 6. Điều kế hoạch làm TỐT (đừng đụng khi sửa)

- Logic game là hàm thuần + đồ thị phụ thuộc + solver `closure/deadStates` (06): đây là nền chống câu đố vô nghiệm tốt nhất của dự án; giữ nguyên.
- Mọi lời nói dối cần >= 2 nguồn bác bỏ khác loại, nhiễu có `cleared_by`, ba tầng sự thật (01): đúng tinh thần trinh thám công bằng.
- Không có trạng thái thua, đồng hồ bão là áp lực mềm; công tắc "Tôi thấy không ổn", yên tĩnh, tắt jump scare (02): đúng đạo đức nội dung.
- Bằng chứng chạy được thay cho lời báo cáo (N4), một cổng, `check-evidence`: đừng nới.
- Danh sách cắt/hoãn ở mục 2.2 và quy tắc "thêm một thì bỏ một" (R4): mở rộng nó thay vì thêm tính năng.
