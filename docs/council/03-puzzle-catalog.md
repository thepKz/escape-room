# 03 - Danh mục câu đố (Mật Thất Lam)

Người viết: nhà thiết kế câu đố thoát phòng (hội đồng dự án). Phạm vi: lý thuyết dùng được, 30 cơ chế, 3 meta-puzzle, đường cong 90 phút, gợi ý 3 bậc kèm điểm, chống bí tắc.
Quy ước: G1 = Hồ Sơ Lam Đảo (bàn điều tra), G2 = Phòng Đèn (point-and-click), G3 = Tín Hiệu Cuối (đài vô tuyến). Tên người, số liệu cốt truyện trong tài liệu này là **minh hoạ để chốt tính khả thi**; đội kịch bản được đổi, nhưng khi đổi phải chạy lại test lời giải duy nhất của câu đố liên quan. Mọi nhân vật hư cấu hoàn toàn.

---

## 1. Lý thuyết thiết kế rút ra, và cách áp vào dự án

### 1.1 Từ thoát phòng thật
- **Cấu trúc đường đi.** Ba kiểu: tuyến tính (A rồi B rồi C), mở (nhiều nhánh song song rồi gộp), và theo đường có meta ở cuối. Phòng thật tốt nhất dùng "nhánh song song 2-3 luồng rồi nút gộp", vì nhóm không bị chặn bởi một người. Dự án áp: mọi lúc trong G2 phải có **ít nhất 2 câu đố mở đồng thời** (trừ 5 phút mở đầu và nút gộp cuối); G1 gần như mọi trọng điểm mở song song.
- **Gamemaster bơm gợi ý.** Phòng thật hiếm khi để bí quá 5 phút, thường nhắc qua radio. Ta thay người quản trò bằng hệ gợi ý 3 bậc + bí tắc mềm (mục 5, 6). Mục tiêu đo được: không câu đố nào có phần trăm người chơi thử nghiệm bí quá 3 x thời gian dự kiến mà không có đường thoát.
- **Tỷ lệ tìm / hiểu / làm.** Câu đố thật tệ thường tốn 70% thời gian vào *tìm* (pixel hunt, lục đồ). Quy tắc dự án: với mỗi câu, tỷ lệ thời gian dự kiến **tìm : hiểu : thực hiện = 20 : 55 : 25**. Câu nào test thử nghiệm cho thấy "tìm" quá 40% thì phải thêm điểm sáng (glint) hoặc rút số điểm nóng.
- **Aha công bằng.** Một khoảnh khắc "à" chỉ công bằng khi đủ 5 điều: (1) mọi dữ liệu cần thiết có trên màn hình hoặc trong túi đồ lúc câu đố mở; (2) chỉ có **một** cách đọc hợp lý ra đáp án (đã test, mục 2); (3) có phản hồi từng phần ("đúng một nửa" mà không lộ đáp án); (4) không phải đoán mò (không khoá 4 số chỉ có manh mối mơ hồ); (5) đã có ít nhất một "ví dụ nhỏ" của cơ chế đó trước đó trong game (dạy trước, thử thách sau).
- **Câu đố ngang và dọc.** "Ngang" = nhiều câu cùng cấp độ khó, độc lập, làm song song (ví dụ 5 trọng điểm G1). "Dọc" = chuỗi phụ thuộc, đáp án câu trước là đầu vào câu sau. Tỷ lệ dự án: G1 80% ngang / 20% dọc; G2 50/50; G3 30/70 (G3 mang tính giải mã nên dọc nhiều, bù lại có nhiều nấc gợi ý).
- **Red herring (mồi nhử).** Mỗi game được có tối đa 15% vật chứng là mồi nhử, và mồi nhử phải *tự loại được bằng suy luận* (mâu thuẫn dữ kiện), không phải loại bằng mò.

### 1.2 Từ các game
- **The Case of the Golden Idol / Lost Marbles**: điền từ vào chỗ trống từ danh sách, máy chỉ xác nhận khi cả cảnh đúng. Lấy: **kiểm lời giải theo cụm** (không báo từng ô đúng/sai) để chống thử sai. Áp: P04, P26 (xác nhận khi đủ cả bộ).
- **Return of the Obra Dinn**: chỉ khoá nhóm 3 đáp án đúng cùng lúc, giảm tối đa đoán mò. Áp: G1 kết luận chấm theo **bộ 3**, mỗi lần xác nhận 3 đáp án hoặc không gì cả.
- **Her Story**: tự khám phá bằng tìm từ khoá, người chơi tự dựng mạch. Áp: G3 có "kho băng" tìm theo từ khoá/tần số (P09, P10), không có thứ tự ép buộc.
- **Escape Simulator**: vật lý thao tác, vật mang đi, câu đố "ngoài đời" như quay, đặt, lắp. Áp: G2 ưu tiên thao tác tay (kéo, xoay, đặt) hơn gõ chữ.
- **Flow (Csikszentmihalyi)**: giữ thử thách ≈ kỹ năng. Áp: đường cong răng cưa (mục 4): 2 câu tăng độ khó, 1 câu "thở"; sau câu khó nhất của mỗi phần luôn có một chiến thắng nhanh (<2 phút).
- **Vạch tiến độ ẩn**: mỗi 8-12 phút người chơi phải nhận *phần thưởng nhìn thấy* (mở phòng mới, cảnh phim ngắn, mảnh bằng chứng lớn) để biết mình đang tiến.

### 1.3 Điều dự án cấm
- Câu đố chỉ giải được bằng tra Google, hoặc phụ thuộc kiến thức hàng hải ngoài văn bản (mọi tra cứu phải có "sổ tay" trong game: bảng Morse, bảng cờ hiệu, bảng thuỷ triều).
- Pixel hunt có điểm nóng nhỏ hơn 44 px trên cảm ứng.
- Khoá số mà không có manh mối ràng buộc lời giải (không "thử 0000-9999").
- Phụ thuộc màu sắc duy nhất (phải có hình/ký hiệu thứ hai cho người mù màu).
- Hù doạ đột ngột thay cho câu đố. Nỗi sợ nằm ở âm thanh, bóng tối, sự "sai sai" của dữ liệu, không ở jumpscare, không máu.

---

## 2. Quy ước kiểm lời giải duy nhất bằng test tự động

Mỗi câu đố có đủ 4 thành phần trong `src/puzzles/<id>/`:
- `data.json`: dữ liệu câu đố (nguồn thật, mọi chữ/số hiển thị lấy từ đây).
- `solver.ts`: bộ giải độc lập, **không** dùng đáp án nhúng sẵn, giải từ dữ liệu.
- `puzzle.test.ts`: chạy theo các luật dưới.
- `hints.json`: 3 bậc gợi ý (mục 5), bậc 3 có `solutionTrace` được máy kiểm.

Luật test bắt buộc (tên viết tắt dùng trong bảng dưới):
- **U1 (duy nhất)**: solver liệt kê toàn bộ không gian ứng viên (hoặc dùng SAT/quay lui) và kết quả **đúng 1** lời giải. Không gian lớn hơn 10^7 phải dùng quay lui cắt nhánh, cấm "random sample".
- **U2 (không đường tắt)**: cho phép bỏ từng manh mối một; với mỗi manh mối bị bỏ, số lời giải phải **tăng lên lớn hơn 1** (chứng minh mỗi manh mối đều cần), trừ manh mối mồi nhử đã đánh dấu `decoy:true` (bỏ đi số lời giải vẫn bằng 1).
- **U3 (độc lập mồi nhử)**: thêm/bớt mồi nhử không đổi lời giải.
- **U4 (fuzz seed)**: nếu câu đố sinh từ hạt giống (khoá số, ghép mảnh), chạy 500 seed, mỗi seed phải đạt U1.
- **U5 (bất khả thi đoán mò)**: số bước thử sai tối thiểu để dò hết bằng phản hồi cho phép lớn hơn ngưỡng của câu (ví dụ 4 chữ số + phản hồi không lộ vị trí: > 5000 lần thử, cùng bộ giảm tốc mục 6.4).
- **U6 (trạng thái ngõ cụt)**: câu đố cơ khí/trạng thái không được có ngõ cụt không thoát được (mọi trạng thái đạt tới được đều còn đường tới đích; test BFS đồ thị trạng thái).
- **U7 (hint khả giải)**: áp `solutionTrace` bậc 3 trên trạng thái đầu thì đạt lời giải.

Cột "Kiểm" ở mục 3 ghi cụ thể cách kết hợp luật nào.

---

## 3. Danh mục 30 cơ chế

Thang độ khó **D** 1-5: 1 = dạy cơ chế (30-90 giây), 2 = dễ (2-4 phút), 3 = vừa (5-8 phút), 4 = khó (9-14 phút), 5 = đỉnh (15-25 phút, chỉ trong phần cuối). **T_e** = thời gian dự kiến của người chơi mới.

### Nhóm A. Tài liệu và suy luận (chủ yếu G1)

**P01. Chồng giờ so khớp (Timeline overlay)**
- Cách chơi: kéo 2-3 tài liệu vào "khay chồng" (trong suốt 60%), mỗi tài liệu có thang giờ ở lề (nhật ký đèn, lời khai, điện báo). Xoay/trượt để thấy giờ nào trùng, giờ nào lệch. Đánh dấu "mâu thuẫn" khi hai mốc cùng nhân chứng không thể cùng đúng.
- Dữ liệu: mỗi tài liệu có mảng `events[{t:"23:41", who, place, src}]`; bảng ràng buộc di chuyển (ví dụ thang xoắn đi từ hầm lên buồng đèn tối thiểu 6 phút).
- Kiểm: U1 trên tập mâu thuẫn: solver tính mọi cặp sự kiện không thể đồng thời (khoảng cách thời gian < thời gian di chuyển tối thiểu), phải ra đúng bộ 3 mâu thuẫn thiết kế; U2 bỏ một tài liệu thì mất ít nhất 1 mâu thuẫn.
- D: 2-3 | T_e 6 phút | Game: G1 (nền tảng); G3 dùng lại ở dạng điện báo.

**P02. Đèn UV lộ chữ ẩn**
- Cách chơi: rê đèn UV (chuột hoặc một ngón) trên tài liệu, vùng sáng lộ chữ phát quang. Người chơi phải quét hết tờ, chữ chỉ hiện khi đèn đứng đủ 0,4 giây (chống quét nhanh bỏ sót nhưng không bắt chờ lâu).
- Dữ liệu: mặt nạ `uvMask.png` và `uvText` (chữ ẩn dưới dạng vector để không mờ khi zoom).
- Kiểm: test chụp màn hình tự động quét lưới 40x40 px, kiểm 100% chữ ẩn được lộ trong tối đa 30 giây quét; U2: chữ ẩn là bắt buộc cho ít nhất 1 trọng điểm (đồ thị phụ thuộc test).
- D: 1-2 | T_e 3 phút | Game: G1; hiện lại ở G2 (tường phòng nhật ký) cho chuỗi thống nhất.

**P03. Kính lúp tìm chi tiết (Hotspot có nhiều tầng)**
- Cách chơi: zoom (chụm hai ngón/lăn chuột) vào ảnh độ phân giải cao, chi tiết nhỏ (đồng hồ trong ảnh, mác áo, bóng đổ) có thể chạm để "ghim vào sổ". Có 3 loại điểm: rõ (nhìn thấy ở zoom 1x), ẩn vừa (zoom 2x), ẩn sâu (zoom 4x + tương phản).
- Dữ liệu: ảnh 3000x2000 px, `hotspots[{x,y,r,zoomMin,tag}]`, r tối thiểu 44 px ở màn hình 390 px (quy đổi theo zoom).
- Kiểm: test tự động lấy mọi hotspot và kiểm đạt được bằng thao tác (đặt viewport ở zoomMin, hotspot nằm trong viewport và r hiệu dụng >= 44 px); U2: bỏ hotspot thì câu liên quan mất lời giải.
- D: 2 | T_e 4 phút | Game: G1, G2 (ảnh gia đình, tranh tường).

**P04. Bảng lời khai - mâu thuẫn (Claim matrix)**
- Cách chơi: mỗi nhân chứng có 6-9 "mệnh đề" (đã trích từ lời khai). Người chơi gắn nhãn từng cặp mệnh đề: tương thích / mâu thuẫn / không liên quan, hoặc nối mệnh đề với bằng chứng làm nó sai. Chỉ xác nhận khi cả bảng nộp (kiểu Golden Idol).
- Dữ liệu: `claims[{id,who,text,time,place}]`, `facts[{id,assertion}]`, ma trận chân trị `conflicts[claim,fact]`.
- Kiểm: U1 bằng SAT: ràng buộc từ `facts` chỉ cho đúng một tập mệnh đề nói dối nhất quán; U5: nộp sai trả về "sai ở bao nhiêu hàng" không lộ hàng nào, tối đa 3 lần nộp sai trước khi khoá 60 giây.
- D: 3-4 | T_e 10 phút | Game: G1 (cốt lõi).

**P05. Ghim và sợi chỉ (Evidence graph)**
- Cách chơi: ghim bằng chứng lên bảng, kéo sợi chỉ xanh giữa hai ghim, gán nhãn quan hệ (có mặt tại / sở hữu / cùng giờ / mâu thuẫn). Chỉ cạnh đúng loại mới "bám", cạnh sai rơi ra kèm phản hồi mờ.
- Dữ liệu: đồ thị đích `goalEdges[{a,b,type}]`, tập cạnh gây nhiễu `noiseEdges`.
- Kiểm: U1: chỉ một đồ thị con bắt buộc đạt kết luận; kiểm bằng so khớp đồ thị tối thiểu; U3: thêm cạnh nhiễu không đổi kết luận; test đảm bảo mọi cạnh đích có thể tạo bằng cử chỉ (mọi đầu mút đạt >= 44 px).
- D: 2-3 | T_e 8 phút | Game: G1; G3 (gom bằng chứng cuối).

**P06. Lưới logic điền tay (Logic grid)**
- Cách chơi: lưới 3-4 chiều (6 người x 6 vị trí x 6 mốc giờ), điền dấu tích/gạch từ manh mối văn bản. Có chế độ ghi chú nháp.
- Dữ liệu: danh sách 10-14 manh mối ngôn ngữ tự nhiên đi kèm dạng hình thức `constraints[]`.
- Kiểm: U1: solver quay lui đếm nghiệm = 1; U2: bỏ từng manh mối nghiệm > 1 (trừ mồi nhử); test cảnh báo "manh mối dư" nếu bỏ mà nghiệm vẫn 1 (chỉ cho phép ở manh mối đánh dấu decoy).
- D: 4 | T_e 14 phút | Game: G1 (kết luận), dùng lại ở meta C.

**P07. Ghép mảnh giấy xé (Torn paper)**
- Cách chơi: 9-16 mảnh giấy với mép răng cưa; kéo xoay ghép lại thành lá thư/biên bản. Khớp mép có "hút" 12 px, ghép đúng mới nhấp chữ lộ ra.
- Dữ liệu: ảnh các mảnh sinh từ một đường cắt Voronoi có seed cố định; `edgeSignature` mỗi mép.
- Kiểm: U1: khớp mép cho đúng 1 cách ghép (hash chữ ký mép không trùng, ngưỡng khác biệt tối thiểu); U4: 500 seed đạt ghép duy nhất; thêm kiểm "các mảnh không chồng nhau" qua so khớp.
- D: 2 | T_e 5 phút | Game: G1 (thư bị xé), G2 (mảnh vải buồm).

**P08. Đối chiếu sổ sách (Ledger audit)**
- Cách chơi: sổ cái dầu đèn, hoá đơn lương thực, phiếu xuất kho: tìm dòng mà tổng không khớp; chạm dòng nghi ngờ rồi nhập số chênh. Có máy tính bấm tay trong game.
- Dữ liệu: các bảng số `ledger[]` với một "độ lệch" cố ý (ví dụ 7 suất cơm trong 3 ngày trong khi đảo chỉ 6 người, lệch 3 suất).
- Kiểm: U1: tổng hợp tính độ lệch xuất hiện duy nhất ở một dòng/mốc; U2: bỏ một hoá đơn thì độ lệch không còn xác định; U3: số mồi nhử là chênh lệch làm tròn nhỏ hơn ngưỡng.
- D: 3 | T_e 7 phút | Game: G1; meta C.

**P09. Lập lịch chứng cứ vắng mặt (Alibi gap)**
- Cách chơi: dòng thời gian 22:30-00:30 chia khoảng 5 phút; kéo ký hiệu 6 người vào các khung theo lời khai; thanh đỏ cho thấy khoảng ai cũng "có người làm chứng"; phát hiện **khoảng trống** không ai có mặt.
- Dữ liệu: `presence[who][interval]`, độ tin cậy mỗi lời khai (độc lập/tự khai).
- Kiểm: U1: tập khoảng trống duy nhất; U2: thiếu một lời khai thì khoảng trống không xác định; test không có hai đáp án phụ thuộc cách đặt.
- D: 3 | T_e 8 phút | Game: G1.

**P10. So sánh hai bức ảnh (Spot the change)**
- Cách chơi: hai ảnh chụp cùng cảnh trước/sau; trượt thanh so sánh kiểu màn che; đánh dấu chi tiết đổi (ghế dịch chỗ, cửa mở, ly thứ 7). Có đếm vật đã tìm nhưng không nói còn bao nhiêu.
- Dữ liệu: cặp ảnh cùng toạ độ, `diffs[{x,y,r,id}]` sinh bằng inpaint có kiểm soát.
- Kiểm: U1: diff tự động (pixel diff) trả đúng số vùng đã khai báo, không thừa; sai số 0 vùng ngoài danh sách (loại nhiễu nén ảnh bằng ngưỡng); đo r tối thiểu 44 px khi zoom đủ.
- D: 2 | T_e 4 phút | Game: G1, G2.

### Nhóm B. Khoá và vật lý (chủ yếu G2)

**P11. Khoá số có ràng buộc (Constrained code)**
- Cách chơi: ổ khoá 4 số cuộn. Mã không tìm bằng 1 manh mối mà **tổ hợp 3 dữ kiện** (tầng thang, số bậc, số lần đèn quay). Ghi chú trên khoá cho phản hồi "Tạch" khi sai và rung nhẹ.
- Dữ liệu: `code`, `clues[]` (3-4 manh mối, mỗi manh mối loại một phần không gian).
- Kiểm: U1: số mã thỏa mọi manh mối đúng 1; U2: bỏ từng manh mối số mã thoả > 1; U5: sau 5 lần sai khoá 10 giây, sau 10 lần khoá 30 giây (mục 6.4).
- D: 2-3 | T_e 5 phút | Game: G2 (nhiều ổ), G3.

**P12. Khoá hình (Symbol dial)**
- Cách chơi: 4 vòng xoay mỗi vòng 8 biểu tượng (neo, sao, sóng, đèn, cá, thuyền, sừng sò, la bàn). Thứ tự đúng ẩn trong tranh tường/hoa văn.
- Dữ liệu: 4 biểu tượng đích và tranh có chứa chuỗi theo quy luật (từ trái sang phải theo vết sơn mòn).
- Kiểm: U1: 8^4 = 4096 tổ hợp, chỉ 1 thoả quy luật (kiểm bằng cài đặt quy luật như hàm); U5: phản hồi chỉ "mở/không mở" (không báo số vòng đúng); mọi biểu tượng đối xứng không nhầm khi quay 180 độ (test trực quan khác biệt).
- D: 2 | T_e 5 phút | Game: G2.

**P13. Hộp trượt xếp hình (Sliding tile)**
- Cách chơi: bảng 3x3 hoặc 4x4 (ảnh bản đồ hải đồ), một ô trống; ghép lại ảnh. Có nút "Hoàn tác". Sinh xáo từ trạng thái đích bằng chuỗi nước đi hợp lệ để đảm bảo giải được.
- Dữ liệu: ảnh, seed xáo, số nước xáo tối thiểu 40.
- Kiểm: U6 (chuẩn chẵn lẻ hoán vị bằng thuật toán hoặc sinh ngược); U4: 500 seed đều giải được và độ dài giải tối ưu (A*) nằm trong 20-45 nước để không tẻ nhạt.
- D: 1-2 | T_e 3 phút | Game: G2 (làm "thở" giữa các câu khó).

**P14. Ghép đồ trong túi (Combine items)**
- Cách chơi: kéo vật này vào vật kia để ghép (dây + móc = cần câu nam châm; chìa gãy + sáp = bản sao). Công thức ghép bị ẩn nhưng thử bừa không phạt, không mất vật.
- Dữ liệu: `recipes[{a,b,out,consumes}]`; cây phụ thuộc.
- Kiểm: U6: duyệt toàn bộ đồ thị trạng thái túi, không tạo ngõ cụt (không có công thức huỷ mất vật cần thiết, hoặc nếu có thì vật tái sinh được); U1: tồn tại đúng 1 chuỗi ghép tối thiểu tới vật đích (ngoài các thứ tự hoán vị tương đương).
- D: 2-3 | T_e 5 phút | Game: G2 (cốt lõi).

**P15. Gương và tia sáng (Beam routing)**
- Cách chơi: buồng đèn có nguồn sáng, 5-7 gương xoay (bước 15 độ), tấm lăng kính và đích là 3 ô cảm quang. Xoay gương để dẫn tia qua đúng thứ tự. Tia vẽ thời gian thực, mờ khi qua kính.
- Dữ liệu: bố cục lưới, vị trí gương, vật chắn cố định.
- Kiểm: U1: duyệt toàn bộ góc (24 góc ^ 6 gương, cắt nhánh bằng truy vết tia) -> số cấu hình đạt đích đúng 1 (hoặc đúng 1 tập tương đương đối xứng, được liệt kê rõ); U6: không có cấu hình khoá cứng; thêm test tính chính xác vật lý phản xạ (sai số góc < 0,5 độ).
- D: 3-4 | T_e 10 phút | Game: G2 (buồng đèn, câu đố đỉnh).

**P16. Hộp số bánh răng (Gear train)**
- Cách chơi: hầm máy có trục trống, kéo bánh răng (8, 12, 16, 24 răng) lên các chốt để truyền chuyển động từ động cơ đến kim đồng hồ. Phải đạt tỉ số truyền cho đúng 1 vòng/ 12 phút.
- Dữ liệu: danh sách bánh răng, vị trí chốt, khoảng cách tâm (chỉ khớp được khi khoảng cách = (r1+r2)).
- Kiểm: U1: duyệt hoán vị đặt bánh vào chốt, đúng 1 cấu hình đạt tỉ số và chiều quay đúng; U6: đặt sai không kẹt (có thể gỡ); kiểm công thức tỉ số bằng phân số, không dùng float.
- D: 3 | T_e 9 phút | Game: G2 (hầm máy).

**P17. Van nước và áp lực (Valve sequence)**
- Cách chơi: sơ đồ ống, 6 van (mở/đóng), đồng hồ áp. Mục tiêu: bơm nước đến bể chứa nhưng không vượt áp 4 bar. Có "nhịp" giữ (phải chờ 3 giây cho áp ổn).
- Dữ liệu: đồ thị ống, giới hạn, thời gian ổn định.
- Kiểm: U6 (BFS trên 2^6 trạng thái, không ngõ cụt, đường tối thiểu 4-6 bước); U1: đúng 1 trình tự tối thiểu sau khi gộp hoán vị độc lập; U7.
- D: 3 | T_e 8 phút | Game: G2.

**P18. La bàn chốt hướng (Heading lock)**
- Cách chơi: vặn kim la bàn tới hướng (độ) tính từ bản đồ hay tính toán (ví dụ phương vị từ hải đăng tới mũi Dừa trừ độ lệch từ trường 3 độ Đông). Tolerance +/- 2 độ, kim có độ trễ nhẹ.
- Dữ liệu: bản đồ có thước đo góc, bảng độ lệch từ.
- Kiểm: U1: giá trị đích duy nhất trong dung sai (không có khoảng khác chấp nhận); kiểm điều kiện hai hướng đều mở khoá là hai đáp án thiết kế khác nhau (nếu có thì ghi rõ, hoặc cấm); U2.
- D: 2-3 | T_e 6 phút | Game: G2, G3.

**P19. Thứ tự chuông và nhịp (Bell rhythm)**
- Cách chơi: nghe 4 tiếng chuông cao độ khác nhau (do ống chuông treo), phải đánh lại đúng thứ tự và nhịp: ghi trong nhật ký là "Ba dài, một ngắn..." Có hiển thị sóng âm khi bật chế độ trợ năng (cho người không nghe được).
- Dữ liệu: dãy `[note,duration]`, dung sai thời gian +/- 120 ms.
- Kiểm: U1: tổ hợp 4 nốt x 3 độ dài, chuỗi đích duy nhất theo manh mối bằng chữ và bằng nhịp; kiểm tự động bằng mô phỏng nhấp với độ trễ giả lập 0-150 ms (flaky guard); phải có đường thay thế không cần nghe (phụ đề nhịp).
- D: 2-3 | T_e 6 phút | Game: G2, G3.

**P20. Dấu chì xoa (Graphite rubbing)**
- Cách chơi: chà chì (kéo ngón tay) lên một tờ giấy ép lên bảng gỗ để lộ chữ khắc; chữ lộ dần theo áp lực (thời gian rê), nhưng nét ngược/gương: cần đọc đảo.
- Dữ liệu: bản đồ độ sâu `heightmap` cùng chữ, có thể đảo gương.
- Kiểm: U1: OCR đối chiếu (hoặc so sánh template) cho chuỗi đúng 1; test lộ 95% nét trong tối đa 20 giây rê; kiểm chữ đảo gương sinh từ đúng một phép lật.
- D: 2 | T_e 4 phút | Game: G1, G2.

### Nhóm C. Mã và vô tuyến (chủ yếu G3)

**P21. Vặn tần số (Dial tuning)**
- Cách chơi: núm xoay (kéo vòng tròn hoặc con lăn/phím mũi tên 0,1 kHz), nghe tiếng nhiễu giảm dần khi gần đúng tần số; thanh phổ hiển thị nhiễu. Phải tìm 3 tần số từ nhật ký ("trạm 2182 kHz" kiểu cầu cứu có thật nhưng ta dùng số hư cấu trong dải riêng của game).
- Dữ liệu: `stations[{f, content, snr}]`, mô hình độ nhiễu theo khoảng cách tần số.
- Kiểm: U1: hàm tín hiệu có đúng N đỉnh, kiểm tối ưu cục bộ bằng quét 0,05 kHz; khoảng bắt dính (snap) +/- 0,3 kHz để cảm ứng dùng được; U2.
- D: 2 | T_e 5 phút | Game: G3 (mở đầu).

**P22. Giải mã Morse (Morse decode)**
- Cách chơi: nghe/nhìn đèn tín hiệu nháy; ghi chấm/gạch lên bảng; bảng Morse có trong sổ tay nhưng chỉ ghi vài chữ (chữ khác tự suy ra). Tốc độ có thể chỉnh 8-20 WPM, có chế độ nhìn nhấp nháy + rung điện thoại + phụ đề tuỳ chọn.
- Dữ liệu: chuỗi mã, bảng ký tự.
- Kiểm: U1: giải mã duy nhất (Morse là mã tiền tố nên duy nhất nếu có đủ khoảng trống chữ/từ); test mô phỏng thời gian: khoảng trống 3 đơn vị giữa chữ, 7 đơn vị giữa từ, dung sai thiết bị +/- 20%; kiểm văn bản ra nằm trong từ điển tiếng Việt không dấu của game.
- D: 2-3 | T_e 6 phút | Game: G3.

**P23. Bánh xe mật mã (Cipher wheel)**
- Cách chơi: hai đĩa đồng tâm A-Z, xoay đĩa trong để dịch chữ (Caesar), mở rộng bằng bản Vigenère với từ khoá là tên thuyền. Có cuốn "sổ mật" gợi ý loại mã bằng tần suất chữ.
- Dữ liệu: bản rõ không dấu viết hoa, khoá.
- Kiểm: U1: thử cả 26 độ dịch (Caesar) hay mọi khoá có độ dài <= 6 trong từ điển 300 tên (Vigenère): đúng 1 kết quả cho ra văn bản chứa >= 80% từ trong từ điển game; U2: bỏ manh mối từ khoá, số kết quả hợp lệ > 1 hoặc không tìm được.
- D: 3 | T_e 8 phút | Game: G3 (cốt lõi), meta A.

**P24. Nối mạch điện (Circuit routing)**
- Cách chơi: bảng cầu chì, kéo dây giữa các cực để dẫn điện từ máy phát tới máy thu; công tắc, đèn chỉ thị, rơ-le; sai gây chập (chỉ báo đèn đỏ, không mất đồ).
- Dữ liệu: đồ thị linh kiện, tập dây cho phép.
- Kiểm: U6: BFS trên trạng thái công tắc; U1: số cấu hình dây làm cả 3 đèn sáng và không chập đúng 1 (theo tương đương hoán đổi dây cùng nối).
- D: 3 | T_e 8 phút | Game: G3, G2 (tủ điện).

**P25. Băng đảo ngược (Reverse tape)**
- Cách chơi: cuộn băng ghi âm; quay ngược, đổi tốc độ, tìm đoạn nhiễu trùng khớp; lời nói chỉ rõ khi quay ngược tại tốc độ 0,8x. Có phụ đề để người không nghe được vẫn chơi (phụ đề đảo chữ cái theo thứ tự gốc).
- Dữ liệu: file âm thanh (tạo bằng TTS rồi đảo), bản chữ đầy đủ.
- Kiểm: U1: đáp án là cụm từ ngắn (<= 4 từ), kiểm bằng so khớp chuỗi sau chuẩn hoá; test tự động xác nhận khi phát ngược bản gốc (đảo mảng mẫu) trùng bản ghi; U7.
- D: 3 | T_e 7 phút | Game: G3, G1 (băng nhật ký).

**P26. Cờ hiệu hàng hải (Signal flags)**
- Cách chơi: tàu cá treo dãy cờ, ảnh chụp từ xa; đối chiếu với bảng cờ trong sổ tay hàng hải; mỗi lá cờ một chữ/số, ghép thành mật khẩu.
- Dữ liệu: ảnh cờ, bảng cờ (dùng bảng quốc tế thật, đã công khai).
- Kiểm: U1: ánh xạ cờ-ký tự là hàm, giải mã duy nhất; test màu mù (mô phỏng deuteranopia): hai cờ nào dễ nhầm phải khác nhau về hoa văn (kiểm khoảng cách hình dạng).
- D: 2 | T_e 5 phút | Game: G3, G1.

**P27. Toạ độ và tam giác định vị (Chart triangulation)**
- Cách chơi: hải đồ, kéo thước song song và com-pa; hai phương vị từ hai trạm cắt nhau ra vị trí tàu. Người chơi đặt ghim, game kiểm vị trí với dung sai 0,3 hải lý.
- Dữ liệu: hải đồ lưới, 2 phương vị, vị trí đích, mồi nhử (phương vị thứ ba sai).
- Kiểm: U1: giao điểm hai phương vị thật duy nhất; phương vị mồi nhử loại được bằng mâu thuẫn dữ liệu (ví dụ trạm đó mất điện từ 23:20); U2.
- D: 4 | T_e 12 phút | Game: G3, G1 (nhiệm vụ thứ 4), meta B.

**P28. Bảng thuỷ triều (Tide lookup)**
- Cách chơi: bảng thuỷ triều ngày 14/11 và đường nước trên hải đồ; chọn giờ mà tàu có thể đi qua bãi đá cạn (mực nước >= 1,8 m). Hỏi "tàu có thể ở đâu lúc 23:58?"
- Dữ liệu: bảng giờ-độ cao, độ sâu bãi, mớn nước.
- Kiểm: U1: khoảng giờ hợp lệ là 1 khoảng duy nhất (giải bất phương trình nội suy tuyến tính); U2; giá trị làm tròn cố định 0,1 m để tránh tranh cãi.
- D: 3-4 | T_e 10 phút | Game: G1, G3.

**P29. Đọc dọc và giấu chữ (Acrostic / hidden text)**
- Cách chơi: lá thư tưởng vô hại, chữ cái đầu mỗi dòng hoặc chữ thứ N sau mỗi dấu phẩy lộ ra tin nhắn. Đánh dấu dòng để thử; có phản hồi "đọc thấy một từ" khi đúng một phần ba.
- Dữ liệu: văn bản tự nhiên viết tay cho thật, quy luật xếp.
- Kiểm: U1: chỉ một quy luật đọc (đầu dòng/cuối dòng/chữ thứ N) cho từ nghĩa trong từ điển; test thử mọi quy luật (đầu, cuối, thứ N<=8) và chỉ 1 ra từ hợp lệ; U3 chữ viết tay không sai chính tả cố ý.
- D: 2 | T_e 5 phút | Game: G1, G3.

**P30. Mẫu nháy đèn (Flash characteristic)**
- Cách chơi: hải đăng nháy theo mẫu (ví dụ: nháy 3 lần trong 15 giây); sổ đèn biển ghi mỗi hải đăng có mẫu riêng. Người chơi nhìn đèn xa trong ảnh quay đêm/clip ngắn để nhận diện trạm nào và đặt mẫu cho đèn Cát Lam (bật/tắt nhịp, 15 ô thời gian).
- Dữ liệu: `characteristic: Fl(3) 15s`, danh sách đèn khác, cửa sổ thời gian.
- Kiểm: U1: chỉ một đèn trong danh sách khớp mẫu quan sát; ô nhịp 15 ô, mẫu đích duy nhất trong tập đối xứng quay vòng (xác định pha); U5.
- D: 3 | T_e 8 phút | Game: G2 (buồng đèn), G3 (nhận diện tàu), meta B.

---

## 4. Ba meta-puzzle xuyên game

Mỗi meta là một đáp án **chỉ xác định được khi có đủ mảnh từ cả 3 game**, và mỗi mảnh bản thân đã là phần thưởng của một câu đố. Mọi meta đều có **lối chơi tách rời** (người chơi chỉ chơi 1 game vẫn kết thúc game đó trọn vẹn; meta chỉ cho "kết thúc thật").

### Meta A. "Mười Một Phút" (lệch giờ)
- Ý tưởng: giờ 23:47 là sai. Đồng hồ hải đăng chạy chậm 11 phút, nên giờ thật là 23:58 và là lúc tàu cá mất tín hiệu. Mọi mâu thuẫn lời khai đổi nghĩa khi cộng 11 phút.
- G1: biên bản kiểm định hàng tuần ghi "đồng hồ buồng đèn chậm 11 phút" (chữ ẩn UV ở lề, P02 + P01). Khi chồng giờ có hiệu chỉnh +11, bộ 3 mâu thuẫn mới lộ.
- G2: trong phòng nhật ký, đồng hồ cơ treo tường, người chơi phải chỉnh đúng 23:58 (P18-biến thể kim) để mở ngăn thật; chỉnh 23:47 mở ngăn giả chứa bản nháp lạc đề (mồi nhử có nhãn, không phạt).
- G3: điện báo cuối cùng của tàu ghi 23:58; khoá giải mã (P23) là Caesar với **độ dịch 11** (nhìn ra 11 từ mục "11 phút").
- Đáp án meta: số 11 (độ dịch) và mốc 23:58 mở **ngăn băng cuối** của G3.
- Kiểm: U1 cho Caesar 26 độ dịch đúng 1 ra văn bản hợp lệ; test đồ thị phụ thuộc: ngăn băng cuối chỉ mở khi cờ `knows_offset11` bật bởi G1 hoặc người chơi tự suy ra từ chênh lệch giờ trong G3 (đường dự phòng, tốn nhiều thời gian hơn).

### Meta B. "Chìa Ba Mảnh"
- Ý tưởng: mỗi game cho một mảnh của một "toạ độ tàu chìm" gồm vĩ độ, kinh độ, và ký hiệu đèn dẫn.
- G1 cho mảnh vĩ độ (tam giác định vị P27 ra, ví dụ ô lưới C7 và chữ số phút lẻ 21').
- G2 cho mảnh ký hiệu đèn (P30 nhận diện hải đăng thứ hai "Cồn Sao" bằng mẫu nháy Fl(2) 10s).
- G3 cho mảnh kinh độ qua tần số (P21) và giải mã (P23).
- Ghép lại: toạ độ vị trí tàu cá "Hải Âu 07" (hư cấu) tại bãi đá ngầm; nhập vào hải đồ cuối ở G3.
- Kiểm: ba mảnh, mỗi mảnh U1; tổng hợp có đúng 1 vị trí thoả; test "thiếu một mảnh" cho ra tối thiểu 4 vị trí (ô lưới) nên không đoán được; test không mảnh nào lộ trong game khác trừ bằng chơi.

### Meta C. "Người Thứ Bảy"
- Ý tưởng: sáu người có mặt, nhưng dấu vết cho thấy bảy. Ai là người đưa người thứ bảy lên đảo, và người đó là ai.
- G1: hoá đơn lương thực (P08) lệch 3 suất cơm trong 3 ngày; bảng thời gian trống (P09) cho khoảng 23:20-23:40 không ai cho bằng chứng vắng mặt.
- G2: ở hầm máy, 7 cốc, 6 áo mưa có thêu tên, 1 áo không tên và còn ướt; vết giày cỡ 41 khác cỡ ghi nhận của cả 6 người (P10, P14).
- G3: băng ghi âm đảo ngược (P25) có giọng thứ bảy đọc một con số; ứng với số trong lưới logic.
- Ghép: lưới logic 6 người x 6 vật dụng x 6 mốc (P06) cho suy luận ai là người mang người thứ bảy. Chấm theo bộ 3 như Obra Dinn.
- Kiểm: U1 cho lưới logic cuối: chỉ một nghiệm khi có đủ manh mối từ 3 game, và nhiều hơn một nghiệm nếu thiếu manh mối từ bất kỳ game nào (chứng minh cần cả ba); test cờ tiến độ dùng chung `localStorage` không gây lệch phiên bản.

---

## 5. Hệ thống gợi ý 3 bậc và đếm điểm

### 5.1 Ba bậc
- **Bậc 1 - Nhắc hướng** ("Đèn dầu leo lét"): một câu hỏi/gợi ý chung, không lộ dữ liệu. Ví dụ P11: "Tầng nào có đủ ba dữ kiện mà chưa dùng?".
- **Bậc 2 - Chỉ vùng**: nêu rõ **ở đâu** và **dùng gì** (tô sáng đồ vật/tài liệu, không nêu cách làm). Ví dụ P15: "Gương thứ 3 và lăng kính là then chốt; hãy bắt đầu từ ô cảm quang bên phải."
- **Bậc 3 - Giải từng bước**: lời giải rõ ràng 3-5 bước, người chơi vẫn tự thực hiện thao tác cuối (vẫn phải chạm/kéo), có thể bấm "Làm thay tôi" khi đã dùng bậc 3 hơn 2 phút (cho người bí hoàn toàn, mục 6).

Mỗi câu đố `hints.json` có đủ 3 bậc, mỗi bậc độ dài tối đa 220 ký tự (bậc 3 tối đa 5 bước x 120 ký tự); văn phong trong vai (giọng bác thợ máy già hay radio trực đài), không phá không khí. Test kiểm: không bậc 1 chứa đáp án; bậc 2 chứa tối đa 1 danh từ riêng của vật; bậc 3 `solutionTrace` giải ra đáp án (U7).

### 5.2 Mở khoá gợi ý (chống bấm bừa)
- Bậc 1 mở sau 2 phút không có "tiến triển" của câu đó (định nghĩa mục 6.1) hoặc 4 phút kể từ khi mở câu.
- Bậc 2 mở sau khi dùng bậc 1 và 3 phút không tiến triển.
- Bậc 3 mở sau khi dùng bậc 2 và 5 phút không tiến triển.
- Người chơi vẫn có thể mở sớm bằng nút "Tôi chịu rồi", chấp nhận trừ điểm gấp rưỡi (mục 5.3).

### 5.3 Điểm
- Điểm câu đố: **P = 100 x D** (D từ 1 đến 5), ví dụ P15 (D4) = 400 điểm.
- Phạt gợi ý (tích luỹ, tối đa trừ 70%): bậc 1 trừ 10% P; bậc 2 trừ thêm 20%; bậc 3 trừ thêm 40%. Mở sớm bằng "Tôi chịu rồi": hệ số phạt x1,5.
- Thưởng: "Sạch gợi ý" +15% P; "Nhanh" (xong dưới 0,8 x T_e) +10% P; không cộng chồng quá +25%.
- Tổng điểm game = tổng P hiệu chỉnh, thêm điểm "Bằng chứng đã nối" (G1) hay "Phần đã sưu tầm" (G2, G3) tối đa 20% tổng.
- Hạng: S >= 90% tổng tối đa; A >= 75%; B >= 55%; C còn lại. **Điểm không bao giờ chặn tiến độ**: dùng hết gợi ý vẫn xem hết cốt truyện; chỉ hạng đổi.
- Hiển thị: một đồng hồ đèn dầu 3 bấc ở góc, mỗi bấc là một bậc đã dùng trong câu hiện tại; tổng "gợi ý đã dùng" trong game xem ở màn hình kết, không nhấn mạnh trong lúc chơi (tránh áp lực).
- Chống gian lận cục bộ: điểm lưu trong `localStorage` chỉ để vui; không có bảng xếp hạng toàn cầu trong bản đầu.

### 5.4 Test tự động
- Mô phỏng 3 hồ sơ người chơi (bot): "giỏi" (không gợi ý), "trung bình" (bậc 1 mỗi câu), "bí" (bậc 3 mỗi câu), kiểm điểm theo bảng ở trên và hạng hợp lý (bot bí không dưới hạng C; bot giỏi đạt hạng S ở T_e).
- Test hoàn tất 100% game chỉ với bot "bí" (mọi câu giải được qua bậc 3 + thao tác).

---

## 6. Chống bí tắc: cơ chế tự mở khoá mềm

### 6.1 Đo "tiến triển"
Tiến triển của một câu đố = bất kỳ sự kiện nào trong danh sách `progressEvents` của câu đó (ví dụ P15: đặt một gương đưa tia qua thêm một điểm mới; P06: điền thêm ô đúng *thực sự* khác lần trước; P04: thêm một nhãn chưa từng gắn). Chuyển động vô nghĩa (bấm lặp, lật tới lui) không tính. Biến: `lastProgressAt`, `attempts`, `inactivitySeconds`.

### 6.2 Năm mức bí tắc (theo tỷ lệ r = thời gian không tiến triển / T_e)
- **S0 (r < 0,5)**: không làm gì.
- **S1 (0,5 <= r < 1)**: hiệu ứng nhẹ: vật/tài liệu liên quan "thở" (sáng 8% mỗi 6 giây); không chữ.
- **S2 (1 <= r < 1,5)**: bong bóng nhắc từ nhân vật ("Đèn kia có gì lạ không?"); là bậc 1 miễn phí **một lần mỗi câu** và không trừ điểm.
- **S3 (1,5 <= r < 2,5)**: **mở khoá mềm**: giảm độ khó thật: bớt mồi nhử (ẩn bớt 50% nhiễu), tăng vùng bắt dính (snap) 50%, nới dung sai 30%, mở sẵn một manh mối còn thiếu vào sổ. Không đổi đáp án.
- **S4 (r >= 2,5 hay đã dùng bậc 3 mà vẫn bí 3 phút)**: đề nghị "Làm thay tôi / Bỏ qua câu này": game giải câu đố bằng cách trình diễn lời giải một cách chậm (tối đa 40 giây), trao điểm tối thiểu 30% P và cho đi tiếp. Câu đố **vẫn đánh dấu "chưa tự giải"** để có thể quay lại.

### 6.3 Chống bí cấp độ cả game
- **Đồ thị phụ thuộc có ít nhất 2 nhánh mở** ở mọi thời điểm; nếu theo dõi thấy cả hai nhánh đều bí hơn 8 phút, mở nhánh thứ ba "dễ" (D1-2) từ danh sách dự bị (mỗi game có 3 câu dự bị: một ảnh P03, một ghép P07, một so sánh P10).
- **Bơm hồi** (pity timer): nếu 12 phút không có phần thưởng nhìn thấy (mục 1.2), cho một phần thưởng nhỏ (một mảnh bằng chứng, một vật phẩm) từ câu đã được giải.
- **Nhật ký phiên**: sổ tay chung ghi mọi manh mối đã thấy, có thể lọc theo câu đố; nút "Tôi còn thiếu gì?" liệt kê dữ liệu chưa xem (không nói cách dùng).
- **Không có trạng thái thua**: bão dâng ở G2 chỉ tăng nhạc và gió, không kết thúc game. Tối đa thay đổi: sau 90 phút không xong, đèn bão thêm tối (hiệu ứng) nhưng không trừ gì.

### 6.4 Giảm tốc đoán bừa (không làm hư trải nghiệm)
- Khoá số: sau 5 lần sai khoá nhập 10 giây (có hoạt hoạ "khoá nghẹn"); sau 10 lần: 30 giây; sau 20 lần: gợi ý bậc 1 tự bật (chỉ ra mình đang đoán bừa, không phạt).
- Bảng nộp theo cụm (P04, P06, mục 3): tối đa 3 lần sai rồi khoá 60 giây, phản hồi chỉ số lượng sai, không vị trí.
- Phản hồi chỉ "mở/không mở" cho khoá hình, không báo số vòng đúng (trừ câu dạy cơ chế D1).

### 6.5 Test tự động cho chống bí tắc
- Mô phỏng bot "đờ" (không tương tác): kiểm các mốc S1-S4 xuất hiện đúng thời điểm (với đồng hồ giả, chạy trong 1 giây thật).
- Mô phỏng bot "bấm bừa": kiểm bộ giảm tốc, và không bao giờ lộ đáp án bằng phản hồi (so khớp thông tin: số bit lộ <= thiết kế).
- Kiểm trong game rằng mọi câu có ít nhất một đường "Bỏ qua có phạt" và đường đó dẫn game đến kết thúc hợp lệ (test duyệt trạng thái từ đầu đến kết ở chế độ "bỏ qua tất cả").

---

## 7. Đường cong độ khó 90 phút (mẫu chuẩn, áp cho G2 và co giãn cho G1, G3)

Hệ số co giãn: G2 giữ nguyên 90 phút (thời lượng thiết kế 60-80, dư cho người chơi chậm); G1 ở 90 phút gồm thêm thời gian đọc tài liệu; G3 nén x0,75 (45-70 phút).

| Phút | Pha | D trung bình | Câu đố điển hình | Đột phá "aha" | Ghi chú nhịp |
|---|---|---|---|---|---|
| 0-5 | Mở màn / dạy | 1 | P03 hotspot, P13 ô trượt nhỏ | 1 (nhỏ) | Dạy thao tác chạm/kéo; không có bí; âm thanh bão mở đầu |
| 5-15 | Khám phá phòng 1 | 1,5-2 | P12 khoá hình, P14 ghép đồ, P02 UV | 2 | 3 nhánh mở; mục tiêu "mở phòng 2" |
| 15-25 | Tăng độ khó 1 | 2-3 | P11 khoá ràng buộc, P16 bánh răng | 2 | Phần thưởng nhìn thấy: máy chạy, đèn hầm sáng (phút ~22) |
| 25-30 | **Thở** | 1 | P10 so sánh, P07 mảnh giấy | 1 | Cắt cảnh ngắn, hé lộ nhân vật |
| 30-45 | Phòng 2-3, tăng 2 | 3 | P17 van, P18 la bàn, P08 sổ sách | 3 | Mở meta A mảnh 1 (phút ~35) |
| 45-52 | **Thở và chuyển tiếp** | 1,5-2 | P20 chì xoa, P19 chuông | 1 | Phần thưởng lớn: lên buồng đèn (phút ~48), âm thanh đổi |
| 52-68 | Đỉnh 1 | 4 | P15 gương, P30 mẫu nháy, P28 thuỷ triều | 3-4 | Hai nhánh song song, tối thiểu một D3 để người bí chuyển |
| 68-72 | **Thở** | 2 | P22 Morse ngắn | 1 | Giải toả, nhạc nhẹ |
| 72-85 | Đỉnh cuối (meta) | 4-5 | P06 lưới logic cuối, P27 tam giác, P23 mã | 2-3 | Nút gộp; cho 3 mảnh meta; dùng hết gợi ý mềm |
| 85-90 | Kết | 1 | Nhập đáp án cuối, xem cảnh | 1 | Không có bí; phần thưởng cốt truyện |

Số liệu mục tiêu của đường cong (kiểm bằng log thử nghiệm với 8 người chơi thật mỗi game):
- Độ khó trung bình 5 phút liên tiếp không tăng quá +1,0 so với cửa sổ liền trước.
- Tỷ lệ tổng thời gian ở D>=4 không quá 28%; ở D<=2 ít nhất 35%.
- Mọi pha "thở" kéo dài 4-7 phút và có ít nhất một chiến thắng trong 2 phút.
- Số "aha" ước lượng: 14-18 trong 90 phút (cứ 5-6 phút một lần), không quá 3 lần phút im lặng liên tiếp (người chơi không có tiến triển) trên 6 phút.
- Giải đúng ngay lần đầu (không sai) mỗi câu: D1-2 >= 80%; D3 >= 55%; D4-5 >= 30%. Dưới ngưỡng thì giảm khó hay thêm dữ liệu.

Điểm đo khi thử chơi: mỗi lần chạm vào câu đố, ghi `t_open`, `t_first_progress`, `t_solved`, số gợi ý theo bậc, số lần sai; bảng `reports/puzzle-telemetry.csv` (chỉ cục bộ, không gửi đi) để chỉnh T_e sau mỗi vòng thử.

---

## 8. Phân bổ cơ chế theo game (tóm tắt để phối hợp với các nhóm khác)

- **G1 Hồ Sơ Lam Đảo**: P01, P02, P03, P04, P05, P06, P07, P08, P09, P10, P20, P26, P27, P28, P29 (15 cơ chế; 5 trọng điểm lấy tổ hợp: trọng điểm 1 = P01+P02; 2 = P04; 3 = P08+P09; 4 = P27+P28; 5 = P06 kết luận).
- **G2 Phòng Đèn**: P03, P10, P11, P12, P13, P14, P15, P16, P17, P18, P19, P20, P24, P30 (14 cơ chế, 12-16 câu đố cho 4 phòng: hầm máy P16/P17/P24; thang xoắn P11/P13/P19; phòng nhật ký P12/P14/P18/P20; buồng đèn P15/P30).
- **G3 Tín Hiệu Cuối**: P21, P22, P23, P24, P25, P26, P27, P28, P29, P30, P11, P19 (12 cơ chế; mở đầu P21; giữa P22-P25; cuối P23 + meta).
- Có 11 cơ chế được dùng ở >= 2 game để tận dụng một lần code, nhiều lần dùng: P03, P10, P11, P19, P20, P24, P26, P27, P28, P29, P30 (lập trình viên viết thành thư viện chung ở `src/puzzles/lib/`).

## 9. Việc cần chốt với các nhóm khác
1. Kịch bản (docs/council 01 và 02): xác nhận 3 meta (A: lệch 11 phút, B: ba mảnh toạ độ, C: người thứ bảy) khớp mạch truyện; nếu đổi số liệu phải báo để chạy lại test U1.
2. Kỹ thuật: thư viện `src/puzzles/lib/` có `solver` chạy được bằng Node (không cần trình duyệt) và hàm `verify(puzzleId)` được CI gọi.
3. Mỹ thuật/âm thanh: danh sách tài nguyên bắt buộc của câu đố: 18 ảnh tài liệu, 4 ảnh cặp so sánh, 6 file âm (chuông 4 nốt, Morse, băng đảo ngược), 3 bảng tra (Morse, cờ hiệu, thuỷ triều).
4. Trợ năng: mỗi câu đố dùng âm thanh phải có phương án thay (phụ đề nhịp, rung, sóng âm); mỗi câu dùng màu phải có hình thứ hai.
