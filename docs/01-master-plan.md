# 01 - Kế hoạch tổng "Mật Thất Lam" (trưởng dự án)

Người viết: trưởng dự án. Ngày: 17/12/2026. Phiên bản: v1.0 (khoá cho tới khi M0 đóng, sau đó chỉ sửa qua mục "Sổ thay đổi" ở cuối).
Nguồn đã đọc đủ: `docs/00-concept.md`, 6 tài liệu `docs/council/01..06`, `lanes/coord.md`, trạng thái repo, và hai làn Astra.
Đây là tài liệu để đội dựng sản phẩm thật. Khi tài liệu này mâu thuẫn với một tài liệu hội đồng, **tài liệu này thắng** (mục 2.3 liệt kê từng phán quyết). Khi mâu thuẫn với `bible.md` về SỰ THẬT của vụ án (tên, giờ, ai làm gì), **bible thắng**, nhưng chỉ sau khi nó qua cổng M0 (mục 3, M0-D4).

---

## 0. Trạng thái lúc viết (đã kiểm bằng cách đọc tệp, không tin báo cáo)

| Hạng mục | Thực tế | Hệ quả cho kế hoạch |
|---|---|---|
| Repo `escape-room` | Vite 6 đa trang, 4 entry viết tay, `src/shared/{panzoom,storage,theme.css,fonts.css}`, `src/hub`, `src/game1/{main.js,board.css,sample-case.js}` (mẫu 184 dòng), 5 ảnh (3 bìa, `desk-board`, `paper-aged`), `scripts/gen-image.mjs` (1 manifest, 1 phong cách cho mọi ảnh), chưa có `tests/`, chưa có lint, `"test": "node --test tests/"` (sai trên Node 24, xem 06 mục 4) | M0 phải sửa nền trước khi ai viết nội dung |
| Làn Astra 1 (`escape-room-astra`) | `docs/astra/bible.md` mới 248 byte, chỉ có tiêu đề "Đêm chỉ còn năm chữ ký" và dòng nói tên tàu cá là **Sáo Nâu**. Chưa có game 2, game 3, `data/game3` | Chưa có gì để đối chiếu ngoài 2 mẩu canon: tên tàu, "năm chữ ký". Mục 2.4 liệt kê 10 câu hỏi canon bible BẮT BUỘC trả lời |
| Làn Astra 2 (`escape-room-astra2`) | Chỉ có `BRIEF-1.md`. Chưa có `viet-context.md`, `game1-design.md`, `data/game1` | Brief ghi "đảo nhỏ ven biển miền **Bắc**", mâu thuẫn với hội đồng (miền Trung, Cá Ông). Phán quyết ở C1, mục 2.3 |
| Hội đồng | 6 tài liệu, tổng ~240 KB, đủ để khoá thiết kế | Phần việc còn lại là dựng, không phải nghiên cứu thêm |
| Hạ tầng gen ảnh | `cx/gpt-6-sol-image` qua 9router cục bộ, đã sinh 5 ảnh. Cloudflare tunnel giới hạn 100 giây đã được lách bằng stream | Gen ảnh chạy được; chỉ cần mở rộng manifest (mục 5) |

Việc đầu tiên sau khi đọc tài liệu này (không chờ ai): gửi hai làn Astra "Brief vòng 2" (mục 4.5) sửa lệch miền và nêu 10 câu hỏi canon.

---

## 1. Tầm nhìn và 5 nguyên tắc không thoả hiệp

### 1.1 Tầm nhìn (một đoạn, để mọi người cùng hiểu)

Mật Thất Lam là ba game về MỘT đêm: 14/11/1999, bão trên Lam Đảo, hải đăng Cát Lam tắt đèn, người gác đèn Tạ Quang Minh biến mất, tàu cá Sáo Nâu mất tín hiệu. Game 1 "Hồ Sơ Lam Đảo" là bàn điều tra nơi người chơi tự đặt chồng giấy tờ để bắt lời nói dối. Game 2 "Phòng Đèn" là thoát phòng điểm-và-chạm trong chính ngọn hải đăng, có bão dâng. Game 3 "Tín Hiệu Cuối" là đài vô tuyến, giải mã, và là nơi sự thật được ráp lại bằng thứ người chơi đã nhặt từ hai game kia. Nỗi sợ là nỗi sợ Việt: lời hứa với người đã khuất, sợ mất mặt, sợ liên luỵ lý lịch, tiếng gọi tên giữa đêm khuya mà đừng thưa vội. Lời giải luôn duy lý (tối đa 3 hiện tượng giữ mơ hồ có chủ ý), và cái đọng lại cuối cùng là thương cảm chứ không phải hoảng loạn.

Chuẩn "hơn người ta": họ bán một hộp vật lý bằng bản web dùng thử (teardown 04); ta làm sản phẩm trọn vẹn, không phễu bán hàng, và đo được điểm hơn ở bảng 1.3.

### 1.2 Năm nguyên tắc không thoả hiệp (mỗi nguyên tắc kèm cách máy kiểm)

| # | Nguyên tắc | Nghĩa cụ thể | Kiểm bằng máy (gate đỏ nếu vi phạm) |
|---|---|---|---|
| N1 | **Công bằng, có chứng minh, khó thật chứ không dài giả** | Mọi câu đố/điểm mấu chốt có lời giải duy nhất; mọi kết luận suy ra được từ thứ đã có trên bàn. Khó = chiều sâu suy luận (D3 + D4 >= 50% thời lượng, D >= 4 không quá 28%); cấm kéo dài bằng pixel hunt: tỷ lệ tìm : hiểu : làm = 20 : 55 : 25 | U1..U7 mỗi câu đố (03 mục 2); `alt_hypotheses` không có tổ hợp thứ hai khớp (01 luật 10); `deadStates = 0` và `closure` chứa đích (06 mục 4.1); bot "bí" hoàn thành 100% |
| N2 | **Sợ bằng thiếu và buồn; người chơi nắm công tắc** | Không máu me, không xác chết, không trẻ em bị hại. 15 khoảnh khắc (02 mục 3), đúng 2 cú giật (M10, M13), đúng 3 hiện tượng [M]. Luôn có Chế độ yên tĩnh, tắt jump scare, nút "Tôi thấy không ổn" | ScareManager mô phỏng 1000 lần: mọi cặp L2+ cách >= 6 phút, L3 cách >= 10/8 phút; jumpScareOff thì đỉnh âm <= -20 dBFS; quét từ khoá cấm trong dữ liệu |
| N3 | **Tay trước, ai cũng chơi được** | Mobile-first (390x844 và 844x390), đích chạm >= 44 px, mọi cử chỉ kéo/chụm/giữ có phương án chạm một lần, có chế độ Danh sách cho trình đọc màn hình, chữ 100/125/150%, mù màu, giảm chuyển động | `axe-core` 0 lỗi serious/critical trên 6 màn; script đo mọi phần tử tương tác >= 44 px; script tương phản từ token >= 4.5:1; bot chỉ-bàn-phím hoàn thành game 1 ở chế độ Danh sách |
| N4 | **Bằng chứng chạy được hoặc coi như chưa làm** (lauren-agent) | Mốc chỉ đóng khi có: lệnh đã chạy + mã thoát, `gate-report.json`, 2 ảnh 390x844 và 1366x768, số đo trong bảng nghiệm thu. Không merge khi gate đỏ. Báo cáo của làn Astra không phải bằng chứng; chỉ `git log`, `git status`, và lệnh chạy lại được mới là bằng chứng | `npm run gate` in JSON; thiếu tệp trong `evidence/Mk/` thì `scripts/check-evidence.mjs` đỏ |
| N5 | **Việt thật, hư cấu sạch, riêng của ta** | Chi tiết 1999 chính xác (bảng "tồn tại ở 1999"), văn bản hành chính đúng thể thức, phương ngữ Trung nhẹ, duyệt văn hoá bởi người làng chài. Không người thật/vụ thật/cơ quan thật. Không sao chép chữ, ảnh, cốt truyện, bố cục của unsolvedcasevietnam.com; nhãn UI tự đặt | Quét `era-ledger.json` (vật dụng + năm), `lint-canon`, `check-secrets`, báo cáo độc đáo (mục 6, R14); không tệp nào của đối thủ trong repo |

### 1.3 Điểm vượt trội đo được (mọi dòng phải có số đo ở M8; nguồn đối thủ lấy từ teardown 04, nhãn tin cậy giữ nguyên)

| # | Hạng mục | Đối thủ (04) | Mật Thất Lam (mục tiêu đo được) | Đo ở |
|---|---|---|---|---|
| 1 | Cơ chế suy luận | Dây nối có vẻ chỉ trang trí [SUY]; câu hỏi dạng A/B [CHƯA RÕ] | Đặt chồng tài liệu so giờ: >= 6 mâu thuẫn tự phát hiện; dây là bằng chứng: >= 25 dây hợp lệ; kết luận điền khuyết bộ 3, đoán mò < 1% | M2 data, M3 bot |
| 2 | Tài liệu | 28-32 ảnh quét tĩnh, chữ không bôi được [ĐỌC] | 14 tài liệu lõi dựng bằng chữ thật (tìm kiếm toàn hồ sơ), >= 30 "mặt" (trước/sau/trang), >= 12 vùng ẩn có cue | M3 |
| 3 | Công cụ | Không mô tả [CHƯA RÕ] | 8 công cụ (5 trên thanh + thước, máy tính, lịch 1999), mỗi công cụ có >= 3 chỗ dùng bắt buộc | M3 |
| 4 | Quy mô | Mỗi hồ sơ một vụ độc lập | 3 game một đêm, >= 6 liên kết liên game, 3 meta-puzzle, 2 kết thúc | M6 |
| 5 | Thương mại | Mã mua mở khoá, ngắt giữa chừng [ĐỌC] | 0 paywall, 0 tải bắt buộc, chơi ngoại tuyến sau lần đầu | M6, M8 |
| 6 | Điện thoại | Không nói tới [CHƯA RÕ] | Chạy 390x844 và 844x390, 3 thiết bị thật, nút >= 44 px, không xung đột cuộn/chụm | M1, M7 |
| 7 | Trợ năng | Chỉ có skip link [ĐỌC] | axe 0 serious; Danh sách thay bàn; chữ 150% không vỡ; mù màu Okabe-Ito; không-thời-gian | M6 |
| 8 | Không khí | Một trình phát âm thanh trong hồ sơ 02 [ĐỌC] | Ambience tổng hợp theo cảnh, 15 khoảnh khắc có ScareManager, im lặng có chủ đích (M15 bảy giây) | M5 |
| 9 | Lưu tiến độ | "Chơi lại từ đầu" [ĐỌC] | Tự lưu, bản `.bak`, di trú phiên bản, xuất/nhập JSON, nhật ký điều tra, báo cáo cuối ván | M0, M6 |
| 10 | Chống lộ | Skip link ngay cạnh "Lời giải" [ĐỌC]; tầng sau có khả năng nằm sẵn trong trang [SUY] | Lời giải ở chunk tải lười sau điều kiện; đáp án trong gói chỉ là băm; quét `dist/` trước khi hoàn thành không thấy chuỗi lời giải | M6 |
| 11 | Thời lượng thật | Không công bố | Trung vị người chơi mới, không gợi ý: G1 90, G2 80, G3 65 phút; tổng ~235 phút (~4 giờ) | M7 |
| 12 | Kết luận | Panel % hoàn thành [ĐỌC] | Màn kết 5 phần (01 luật 12): đúng/sai từng điểm, chuỗi bằng chứng, ba lời nói dối từng người, thứ bạn bỏ sót, câu chuyện thật | M3 |

Lưu ý trung thực: cột đối thủ chỉ dựa trên văn bản trang, chưa mở bằng trình duyệt thật (04 mục 0). Việc xác minh 5 mục ở 04 mục 6 là nhiệm vụ M0-D9; nếu một ô [CHƯA RÕ] hoá ra họ làm tốt, sửa bảng, không nói quá.

### 1.4 Bảng số liệu mục tiêu hợp nhất (nguồn duy nhất cho mọi con số; tài liệu khác lệch thì theo bảng này)

| Hạng mục | Game 1 Hồ Sơ Lam Đảo | Game 2 Phòng Đèn | Game 3 Tín Hiệu Cuối | Toàn sản phẩm |
|---|---|---|---|---|
| Thời lượng trung vị, không gợi ý | 90 phút (khoảng 60-110) | 80 phút (60-100) | 65 phút (45-80) | ~235 phút |
| "Đơn vị nội dung" | 14 tài liệu, 5 điểm mấu chốt | 4 phòng, 14 góc nhìn, 14-16 câu đố | 6 trạm, 10 câu đố | ~41 câu đố (G1 15 cơ chế, G2 14-16, G3 10) |
| Số nút trên `witnessPath` | 25-60 | 40-90 | 18-45 | |
| Độ rộng frontier | 2-5 | 2-5 (trừ 5 phút đầu và nút gộp cuối) | 2-3 (G3 dọc nhiều) | |
| Khoảnh khắc rợn | M01-M05 (L1-L2) | M06-M11 (đúng 1 L3: M10) | M12-M15 (đúng 1 L3: M13, kết L4) | 15 khoảnh khắc, 3 [M] |
| Cơ chế (mã P) | P01-P10, P20, P26-P29 | P03,P10-P20,P24,P30 | P11,P19,P21-P30 | 30 cơ chế, 11 dùng chung ở `src/shared/puzzles/` |
| Kết thúc | 1 (5 phần) | 1 | 2 nhánh | 2 kết toàn cục |
| Test tối thiểu | | | | >= 60 (M0), >= 150 (M2), >= 250 (M5), >= 320 (M6), >= 340 (M8) |
| Ngân sách JS gzip | engine <= 30, game <= 60 KB | như G1 | như G1 | trang chủ <= 25, tổng <= 220 KB |
| Phông | 4 họ, tổng woff2 <= 160 KB | | | |
| Ảnh | 30 gen | 37 gen | 12 gen | 84 ảnh gen (mục 5; P0 = 67), bản thật 100% ở M7 |

---

## 2. Quyết định từ từng chuyên gia, mâu thuẫn và phán quyết

### 2.1 Mỗi chuyên gia: cái ta TAY CẦM LẤY (rút gọn thành quyết định có số)

**01 Trinh thám (nghệ thuật vụ án công bằng)**
- D01-1. 12 luật làm test, không làm khẩu hiệu: thủ phạm >= 3 lần trong 5 tài liệu đầu trước mốc 40% (luật 2); mỗi lời nói dối >= 2 nguồn khác loại bác bỏ (luật 5); nhiễu : thật = 1,2 : 1 và mỗi nhiễu có `cleared_by` (luật 6); mỗi chi tiết quyết định >= 2 lần ở hai dạng (luật 8); mỗi vùng ẩn có `cue` tương phản >= 3:1 (luật 9).
- D01-2. Ba tầng sự thật (lời khai / giấy tờ / sự thật) và "bản đồ thật" từng phút TRƯỚC khi viết tài liệu. Đây là điều kiện chặn của M0 (M0-D4).
- D01-3. Mỗi vụ dùng >= 12 trong 20 kiểu manh mối, >= 3 kiểu thuộc nhóm B/C (đối chiếu giấy); phân bố độ khó D1 15 / D2 35 / D3 35 / D4 15 (%).
- D01-4. Một đảo ngược lớn ở T5 + tối đa một đảo nhỏ ở T3; sau đảo ngược có khoảng lặng 20-30 giây.
- D01-5. Không có "thám tử NPC nói hộ"; chỉ có "Biên bản kết luận của bạn" và "Báo cáo bổ sung" sau cùng.
- D01-6. "Bài kiểm sống" trước phát hành: >= 80% đúng T1-T3, >= 50% đúng T4-T5 trước gợi ý bậc 3; > 40% cần bậc 3 thì làm dễ lại.

**02 Kinh dị tâm lý và văn hoá biển đảo**
- D02-1. 15 khoảnh khắc, thang L0-L4, ScareManager (đặc tả mã ở mục 4.3 của 02), đúng 2 cú giật (M10, M13) mỗi cú có bản êm.
- D02-2. Bảng tín ngưỡng 11 dòng với nhãn [Phổ biến]/[Biến thể]/[Hư cấu Lam Đảo]; Cá Ông không bao giờ là nguồn sợ; hai lệ hư cấu "đèn không tắt trước canh một" và "gõ ba tiếng vào vách đèn".
- D02-3. Màn cảnh báo nội dung một lần + cài đặt (yên tĩnh, tắt jump scare, phụ đề âm thanh, giảm chuyển động) + nút "Tôi thấy không ổn".
- D02-4. Bước "duyệt văn hoá" bắt buộc trước M8 (2-3 người sống ở làng chài) và thử 6 người nhạy cảm (2 người tự nhận sợ kinh dị).
- D02-5. Đồng hồ bão dâng 90 phút theo 7 pha, không số đếm, không thua cứng.

**03 Danh mục câu đố**
- D03-1. 30 cơ chế P01-P30 với kiểm U1..U7; 11 cơ chế dùng chung viết thành thư viện.
- D03-2. 3 meta-puzzle: A "Mười Một Phút", B "Chìa Ba Mảnh", C "Người Thứ Bảy", mỗi meta có đường chơi tách rời (chơi 1 game vẫn kết thúc game đó trọn vẹn).
- D03-3. Gợi ý 3 bậc + chấm điểm P = 100 x D, hạng S/A/B/C, điểm không bao giờ chặn tiến độ.
- D03-4. Chống bí tắc 5 mức S0-S4; "Làm thay tôi" tối đa 40 giây, vẫn đánh dấu "chưa tự giải".
- D03-5. Đường cong 90 phút răng cưa: 2 câu tăng, 1 câu thở; 14-18 "aha"; phần thưởng nhìn thấy mỗi 8-12 phút.

**04 Teardown**
- D04-1. 20 tính năng F1..F20; P0 = F1, F2, F3, F4, F5, F6, F7, F9, F11, F12, F17, F19 (12 cái, bắt buộc có ở 1.0).
- D04-2. Nhãn UI tự đặt, không dùng "Trọng điểm/Niêm phong/Gỡ dây" nguyên văn.
- D04-3. Không tải ảnh, PDF, âm thanh của đối thủ vào repo; xác minh bằng trình duyệt thật chỉ để học (không khai thác tầng khoá).

**05 UX và âm thanh**
- D05-1. Token màu (nền abyss/night/deep/tide, nhấn cyan/sea/uv/warn/danger/ok), kính vs giấy là hai thế giới tách bạch.
- D05-2. Bố cục 4 kích cỡ, bàn 4000x2800, cử chỉ qua Pointer Events một máy trạng thái, phím tắt, 8 công cụ.
- D05-3. Âm thanh WebAudio tổng hợp: master graph, bus, limiter, ducking, công thức gió/mưa/sóng/còi sương/kẽo kẹt/Morse/tĩnh điện; tắt tiếng mặc định, cổng "Bật âm thanh".
- D05-4. UV 3 lớp có "charge" (phải rà đủ chậm), có công tắc "UV tức thì" cho trợ năng.
- D05-5. Kiểm: contrast script, font-coverage, axe, ảnh >= 30 chụp, FPS, thử tai 10 phút.

**06 Kiến trúc**
- D06-1. Logic game là hàm thuần `step(state, action)`, cấm DOM/`Date.now`/`Math.random` trong `logic.js` (lint + test tĩnh).
- D06-2. Đồ thị phụ thuộc + solver `closure`/`explore`: chứng minh không bế tắc; `witnessPath` làm bot e2e.
- D06-3. Envelope lưu `matthat-lam:save` có phiên bản, di trú chuỗi, `.bak`, <= 200 KB, đa tab.
- D06-4. Ba làn sở hữu cây thư mục riêng, `check-ownership`, RFC cho thay đổi engine; `npm run gate` một lệnh.
- D06-5. Ngân sách hiệu năng (bảng 5 của 06), chiến lược ảnh (manifest tách làn, `assets.json`, LQIP, ảnh giữ chỗ SVG), PWA precache theo nhóm.

### 2.2 Những gì ta CẮT hoặc HOÃN (để chống phình phạm vi; ghi để khỏi tranh cãi sau)

| Cắt/hoãn | Lý do | Điều kiện làm lại |
|---|---|---|
| Chơi chung hai người (F15), bảng xếp hạng toàn cầu | Cần đồng bộ/máy chủ; không phục vụ nhu cầu "chơi lâu và kỹ" một mình | Sau 1.0 |
| Tay cầm (05 mục 5.3) | Ưu tiên thấp, rủi ro thử nghiệm | Sau 1.0 |
| Nhắn tin 40 tin nhánh (F13, bản đầy đủ) | Chi phí L; giá trị cảm xúc cao nhưng không chặn lõi | Bản rút gọn 16 tin, 1 nhánh làm ở M7 (P1) nếu M7 còn dư |
| 6 vật chứng mở rộng G1 (băng, nhắn tin, thuỷ triều...) | Giữ 14 tài liệu lõi cho đường chính | M7, theo thứ tự ưu tiên ở mục 4.4 |
| Ngôn ngữ thứ hai | Khung i18n sẵn (06), nhưng chỉ `vi` ở 1.0 | Sau 1.0 |
| Giọng người đọc thu thật | Không có thu âm; dùng TTS + xử lý (D-AUD, mục 2.3 C9) | Nếu chủ dự án cung cấp giọng |

### 2.3 Mâu thuẫn giữa các chuyên gia (và với brief của Astra) và PHÁN QUYẾT

Mỗi phán quyết có người chịu trách nhiệm cập nhật tài liệu/mã tương ứng. "Cập nhật" = ghi một dòng vào `docs/01-master-plan.md` mục Sổ thay đổi và sửa tài liệu gốc nếu cần.

| # | Mâu thuẫn | Bên | PHÁN QUYẾT | Người cập nhật |
|---|---|---|---|---|
| C1 | Vùng miền: Astra 2 brief ghi "miền Bắc"; 01 và 02 dựng trên miền Trung/Nam Trung Bộ (Cá Ông, "răng/rứa", lệ nghinh Ông), 02 ghi Cá Ông [Phổ biến] ở miền Trung và Nam | Astra 2 vs 01,02 | **Miền Trung (Nam Trung Bộ) hư cấu**. Tỉnh/huyện/đảo hư cấu (tên cuối do bible chốt, tạm dùng tỉnh "Lam Châu" như 02 M14). Phương ngữ nhẹ, không nặng đến khó đọc. Astra 2 sửa `viet-context.md` và ghi lệch vào `conflicts.md` | Astra 2; Claude kiểm |
| C2 | Giờ gốc: concept/02 dựng quanh "đèn tắt 23:47" (M05 đồng hồ dừng 23:47, M14 bảng ghi 23:47); 03 Meta A nói 23:47 SAI vì đồng hồ buồng đèn chậm 11 phút, giờ thật 23:58 | 00,02 vs 03 | **23:47 là giờ ĐỌC TRÊN đồng hồ buồng đèn và trong sổ đèn (mọi tài liệu hiển thị); 23:58 là giờ thật**, trùng lúc Sáo Nâu mất tín hiệu. Meta A giữ nguyên (độ dịch Caesar 11, ngăn băng cuối mở bằng 23:58). Hub và bìa vẫn ghi "đèn tắt 23:47" (đúng với hồ sơ), sự thật 23:58 là đảo ngược nhỏ ở T1/T4. **Hạn chót: bible xác nhận ở M0-D4.** Nếu bible bác: bỏ độ lệch, 23:47 là giờ thật, Meta A đổi thành meta dựa trên "thứ - ngày" (01 loại 5: 14/11/1999 là Chủ nhật) với Caesar dịch số khác | Astra 1 (xác nhận), Claude (phán cuối) |
| C3 | Tên tàu: "Hải Âu 07" (03 Meta B) vs "Sáo Nâu" (bible) | 03 vs bible | **Sáo Nâu**. Mọi tên người/tàu trong 01, 02, 03 là minh hoạ (chính 3 tài liệu đã ghi). Bible là nguồn tên | Astra 1 |
| C4 | Khung giờ bản đồ thật: 01 đòi 18:00-02:00 từng phút; brief Astra 1 ghi 20:00-02:00 | 01 vs brief 1 | **18:00-20:00 mỗi 15 phút, 20:00-02:00 từng mốc phút**, tối thiểu 120 mốc, mỗi mốc có giờ, ai, ở đâu, tầng (lời khai/giấy tờ/sự thật), `source_ids` | Astra 1 |
| C5 | Cách chấm kết luận: 01 (chỉ đúng khi nối đủ bằng chứng, không gõ chữ); 03 (bộ 3 kiểu Obra Dinn, ma trận P04); 04 F3 (điền khuyết ngân hàng từ) và 04 điểm yếu 5 (cho nhập tự do) | 01,03,04 | **Điền khuyết chọn từ ngân hàng + bộ 3 + dây bắt buộc.** Không gõ tự do (chính tả tiếng Việt có dấu sinh lỗi oan). Chỉ chấm "khớp / chưa khớp" khi nộp đủ bộ; không báo từng ô | Claude (UI G1), Astra 2 (dữ liệu) |
| C6 | Phản hồi khi sai: 03 (P04 báo số hàng sai, tối đa 3 lần rồi khoá 60 giây); 04 F4 (không báo gần đúng); 06 R4 (sai không đổi thế giới); 03 6.4 (khoá số khoá 10/30 giây) | 03,04,06 | **Theo loại**: (a) bộ 3 điểm mấu chốt: chỉ "chưa khớp", khoá 20 giây sau mỗi 3 lần sai, không phạt điểm cứng; (b) bảng P04/P06: báo SỐ hàng sai, không báo vị trí, 3 lần sai rồi khoá 60 giây; (c) khoá số: 5 lần sai khoá 10 giây, 10 lần 30 giây, 20 lần tự bật gợi ý bậc 1; (d) mọi trường hợp sai đều không đổi trạng thái thế giới | Claude |
| C7 | Nhịp gợi ý: 03 (2/3/5 phút không tiến triển, phạt 10/20/40%); 04 F9 (chờ 90 giây giữa bậc); 05 (>= 90 giây); 06 (120/240/420 giây, bấm sớm chờ 20 giây) | 03,04,05,06 | **Theo 06**: bậc 1/2/3 mở sau 120/240/420 giây không tiến triển; bấm sớm ("Tôi chịu rồi") chờ 20 giây và phạt x1,5. Tiền phạt từ 03 (10/20/40%, trần 70%) CHỈ ảnh hưởng hạng; không khoá nội dung. Hiển thị 3 bấc đèn dầu | Claude |
| C8 | Khoá lưu: 02 `mtl.settings`; 05 `lam.settings`, `lam.keymap`, `lam.audio.*`, `lam.audio.enabled`; 06 `matthat-lam:save` | 02,05,06 | **Một envelope `matthat-lam:save` + `matthat-lam:save.bak`**; cài đặt, phím, âm thanh nằm trong `profile.settings`, `profile.keymap`, `profile.audio`. Tiền tố `matthat-lam:` đã có trong `storage.js` | Claude |
| C9 | Âm thanh: 02 liệt kê 28 tệp (giọng thật, lời ru xuôi/ngược, chiêng trống) và đòi "giọng thật, không TTS"; 05 đòi 100% tổng hợp, không tải tệp; 06 cho tệp tuỳ chọn <= 600 KB | 02,05,06 | **Lai (D-AUD)**: mọi môi trường, SFX, nhạc nền, Morse, tĩnh điện, sấm, nhịp tim = tổng hợp WebAudio (0 byte). Chỉ **<= 14 tệp giọng/đài** (câu gọi "Minh ơi" x3, lời ru xuôi, bản tin hải văn, 3 câu radio, câu "xin phép Ông", chiêng trống xa) tổng <= 600 KB, mỗi tệp <= 60 KB, m4a/ogg mono 48 kbps, sinh bằng TTS của 9router rồi xử lý bằng script (lowpass 3,5 kHz, bit-crush nhẹ, nhiễu 8%); lời ru ngược (P25) đảo mảng trong `AudioBuffer` (06 mục 2.4). Nếu chủ dự án cung cấp giọng thật thì thay tệp, không đổi mã. Cổng chặn ở M5: nghe thử, nếu TTS tiếng Việt không đạt thì chuyển câu đó thành chữ + tiếng nhiễu (quiet-mode đã có) | Claude + subagent âm thanh |
| C10 | Phông: 05 (Be Vietnam Pro, Playfair/Bitter, Special Elite/Courier Prime, Caveat/Patrick Hand, JetBrains Mono, tổng <= 280 KB); 06 (tối đa 3 họ, <= 90 KB); `package.json` đã có Be Vietnam Pro, Lora, Patrick Hand, Xanh Mono | 05,06,repo | **4 họ đang có**: Be Vietnam Pro (UI), Lora (tiêu đề + thân tài liệu in), Xanh Mono (đánh máy, điện báo, số/mã), Patrick Hand (viết tay). Bỏ Playfair, Special Elite, Caveat, JetBrains Mono. Tổng woff2 subset (latin + vietnamese) <= 160 KB. Chữ viết tay dài (> 40 chữ) dùng `#1B2A3A` như 05 mục 1.3. Test `font-coverage` bắt buộc | Claude |
| C11 | Cấu trúc mã: 03 đặt `src/puzzles/<id>/{data.json,solver.ts,puzzle.test.ts,hints.json}` và `src/puzzles/lib/`, TypeScript; 06 đặt `src/gameN/`, `data/gameN/`, JS + JSDoc, không chuyển sang TS | 03 vs 06 | **Theo 06.** Thư viện dùng chung 11 cơ chế ở `src/shared/puzzles/`. Dữ liệu mỗi câu `data/gameN/puzzles/<id>.json`; solver ở `tests/gameN/solvers/<id>.mjs` (Node thuần, không nhúng đáp án). Gợi ý `data/gameN/hints.json` | Claude |
| C12 | Nhãn UI: concept, 01, 03, 06 dùng "trọng điểm", "niêm phong", "gỡ dây"; 04 cấm nguyên văn | 04 vs còn lại | **UI dùng**: "Điểm mấu chốt", "Dán niêm", "Gỡ chỉ", "Hồ sơ trên bàn" đổi thành "Bàn hồ sơ". Mã/tài liệu nội bộ giữ `q1..q5`. Kiểm bằng test quét chuỗi `vi` không chứa 3 cụm cấm | Claude |
| C13 | Ngân sách: 05 (JS + CSS + phông <= 700 KB gzip); 06 (JS toàn dự án <= 220 KB; phông <= 90 KB) | 05 vs 06 | **Theo 06 cho JS/CSS, phông 160 KB (C10)**. 700 KB của 05 thành trần tổng JS + CSS + phông (hiện thực ~350 KB). Ảnh tính riêng theo bảng 5 của 06 | Claude |
| C14 | Số công cụ: 01 liệt kê 7 (kính lúp, UV, thước, bút gạch, chồng lớp, máy tính, lịch); 05 chỉ có 5 nút trên thanh (kính lúp, UV, bút, ghim/chỉ, ghi chú) | 01 vs 05 | **8 công cụ**: 5 nút trên thanh dưới (05); thước đo dấu mộc, máy tính bấm, lịch 1999 nằm trong ngăn "Dụng cụ"; "chồng lớp" là cử chỉ thả chồng, không phải nút | Claude |
| C15 | Phím tắt `H`: 02 gán `Esc/H` cho "Tôi thấy không ổn"; 05 và 06 gán `H` = gợi ý, `Esc` = menu tạm dừng | 02 vs 05,06 | **`H` = gợi ý. `Esc` mở menu tạm dừng, nút đầu tiên tự lấy tiêu điểm là "Tôi thấy không ổn"**. Thêm `Shift+H` bấm thẳng. Nút luôn hiện góc (>= 44 px) | Claude |
| C16 | "Nín thở" (05: hạ nền 12 dB / 2,5 giây mỗi 3-5 phút) và "nhiễu giao diện" (05: <= 1 lần / 8 phút) vs quy tắc nhịp cứng của 02 (L2+ cách >= 6 phút, 8 phút đầu im) | 05 vs 02 | **Cả hai đều đi qua ScareManager.** "Nín thở" tính là L2, chỉ ở điểm hẹn kịch bản (M05, M06, M13, M15) chứ không ngẫu nhiên; "nhiễu giao diện" tính là L1 (<= 1 lần/4 phút theo 02, <= 1 lần/8 phút theo 05: lấy 8 phút). Tắt trong yên tĩnh và giảm chuyển động | Claude |
| C17 | Thời lượng: concept 60-90 / 60-80 / 45-70; 03 đường cong 90 phút; chủ dự án đòi "lâu và kỹ" | concept vs 03 vs chủ | **Trung vị 90 / 80 / 65 phút** (bảng 1.4). Đạt bằng chiều sâu (thêm câu D3/D4, thêm mối nối liên game), không kéo dài giả. Đo ở M7 bằng người thật | Mọi làn |
| C18 | Kết quả "thua": 02 có "băng sắp hết" ở G3 và đồng hồ bão ở G2; 03 và 06 R3: không bao giờ thua | 02 vs 03,06 | **Không có trạng thái thua.** `pressure(t)` là hàm thuần không nằm trong đồ thị phụ thuộc; "thước thuỷ triều" thay số đếm; "Chế độ không thời gian" tắt hẳn; hết băng G3 chỉ cho tua lại | Astra 1 (G3), Claude (engine) |
| C19 | Chống lộ lời giải: 04 F11 (không có trong DOM) vs 06 (dữ liệu JSON tĩnh, solver cần đáp án) | 04 vs 06 | **Đáp án trong gói = băm muối (SHA-256)**; nguồn rõ nằm ở `data/*/answers.src.json` (chỉ dùng trong test, không vào `dist/`); `canon.public.json` (chỉ id) vào gói chính, `canon.truth.json` và màn "Báo cáo bổ sung" là chunk tải lười sau điều kiện. Không phải bảo mật thật, chỉ chặn lộ vô tình. Test: quét `dist/` trước khi hoàn thành, không thấy chuỗi lời giải | Claude |
| C20 | Hạng/điểm: 03 (S/A/B/C theo % điểm); 04 F20 (Thám tử / Cộng sự / Người đọc hồ sơ); 06 (nhãn "Không gợi ý") | 03,04,06 | **Một hệ**: hạng S/A/B/C (03 mục 5.3) đổi tên hiển thị thành "Thám tử / Cộng sự / Người đọc hồ sơ / Người qua đường" + huy hiệu "Không gợi ý", "Không vội". Chỉ cục bộ | Claude |
| C21 | Kích thước ảnh: 06 muốn nền 1600 px và 2048x1152; model sinh tối đa 1536 cạnh dài | 06 vs công cụ | **Gen 1536x1024 (L), 1024x1536 (P), 1024x1024 (S)**; cảnh 16:9 cắt từ L (chủ thể ở tâm); `srcset` 480/960/1536. Ảnh tài liệu G1 giữ 1240 px; ảnh zoom 2480 px nâng bằng ảnh tách lớp UV/chữ thật (chữ là HTML nên không cần ảnh 2480) | Claude |
| C22 | Style gen ảnh: `manifest.style` hiện gắn "deep navy and cyan color grade" cho MỌI ảnh; vật cắt rời và bề mặt giấy cần ánh sáng trung tính | repo vs 06 | `gen-image.mjs` thêm `styleMode`: `scene` (xanh điện ảnh), `neutral` (không nhuộm), `chroma` (nền xanh lục #00B140 để tách alpha). Làm ở M0 | Claude |
| C23 | Phản hồi hình cho người điếc: 05 7.5 cho "Xem bản chép" có phạt nhẹ về hạng; 02 6.2 phụ đề luôn bật | 02 vs 05 | **Phụ đề âm thanh bật mặc định; bản chép Morse/băng không phạt hạng cho người dùng chế độ trợ năng.** Người khác mở bản chép thì phạt như gợi ý bậc 2 | Claude |
| C24 | "Làm thay tôi" (03 S4, 30% điểm) vs "không có đường tắt" (04 điểm yếu 1) | 03 vs 04 | Giữ "Làm thay tôi" nhưng chỉ sau S4 (bí >= 2,5 x T_e hoặc đã bậc 3 mà vẫn bí 3 phút); ghi cờ "chưa tự giải"; không bao giờ có nút nhảy thẳng tới kết luận | Claude |
| C25 | Hotspot: 03 (>= 44 px màn thật), 05 (mở rộng 12 px mỗi phía), 06 (đo hình học trên ảnh 1500x844) | 03,05,06 | **Vùng chạm hiệu dụng >= 44x44 CSS px (đã gồm `hitSlop`); tâm hai hotspot cùng cảnh cách >= 24 px**; test hình học của 06 mục 4.5 là bản chuẩn | Claude |
| C26 | Dạng dữ liệu game 1: brief Astra 2 đòi một tệp `data/game1/case.json`; 06 chia `documents.json`, `facts.json`, `contradictions.json`, `questions.json`, `endings.json` | brief 2 vs 06 | **`case.json` là tệp tác giả (nguồn duy nhất)**; `scripts/build-game1-data.mjs` (Astra 2 viết) tách ra các tệp của 06 lúc build; test đọc bản đã tách; không sửa tay bản tách | Astra 2 |
| C27 | Định danh game cho nhóm ảnh và id: 06 dùng `g1/doc-...`, `g2/ham-may-v1`; tài liệu này dùng `g1-photo-...` | 06 vs mục 5 | **id tệp ảnh = `<game>-<loại>-<tên>` kebab-case (mục 5)**; `dom.picture(id)` nhận chính id đó; tên thư mục đầu ra `public/assets/<game>/` | Claude |

### 2.4 Mười câu hỏi canon mà bible BẮT BUỘC trả lời (cổng M0-D4)

Bible hiện chỉ có tiêu đề, nên các số liệu của hội đồng đều là minh hoạ. Bible phải chốt (mỗi câu một dòng `fact:*` trong `canon.json`):

1. Giờ thật đèn tắt và đồng hồ nào chậm bao nhiêu (C2).
2. Sáu người trên đảo là ai, "năm chữ ký" là năm ai, ai là người thứ sáu, và "người thứ bảy" (Meta C) là ai hoặc có tồn tại không.
3. Minh còn sống không, ở đâu, tự biến mất hay bị đưa đi (01 mục 4 kiểu đảo ngược 1 hoặc 6).
4. Tàu Sáo Nâu: bao nhiêu thuyền viên (02 M02 đặt 4 người + 1 bóng thứ 5), ai đi thế ca, tàu mất tín hiệu ở đâu.
5. Nén hương thứ tư ở ban thờ Ông (M09) ai thắp.
6. Câu bản tin hải văn bị cắt giữa chừng (M14) nói gì; phải trùng kết luận cuối game 3.
7. Ba hiện tượng [M] cụ thể (M03 chữ UV "đừng thưa", M08 võng, M13 Morse vọng): giữ mơ hồ ở điểm nào, và "lời giải duy lý" của phần còn lại.
8. Ba chuỗi liên game (Meta A/B/C) đổi thành số liệu cụ thể: độ dịch Caesar, mốc giờ, toạ độ ba mảnh.
9. Hai nhánh kết thúc của game 3 khác nhau ở đâu (đánh đổi đạo đức nào, dựa trên lựa chọn nào của người chơi).
10. Bảng "lie_matrix" 6 nhân vật x tối đa 3 lời nói dối, mỗi lời `refuted_by` >= 2 loại nguồn, mỗi người có ít nhất 1 lời chỉ bị bác nhờ lời của người khác (01 mục 6).

---

## 3. Lộ trình M0..M8 (tiêu chí nghiệm thu ĐO ĐƯỢC, bằng chứng bắt buộc)

### 3.0 Quy ước chung cho mọi mốc

- **Ước lượng** tính bằng ngày công (ngc = một phiên làm việc liên tục ~6 giờ của một làn). Chỉ để xếp thứ tự và phát hiện mốc phình, không phải lời hứa ngày. Tổng ~64 ngc công việc (M0 5, M1 6, M2 9, M3 7, M4 9, M5 10, M6 6, M7 9, M8 3), chạy song song 3 làn nên khoảng 26-32 ngày lịch nếu các làn chạy liên tục; M7 phụ thuộc người thật nên có thể dài hơn.
- **Đóng mốc** = mọi dòng nghiệm thu `PASS` + `evidence/Mk/` đủ tệp + tag git `mk`. Một dòng `FAIL` hoặc thiếu tệp thì mốc KHÔNG đóng, kể cả khi "gần xong".
- **Gói bằng chứng** `evidence/Mk/` (commit, trừ ảnh gốc nằm ở `shots/` đã gitignore):
  1. `cmd.log`: mỗi lệnh đã chạy, mã thoát, thời gian, 20 dòng cuối đầu ra;
  2. `gate-report.json` (từ `npm run gate`);
  3. `tests.txt`: tổng số test đã chạy / đạt / lỗi / bỏ qua (bỏ qua phải = 0, chạy 0 test là lỗi);
  4. `shots.json`: danh sách ảnh (đường dẫn, hồ sơ 390x844 / 844x390 / 1366x768 / 1920x1080, sha256) + thư mục `shots-thumb/` (mỗi ảnh <= 150 KB) để chủ dự án xem;
  5. `NOTES.md` <= 40 dòng: số đo thật, việc còn nợ, quyết định bất ngờ.
- **Người nghiệm thu**: Claude chạy lại ÍT NHẤT các lệnh cốt lõi của mốc trên máy mình trước khi đóng, không tin báo cáo của làn Astra (`git log`, `git status`, chạy lại `npm run gate -- --lane=...`).
- **Sau mỗi mốc đóng**: Claude hợp nhất vào `main`, tag `m0..m8`, và đẩy lên `origin main` theo lệnh chủ dự án đã giao (remote `thepKz/escape-room`); cập nhật `lanes/coord.md`.
- Số test tối thiểu: M0 60, M2 150, M5 250, M6 320, M8 340. Gate in số test đã chạy và đòi đạt ngưỡng của mốc (chống "xanh vì không chạy").

### 3.1 Sơ đồ phụ thuộc mốc

```
M0 (nền + canon, chặn tất cả)
 ├─► M1 Bàn điều tra lõi (Claude) ───────────────┐
 ├─► M2 Nội dung + đồ thị 3 game (Astra 1, 2) ───┤
 │                                                ├─► M3 G1 chơi trọn ─┐
 │        (M1 + M2.G1)  ──────────────────────────┘                    │
 │        (M0 engine + M2.G2/G3) ─► M4 G2 phòng 1-2 + G3 trạm 1-3 ─► M5 G2 + G3 đủ ─┤
 │                                                                     ▼
 └────────────────────────────────────────────────────────────────► M6 hợp nhất vũ trụ
                                                                       ▼
                                                           M7 trau chuốt + thử người ─► M8 phát hành 1.0
```
Đường găng: M0 -> M2 (canon) -> M3 và M5 -> M6 -> M7 -> M8. M1 chạy song song M2; M3 chờ M1 và dữ liệu G1 của M2; M4 chờ dữ liệu G2/G3 của M2.

---

### M0. Nền và canon (chặn mọi thứ) - ~5 ngc

**Mục tiêu.** Khoá sự thật vụ án, khoá hợp đồng engine v1, để ba làn không đi lệch. Sau M0, mọi làn chỉ viết nội dung trong cây thư mục của mình.

**Giao phẩm.**
- M0-D1 Engine v1 (Claude): `store/bus/save/migrate/clock/rng/i18n/input(gestures, dial)/graph(closure, explore)/hints/audio skeleton + ScareManager`, `types.d.ts`, `lanes/engine-api-v1.md`.
- M0-D2 Hạ tầng gate (Claude): `gate.mjs` (+ `--fast`, `--lane`, `--all`), `check-ownership`, `lint-data` (Ajv), `lint-canon`, `check-secrets`, `check-evidence`, `check-budget`, `check-build`, `visual.mjs`, `build-assets` (ảnh giữ chỗ SVG), `check:tokens`; `package.json` sửa `"test": "node --test \"tests/**/*.test.mjs\""`; Vite tự quét `game*.html`.
- M0-D3 Token và nền giao diện (Claude): hợp nhất `theme.css` với bảng 05 mục 1 (token, kính, giấy), 4 họ phông subset, cổng "Bật âm thanh", màn cảnh báo nội dung, Cài đặt (khung).
- M0-D4 **Canon đóng băng** (Astra 1 viết, Claude duyệt): `docs/astra/bible.md` hoàn chỉnh trả lời đủ 10 câu mục 2.4; `data/shared/canon.json` v1 (id `fact:*`, nguồn, game cấp); `lie_matrix`; bản đồ thật >= 120 mốc.
- M0-D5 Bối cảnh Việt (Astra 2): `docs/astra2/viet-context.md` (đã sửa miền Trung theo C1) và `era-ledger.json` (bảng "tồn tại ở 1999" + 12 lỗi thời đại có chủ đích).
- M0-D6 `game0` mẫu (2 phòng, 4 câu đố) làm khuôn cho các làn.
- M0-D7 `gen-image.mjs` mở rộng: `manifest.d/*.json` theo làn, `styleMode`, `promptHash` bỏ qua ảnh không đổi, log JSON (C22, 06 mục 6).
- M0-D8 Cập nhật `lanes/coord.md` (quyền ghi theo mục 4.1), tạo worktree ngắn đường dẫn (`C:\w\...`) nếu Windows báo vượt 260 ký tự.
- M0-D9 Xác minh teardown bằng trình duyệt thật (04 mục 6, 5 việc) và sửa bảng 1.3 nếu cần.

**Nghiệm thu.**

| ID | Tiêu chí | Cách đo | Ngưỡng |
|---|---|---|---|
| M0-A1 | Gate nhanh xanh | `npm run check` | exit 0; `tests.txt` >= 60 đạt, 0 lỗi, 0 bỏ qua |
| M0-A2 | Solver chạy trên `game0` | `node --test tests/engine/graph.test.mjs` | `closure` chứa đích; `deadStates = 0`; `explored < 200000`; `witnessPath >= 10`; độ rộng frontier trong 2-5 |
| M0-A3 | Lưu tiến độ | `tests/engine/save.test.mjs`, `migrate.test.mjs` | ghi/đọc đúng; JSON hỏng thì về `.bak`; fixture v1 chạy qua chuỗi di trú hợp schema; `v` tương lai bị từ chối, không ghi đè; bản "chơi hết 3 game" mô phỏng < 60 KB |
| M0-A4 | Canon hợp lệ | `node scripts/lint-canon.mjs` | 0 `fact:*` mồ côi; mọi fact có >= 1 `foundIn` (game + tài liệu/hành động); >= 120 mốc thời gian đủ trường; `lie_matrix` >= 15 lời (6 nhân vật, mỗi người tối đa 3), mỗi lời `refuted_by` >= 2 nguồn khác loại; mọi con số của Meta A/B/C khớp (Caesar 11, 23:47 / 23:58 hoặc phương án dự phòng C2) |
| M0-A5 | Chặn lấn làn | `check-ownership --lane=g2` với tệp thử nằm ngoài glob | gate ĐỎ và in đúng tệp lấn (test âm) |
| M0-A6 | Tương phản token | `npm run check:tokens` | mọi cặp chữ/nền >= 4,5:1 (chữ lớn >= 3:1); `--dim` bị chặn trên `--tide` |
| M0-A7 | Phủ phông tiếng Việt | test `font-coverage` (Playwright) | 134 tổ hợp chữ cái + `"Ạ ậ ế ỡ Ữ ự Đ đ"` đều đúng phông (độ rộng khác phông dự phòng); tổng woff2 <= 160 KB |
| M0-A8 | Hub + game0 chạy | `npm run check:visual -- --profiles=mobile,desktop` | 0 `console.error`; `scrollWidth <= innerWidth`; mọi `button/a/[role=button]/input` >= 44 px trên mobile; ảnh 390x844 và 1366x768 của hub, game0, màn cảnh báo |
| M0-A9 | Không lộ khoá | `node scripts/check-secrets.mjs` | 0 kết quả cho mẫu `sk-`, `<khoá egg>`, `Authorization: Bearer`, `IMG_KEY=`; `.env*` có trong `.gitignore` |
| M0-A10 | Lint chuỗi | `scripts/lint-strings.mjs` | 100% chuỗi `vi` ở NFC; không có chuỗi nghi tiếng Việt không dấu ("khong", "duoc", "nguoi"); không có cụm UI cấm "Trọng điểm", "Niêm phong", "Gỡ dây" (C12) |
| M0-A11 | Thời đại | `scripts/check-era.mjs` | mọi vật dụng trong dữ liệu có mặt trong `era-ledger.json` với năm <= 1999, trừ 12 lỗi thời đại có chủ đích |
| M0-A12 | Tải ban đầu | `check-budget` | hub JS gzip <= 25 KB; engine <= 30 KB gzip |

**Bằng chứng nộp.** `evidence/M0/*` (gói chuẩn) + `docs/astra/bible.md` hash + `data/shared/canon.json` hash + ảnh hub/game0/cảnh báo ở 2 khung. Chủ dự án chỉ cần đọc `NOTES.md` và xem ảnh.

---

### M1. Bàn điều tra lõi (lát cắt dọc game 1) - ~6 ngc, Claude

**Mục tiêu.** Cảm giác tay đúng ngay từ đầu: kéo, chụm, thả chồng, UV, kính lúp, ghim và chỉ. Dùng 4 tài liệu thật (từ bản nháp của Astra 2) hoặc mẫu 4 tài liệu của Claude nếu chưa có.

**Giao phẩm.** M1-D1 bàn 4000x2800 với pan/zoom 0,4x-4x, 4 tài liệu dựng bằng chữ thật trên giấy CSS (05 mục 3.6). M1-D2 máy trạng thái cử chỉ (05 mục 5.1). M1-D3 công cụ: kính lúp, UV 3 lớp có `charge`, bút gạch (lưu `{docId,start,end}`), ghim + chỉ + nhãn quan hệ, ghi chú. M1-D4 thả chồng so giờ (một mâu thuẫn thật). M1-D5 ngăn kéo 3 điểm dừng (390x844) và bảng bên (844x390, 1366x768). M1-D6 chế độ Danh sách (a11y). M1-D7 lưu và tiếp tục. M1-D8 một điểm mấu chốt mẫu, chấm bộ 3 + dây.

| ID | Tiêu chí | Cách đo | Ngưỡng |
|---|---|---|---|
| M1-A1 | Cử chỉ đúng | Playwright 2 con trỏ, chạy 20 lần mỗi cử chỉ: tap, kéo giấy, kéo bàn, chụm, xoay, giữ 450 ms, chạm đúp | 0 lần cuộn trang ngoài ý muốn; 0 lần kéo bị nhận nhầm là tap; ngưỡng tap < 8 px và < 300 ms |
| M1-A2 | Mượt | CDP `Emulation.setCPUThrottlingRate(4)` kéo/zoom bàn 14 phần tử giả lập | trung vị >= 45 fps; p95 thời gian khung <= 33 ms |
| M1-A3 | UV | test quét lưới 40x40 px trên tài liệu 2048 px | 100% chữ ẩn lộ trong <= 30 giây quét; 60 fps với tài liệu 2048x1448 (máy dev), >= 45 fps ở 4x throttle; có công tắc "UV tức thì" |
| M1-A4 | Đích chạm | script đo `getBoundingClientRect` + `hitSlop` mọi `[data-hit]` | 100% >= 44x44 px ở 390 px; khoảng cách giữa hai đích >= 8 px |
| M1-A5 | Chồng giờ | test đơn vị trên dữ liệu mẫu | bộ giải tìm đúng mâu thuẫn thiết kế (mẫu: 1/1), không báo thừa; U2: bỏ một tài liệu thì mất mâu thuẫn |
| M1-A6 | Dây là bằng chứng | test chấm | đáp án đúng nhưng thiếu dây KHÔNG qua; đủ dây thì qua; dây sai không báo, chỉ ảnh hưởng chấm |
| M1-A7 | Lưu/tiếp tục | e2e: ghim 3 điểm, nối 2 chỉ, đóng, mở lại | trạng thái bàn giữ nguyên (vị trí, zoom, dây, bút); `history <= 200` |
| M1-A8 | Trợ năng | `axe-core` trên bàn, tài liệu mở, Cài đặt; `dataset.fx='reduced'` | 0 serious/critical; giảm chuyển động tắt quán tính, hạt, sương chuyển cảnh |
| M1-A9 | Danh sách thay bàn | bot chỉ-bàn-phím mở 4 tài liệu và nối 2 dây | hoàn thành không dùng chuột |
| M1-A10 | Tải | Playwright + CDP 1,6 Mbps/150 ms | LCP <= 2,5 s; CLS <= 0,05; JS game gzip <= 60 KB |
| M1-A11 | Ảnh chụp | 4 hồ sơ x (bàn, tài liệu mở, ngăn kéo/bảng, UV) | >= 16 ảnh, có chữ 150% và tương phản cao ở ít nhất 2 ảnh |

**Bằng chứng.** Gói chuẩn + video GIF ngắn hoặc chuỗi ảnh UV (3 khung) + bảng FPS (json).

---

### M2. Nội dung và đồ thị đủ 3 game (khoá thiết kế) - ~9 ngc, Astra 1 + Astra 2 (song song), Claude hạ tầng kiểm

**Mục tiêu.** Mỗi game có đồ thị câu đố đầy đủ, dữ liệu máy đọc được, solver xanh, văn bản tiếng Việt hoàn chỉnh. Chưa cần giao diện đẹp. Đây là mốc "chất xám cao" của dự án: sai ở đây thì cả hai nửa còn lại vô nghĩa.

**Giao phẩm.**
- M2-D1 (Astra 2) `data/game1/*`: 14 tài liệu (text thật, tác giả, giờ, vùng ẩn có cue), `facts`, `contradictions`, 5 điểm mấu chốt (`questions`: prompt, ô điền khuyết, ngân hàng từ, `requires`, `alt_hypotheses` >= 3), `hints.json` (3 bậc x mỗi điểm mấu chốt và mỗi cơ chế), `lie_matrix`, `clues` (>= 12 kiểu), `red_herrings`, 12 lỗi thời đại, bản kết (5 phần); `scripts/validate-game1.mjs`.
- M2-D2 (Astra 1) `data/game2/*`: 4 phòng, 14 góc nhìn, 14-16 câu đố, >= 22 vật, công thức ghép, 5 loại khoá (số, hình, cơ khí, ánh sáng, âm thanh), `pressure.json` (7 pha), đồ thị phụ thuộc; `scripts/validate-game2.mjs`.
- M2-D3 (Astra 1) `data/game3/puzzles.json`: 10 câu đố, 6 trạm, 2 nhánh kết, kho băng; `scripts/validate-game3.mjs`.
- M2-D4 (Astra 1 + Astra 2) bảng liên game >= 6 liên kết (F19), dữ liệu Meta A/B/C.
- M2-D5 (Claude) `tests/{game1,game2,game3}/` nối `build-graph.js` + solver + `puzzles.test.mjs` + `data.test.mjs` cho cả 3 game; subagent S2 viết báo cáo kiểm công bằng.
- M2-D6 (Claude, sau khi M1 đóng) thành phần cảnh dùng chung cho game 2 và 3: `src/shared/scene.js` (hotspot là `<button>`, hướng nhìn, `hitSlop`), `inventory.js` (kéo thả + chạm-rồi-chạm, ghép vật), `createDial` (núm, bánh xe, thanh tần số), cộng `lanes/engine-api-v1.md` bản cập nhật. Phải xong TRƯỚC khi M4 bắt đầu để hai làn Astra không viết hai bản.

| ID | Tiêu chí | Cách đo | Ngưỡng |
|---|---|---|---|
| M2-A1 | Tổng test | `npm test` | >= 150 đạt, 0 lỗi, 0 bỏ qua |
| M2-A2 | G1: luật 12 của 01 | `tests/game1/laws.test.mjs` | thủ phạm xuất hiện >= 3 lần trong 5 tài liệu đầu trước mốc 40% (thứ tự mở mặc định); mọi lời nói dối `refuted_by >= 2` nguồn khác loại; nhiễu : thật trong 1,0-1,4; mọi nhiễu có `cleared_by`; mọi chi tiết quyết định `occurrences >= 2` hai dạng; mọi vùng ẩn có `cue` tương phản >= 3:1 |
| M2-A3 | G1: kho manh mối | `clues` | >= 12 trong 20 kiểu, >= 3 kiểu nhóm B/C; phân bố D1 15 / D2 35 / D3 35 / D4 15 (%) sai số +-8 điểm |
| M2-A4 | G1: duy nhất | test `alt_hypotheses` | mỗi điểm mấu chốt >= 3 giả thuyết đối thủ, 0 tổ hợp thứ hai khớp mọi bằng chứng |
| M2-A5 | G1: đo được | solver | >= 6 mâu thuẫn tìm được bằng thả chồng; >= 25 dây hợp lệ; `witnessPath` 25-60; frontier 2-5; tối đa 4 dây cho một câu (01 mục 7 lỗi 12) |
| M2-A6 | G1: số học | test đơn vị trong dữ liệu | mọi phép tính nêu trong tài liệu (dầu, giờ, thước dấu mộc, suất cơm) đúng |
| M2-A7 | G1: công bằng thời điểm | mô phỏng "người chơi hoàn hảo" mở theo mọi thứ tự | không có ngõ cụt; mọi câu đủ dữ liệu tại thời điểm xuất hiện (luật 7) |
| M2-A8 | G2 | `validate-game2` + solver | `closure` chứa đích; `deadStates = 0`; `witnessPath` 40-90; frontier 2-5 (trừ 5 phút đầu và nút gộp cuối); mỗi câu đố qua U1..U7; >= 5 loại khoá; công thức ghép không tạo ngõ cụt (U6) |
| M2-A9 | G3 | `validate-game3` + solver | 10 câu đố, mỗi câu U1 duy nhất; `witnessPath` 18-45; dải dung sai tuner không chồng nhau và không phủ quá 3 phần nghìn dải; tín hiệu Morse <= 45 giây mỗi lần; Caesar đúng 1 nghiệm hợp lệ |
| M2-A10 | Liên game | `tests/cross/links.test.mjs` | >= 6 liên kết; đồ thị không vòng; mọi `fact:*` dùng trong game đều có trong canon; mọi fact trong canon có ít nhất một game cấp |
| M2-A11 | Meta | test 3 meta | Meta A: ngăn băng cuối chỉ mở khi `knows_offset11` hoặc suy ra từ chênh giờ trong G3; Meta B: thiếu 1 mảnh -> >= 4 vị trí; Meta C: lưới logic chỉ có 1 nghiệm khi đủ manh mối cả 3 game, > 1 nghiệm nếu thiếu manh mối của bất kỳ game nào |
| M2-A12 | Hint | test | mọi câu đố có đủ 3 bậc, mỗi bậc <= 220 ký tự, bậc 1 không chứa đáp án, bậc 3 `solutionTrace` giải ra đáp án (U7) |
| M2-A13 | Văn bản | `lint-strings`, `check-era` | 100% NFC; 0 từ cấm (máu me, cắt xẻo, tên người/cơ quan thật); mọi vật dụng 1999 hợp lệ; 12 lỗi thời đại có chủ đích mỗi cái có `role` manh mối |
| M2-A14 | Kiểm công bằng độc lập | báo cáo subagent S2 (mục 4.4) | nêu 0 lỗi "đa nghiệm", 0 "đáp án chỉ nằm trong đầu tác giả" (01 mục 7 lỗi 10); mọi cảnh rợn có `rational_explanation_doc` hoặc nhãn [M], đúng 3 [M] |
| M2-A15 | Chống lộ | `scripts/check-leak.mjs` | `dist/` (build thử) không chứa chuỗi lời giải của 5 điểm mấu chốt dạng rõ; chỉ băm |
| M2-A16 | Thành phần cảnh dùng chung | `tests/engine/scene.test.mjs`, `inventory.test.mjs`, `dial.test.mjs` | hotspot đạt hình học 44 px; ghép vật không tạo ngõ cụt trên `game0`; dial có `aria-valuenow`, phím mũi tên và phương án chạm-một-lần; mọi test chạy bằng Node không cần trình duyệt phần tính toán |

**Bằng chứng.** Gói chuẩn + `docs/astra2/game1-design.md`, `docs/astra/game2-phong-den.md`, `docs/astra/game3-tin-hieu-cuoi.md` + báo cáo S2 + đồ thị phụ thuộc xuất ra Mermaid cho mỗi game (để người đọc xem đường găng).

---

### M3. Game 1 chơi trọn (alpha 1; mốc đầu tiên cho chủ dự án xem) - ~7 ngc, Claude UI + Astra 2 sửa nội dung

**Mục tiêu.** Từ màn chính tới màn kết 5 phần, chơi hết game 1 trên điện thoại và máy tính, có ảnh thật cho game 1 (không còn ảnh giữ chỗ).

**Giao phẩm.** M3-D1 UI đủ 14 tài liệu, 8 công cụ, nhật ký điều tra, tìm kiếm toàn hồ sơ (`Ctrl+K`), bản đồ thời gian đêm bão (F18, P1 nếu kịp). M3-D2 5 điểm mấu chốt (điền khuyết bộ 3 + dây). M3-D3 gợi ý 3 bậc + hạng + màn kết. M3-D4 ScareManager nối M01-M05, Chế độ yên tĩnh, "Tôi thấy không ổn". M3-D5 ambience bàn điều tra (gió, mưa, đồng hồ quả lắc, vo ve đèn). M3-D6 ảnh G1 thật (>= 30, mục 5). M3-D7 bản demo URL cục bộ (`npm run preview`) và bản `dist/` để chủ dự án xem.

| ID | Tiêu chí | Cách đo | Ngưỡng |
|---|---|---|---|
| M3-A1 | Bot hoàn thành bằng UI thật | `tests/e2e/play-game1.mjs` 3 hồ sơ: giỏi (0 gợi ý), trung bình (bậc 1 mỗi câu), bí (bậc 3 mỗi câu) | cả 3 tới màn kết; ít nhất 6 bước đại diện bằng chuột/cảm ứng thật; bot giỏi hạng S, bot bí không dưới hạng C (03 mục 5.4) |
| M3-A2 | Chiều sâu | Tổng `T_e` trên `witnessPath` | >= 75 phút (proxy cho trung vị 90); D3+D4 >= 50% thời lượng ước, D >= 4 <= 28% |
| M3-A3 | Chấm theo bằng chứng | test | đúng đáp án + thiếu dây: KHÔNG qua; đủ dây + sai đáp án: KHÔNG qua; khoá 20 giây sau 3 lần sai (C6); đoán mò < 1% trên mỗi điểm mấu chốt (đếm không gian đáp án) |
| M3-A4 | Gợi ý | đồng hồ giả | bậc 1/2/3 mở ở 120/240/420 giây không tiến triển; reset khi có tiến triển; bấm sớm chờ 20 giây; hạng tụt nhưng nội dung không khoá |
| M3-A5 | Rợn đúng nhịp | mô phỏng 1000 lần tốc độ 0,5x-3x | mọi cặp L2+ cách >= 6 phút; không khoảnh khắc nào trong 8 phút đầu; M01-M05 bắn đúng điều kiện, mỗi cái đúng 1 lần, không bắn lại sau reload |
| M3-A6 | Công tắc an toàn | test hành vi | yên tĩnh: không L3, đỉnh <= -20 dBFS, không khoảng lặng > 3 giây; "Tôi thấy không ổn": dừng đồng hồ, âm về -30 dBFS, hiện 2 lựa chọn trong <= 200 ms |
| M3-A7 | Màn kết 5 phần | test dữ liệu + ảnh | đủ: đúng/sai từng điểm; chuỗi bằng chứng; ba lời nói dối từng người; thứ bỏ sót; câu chuyện thật. Lời giải chỉ nạp sau điều kiện (M2-A15 vẫn xanh) |
| M3-A8 | Ảnh thật G1 | `build-assets` | 0 ảnh giữ chỗ trong game 1; ngân sách ảnh: tài liệu <= 120 KB, nền <= 220 KB; LCP <= 2,5 s trên 4x throttle |
| M3-A9 | Trợ năng G1 | axe + bot bàn phím + chữ 150% | 0 serious; bot chỉ-bàn-phím ở chế độ Danh sách hoàn thành G1; chữ 150% không vỡ bố cục ở 390 px (ảnh) |
| M3-A10 | Phản hồi chủ dự án | `evidence/M3/owner-notes.md` | chủ dự án chơi >= 20 phút đầu và trả lời 10 câu hỏi (mục 4.6). KHÔNG chặn đóng M3 bằng máy, nhưng chặn M7 nếu thiếu |
| M3-A11 | Hiệu năng | trên 4x throttle | G1 JS gzip <= 60 KB; kéo/zoom 14 tài liệu >= 45 fps; bộ nhớ ảnh giải mã <= 60 MB |

**Bằng chứng.** Gói chuẩn + chuỗi ảnh theo bước chơi bot (>= 24 ảnh: 12 mốc x 2 khung) + `bot-report.json` (thời gian từng bước, số gợi ý, hạng) + 3 ảnh các khoảnh khắc rợn (chụp trạng thái, không video).

---

### M4. Phòng Đèn (2 phòng đầu) và Tín Hiệu Cuối (3 trạm đầu) - ~9 ngc, Astra 2 (game 2), Astra 1 (game 3), Claude (thành phần chung)

**Mục tiêu.** Hai lát cắt dọc chạy tới bằng chứng, trước khi dựng đủ. Claude giao thành phần chung (cảnh điểm-và-chạm, túi đồ, núm xoay, bộ tổng hợp âm) cho hai làn dùng lại, qua RFC nếu thiếu.

**Giao phẩm.** G2: hầm máy + thang xoắn (>= 6 câu đố: P16 bánh răng, P17 van, P24 tủ điện, P11 khoá ràng buộc, P13 ô trượt, P19 chuông), >= 9 vật, >= 3 công thức ghép, đồng hồ bão pha 0-62 phút, M06 và M07, ảnh nền 7 góc nhìn + vật. G3: trạm 1-3 (vặn tần số P21, Morse P22, bánh xe Caesar P23), khoảnh khắc M14 phần đầu, ảnh bàn đài. Thành phần chung `scene.js`, `inventory.js`, `createDial` đã giao ở M2-D6 (hai làn chỉ dùng, không viết lại; thiếu gì thì RFC); M4 bổ sung `audio/synth.js` + lớp ambience cho hầm máy, thang, đài (S3 viết, Claude duyệt).

| ID | Tiêu chí | Cách đo | Ngưỡng |
|---|---|---|---|
| M4-A1 | Solver lát cắt | `tests/game2/slice.test.mjs`, `tests/game3/slice.test.mjs` | `deadStates = 0`; `witnessPath` của lát cắt >= 18 (G2) và >= 8 (G3); bot phát lại bằng UI thật >= 6 bước |
| M4-A2 | Hình học hotspot | test 06 mục 4.5 | 100% vùng chạm hiệu dụng >= 44x44 px ở 390x844 (đã gồm `hitSlop`); tâm hai hotspot cùng cảnh cách >= 24 px; không chồng quá 50% diện tích (trừ `stack`) |
| M4-A3 | Câu đố U1..U7 | test từng câu | khoá số: duy nhất 1 mã trong 10^4, sau 5 lần sai khoá 10 giây; ô trượt: 500 seed đều giải được, độ dài tối ưu A* trong 20-45 nước; bánh răng: đúng 1 cấu hình, phân số không float; tuner: dung sai +-0,3 kHz, không dò bừa trúng |
| M4-A4 | Morse | test đồng hồ giả | "SOS" 12 WPM đúng bội 100 ms +-2 ms; có thể chỉnh 8-20 WPM; có hiển thị nhấp nháy <= 2 lần/giây và phụ đề thay âm (C23) |
| M4-A5 | Âm thanh | `OfflineAudioContext` (05 mục 9.15) | đỉnh <= 0,7; không NaN; DC < 0,01; không click đầu/cuối; phổ gió 300-900 Hz, Morse 650 Hz +-10; chưa chạm thì `AudioContext` không chạy; chạm "Bật" thì chạy; phím `M` đưa `masterGain` về 0 trong 60 ms |
| M4-A6 | Rợn | ScareManager | M06, M07 đúng điều kiện, có bản êm; không khoảnh khắc nào trong 8 phút đầu |
| M4-A7 | Mobile | ảnh 390x844 và 844x390 | cảnh vừa khít chiều cao ở ngang; hướng nhìn đổi bằng kéo hoặc nút; túi đồ mở không che hotspot cần thiết |
| M4-A8 | Xoay màn hình | e2e đổi khung | giữ nguyên trạng thái (vật đang cầm, hướng nhìn, ngăn kéo), animate <= 240 ms, không tải lại |
| M4-A9 | Ảnh | `build-assets` | >= 70% ảnh của lát cắt là ảnh thật (còn lại giữ chỗ nhưng gate cảnh báo) |
| M4-A10 | Ngân sách | `check-budget` | JS gzip mỗi game <= 60 KB; ảnh LCP <= 150 KB |

**Bằng chứng.** Gói chuẩn + 2 file `slice-report.json` (witnessPath, deadStates, số bước UI thật) + ảnh 12 mốc mỗi game.

---

### M5. Ba game chơi trọn riêng lẻ (alpha 2) - ~10 ngc, Astra 2 (game 2), Astra 1 (game 3), Claude (âm thanh, ScareManager, tinh chỉnh)

**Mục tiêu.** Game 2 đủ 4 phòng và game 3 đủ 10 câu đố, hai kết thúc; chưa cần liên kết vũ trụ (M6), nhưng đã có cổng cho các mảnh meta.

| ID | Tiêu chí | Cách đo | Ngưỡng |
|---|---|---|---|
| M5-A1 | G2 đủ | `tests/e2e/play-game2.mjs` (giỏi, trung bình, bí) | cả 3 tới kết thúc; 4 phòng, 14-16 câu đố, `witnessPath` 40-90; >= 6 bước UI thật; đồng hồ bão chạy đủ 7 pha (mô phỏng gia tốc) và KHÔNG gây thua |
| M5-A2 | G3 đủ | `tests/e2e/play-game3.mjs` | 10 câu đố, `witnessPath` 18-45; cả hai nhánh kết thúc tới được; "băng sắp hết" chỉ cho tua lại |
| M5-A3 | Chiều sâu | tổng `T_e` | G2 >= 70 phút; G3 >= 55 phút |
| M5-A4 | Rợn | ScareManager mô phỏng 1000 lần | M06-M15 đúng nhịp; đúng 2 L3 (M10, M13), cách L2 liền kề >= 10 phút trước và >= 8 phút sau; `jumpScareOff` thay bằng bản êm; có 3 [M] đúng chỗ |
| M5-A5 | Âm thanh | test 05 mục 9.15 + thử tai 10 phút liên tục | 100% SFX trong bảng 05 mục 9.10 có công thức và qua test; <= 24 voice, <= 2 `ConvolverNode`; CPU <= 3% lõi điện thoại tầm trung ở 8 voice (đo bằng `performance.now()`); nhật ký thử tai `docs/audio-listening-log.md` không có "tạch/gắt/mệt tai" |
| M5-A6 | Giọng/đài | cổng nghe thử | <= 14 tệp giọng/đài, tổng <= 600 KB, mỗi tệp <= 60 KB; câu nào TTS không đạt thì đã có phương án chữ + nhiễu |
| M5-A7 | Mã/giải mã | test | Caesar/Vigenère: đúng 1 nghiệm có >= 80% từ trong từ điển; mạch điện: BFS không ngõ cụt, cấu hình thoả duy nhất theo kết nối; băng đảo ngược: `decode(reverse(x)) == x`; mọi âm thanh quan trọng có phương án thị giác |
| M5-A8 | Ảnh | `build-assets` | >= 70% ảnh thật toàn dự án (mục tiêu 100% ở M7) |
| M5-A9 | Tổng test | `npm test` | >= 250 đạt |
| M5-A10 | Hiệu năng | `check-budget` | JS toàn dự án gzip <= 220 KB; mỗi game <= 90 KB gồm engine; cảnh G2 <= 60 MB bộ nhớ ảnh giải mã |

**Bằng chứng.** Gói chuẩn + `bot-report.json` mỗi game + ảnh 12 mốc mỗi game + `docs/audio-listening-log.md`.

---

### M6. Hợp nhất vũ trụ (3 game thành một sản phẩm) - ~6 ngc, Claude

**Mục tiêu.** Một hub, một hồ sơ người chơi, vật chứng và sự thật chảy giữa ba game; cổng cuối ở game 3 đọc `profile.facts`; PWA ngoại tuyến; báo cáo cuối ván.

**Giao phẩm.** M6-D1 hub + tiến độ 3 game + màn cảnh báo + Cài đặt đầy đủ (âm thanh 4 thanh trượt, chữ, tương phản, mù màu, giảm chuyển động, UV tức thì, danh sách, gán phím, xuất/nhập, đặt lại 2 bước "XOA"). M6-D2 >= 6 liên kết liên game và 3 meta hoạt động (có đường dự phòng). M6-D3 màn "Báo cáo bổ sung" + "Lời tác giả". M6-D4 PWA (`sw.js`, `precache.json`, nút tải ngoại tuyến theo game). M6-D5 báo cáo cuối ván + nhật ký điều tra xuất được.

| ID | Tiêu chí | Cách đo | Ngưỡng |
|---|---|---|---|
| M6-A1 | Chơi hết theo mọi thứ tự | `tests/e2e/play-all.mjs` | thứ tự G1->G2->G3, G3->G1->G2, G2->G3->G1: cả 3 tới kết thúc toàn cục; đồ thị liên game không vòng; chơi 1 game riêng lẻ vẫn kết thúc game đó trọn vẹn |
| M6-A2 | Liên kết | `tests/cross/links.test.mjs` | >= 6 liên kết hoạt động; mỗi liên kết có đường dự phòng "tự suy ra" (tốn thời gian hơn) |
| M6-A3 | Meta | test + bot | Meta A/B/C: mở được cả bằng đường chính lẫn đường dự phòng; thiếu mảnh thì không đoán trúng (Meta B >= 4 vị trí) |
| M6-A4 | Kết thúc toàn cục | test dữ liệu | 2 nhánh khác nhau thật (khác nội dung, khác câu cuối); "Báo cáo bổ sung" chỉ nạp sau điều kiện (check-leak xanh) |
| M6-A5 | Ngoại tuyến | Playwright `setOffline(true)` sau khi nạp xong | tải lại vẫn vào được hub và game đã tải; tiến độ còn; precache một game <= 6 MB, cả dự án <= 20 MB; SW chỉ cập nhật khi người chơi ở hub, không giữa lúc đang giải câu đố |
| M6-A6 | Lưu/sao lưu | e2e | xuất JSON, xoá localStorage, nhập lại: trạng thái giống hệt (băm trạng thái); đa tab: tab thứ hai thấy biểu ngữ "đang mở ở tab khác" và tab cũ chuyển chỉ đọc |
| M6-A7 | Trợ năng toàn bộ | axe 6 màn + bot chỉ-bàn-phím | 0 serious/critical; G1 chơi hết bằng bàn phím ở chế độ Danh sách; G2, G3 có phương án chạm một lần cho mọi thao tác kéo/xoay; mọi câu đố nghe có phương án nhìn |
| M6-A8 | Ngân sách đủ bộ | `check-budget` + `check-build` | JS tổng <= 220 KB gzip; CSS mỗi trang <= 20 KB; hub <= 25 KB; không link vỡ, không ảnh thiếu |
| M6-A9 | Tổng test | `npm test` | >= 320 đạt |
| M6-A10 | Kiểm xuyên thiết bị | `visual.mjs --profiles=mobile,desktop` + ngang | 4 khung x 6 màn >= 24 ảnh; không tràn ngang; không `console.error` |

**Bằng chứng.** Gói chuẩn + `bot-report-all.json` (3 thứ tự) + ảnh ngoại tuyến (trang sau khi tắt mạng) + băm trạng thái trước/sau nhập.

---

### M7. Trau chuốt và thử người (beta) - ~9 ngc, Claude điều phối, mọi làn sửa, chủ dự án + người thử

**Mục tiêu.** Số đo thật từ người thật. Đây là mốc duy nhất cần con người ngoài đội; nếu không có người thì M7 không đóng được (không giả lập số liệu).

**Giao phẩm.** M7-D1 thay 100% ảnh giữ chỗ bằng ảnh thật (mục 5, ưu tiên P0 trước). M7-D2 thử người: >= 4 người mỗi game (khuyến nghị 8, 03 mục 7), 6 người cho nhạy cảm (2 người tự nhận sợ kinh dị), 3 thiết bị thật (iPhone Safari, Android Chrome, Android màn nhỏ 360x640). M7-D3 duyệt văn hoá 2-3 người làng chài (02 mục 7). M7-D4 cân bằng độ khó từ `puzzle-telemetry.csv`. M7-D5 các vật chứng/tính năng P1 còn thời gian (nhắn tin rút gọn, 6 vật chứng mở rộng, bản đồ thời gian). M7-D6 thử tai và bug bash.

| ID | Tiêu chí | Cách đo | Ngưỡng |
|---|---|---|---|
| M7-A1 | Đúng khi chưa cần gợi ý nặng | log thử người (01 mục 7.1) | >= 80% đúng điểm mấu chốt 1-3; >= 50% đúng điểm 4-5 trước gợi ý bậc 3; nếu > 40% cần bậc 3 ở một điểm thì sửa và thử lại điểm đó |
| M7-A2 | Thời lượng thật | `puzzle-telemetry.csv` | trung vị không gợi ý: G1 75-110, G2 65-100, G3 50-80 phút; không đoạn nào >= 7 phút bí liên tục ở > 30% người thử |
| M7-A3 | Đường cong | telemetry | độ khó trung bình 5 phút liên tiếp không tăng quá +1,0; thời gian ở D >= 4 <= 28%, ở D <= 2 >= 35%; số "aha" 14-18 / 90 phút |
| M7-A4 | Giải đúng lần đầu | telemetry | D1-2 >= 80%; D3 >= 55%; D4-5 >= 30% |
| M7-A5 | Nhạy cảm | 6 người, 2 game thường + 1 game yên tĩnh | chế độ yên tĩnh: 0/6 tắt vì sợ; thường: tối đa 1/6 dừng một lần; chỗ nào >= 2/6 báo cùng điểm thì sửa |
| M7-A6 | Duyệt văn hoá | biên bản 2-3 người | không có mục "mạo phạm" còn mở; mọi nhãn [Biến thể] đã được người duyệt xác nhận hoặc đổi thành "người đảo này tin vậy" |
| M7-A7 | Thiết bị thật | 3 thiết bị x 3 game | không crash; không lỗi cử chỉ nhận nhầm; âm thanh chạy sau cử chỉ đầu (iOS); LCP <= 2,5 s trên 4G thật |
| M7-A8 | Ảnh | `build-assets` | 0 ảnh giữ chỗ; ảnh có số đếm quan trọng (M02 năm bóng người, bảy chén cơm) đã đếm bằng mắt bởi 2 người và ghi vào `docs/art-qa.md` |
| M7-A9 | Hiệu năng thật | thiết bị tầm trung | kéo/zoom >= 45 fps; UV 60 fps ở tài liệu 2048; phản hồi chạm <= 100 ms |
| M7-A10 | Còn nợ | `NOTES.md` | 0 bug "chặn tiến độ"; 0 bug mất tiến độ; <= 5 bug thẩm mỹ mở, mỗi cái có lý do hoãn |
| M7-A11 | Phản hồi chủ dự án | `evidence/M3/owner-notes.md` và `evidence/M7/owner-notes.md` | có mặt cả hai, mỗi mục "vướng" đã xử lý hoặc ghi lý do không xử lý |

**Bằng chứng.** Gói chuẩn + `evidence/M7/playtest-log.csv` (ẩn danh: mã người thử, thiết bị, thời gian, số gợi ý, chỗ kẹt), `docs/audio-listening-log.md`, `docs/art-qa.md`, biên bản duyệt văn hoá, ảnh 3 thiết bị thật.

---

### M8. Phát hành 1.0 - ~3 ngc, Claude

| ID | Tiêu chí | Cách đo | Ngưỡng |
|---|---|---|---|
| M8-A1 | Cổng phát hành | `npm run gate -- --all` chạy 3 lần liên tiếp | 3/3 exit 0; tổng test >= 340; thời gian cả gate <= 3 phút |
| M8-A2 | Sạch bản phát hành | `check-build`, `check-leak`, `check-secrets` | 0 ảnh giữ chỗ; 0 `__game`/`?debug` trong `dist/` (đã loại bằng `define`); 0 lời giải dạng rõ; 0 khoá API; 0 tệp của đối thủ |
| M8-A3 | Ngân sách cuối | `check-budget` | toàn bộ đạt (bảng 5 của 06); `scripts/budget.json` không bị nới trong mốc này |
| M8-A4 | Chơi thật từ đầu | bot + 1 người chơi bản `vite preview` (không debug) | G1->G2->G3 xong; không lỗi console; tiến độ lưu qua tải lại |
| M8-A5 | Pháp lý và uy tín | `docs/CREDITS.md`, báo cáo độc đáo | phông OFL ghi giấy phép; "Lời tác giả" có trong game; ghi rõ hư cấu hoàn toàn; báo cáo độc đáo (subagent S7) xác nhận không có chữ/ảnh/cốt truyện/câu hỏi trùng đối thủ |
| M8-A6 | Phát hành | `README` + tag `v1.0.0` + đẩy `origin main` | README có cách chơi, cách build, giới hạn ngoại tuyến của `file://`; bản triển khai tĩnh (nơi triển khai do chủ dự án chọn; không tự mở tài khoản mới) |
| M8-A7 | Gói bằng chứng cuối | `check-evidence` | `evidence/M0..M8` đủ tệp; `evidence/RELEASE.md` tóm 12 dòng của bảng 1.3 với số đo thật |

**Bằng chứng.** `evidence/M8/*` và `evidence/RELEASE.md`. Nếu một dòng 1.3 không đạt thì ghi thẳng "chưa đạt" và lý do, không đổi tiêu chí sau khi đo.

---

## 4. Phân việc

### 4.1 Vai và quyền ghi (khớp 06 mục 8, chỉnh cho 3 làn thật của dự án)

Mỗi làn một worktree và một nhánh. Đường dẫn ngắn nếu Windows báo quá 260 ký tự (ví dụ `C:\w\main`, `C:\w\a1`, `C:\w\a2`). `check-ownership --lane=<id>` so `git diff --name-only main...HEAD` với bảng này; tệp ngoài quyền = gate ĐỎ. Muốn đổi thứ ngoài quyền: viết `lanes/rfc/NNN-<làn>-<ý>.md` (vấn đề, đề xuất, ví dụ gọi); Claude duyệt trong cùng phiên.

| Làn | Mô hình | Nhánh | Được ghi (glob) | Việc chính |
|---|---|---|---|---|
| **main (Claude)** | Claude | `main` | `src/shared/**`, `src/hub/**`, `src/game1/**`, `game1.html`, `index.html`, `vite.config.js`, `package.json`, `package-lock.json`, `jsconfig.json`, `eslint.config.js`, `scripts/**` (trừ `validate-game*.mjs`), `public/manifest.webmanifest`, `public/icons/**`, `public/fonts/**`, `public/assets/shared/**`, `data/shared/**` (trừ `era-ledger.json`), `data/strings/vi/{common,game1}.json`, `tests/{engine,fixtures,build,cross,e2e}/**` (trừ `play-game2/3`), `tests/game1/ui/**`, `assets-src/manifest.json`, `assets-src/manifest.d/shared.json`, `src/generated/**`, `docs/**` (trừ `docs/astra/**`, `docs/astra2/**`), `lanes/**`, `evidence/**`, `.githooks/**` | Engine, hạ tầng gate, giao diện game 1, thành phần cảnh dùng chung, hub, PWA, tích hợp và nghiệm thu |
| **Astra 1** | gpt-6.3-astra ultra (egg_gw) | `lane/astra-egg` | `docs/astra/**`, `data/shared/canon.source.json` (đề xuất canon, Claude hợp vào `canon.json`), `data/game2/{graph,items,locks,hints,pressure}.json`, `data/game3/**`, `src/game3/**`, `game3.html`, `data/strings/vi/game3.json`, `tests/game3/**`, `tests/e2e/play-game3.mjs`, `scripts/validate-game2.mjs`, `scripts/validate-game3.mjs`, `assets-src/manifest.d/game3.json` | Bible và canon (M0), thiết kế + dữ liệu game 2 và game 3 (M2), toàn bộ mã và giao diện game 3 (M4-M5), ghi nhận mâu thuẫn vào `docs/astra/conflicts.md` |
| **Astra 2** | gpt-6.3-astra ultra (egg_gw) | `lane/astra-egg-2` | `docs/astra2/**`, `data/game1/**`, `data/shared/era-ledger.json`, `scripts/validate-game1.mjs`, `scripts/build-game1-data.mjs`, `tests/game1/data/**`, `assets-src/manifest.d/game1.json`; **từ M4**: `src/game2/**`, `game2.html`, `data/game2/rooms.json`, `data/strings/vi/game2.json`, `tests/game2/**`, `tests/e2e/play-game2.mjs`, `assets-src/manifest.d/game2.json` | Bối cảnh Việt và nội dung game 1 (M0-M3), mã và giao diện game 2 (M4-M5) dùng dữ liệu đồ thị của Astra 1 |
| **Subagent Claude** (tối đa 4 cùng lúc) | Claude | worktree tạm | chỉ tệp được giao đích danh trong brief của từng cuộc gọi; không bao giờ `package.json`, `src/shared/**` nếu không được giao | 8 vai ở mục 4.4 |

Luật cứng (kế thừa `lanes/coord.md` và lauren-agent): không hỏi chờ người cho việc hoàn tác được; cấm `rm -rf` worktree; mỗi commit nêu lệnh kiểm đã chạy và kết quả; không ghi khoá API vào tệp; tối đa 2 làn Astra cùng lúc; rebase lên `main` ít nhất mỗi 2 giờ làm việc; hợp nhất chỉ khi `npm run gate -- --lane=<id>` xanh và có ảnh 390x844 + 1366x768; không `push --force`.

### 4.2 Ai làm gì theo mốc

| Mốc | Claude (main) | Astra 1 | Astra 2 | Subagent |
|---|---|---|---|---|
| **M0** | D1 engine v1, D2 gate, D3 token và nền UI, D6 game0, D7 gen-image mở rộng, D8 phối hợp làn, D9 xác minh teardown bằng trình duyệt thật; duyệt bible và `canon.json`; phán C2 | D4 bible hoàn chỉnh (10 câu mục 2.4), `canon.source.json`, bản đồ thật >= 120 mốc, lie_matrix | D5 `viet-context.md` (sửa miền Trung), `era-ledger.json`, 12 lỗi thời đại | S2 đọc bible tìm đa nghiệm, lệch giờ; S5 rà văn phong bible; S3 bắt đầu `audio/synth.js` |
| **M1** | Toàn bộ M1 (bàn điều tra lõi), sau đó M2-D6 (thành phần cảnh dùng chung) | `game2-phong-den.md`, `game3-tin-hieu-cuoi.md` (đang chạy) | `game1-design.md` (đang chạy) | S1 gen ảnh G1 P0 (portrait, textures, photo) ngay sau M0-D7; S3 tiếp tục âm thanh; S4 viết `visual.mjs` và bot cử chỉ |
| **M2** | M2-D5 nối `build-graph` + solver + tests cho 3 game; M2-D6 `scene.js`, `inventory.js`, `createDial` | D2 dữ liệu game 2, D3 `puzzles.json` game 3, D4 liên kết liên game, validate-game2/3 | D1 `data/game1/*`, validate-game1, D4 phần G1 | S2 kiểm công bằng cả 3 game; S5 biên tập văn bản; S6 bảng câu hỏi cho người duyệt văn hoá; S7 so sánh độc đáo bước 1 |
| **M3** | UI G1 đủ, hạng, màn kết, ScareManager M01-M05, ambience bàn điều tra, bản demo cho chủ | rảnh một phần: bắt đầu `src/game3` lát cắt ngay khi `scene/dial` có (M2-D6) | sửa nội dung G1 theo lỗi M3 (<= 1 ngc), rồi nhận `data/game2/rooms.json` và `src/game2` | S1 ảnh G1 P0 còn lại + G2 hầm/thang; S4 bot G1; S3 ambience |
| **M4** | Review RFC, âm thanh (S3 làm, Claude duyệt), tinh chỉnh thành phần chung | G3 trạm 1-3 | G2 phòng 1-2 | S1 ảnh G2 phòng 1-2 + G3 desk; S4 hotspot-geometry test |
| **M5** | ScareManager đủ M06-M15, thử tai, kết G3, PWA khung | G3 đủ 10 câu đố + 2 kết | G2 phòng 3-4 + bão dâng | S1 ảnh còn lại; S3 giọng/đài (<= 14 tệp); S4 bot G2, G3; S8 ngân sách |
| **M6** | Hub, liên kết, meta, báo cáo, PWA, cài đặt, backup | sửa lỗi G3 | sửa lỗi G2 | S4 e2e `play-all`; S8 offline/precache |
| **M7** | Điều phối thử người, sửa theo telemetry, bug bash, duyệt văn hoá, vật chứng P1 | cân bằng G3 | cân bằng G2, G1 | S5 biên tập lần cuối; S6 checklist nhạy cảm; S1 gen lại ảnh lỗi |
| **M8** | Gate x3, README, tag, đẩy `origin main`, `RELEASE.md` | trợ giúp | trợ giúp | S7 báo cáo độc đáo cuối; S8 kiểm bản `dist/` |

### 4.3 Việc nào song song được, việc nào phải tuần tự

| Tuyến | Bắt đầu khi | Chạy song song với | Chặn bởi |
|---|---|---|---|
| T1 Engine + gate (Claude) | ngay | T2, T3 | không |
| T2 Bible + canon (Astra 1) | ngay (đã chạy) | T1, T3 | không; nhưng M0 không đóng khi chưa xong |
| T3 Bối cảnh Việt + era-ledger (Astra 2) | ngay (đã chạy) | T1, T2 | C1 phải được Astra 2 nhận |
| T4 Thiết kế G2, G3 (Astra 1) | khi bible có 10 câu canon | T5, T6 | bible (M0-D4) |
| T5 Nội dung G1 (Astra 2) | khi `canon.json` v1 | T4, T6 | bible, `viet-context` |
| T6 Bàn điều tra lõi M1 (Claude) | khi M0-D1, D2, D3 xanh | T4, T5, T7 | engine v1 |
| T7 Gen ảnh P0 (S1) | khi M0-D7 xong và đã có manifest của làn | mọi tuyến | manifest của làn; ảnh không cần chờ lời giải, chỉ cần mô tả cảnh |
| T8 Âm thanh tổng hợp (S3) | khi M0-D1 có `audio` skeleton | mọi tuyến | API `audio.cue/ambience/duck` |
| T9 Thành phần cảnh dùng chung (Claude) | sau M1 | T4, T5, T7 | M1 |
| T10 UI G1 + kết (Claude) | khi M1 đóng + dữ liệu G1 của T5 (bản nháp đủ 14 tài liệu) | T11 | M1, T5 |
| T11 Mã G3 (Astra 1) | khi T9 xong + dữ liệu G3 | T10, T12 | T9, T4 |
| T12 Mã G2 (Astra 2) | khi T9 xong + dữ liệu G2 và `rooms.json` + ảnh G2 P0 | T10, T11 | T9, T4, T7 |
| T13 Hợp nhất vũ trụ M6 | khi M3 và M5 đóng | S4, S8 | M3, M5 |
| T14 Thử người M7 | khi M6 đóng | bug bash, gen lại ảnh | người thật, thiết bị thật |
| T15 Phát hành M8 | khi M7 đóng | không | tất cả |

**Không được song song** (chặn thật): (1) mọi nội dung chờ `canon.json` v1 (M0-D4); (2) mã game 2/3 chờ thành phần cảnh dùng chung (T9) vì nếu không hai làn sẽ viết hai bản `scene.js`; (3) hotspot rect chờ ảnh chốt (06 rủi ro "ảnh lệch hotspot"); (4) sửa `src/shared/**` chỉ một người (Claude) tại một thời điểm.

### 4.4 Tám vai subagent (mỗi vai có đầu vào, đầu ra, tiêu chí xong)

| Mã | Vai | Đầu vào | Đầu ra | Xong khi |
|---|---|---|---|---|
| S1 | Thợ ảnh | `assets-src/manifest.d/*.json`, mục 5 của tài liệu này | ảnh trong `public/assets/<game>/`, `assets-src/raw/`, `gen.log` (không ghi manifest, không nén thủ công) | mọi ảnh P0 của mốc có `xong` trong log, qua duyệt mắt: không chữ, đếm đúng, không logo, chroma sạch viền; ảnh lỗi gen lại tối đa 3 lần rồi báo |
| S2 | Kiểm công bằng (đối kháng) | `data/gameN/**`, `canon`, luật 12 của 01 | báo cáo: danh sách đa nghiệm, manh mối thiếu, đáp án chỉ nằm trong đầu tác giả, thứ tự mở gây ngõ cụt, giả thuyết đối thủ khớp | 0 mục "nghiêm trọng" mở; mỗi mục có đề xuất sửa cụ thể |
| S3 | Thợ âm | 05 mục 9, 02 mục 5 | `src/shared/audio/*.js` + test `OfflineAudioContext`; `scripts/make-voice.mjs` (TTS + xử lý) | test 05 mục 9.15 xanh; <= 24 voice; thử tai ghi `audio-listening-log.md` |
| S4 | QA thiết bị | gate, `visual.mjs`, bot | bot e2e theo `witnessPath`, ảnh theo hồ sơ, báo cáo hotspot-geometry, axe | mọi tiêu chí đo được của mốc có số liệu thật trong `evidence/` |
| S5 | Biên tập tiếng Việt | chuỗi và tài liệu hồ sơ | báo cáo sửa: dấu NFC, thể thức hành chính 1999, giọng Trung nhẹ không nặng, câu < 20 từ ở UI, từ Hán Việt không cần thiết | 0 lỗi dấu; mọi tài liệu hồ sơ giữ giọng công vụ thật |
| S6 | Duyệt văn hoá và nhạy cảm | 02 mục 2, 6, 7; nội dung rợn | bảng câu hỏi cho người duyệt thật + danh sách mục có nguy cơ; KHÔNG thay người thật | bảng hoàn chỉnh; chủ dự án tìm người duyệt từ M5 |
| S7 | Kiểm độc đáo | văn bản và cấu trúc của ta + ghi chú 04 | báo cáo trùng/giống: chữ, nhãn, cấu trúc câu hỏi, cốt truyện; chỉ đọc công khai, không tải tài liệu của họ | 0 điểm trùng chữ; mọi điểm giống cơ chế chung được ghi rõ là cơ chế phổ biến |
| S8 | Thợ hiệu năng/PWA | `dist/`, 06 mục 5, 7 | `build-sw.mjs`, `check-budget.mjs`, báo cáo bundle, đề xuất chia chunk | mọi ngân sách đạt hoặc có RFC nới có lý do |

Cách gọi: mỗi cuộc gọi subagent có brief 1 trang (nhiệm vụ, tệp được ghi, tiêu chí xong, lệnh kiểm), trả về báo cáo ngắn; Claude không ghi nhận "xong" nếu chưa chạy lại lệnh kiểm.

### 4.5 Brief vòng 2 gửi hai làn Astra (làm NGAY, trước mọi thứ khác)

**Astra 1 (bible, game 2, game 3):**
1. Hoàn thiện `docs/astra/bible.md` trả lời đủ 10 câu mục 2.4 của kế hoạch này; viết `data/shared/canon.source.json` (id `fact:*`, mô tả một dòng, game cấp, `links[]`). Hạn: M0.
2. Ghi bản đồ thật theo C4 (>= 120 mốc), `lie_matrix` (6 nhân vật x tối đa 3 lời, mỗi lời >= 2 nguồn khác loại bác, mỗi người >= 1 lời chỉ bị bác nhờ lời người khác).
3. Đối chiếu C2 (23:47 đọc / 23:58 thật): nếu bible bác, nói rõ lý do và đề xuất meta thay thế trong `docs/astra/conflicts.md`.
4. Dữ liệu game 2: tách `graph.json, items.json, locks.json, hints.json, pressure.json` (không `rooms.json`; hotspot rect do Astra 2 làm sau khi có ảnh). Game 3: `puzzles.json` + `validate-game3.mjs`; thêm tệp `validate-game2.mjs`.
5. Cấm lệch bảng 1.4 và các phán quyết C1-C27. Chỗ nào phản đối, viết `conflicts.md`, không tự sửa tài liệu của Claude.

**Astra 2 (bối cảnh Việt, game 1):**
1. SỬA vùng miền: miền Trung (Nam Trung Bộ) hư cấu (C1); tỉnh/huyện/đơn vị hư cấu; ghi lệch brief 1 vào `conflicts.md`.
2. `viet-context.md` (đủ danh sách trong brief 1), `data/shared/era-ledger.json` (vật dụng + năm), đúng 12 lỗi thời đại có chủ đích, mỗi lỗi có `role` (manh mối nào, trong tài liệu nào).
3. `game1-design.md` theo 01: 12 luật, >= 12/20 kiểu manh mối, 5 điểm mấu chốt (điền khuyết bộ 3, `alt_hypotheses` >= 3, gợi ý 3 bậc), >= 6 mâu thuẫn bằng thả chồng, >= 25 dây hợp lệ, 3 khoảnh khắc rợn khớp M01-M05 của 02.
4. `data/game1/case.json` (tệp tác giả, C26) + `scripts/build-game1-data.mjs` tách `documents/facts/contradictions/questions/endings/hints/clues/lie_matrix`; `validate-game1.mjs` chạy được bằng Node thuần.
5. Từ M4 nhận `src/game2/**`: đọc `lanes/engine-api-v1.md` và `data/game2/*` của Astra 1.

### 4.6 Mười câu hỏi chủ dự án trả lời sau 20 phút chơi game 1 (M3-A10)

1. Chữ có đọc dễ trên điện thoại không (nêu máy)? 2. Kéo, chụm, thả chồng có vướng ở đâu? 3. Chỗ nào bạn không biết phải làm gì tiếp? 4. Công cụ nào bạn dùng nhiều nhất, công cụ nào bạn quên mất? 5. Lúc nào bạn thấy "à ra thế"? 6. Có chỗ nào bạn thấy không công bằng (thiếu dữ kiện)? 7. Khoảnh khắc nào làm bạn nổi da gà, và có chỗ nào quá đà? 8. Âm thanh to/nhỏ/khó chịu ở đâu? 9. So với bàn điều tra khác bạn đã chơi: hơn ở đâu, kém ở đâu? 10. Bạn có muốn chơi tiếp không, vì sao?

---

## 5. Danh sách ảnh cần gen (id, prompt tiếng Anh, kích thước, game)

### 5.1 Quy ước

- Công cụ: `scripts/gen-image.mjs` qua 9router cục bộ, model `cx/gpt-6-sol-image`. **Khoá lấy từ biến môi trường `IMG_KEY`, không ghi vào manifest, log hay tài liệu.** `IMG_CONC=2`. Mỗi ảnh là một dòng trong `assets-src/manifest.d/<làn>.json` với `{ id, game, kind, out, size, widths, alpha, styleMode, prompt, promptHash }`.
- Cột **Gen** là kích thước gọi API: `L` = 1536x1024, `P` = 1024x1536, `S` = 1024x1024. Cột **Xuất** là đầu ra sau `build-assets`: `bg` = WebP q80 srcset 480/960/1536 (cắt 16:9 từ L, chủ thể ở tâm); `doc` = WebP q84 1240 px; `tex` = WebP 1024 px lát được; `por` = WebP 640x853; `item` = WebP alpha 512x512 (nền xanh lục #00B140 tách bằng chroma key, kiểm bằng mắt); `end` = WebP 1536 px.
- Cột **SM** (styleMode, C22): `sc` = cảnh điện ảnh tông xanh (style hiện có), `ne` = trung tính (không nhuộm xanh, dùng cho giấy, chân dung, bản đồ), `ch` = nền xanh lục chroma, ánh sáng studio mềm.
- Cột **Ưu tiên**: P0 = cần cho mốc đã ghi; P1 = làm sau, ảnh giữ chỗ SVG chạy thay. Cột **Mốc** = mốc cần ảnh thật tối thiểu ở dạng P0. Toàn bộ P0 + P1 thành ảnh thật ở M7.
- Tất cả prompt: KHÔNG chữ, KHÔNG số, KHÔNG logo, KHÔNG thương tích, KHÔNG xác chết (cả style đã thêm "no text"); mọi chữ trong game là HTML. Mặt nhân vật là hư cấu hoàn toàn.
- Ảnh có số đếm quan trọng (#2 năm bóng người, #10 bảy chén cơm) phải được hai người đếm bằng mắt và ghi vào `docs/art-qa.md`; nếu model không đếm đúng thì chỉnh bằng `sharp` (dán thêm/bớt hình) chứ không sửa dữ liệu theo ảnh.
- Hotspot rect chỉ đo SAU khi ảnh chốt; đổi `promptHash` mà không đo lại thì test cảnh báo.
- Đã có 5 ảnh: `cover-game1`, `cover-game2`, `cover-game3`, `desk-board`, `paper-aged` (không gen lại, trừ khi M7 duyệt chất lượng).

### 5.2 Game 1 - Hồ Sơ Lam Đảo (30 ảnh gen + 1 ảnh dẫn xuất)

| # | id | Loại | Prompt (EN) | Gen | Xuất | SM | Ưu tiên / Mốc |
|---|---|---|---|---|---|---|---|
| 1 | g1-photo-dusk-sky | doc | Documentary photograph of a small rocky island with a white lighthouse at late afternoon, mackerel-scale clouds in yellow and slate blue, restless sea, approaching storm, 1999 compact film camera look, slight grain | L | doc | sc | P0 M3 |
| 2 | g1-photo-boat-deck | doc | Flash photograph of the deck of a small wooden Vietnamese fishing boat at night, four fishermen in rain jackets near the winch and a fifth indistinct figure half hidden behind the mast, wet planks, ropes, grainy snapshot | L | doc | sc | P0 M3 |
| 3 | g1-photo-boat-bow | doc | Close-up daylight photograph of the bow of a blue wooden fishing boat with a painted eye on each side, the left eye smeared and hastily repainted, salt crust, peeling paint | L | doc | sc | P0 M3 |
| 4 | g1-photo-wharf | doc | Small stone island wharf at first light with one wooden fishing boat moored, coiled ropes, plastic floats, wet stone steps, no people, 1999 snapshot | L | doc | sc | P1 M3 |
| 5 | g1-photo-lamp-door | doc | Flash photograph of a heavy iron door inside a lighthouse tower, an iron bar latch on the inner side, fresh orange rust streaks around the hinge, peeling green paint, narrow stairs behind | P | doc | sc | P0 M3 |
| 6 | g1-photo-generator | doc | Interior of a small lighthouse generator room, old diesel generator, fuel gauge, a row of jerrycans, oil stains on concrete, one bare bulb, documentary flash photo, no people | L | doc | sc | P0 M3 |
| 7 | g1-photo-fuel-store | doc | Storage room with four blue steel fuel drums in a row and two clean round marks on the concrete where other drums used to stand, shelf with tins, documentary flash photo, no people | L | doc | sc | P0 M3 |
| 8 | g1-photo-hook-a | doc | Wooden wall beside a doorway with an iron hook holding a yellow rubber rain cape, a kerosene lamp hanging on a nail nearby, flash photograph, no people | P | doc | sc | P0 M3 |
| 9 | g1-photo-hook-b | doc | (dẫn xuất từ #8: `sharp` sao chép vùng nền che áo mưa; không gen) | - | doc | - | P0 M3 |
| 10 | g1-photo-mess-table | doc | Wooden canteen table in a lighthouse keepers' mess with seven enamel bowls and seven pairs of chopsticks set out, a kerosene lamp and a thermos, wide-angle flash photo, no people | L | doc | sc | P0 M3 |
| 11 | g1-photo-boot-print | doc | Close-up of a rubber boot sole print with a V-shaped chevron tread pressed into red basalt mud on a stone step, flash evidence photograph | S | doc | sc | P0 M3 |
| 12 | g1-photo-boots-rack | doc | A pair of black rubber boots on a wooden rack, one boot with dried red mud caked on the sole and the other clean, side lighting, documentary photo | P | doc | sc | P1 M3 |
| 13 | g1-photo-shore-night | doc | Night photograph from a lighthouse balcony looking down at a dark rocky beach with a faint bluish glow low over the sand, wet rocks, long exposure, no people | L | doc | sc | P1 M7 |
| 14 | g1-tex-form-telegram | tex | Flat scan of a blank 1990s postal telegram form, pale green printed border, empty ruled boxes, no printed text, front view, even lighting | L | tex | ne | P0 M3 |
| 15 | g1-tex-form-report | tex | Flat scan of a blank typewritten official report form on thin yellowed paper with empty ruled lines and a blank circle area at the lower right for a stamp | P | tex | ne | P0 M3 |
| 16 | g1-tex-ledger | tex | Flat scan of an open ledger page, faded blue ruled columns, empty, aged cream paper, even lighting | L | tex | ne | P0 M3 |
| 17 | g1-tex-logbook-cover | tex | Top view of a worn dark blue cloth-bound logbook cover with leather corners, scuffs and a faded spine, blank | P | tex | ne | P0 M3 |
| 18 | g1-tex-notebook | tex | Flat scan of an empty school notebook page with faded blue lines and a red margin line, pencil smudges | P | tex | ne | P0 M3 |
| 19 | g1-tex-carbon | tex | Flat scan of blank carbon copy paper with faint blue-violet smudged texture and a torn edge | S | tex | ne | P1 M3 |
| 20 | g1-tex-folder | tex | Top view of a closed manila case folder with a string tie, worn edges, a faint coffee ring, blank | P | tex | ne | P0 M3 |
| 21 | g1-tex-envelope | tex | Top view of an aged envelope with a blank round postmark ring and a faded string tie, blank | L | tex | ne | P1 M3 |
| 22 | g1-portrait-minh | por | Black-and-white 3x4 identity photo of a Vietnamese man in his early fifties, lean face, tired eyes, short grey-streaked hair, collared work shirt, plain background, slightly creased print | P | por | ne | P0 M3 |
| 23 | g1-portrait-duc | por | Black-and-white 3x4 identity photo of a thin Vietnamese young man in his early twenties, nervous eyes, short hair, plain shirt, plain background, creased print | P | por | ne | P0 M3 |
| 24 | g1-portrait-hanh | por | Black-and-white 3x4 identity photo of a Vietnamese woman about forty-five, kind weary face, hair tied back, plain blouse, plain background | P | por | ne | P0 M3 |
| 25 | g1-portrait-lam | por | Black-and-white 3x4 identity photo of a Vietnamese man about thirty-five in a plain dark uniform cap without insignia, stern tired expression, plain background | P | por | ne | P0 M3 |
| 26 | g1-portrait-hai | por | Black-and-white 3x4 identity photo of a sturdy sun-darkened Vietnamese fisherman about forty-eight, guarded expression, plain background | P | por | ne | P0 M3 |
| 27 | g1-portrait-thu | por | Black-and-white 3x4 identity photo of a Vietnamese woman about thirty with short hair and round glasses in a work shirt, plain background | P | por | ne | P0 M3 |
| 28 | g1-portrait-missing | por | A blank 3x4 photo frame on a form with the photograph torn away, leaving glue residue and a pale rectangle, aged paper | P | por | ne | P0 M3 |
| 29 | g1-obj-cassette | item | A compact audio cassette tape with a blank handwritten-style label area, isolated on a flat pure green background, soft studio light | S | item | ch | P1 M7 |
| 30 | g1-obj-pager | item | A 1990s alphanumeric pager with a small grey screen, isolated on a flat pure green background, soft studio light | S | item | ch | P1 M7 |
| 31 | g1-map-island | tex | Hand-drawn pencil and ink sketch map of a small island with a lighthouse, a wharf, a beach and a footpath, aged paper, no letters, no numbers | L | tex | ne | P0 M3 |

### 5.3 Game 2 - Phòng Đèn (37 ảnh gen)

Phòng 1 hầm máy (4 nền), phòng 2 thang xoắn (3), phòng 3 nhật ký (3), phòng 4 buồng đèn (4), và 23 vật. Mọi nền: tối >= 40% khung, ấm (#F2B66D) chỉ ở đèn dầu và ban thờ (02 mục 5.2), bố cục tâm đối xứng để cắt 16:9.

| # | id | Loại | Prompt (EN) | Gen | Xuất | SM | Ưu tiên / Mốc |
|---|---|---|---|---|---|---|---|
| 32 | g2-ham-v1 | bg | Basement generator room of an old lighthouse seen from the doorway, stone arches, a diesel generator and a tall steel cabinet on the right, an oil lamp on a crate, an iron door at the far end, deep shadow filling forty percent of the frame, no people | L | bg | sc | P0 M4 |
| 33 | g2-ham-v2 | bg | Basement wall covered with old pipes, six brass valves of different sizes and a round pressure gauge, a drain grate in the floor, damp stone, no people | L | bg | sc | P0 M4 |
| 34 | g2-ham-v3 | bg | Basement wall with a large open brass gear mechanism on a workbench, empty axle pegs of different sizes, a round clock dial above, tools on a pegboard, no people | L | bg | sc | P0 M4 |
| 35 | g2-ham-v1-flood | bg | The same basement generator room with shallow dark seawater covering the floor, lamp reflections on the water, damp walls, no people | L | bg | sc | P1 M5 |
| 36 | g2-thang-v1 | bg | Looking straight up inside a cast-iron spiral staircase of a lighthouse, concentric steps, small rain-streaked windows, centered composition, mostly dark | L | bg | sc | P0 M4 |
| 37 | g2-thang-v2 | bg | Mid-level landing of a lighthouse spiral stair with a round porthole window, a blank brass wall plate, a padlocked wooden cupboard, rain on glass, no people | L | bg | sc | P0 M4 |
| 38 | g2-thang-v3 | bg | Top landing of a lighthouse stair with a heavy iron hatch door secured by three brass dial locks, rain on a small window, no people | L | bg | sc | P0 M4 |
| 39 | g2-nk-v1 | bg | A lighthouse keeper's log room, wooden desk with a kerosene lamp, shelves of logbooks, a jute hammock strung between two posts, a small barred window with a storm outside, a small warm lamp pool in a cold blue room, no people | L | bg | sc | P0 M5 |
| 40 | g2-nk-v2 | bg | A small stone altar niche at the foot of a lighthouse with a bowl of porridge, a cup of water, a dish of salt and rice and four incense sticks burning, warm lamp light inside a cold blue night, no statues of faces | P | bg | sc | P0 M5 |
| 41 | g2-nk-v3 | bg | Keeper's room wall with an old pendulum wall clock, a chart table with a rolled sea chart, a blank 1999 calendar page, no readable text | L | bg | sc | P0 M5 |
| 42 | g2-bd-v1 | bg | Lantern room of a lighthouse seen from inside, a giant Fresnel lens with brass frame and curved glass, night storm outside the windows, forty percent dark negative space, no people | L | bg | sc | P0 M5 |
| 43 | g2-bd-v2 | bg | Lantern room floor with a ring of five adjustable mirrors on brass stands and a prism block on a pedestal, three small light-sensor cups on the wall, no people | L | bg | sc | P0 M5 |
| 44 | g2-bd-v3 | bg | View out through lantern room glass onto the balcony in a storm, rain streaks, black sea below, a faint breath mark on the glass, no figure | L | bg | sc | P0 M5 |
| 45 | g2-bd-v4 | bg | Lamp motor and control panel beneath the lens, clockwork drive, brass levers, an old rotary switch, a rack of glass fuses, no people | L | bg | sc | P1 M5 |
| 46 | g2-item-brass-key | item | An old brass mechanical key, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M4 |
| 47 | g2-item-key-broken | item | A broken half of an iron key with a jagged break, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M4 |
| 48 | g2-item-wax | item | A lump of soft beeswax with a thumb impression, isolated on a flat pure green background, soft studio light | S | item | ch | P1 M4 |
| 49 | g2-item-copper-wire | item | A coil of copper wire with a small brass hook, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M4 |
| 50 | g2-item-magnet-hook | item | A horseshoe magnet tied to a length of string like a makeshift fishing rod, isolated on a flat pure green background | S | item | ch | P1 M4 |
| 51 | g2-item-gear-8 | item | A small brass gear with eight teeth, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M4 |
| 52 | g2-item-gear-12 | item | A brass gear with twelve teeth, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M4 |
| 53 | g2-item-gear-16 | item | A brass gear with sixteen teeth, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M4 |
| 54 | g2-item-gear-24 | item | A large brass gear with twenty-four teeth, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M4 |
| 55 | g2-item-valve-handle | item | A red-painted iron valve wheel handle, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M4 |
| 56 | g2-item-compass | item | An old brass ship's compass with a glass lid and blank dial, isolated on a flat pure green background | S | item | ch | P0 M5 |
| 57 | g2-item-sailcloth | item | A torn scrap of tarred sailcloth with stitched edges, isolated on a flat pure green background | S | item | ch | P1 M5 |
| 58 | g2-item-mirror | item | A small round brass-framed mirror, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M5 |
| 59 | g2-item-prism | item | A glass prism block, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M5 |
| 60 | g2-item-lens-piece | item | A curved glass segment of a Fresnel lens in a brass frame, isolated on a flat pure green background | S | item | ch | P0 M5 |
| 61 | g2-item-oil-lamp | item | A small kerosene storm lantern with a glass chimney, unlit, isolated on a flat pure green background | S | item | ch | P0 M4 |
| 62 | g2-item-raincape | item | A folded yellow rubber rain cape, isolated on a flat pure green background, soft studio light | S | item | ch | P0 M5 |
| 63 | g2-item-incense | item | A bundle of three incense sticks, unlit, isolated on a flat pure green background | S | item | ch | P0 M5 |
| 64 | g2-item-cup | item | A small white ceramic offering cup, empty, isolated on a flat pure green background | S | item | ch | P0 M5 |
| 65 | g2-item-bowl-porridge | item | A small enamel bowl of thin rice porridge, isolated on a flat pure green background | S | item | ch | P0 M5 |
| 66 | g2-item-dish-salt-rice | item | A small saucer holding salt and uncooked rice, isolated on a flat pure green background | S | item | ch | P0 M5 |
| 67 | g2-item-bell | item | A small brass hand bell with a wooden handle, isolated on a flat pure green background | S | item | ch | P1 M5 |
| 68 | g2-item-fuse | item | A set of three glass cartridge fuses in a small tin, isolated on a flat pure green background | S | item | ch | P1 M5 |

### 5.4 Game 3 - Tín Hiệu Cuối (12 ảnh gen) và dùng chung (5 ảnh gen)

| # | id | Loại | Prompt (EN) | Gen | Xuất | SM | Ưu tiên / Mốc |
|---|---|---|---|---|---|---|---|
| 69 | g3-desk-v1 | bg | A vintage shortwave radio operator's desk in a small island station at night, large receiver with glowing dials, a Morse key, headphones on a hook, a kerosene lamp, forty percent dark negative space, no people | L | bg | sc | P0 M4 |
| 70 | g3-desk-v2 | bg | Close view of a reel-to-reel and cassette tape recorder on the radio desk, tape spools, a rewind lever, cyan indicator glow, no people | L | bg | sc | P0 M4 |
| 71 | g3-desk-v3 | bg | Wall fuse panel and patch board in the radio room with coloured cables and glass fuses, brass terminals, dim lamp, no people | L | bg | sc | P0 M5 |
| 72 | g3-desk-v4 | bg | Radio room window looking out over a dark sea with a lighthouse beam sweeping across low clouds, rain on glass, the desk silhouette in front, no people | L | bg | sc | P0 M5 |
| 73 | g3-chart-sea | tex | Blank nautical sea chart on aged paper with depth contour lines, coastline and a small island outline, grid lines, compass rose without lettering, no text, no numbers | L | tex | ne | P0 M5 |
| 74 | g3-item-headset | item | A 1990s over-ear radio headset with a coiled cable, isolated on a flat pure green background | S | item | ch | P0 M4 |
| 75 | g3-item-morse-key | item | A brass Morse telegraph key on a wooden base, isolated on a flat pure green background | S | item | ch | P0 M4 |
| 76 | g3-item-tube | item | A glowing vacuum tube with a warm orange filament, isolated on a flat pure green background | S | item | ch | P1 M5 |
| 77 | g3-item-knob | item | A large black bakelite radio tuning knob with a chrome ring, isolated on a flat pure green background | S | item | ch | P0 M4 |
| 78 | g3-end-a | end | Dawn over a calm sea, small fishing boats in the distance, a lighthouse with its lamp finally lit, pale gold and blue light, gentle and quiet mood, no people | L | end | sc | P0 M5 |
| 79 | g3-end-b | end | A lighthouse beam sweeping over black water under a starless sky, completely empty sea, cold blue, lonely and quiet mood, no people | L | end | sc | P0 M5 |
| 80 | g3-end-epilogue | end | An empty wooden chair beside a lantern room window at first light, a folded rain cape on its back, soft blue and a thin warm line of sunrise, no people | P | end | sc | P0 M5 |
| 81 | shared-hub-bg | bg | Night seascape with a lighthouse on a rocky island, the beam sweeping over rolling waves, deep blue, large dark negative space on the left for interface | L | bg | sc | P0 M0 |
| 82 | shared-logo-emblem | item | Minimal emblem of a lighthouse silhouette with a beam, deep blue and cyan on a flat dark background, clean flat shapes, no text | S | item | ne | P0 M0 |
| 83 | shared-og-share | bg | Moody wide shot of a stormy lighthouse island at night with the beam cutting through rain, cinematic deep blue, space at right for a title | L | bg | sc | P1 M8 |
| 84 | shared-warning-bg | bg | A very dark misty sea at night with a faint horizon, extremely low contrast, calm, empty | L | bg | sc | P0 M0 |
| 85 | shared-credits-bg | bg | A pale dawn over calm water with a distant lighthouse silhouette, soft blue and silver, gentle | L | bg | sc | P1 M8 |

**Tổng: 84 ảnh gen** (G1 30, G2 37, G3 12, dùng chung 5) + 1 ảnh dẫn xuất (#9) + 5 ảnh đã có. P0 chiếm 67 ảnh (vượt mức tối thiểu 60). Ước thời gian gen: 84 ảnh x ~60-90 giây / 2 luồng = 45-65 phút liên tục; thêm 20-30% cho gen lại ảnh lỗi. Thứ tự gen: dùng chung M0 (3 ảnh P0) -> G1 P0 -> G2 phòng 1-2 -> G3 bàn đài -> còn lại.

---

## 6. Rủi ro và cách chặn

Cột "Dấu hiệu sớm" phải đo được để người điều phối phát hiện trước khi quá muộn. Cột "Người" là người chịu trách nhiệm cuối.

| # | Rủi ro | Mức (khả năng / hậu quả) | Dấu hiệu sớm đo được | Cách chặn | Người |
|---|---|---|---|---|---|
| R1 | Canon lệch giữa hai làn Astra (giờ, tên, số thuyền viên, ai làm gì) | Cao / Rất cao | `lint-canon` đỏ; `conflicts.md` có mục mở; hai làn nêu hai tên cho cùng nhân vật | M0 đóng băng canon trước khi viết nội dung; mọi `fact:*` phải có trong `canon.json`; mỗi vòng Claude đọc chéo `docs/astra/` và `docs/astra2/`; bible thắng về sự thật vụ án | Claude |
| R2 | Câu đố hay nhưng vô nghiệm hoặc đa nghiệm | Cao / Cao | `validate-game*` hoặc U1/U2 đỏ; S2 báo "đa nghiệm" | Solver bắt buộc cho mỗi câu trước khi chấp nhận; S2 kiểm đối kháng; không nhận câu đố không có `solutionTrace` | Astra 1, 2; Claude kiểm |
| R3 | "Xanh giả": test qua vì dữ liệu mô tả khác mã thật | Trung bình / Cao | bot UI thật không bám được `witnessPath`; số bước UI thật < 6 | Đồ thị sinh từ chính dữ liệu giao diện dùng; bot phát lại bằng chuột/cảm ứng >= 6 bước mỗi game; test đòi mỗi `needs` khớp một hotspot có thật | Claude |
| R4 | Phình phạm vi vì "khó hơn, lâu hơn, chi tiết hơn" | Cao / Cao | tổng ngc thật > 130% ước; số tính năng P1 làm trước P0 | Bảng 1.4 là trần và sàn; mục 2.2 liệt kê cái cắt; khó đo bằng D và tỷ lệ 20:55:25, không bằng độ dài giả; mọi thêm mới phải đổi bằng một thứ bỏ đi, ghi vào Sổ thay đổi | Claude |
| R5 | Làn Astra gián đoạn (tunnel trycloudflare là URL tạm, giới hạn 100 giây của Cloudflare, mất ngữ cảnh) | Cao / Trung bình | không có commit mới > 2 giờ; `git log` trống; lệnh Codex timeout | Chỉ tin `git log` và `git status`; brief mỗi vòng đọc được từ đầu không cần lịch sử; làn commit sau mỗi giao phẩm nhỏ; stream đã lách giới hạn 100 giây; `lanes/coord.md` ghi "lệnh khôi phục" cho từng làn | Claude |
| R6 | Làn Astra lấn tệp (Codex đang `danger-full-access`) | Trung bình / Cao | `check-ownership` đỏ; diff chạm `package.json` hay `src/shared/**` | Mỗi làn một worktree; `check-ownership` trong gate và pre-push; không merge khi đỏ; RFC cho mọi thay đổi chung | Claude |
| R7 | Ảnh AI: chữ lọt vào ảnh, đếm sai (5 bóng người, 7 chén cơm), mặt méo, chroma loang viền, hotspot lệch ảnh | Cao / Trung bình | duyệt mắt phát hiện; `art-qa.md` thiếu chữ ký của hai người; đổi `promptHash` mà `rect` không đổi | "no text" trong style; đếm bằng mắt; chỉnh bằng `sharp` thay vì sửa dữ liệu; chroma kiểm bằng mắt từng vật; đo hotspot sau khi chốt ảnh | S1, Claude |
| R8 | Giới hạn/thời gian gen 84 ảnh | Trung bình / Trung bình | > 3 lần lỗi liên tiếp; log `gen.log` dừng | `IMG_CONC=2`, hash bỏ qua ảnh đã xong, P0 trước; ảnh giữ chỗ SVG không chặn tiến độ; resume sau gián đoạn | S1 |
| R9 | Lộ khoá API (khoá và địa chỉ đã xuất hiện trong tin nhắn giao việc) | Trung bình / Rất cao | `check-secrets` có kết quả; khoá xuất hiện trong `gen.log`, tài liệu, bằng chứng | Chỉ qua `IMG_KEY` và `.env*` đã gitignore; `check-secrets` trong gate và pre-push; không dán khoá vào log, báo cáo, brief; nếu lộ thì xoay khoá ngay | Mọi làn; Claude kiểm |
| R10 | TTS tiếng Việt không đạt, lời ru không "hát", câu gọi nghe giả | Cao / Trung bình | thử tai M5 ghi "giả" ở > 3 trong 14 tệp | Phương án chữ + nhiễu có sẵn (yên tĩnh đã dùng); lời ru đọc thầm + drone; chủ dự án có thể cung cấp giọng thật, thay tệp không đổi mã | S3, Claude |
| R11 | iOS Safari: âm thanh sau cử chỉ, `100vh`, `localStorage` dọn sau 7 ngày không dùng, `touch-action` | Cao / Trung bình | lỗi chỉ xuất hiện trên thiết bị thật (M7-A7) | `100dvh`, `AudioContext` sau `pointerdown`, `navigator.storage.persist()`, nhắc "Thêm vào màn hình chính" và xuất sao lưu; thử thiết bị thật ở M7 | Claude |
| R12 | Điện thoại yếu: UV canvas, hạt, kính mờ, ảnh lớn | Trung bình / Cao | FPS < 45 ở 4x throttle; bộ nhớ ảnh > 60 MB | Ngân sách ở mục 1.4; hạt tự giảm khi FPS < 40; blur 8 px khi `deviceMemory <= 4`; kết cấu chia ô; đo mỗi mốc | Claude |
| R13 | Thiếu người thử thật ở M7 | Cao / Cao | chưa có danh sách người thử khi M5 đóng | Chủ dự án lên danh sách từ M3 (có `owner-notes`); không giả lập số liệu; nếu thiếu người, phát hành ghi "beta" và nêu trung thực số người đã thử | Chủ dự án, Claude |
| R14 | Vô tình giống đối thủ hoặc dùng tên/nơi thật | Thấp / Rất cao | S7 báo trùng chữ/nhãn; quét tên người thật có kết quả | Không tải tài liệu của họ; nhãn tự đặt (C12); S7 kiểm ở M2 và M8; quét danh sách tên thật; hư cấu sạch | Claude, S7 |
| R15 | Nội dung văn hoá sai hoặc mạo phạm (Cá Ông, cúng cô hồn, ma da) | Trung bình / Cao | S6 có mục chưa có người xác nhận; người duyệt phản đối | Nhãn [Phổ biến]/[Biến thể]/[Hư cấu Lam Đảo]; Cá Ông không là nguồn sợ; "người đảo này tin vậy" thay khẳng định; duyệt người thật M7-A6 | Claude |
| R16 | Quá sợ hoặc kích ứng (nháy, im lặng dài, giọng gọi tên) | Trung bình / Cao | >= 2/6 người thử báo cùng một chỗ | WCAG 2.3.1; yên tĩnh; tắt jump scare; "Tôi thấy không ổn"; thử 6 người M7-A5; đúng 2 cú giật | Claude |
| R17 | Windows: đường dẫn > 260 ký tự với `node_modules` trong worktree; `.git` khoá | Trung bình / Trung bình | `npm ci` hoặc `vite build` lỗi `ENAMETOOLONG` | Worktree ở `C:\w\...`; bật `LongPathsEnabled`; một `node_modules` mỗi worktree bằng `npm ci` | Claude |
| R18 | `node --test` chạy 0 test mà báo xanh (Node 24) | Trung bình / Cao | `tests.txt` ghi 0 hoặc dưới ngưỡng mốc | Script `"test"` dùng glob; gate đòi số test tối thiểu của mốc; test "canary" luôn phải thấy | Claude |
| R19 | Mất tiến độ người chơi khi đổi phiên bản dữ liệu | Trung bình / Cao | test di trú đỏ; bản lưu cũ không đọc được | `migrate` theo chuỗi; fixture mọi phiên bản; `v` tương lai không ghi đè; `.bak`; xuất sao lưu | Claude |
| R20 | Độ khó lệch (quá dễ/khó) vì tới M7 mới có người thật | Cao / Cao | tổng `T_e` proxy thấp hơn ngưỡng; bot "giỏi" xong quá nhanh | Proxy bằng `T_e`, đường cong 03, bot 3 hồ sơ; chủ dự án thử từ M3; telemetry cục bộ; cơ chế nới mềm S3 (+30% dung sai, -50% nhiễu) làm "van" cân bằng; chừa M7 cho chỉnh | Claude, các làn |
| R21 | Chống lộ lời giải chỉ là chống vô tình | Chắc chắn / Thấp | (không đo) | Ghi rõ trong tài liệu và README; không quảng cáo là bảo mật; mục tiêu là chống bấm nhầm Lời giải | Claude |
| R22 | Astra 2 bị kẹt hai việc (sửa G1 và mã G2) | Trung bình / Trung bình | sửa G1 kéo dài > 1 ngc sau M3 | Ưu tiên sửa G1; nếu trễ, Claude nhận phần kết nối cảnh G2, hoặc giao S-thợ cảnh; không chạy quá 2 làn Astra | Claude |
| R23 | Hiệu ứng nặng (kính mờ, canvas UV, hạt) làm trình đọc màn hình không đọc được nội dung | Trung bình / Trung bình | axe đỏ; Chế độ Danh sách thiếu chức năng | Văn bản thật trong DOM; lớp ẩn UV luôn trong DOM nhưng `aria-hidden` tới khi lộ; chế độ Danh sách là bản đầy đủ chức năng, được bot bàn phím kiểm | Claude |

---

## 7. Việc làm ngay (24 giờ tới, theo thứ tự)

| # | Việc | Người | Xong khi |
|---|---|---|---|
| 1 | Gửi Brief vòng 2 (mục 4.5) cho Astra 1 và Astra 2; ghi vào `lanes/coord.md` | Claude | `git log` của hai làn có commit phản hồi trong vòng 4 giờ |
| 2 | Sửa `package.json` script test; thêm `gate.mjs` khung + `check-secrets` + `check-ownership` | Claude | M0-A1, M0-A5, M0-A9 xanh |
| 3 | Hợp nhất token 05 vào `theme.css`; subset 4 phông; chạy `check:tokens`, `font-coverage` | Claude | M0-A6, M0-A7 xanh |
| 4 | Mở rộng `gen-image.mjs` (manifest tách làn, `styleMode`, hash) rồi bắt đầu gen 3 ảnh dùng chung P0 | Claude, S1 | `gen.log` có `xong` cho `shared-hub-bg`, `shared-logo-emblem`, `shared-warning-bg` |
| 5 | Viết khung `store/bus/save/migrate/graph` + `game0` + test | Claude | M0-A2, M0-A3 xanh |
| 6 | Mở trình duyệt thật xem hai trang đối thủ ở 390x844 và 1366x768 (không tải gì về), cập nhật nhãn [CHƯA RÕ] | Claude | bảng 1.3 sửa; ghi vào `evidence/M0/NOTES.md` |
| 7 | Gọi S2 đọc bible ngay khi có bản đầu | Claude | báo cáo S2 trong `evidence/M0/` |
| 8 | Chủ dự án: nhận danh sách người thử tiềm năng và 2-3 người duyệt văn hoá (làng chài miền Trung/Nam) | Chủ dự án | danh sách trong `lanes/coord.md` trước M3 |

---

## 8. Sổ thay đổi

| Ngày | Thay đổi | Lý do | Người |
|---|---|---|---|
| 17/12/2026 | Tạo v1.0 | Hội đồng 6 tài liệu đã đủ; khoá thiết kế và lộ trình | trưởng dự án |
